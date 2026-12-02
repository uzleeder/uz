// Serverius — domain control center for uzleeder.uz and its subdomains.
// Zero runtime dependencies. Node 20+. Read-only monitoring: it never changes DNS.
import http from 'node:http';
import https from 'node:https';
import tls from 'node:tls';
import dnsp from 'node:dns/promises';
import {randomBytes, timingSafeEqual, scryptSync} from 'node:crypto';
import {mkdirSync, readFileSync, writeFileSync, renameSync, existsSync} from 'node:fs';
import {resolve, dirname} from 'node:path';
import {fileURLToPath} from 'node:url';

const root = dirname(fileURLToPath(import.meta.url));
const dataDir = resolve(process.env.DATA_DIR || resolve(root, 'data'));
mkdirSync(dataDir, {recursive: true});
const storePath = resolve(dataDir, 'serverius.json');

export const PORT = Number(process.env.PORT || 1111);
export const HOST = process.env.HOST || '127.0.0.1';
const PASSWORD = process.env.SERVERIUS_PASSWORD || '';
const COOKIE_SECURE = process.env.COOKIE_SECURE === 'true';

// A control center that can reach the public internet must not be exposed without a password.
if (HOST !== '127.0.0.1' && HOST !== 'localhost' && HOST !== '::1' && PASSWORD.length < 16) {
  console.error('Refusing to bind %s without SERVERIUS_PASSWORD of at least 16 characters.', HOST);
  process.exit(1);
}

/* ---------------------------------- store --------------------------------- */
const blank = () => ({
  version: 1,
  roots: ['uzleeder.uz'],
  hosts: [],
  checks: [],
  runs: [],
  settings: {resolver: 'https://dns.google/resolve', probeTls: true, probeHttp: true, wordlist: ''},
  nextId: 1
});
let store;
function load() {
  if (!existsSync(storePath)) { store = blank(); return save(); }
  try {
    const parsed = JSON.parse(readFileSync(storePath, 'utf8'));
    store = {...blank(), ...parsed, settings: {...blank().settings, ...(parsed.settings || {})}};
  } catch (e) {
    console.error('Store unreadable, refusing to overwrite it:', e.message);
    process.exit(1);
  }
}
function save() {
  const tmp = storePath + '.' + process.pid + '.tmp';
  writeFileSync(tmp, JSON.stringify(store, null, 1));
  renameSync(tmp, storePath);
}
const nextId = () => store.nextId++;
const hostById = id => store.hosts.find(h => h.id === Number(id));
const hostByName = name => store.hosts.find(h => h.host === name);
const checksFor = id => store.checks.filter(c => c.hostId === Number(id)).sort((a, b) => b.checkedAt < a.checkedAt ? -1 : 1);
const latestCheck = id => checksFor(id)[0] || null;
load();

/* --------------------------------- helpers -------------------------------- */
const now = () => new Date().toISOString();
const esc = v => String(v ?? '').replace(/[&<>"']/g, c => ({'&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;'}[c]));
const today = () => new Date().toISOString().slice(0, 10);
const days = iso => iso ? Math.floor((Date.parse(iso) - Date.now()) / 86400000) : null;
function error(status, message) { throw Object.assign(new Error(message), {status}); }

// Strict public DNS name. Rejects IP literals, localhost and anything with a
// port, scheme or path, which also keeps this tool from becoming an SSRF probe.
const HOSTNAME = /^(?=.{1,253}$)(?!-)[a-z0-9-]{1,63}(?<!-)(\.(?!-)[a-z0-9-]{1,63}(?<!-))+$/;
function cleanHost(value) {
  let v = String(value || '').trim().toLowerCase();
  v = v.replace(/^[a-z]+:\/\//, '').replace(/[/?#].*$/, '').replace(/:\d+$/, '').replace(/\.$/, '');
  if (!HOSTNAME.test(v)) return '';
  if (/^\d+(\.\d+){3}$/.test(v)) return '';
  if (v === 'localhost' || v.endsWith('.localhost') || v.endsWith('.local') || v.endsWith('.internal')) return '';
  return v;
}
const isSub = (host, rootName) => host === rootName || host.endsWith('.' + rootName);

/* ------------------------------ network layer ------------------------------
 * Outbound calls honour HTTPS_PROXY when set (some hosts only have proxied
 * egress) and fall back to a direct TLS connection otherwise.
 * -------------------------------------------------------------------------- */
const proxy = process.env.HTTPS_PROXY || process.env.https_proxy || '';
const caBundle = process.env.NODE_EXTRA_CA_CERTS && existsSync(process.env.NODE_EXTRA_CA_CERTS)
  ? readFileSync(process.env.NODE_EXTRA_CA_CERTS) : undefined;

function tunnel(target, port, timeout) {
  return new Promise((ok, fail) => {
    const p = new URL(proxy);
    const headers = {Host: `${target}:${port}`};
    if (p.username) headers['Proxy-Authorization'] = 'Basic ' + Buffer.from(
      decodeURIComponent(p.username) + ':' + decodeURIComponent(p.password)).toString('base64');
    const req = http.request({
      host: p.hostname, port: Number(p.port) || 80, method: 'CONNECT',
      path: `${target}:${port}`, headers, timeout
    });
    req.on('connect', (res, socket) => res.statusCode === 200
      ? ok(socket)
      : (socket.destroy(), fail(new Error('Proxy refused the connection (' + res.statusCode + ')'))));
    req.on('timeout', () => req.destroy(new Error('Proxy timed out')));
    req.on('error', fail);
    req.end();
  });
}

// Opens a TLS socket to host:443, through the proxy when one is configured.
async function tlsSocket(host, port, timeout, verify) {
  const options = {servername: host, ca: caBundle, rejectUnauthorized: verify, ALPNProtocols: ['http/1.1']};
  if (proxy) options.socket = await tunnel(host, port, timeout);
  else { options.host = host; options.port = port; }
  return new Promise((ok, fail) => {
    const socket = tls.connect(options, () => ok(socket));
    socket.setTimeout(timeout, () => socket.destroy(new Error('TLS connection timed out')));
    socket.on('error', fail);
  });
}

// Minimal HTTPS GET/HEAD that reads headers only and never buffers a body.
async function httpsHead(url, {method = 'HEAD', timeout = 12000, accept = ''} = {}) {
  const u = new URL(url);
  if (u.protocol !== 'https:') throw new Error('Only HTTPS is probed');
  const opts = {
    method, host: u.hostname, port: Number(u.port) || 443, path: u.pathname + u.search,
    servername: u.hostname, ca: caBundle, timeout,
    headers: {Host: u.hostname, 'User-Agent': 'Serverius/1.0 (domain monitor)', Connection: 'close', ...(accept ? {Accept: accept} : {})}
  };
  if (proxy) { const socket = await tunnel(u.hostname, opts.port, timeout); opts.createConnection = () => tls.connect({socket, servername: u.hostname, ca: caBundle}); }
  return new Promise((ok, fail) => {
    const req = https.request(opts, res => {
      res.resume();
      ok({status: res.statusCode, headers: res.headers});
    });
    req.on('timeout', () => req.destroy(new Error('Request timed out')));
    req.on('error', fail);
    req.end();
  });
}

// Same transport, but returns a size-capped body. Used for crt.sh JSON.
async function httpsJson(url, {timeout = 45000, cap = 8 * 1024 * 1024} = {}) {
  const u = new URL(url);
  const opts = {
    method: 'GET', host: u.hostname, port: Number(u.port) || 443, path: u.pathname + u.search,
    servername: u.hostname, ca: caBundle, timeout,
    headers: {Host: u.hostname, Accept: 'application/json', 'User-Agent': 'Serverius/1.0 (domain monitor)', Connection: 'close'}
  };
  if (proxy) { const socket = await tunnel(u.hostname, opts.port, timeout); opts.createConnection = () => tls.connect({socket, servername: u.hostname, ca: caBundle}); }
  return new Promise((ok, fail) => {
    const req = https.request(opts, res => {
      if (res.statusCode !== 200) { res.resume(); return fail(new Error('HTTP ' + res.statusCode)); }
      let size = 0; const chunks = [];
      res.on('data', c => { size += c.length; if (size > cap) { req.destroy(new Error('Response too large')); return; } chunks.push(c); });
      res.on('end', () => { try { ok(JSON.parse(Buffer.concat(chunks).toString('utf8') || 'null')); } catch (e) { fail(new Error('Invalid JSON from ' + u.hostname)); } });
    });
    req.on('timeout', () => req.destroy(new Error('Request timed out')));
    req.on('error', fail);
    req.end();
  });
}

/* ---------------------------------- probes -------------------------------- */
const TYPES = {A: 1, AAAA: 28, CNAME: 5, MX: 15, TXT: 16, NS: 2};
const RESOLVERS = ['https://dns.google/resolve', 'https://cloudflare-dns.com/dns-query'];
let rr = 0;

// DNS over HTTPS first: it works where UDP/53 is blocked. Falls back to the
// system resolver so the app still works on a normal machine with no egress.
async function resolveType(host, type) {
  const preferred = store.settings.resolver || RESOLVERS[0];
  const order = [preferred, ...RESOLVERS.filter(r => r !== preferred)];
  for (let attempt = 0; attempt < order.length; attempt++) {
    const base = order[(rr++) % order.length];
    try {
      const j = await httpsJson(`${base}?name=${encodeURIComponent(host)}&type=${type}`, {timeout: 12000, cap: 256 * 1024});
      if (j && typeof j.Status === 'number') {
        const answers = (j.Answer || []).filter(a => a.type === TYPES[type]).map(a => String(a.data).replace(/\.$/, ''));
        const chain = (j.Answer || []).filter(a => a.type === TYPES.CNAME).map(a => String(a.data).replace(/\.$/, ''));
        return {ok: true, status: j.Status, answers, chain, via: new URL(base).hostname};
      }
    } catch {}
  }
  try {
    const fn = {A: 'resolve4', AAAA: 'resolve6', CNAME: 'resolveCname', MX: 'resolveMx', TXT: 'resolveTxt', NS: 'resolveNs'}[type];
    const out = await dnsp[fn](host);
    const answers = out.map(v => typeof v === 'string' ? v : v.exchange ? `${v.priority} ${v.exchange}` : Array.isArray(v) ? v.join('') : String(v));
    return {ok: true, status: 0, answers, chain: [], via: 'system'};
  } catch (e) {
    return {ok: false, status: -1, answers: [], chain: [], via: 'system', error: e.code || e.message};
  }
}

async function probeDns(host) {
  const out = {};
  for (const type of ['A', 'AAAA', 'CNAME', 'MX', 'TXT', 'NS']) out[type] = await resolveType(host, type);
  const live = out.A.answers.length > 0 || out.AAAA.answers.length > 0 || out.CNAME.answers.length > 0;
  return {live, via: out.A.via, records: Object.fromEntries(Object.entries(out).map(([k, v]) => [k, v.answers])), chain: out.A.chain, error: out.A.error || ''};
}

async function probeTls(host) {
  let socket;
  try {
    socket = await tlsSocket(host, 443, 12000, false);
    const cert = socket.getPeerCertificate(false) || {};
    const authorized = socket.authorized;
    const authError = socket.authorizationError ? String(socket.authorizationError) : '';
    const names = (cert.subjectaltname || '').split(',').map(s => s.trim().replace(/^DNS:/, '')).filter(Boolean);
    const validTo = cert.valid_to ? new Date(cert.valid_to).toISOString() : '';
    return {
      available: true, authorized, authError,
      issuer: [cert.issuer?.O, cert.issuer?.CN].filter(Boolean).join(' · '),
      subject: cert.subject?.CN || '',
      validFrom: cert.valid_from ? new Date(cert.valid_from).toISOString() : '',
      validTo, daysLeft: days(validTo), names: names.slice(0, 40),
      protocol: socket.getProtocol() || ''
    };
  } catch (e) {
    return {available: false, error: e.message || String(e)};
  } finally { try { socket?.destroy(); } catch {} }
}

async function probeHttp(host) {
  const hops = [];
  let url = `https://${host}/`;
  try {
    for (let i = 0; i < 5; i++) {
      let res;
      try { res = await httpsHead(url, {method: 'HEAD'}); }
      catch { res = await httpsHead(url, {method: 'GET', accept: 'text/html'}); }
      const location = res.headers.location || '';
      hops.push({url, status: res.status, server: String(res.headers.server || '').slice(0, 80), location});
      if (!location || res.status < 300 || res.status >= 400) break;
      const next = new URL(location, url);
      if (next.protocol !== 'https:' && next.protocol !== 'http:') break;
      url = next.toString();
      if (next.protocol === 'http:') { hops.push({url, status: 0, server: '', location: '', note: 'Chain continues over plaintext HTTP; not followed.'}); break; }
    }
    return {available: true, hops, final: hops[hops.length - 1] || null};
  } catch (e) {
    return {available: false, error: e.message || String(e), hops};
  }
}

// Grades one host. "warning" means attention soon, "failed" means broken now.
function grade(host, dns, tlsInfo, httpInfo) {
  const notes = [];
  let state = 'ok';
  const fail = m => { state = 'failed'; notes.push(m); };
  const warn = m => { if (state !== 'failed') state = 'warning'; notes.push(m); };
  if (!dns.live) fail(dns.error ? `DNS does not resolve (${dns.error})` : 'DNS does not resolve');
  if (tlsInfo?.available) {
    if (!tlsInfo.authorized) fail('TLS certificate not trusted: ' + (tlsInfo.authError || 'unknown reason'));
    else if (tlsInfo.daysLeft !== null && tlsInfo.daysLeft < 0) fail('TLS certificate expired');
    else if (tlsInfo.daysLeft !== null && tlsInfo.daysLeft <= 21) warn(`TLS certificate expires in ${tlsInfo.daysLeft} days`);
    const covered = (tlsInfo.names || []).some(n => n === host || (n.startsWith('*.') && host.endsWith(n.slice(1)) && host.split('.').length === n.split('.').length));
    if (tlsInfo.names?.length && !covered) warn('Certificate does not list this hostname');
  } else if (dns.live && store.settings.probeTls) {
    warn('TLS not reachable: ' + (tlsInfo?.error || 'unknown'));
  }
  if (httpInfo?.available && httpInfo.final) {
    const s = httpInfo.final.status;
    if (s >= 500) fail('HTTP ' + s);
    else if (s >= 400) warn('HTTP ' + s);
    const expected = hostByName(host)?.expectedTarget;
    if (expected) {
      const reached = httpInfo.final.location || httpInfo.final.url || '';
      if (!reached.startsWith(expected)) warn(`Expected to reach ${expected}, reached ${reached || 'nothing'}`);
    }
  } else if (dns.live && store.settings.probeHttp) {
    warn('HTTPS not reachable: ' + (httpInfo?.error || 'unknown'));
  }
  const expiry = days(hostByName(host)?.expiresAt);
  if (expiry !== null && expiry <= 30) (expiry < 0 ? fail : warn)(`Registration ${expiry < 0 ? 'expired' : 'expires in ' + expiry + ' days'}`);
  return {state, notes: notes.filter(Boolean)};
}

async function runCheck(id) {
  const h = hostById(id);
  if (!h) error(404, 'Host not found');
  const dns = await probeDns(h.host);
  const tlsInfo = store.settings.probeTls && dns.live ? await probeTls(h.host) : null;
  const httpInfo = store.settings.probeHttp && dns.live ? await probeHttp(h.host) : null;
  const {state, notes} = grade(h.host, dns, tlsInfo, httpInfo);
  const record = {id: nextId(), hostId: h.id, checkedAt: now(), state, dns, tls: tlsInfo, http: httpInfo, notes};
  store.checks.push(record);
  // Keep the last 20 checks per host so the file stays small.
  const keep = checksFor(h.id).slice(0, 20).map(c => c.id);
  store.checks = store.checks.filter(c => c.hostId !== h.id || keep.includes(c.id));
  h.lastCheckedAt = record.checkedAt;
  h.state = state;
  if (dns.live) h.lastSeen = record.checkedAt;
  h.updatedAt = now();
  save();
  return record;
}

/* -------------------------------- discovery -------------------------------
 * Two passive/own-domain sources, no API keys and no credentials:
 *  1. Certificate Transparency (crt.sh) — names that appear in public certs.
 *  2. A DNS sweep of common labels over DoH against your own domain.
 * Both only read public data about domains you list as yours.
 * ------------------------------------------------------------------------- */
export const WORDLIST = ('www,mail,api,app,admin,academy,code,blog,shop,store,dev,staging,stage,test,demo,beta,cdn,static,assets,img,images,media,files,download,docs,doc,help,support,status,m,mobile,web,portal,dashboard,panel,cpanel,webmail,smtp,imap,pop,ns,ns1,ns2,ns3,dns,mx,mx1,ftp,sftp,vpn,git,gitlab,ci,build,deploy,registry,db,database,sql,mysql,postgres,redis,mongo,cache,auth,login,sso,id,account,accounts,user,users,my,client,clients,customer,partner,ads,analytics,metrics,grafana,kibana,logs,monitor,monitoring,uptime,health,v1,v2,old,new,legacy,backup,archive,news,press,events,community,forum,chat,meet,video,stream,live,tv,music,podcast,learn,learning,school,course,courses,edu,student,students,teacher,exam,quiz,lab,labs,sandbox,playground,internal,intranet,office,hr,finance,billing,pay,payment,payments,checkout,cart,order,orders,invoice,crm,erp,wiki,kb,faq,contact,careers,jobs,team,go,link,links,short,redirect,track,email,newsletter,campaign,promo,offer,deal,sale,uz,ru,en,maxcode,max,leeder,uzleeder,project,projects,portfolio,resume,cv,me,home,main,site,www2,secure,ssl,gateway,proxy,edge,origin,lb,node,server,srv,host,k8s,cluster,docker,bot,telegram,tg,discord,slack,cloud,s3,storage,drive,share,upload,uploads,public,next,preview,canary,prod,production,qa,uat,ops,devops,infra,tools,report,reports,data,bi,ai,ml,gpt,chatbot,assistant,search,map,maps,weather,cal,calendar,book,booking,ticket,tickets,desk,service,services,market,marketplace,seller,vendor,stock,inventory,price,pricing,plans,trial,premium,pro,vip').split(',');

function labels() {
  const extra = String(store.settings.wordlist || '').split(/[\s,\n]+/).map(w => w.trim().toLowerCase()).filter(Boolean);
  return [...new Set([...WORDLIST, ...extra])];
}

async function fromCertificates(rootName) {
  const names = new Set();
  const url = `https://crt.sh/?q=${encodeURIComponent('%.' + rootName)}&output=json`;
  const rows = await httpsJson(url, {timeout: 60000});
  for (const row of Array.isArray(rows) ? rows : []) {
    for (const raw of String(row.name_value || '').split('\n')) {
      const candidate = cleanHost(raw.replace(/^\*\./, ''));
      if (candidate && isSub(candidate, rootName)) names.add(candidate);
    }
    const cn = cleanHost(String(row.common_name || '').replace(/^\*\./, ''));
    if (cn && isSub(cn, rootName)) names.add(cn);
  }
  return [...names];
}

async function fromDnsSweep(rootName, onProgress) {
  const candidates = [rootName, ...labels().map(w => `${w}.${rootName}`)];
  const live = [];
  let done = 0;
  const queue = [...candidates];
  const workers = Array.from({length: 10}, async () => {
    while (queue.length) {
      const name = queue.shift();
      const r = await resolveType(name, 'A');
      const c = await (r.answers.length ? null : resolveType(name, 'CNAME'));
      done++;
      if (r.answers.length || c?.answers.length) live.push(name);
      if (onProgress && done % 25 === 0) onProgress(done, candidates.length);
    }
  });
  await Promise.all(workers);
  return {live, probed: candidates.length};
}

function adopt(name, rootName, source) {
  const existing = hostByName(name);
  if (existing) {
    existing.lastSeen = now();
    if (!String(existing.source || '').includes(source)) existing.source = [existing.source, source].filter(Boolean).join(' + ');
    return false;
  }
  store.hosts.push({
    id: nextId(), host: name, root: rootName, label: '', source,
    status: name === rootName ? 'active' : 'active',
    registrar: '', dnsProvider: '', expiresAt: '', autoRenew: false,
    expectedTarget: '', notes: '', monitored: true, state: 'unknown',
    firstSeen: now(), lastSeen: now(), lastCheckedAt: '', createdAt: now(), updatedAt: now()
  });
  return true;
}

export async function discover(rootName) {
  const run = {id: nextId(), root: rootName, startedAt: now(), finishedAt: '', sources: [], probed: 0, found: 0, added: 0, note: ''};
  const names = new Set();
  try {
    const ct = await fromCertificates(rootName);
    ct.forEach(n => names.add(n));
    run.sources.push({name: 'Certificate Transparency (crt.sh)', found: ct.length, ok: true});
  } catch (e) {
    run.sources.push({name: 'Certificate Transparency (crt.sh)', found: 0, ok: false, error: e.message});
  }
  try {
    const sweep = await fromDnsSweep(rootName);
    sweep.live.forEach(n => names.add(n));
    run.probed = sweep.probed;
    run.sources.push({name: `DNS sweep (${sweep.probed} labels)`, found: sweep.live.length, ok: true});
  } catch (e) {
    run.sources.push({name: 'DNS sweep', found: 0, ok: false, error: e.message});
  }
  for (const name of names) if (adopt(name, rootName, names.size ? 'discovered' : 'discovered')) run.added++;
  run.found = names.size;
  run.finishedAt = now();
  store.runs.unshift(run);
  store.runs = store.runs.slice(0, 25);
  save();
  return run;
}

/* ---------------------------------- views --------------------------------- */
const pill = state => `<span class="pill ${esc(state)}">${esc({ok: 'Healthy', warning: 'Attention', failed: 'Failing', unknown: 'Unchecked'}[state] || state)}</span>`;
const field = (name, label, value = '', type = 'text', extra = '') => `<label>${esc(label)}<input type="${type}" name="${esc(name)}" value="${esc(value)}" ${extra}></label>`;
const area = (name, label, value = '', extra = '') => `<label>${esc(label)}<textarea name="${esc(name)}" ${extra}>${esc(value)}</textarea></label>`;

function layout(title, body, {path = '/', csrf = ''} = {}) {
  const nav = [['/', 'Control center'], ['/discover', 'Discovery'], ['/settings', 'Settings']];
  return `<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>${esc(title)} · Serverius</title><meta name="robots" content="noindex,nofollow"><meta name="theme-color" content="#0b0f14">
<link rel="stylesheet" href="/style.css"><script src="/app.js" defer></script></head><body>
<header><a class="brand" href="/">serverius<span>◆</span></a>
<nav aria-label="Main">${nav.map(([p, l]) => `<a href="${p}" ${path === p ? 'aria-current="page"' : ''}>${l}</a>`).join('')}</nav>
<span class="rootchip">${store.roots.map(r => esc(r)).join(' · ') || 'no root domain'}</span>
${PASSWORD ? `<form method="post" action="/logout" class="signout"><input type="hidden" name="csrf" value="${esc(csrf)}"><button class="quiet">Sign out</button></form>` : ''}
</header><main>${body}</main>
<footer><span>Serverius · read-only domain monitoring. It never changes DNS.</span><span>${esc(today())}</span></footer></body></html>`;
}

function dashboard(csrf) {
  const hosts = [...store.hosts].sort((a, b) => a.host.localeCompare(b.host));
  const monitored = hosts.filter(h => h.monitored);
  const counts = {
    total: hosts.length,
    live: hosts.filter(h => h.state === 'ok').length,
    attention: hosts.filter(h => h.state === 'warning').length,
    failing: hosts.filter(h => h.state === 'failed').length,
    unchecked: hosts.filter(h => !h.state || h.state === 'unknown').length
  };
  const regSoon = hosts.filter(h => h.expiresAt && days(h.expiresAt) !== null && days(h.expiresAt) <= 60)
    .sort((a, b) => days(a.expiresAt) - days(b.expiresAt));
  // Every host that is not healthy reports the notes from its last check, so
  // the panel never claims "no alerts" while the table shows problems.
  const alerts = hosts
    .filter(h => h.state === 'failed' || h.state === 'warning')
    .sort((a, b) => (a.state === 'failed' ? 0 : 1) - (b.state === 'failed' ? 0 : 1))
    .flatMap(h => {
      const notes = latestCheck(h.id)?.notes || [];
      return notes.length
        ? notes.map(text => ({host: h, text, level: h.state}))
        : [{host: h, text: h.state === 'failed' ? 'Failing' : 'Needs attention', level: h.state}];
    });
  for (const h of regSoon) if (!alerts.some(a => a.host.id === h.id && a.text.startsWith('Registration')))
    alerts.push({host: h, text: `Registration expires in ${days(h.expiresAt)} days (${h.expiresAt})`, level: days(h.expiresAt) < 0 ? 'failed' : 'warning'});
  return `<div class="page-head">
  <div><span class="eyebrow">DOMAIN CONTROL CENTER</span><h1>${esc(store.roots[0] || 'No root domain')}</h1>
  <p class="muted">${counts.total} host${counts.total === 1 ? '' : 's'} tracked · ${monitored.length} monitored · last discovery ${store.runs[0] ? esc(store.runs[0].startedAt.slice(0, 16).replace('T', ' ')) : 'never'}</p></div>
  <div class="head-actions">
    <form method="post" action="/discover"><input type="hidden" name="csrf" value="${esc(csrf)}"><input type="hidden" name="root" value="${esc(store.roots[0] || '')}"><button class="button" ${store.roots[0] ? '' : 'disabled'}>Discover subdomains</button></form>
    <form method="post" action="/check-all"><input type="hidden" name="csrf" value="${esc(csrf)}"><button class="button secondary">Check all</button></form>
  </div></div>
<div class="stats">
  ${[['Tracked', counts.total, ''], ['Healthy', counts.live, 'ok'], ['Attention', counts.attention, 'warning'], ['Failing', counts.failing, 'failed'], ['Unchecked', counts.unchecked, '']]
    .map(([l, n, c]) => `<div><strong class="${c}">${n}</strong><span>${l}</span></div>`).join('')}
</div>
${alerts.length ? `<section class="alerts"><h2>Alerts</h2>${alerts.slice(0, 12).map(a => `<p class="alert ${a.level}"><a href="/host/${a.host.id}">${esc(a.host.host)}</a> — ${esc(a.text)}</p>`).join('')}</section>` : '<p class="notice">No alerts. Run a check to populate health data.</p>'}
<section><div class="section-heading"><h2>Hosts</h2><a class="button secondary" href="/host/new">+ Add host</a></div>
${hosts.length ? `<table class="grid"><thead><tr><th>Host</th><th>State</th><th>Addresses</th><th>TLS</th><th>HTTP</th><th>Source</th><th>Checked</th><th></th></tr></thead><tbody>
${hosts.map(h => {
    const c = latestCheck(h.id);
    const ips = c?.dns?.records?.A || [];
    const cname = c?.dns?.records?.CNAME || [];
    return `<tr><td><a href="/host/${h.id}">${esc(h.host)}</a>${h.label ? `<small>${esc(h.label)}</small>` : ''}${h.monitored ? '' : '<small>not monitored</small>'}</td>
<td>${pill(h.state || 'unknown')}</td>
<td class="mono">${ips.length ? ips.map(esc).join('<br>') : cname.length ? esc(cname[0]) : '<span class="muted">—</span>'}</td>
<td>${c?.tls?.available ? `${c.tls.daysLeft}d<small>${esc(c.tls.issuer || '')}</small>` : '<span class="muted">—</span>'}</td>
<td>${c?.http?.final ? `${c.http.final.status}${c.http.final.location ? '<small>→ ' + esc(c.http.final.location.slice(0, 48)) + '</small>' : ''}` : '<span class="muted">—</span>'}</td>
<td><small>${esc(h.source || 'manual')}</small></td>
<td><small>${h.lastCheckedAt ? esc(h.lastCheckedAt.slice(0, 16).replace('T', ' ')) : 'never'}</small></td>
<td><form method="post" action="/host/${h.id}/check"><input type="hidden" name="csrf" value="${esc(csrf)}"><button class="quiet">Check</button></form></td></tr>`;
  }).join('')}</tbody></table>`
    : '<p class="empty">No hosts yet. Run <strong>Discover subdomains</strong> to sweep your root domain, or add one by hand.</p>'}
</section>`;
}

function hostPage(h, csrf) {
  const c = latestCheck(h.id);
  const history = checksFor(h.id);
  const rec = c?.dns?.records || {};
  return `<p><a href="/">← Control center</a></p>
<div class="page-head"><div><span class="eyebrow">HOST</span><h1>${esc(h.host)}</h1>
<p class="muted">${pill(h.state || 'unknown')} · first seen ${esc((h.firstSeen || '').slice(0, 10))} · source ${esc(h.source || 'manual')}</p></div>
<div class="head-actions">
<form method="post" action="/host/${h.id}/check"><input type="hidden" name="csrf" value="${esc(csrf)}"><button class="button">Run check</button></form>
<a class="button secondary" href="https://${esc(h.host)}/" target="_blank" rel="noopener noreferrer">Open ↗</a></div></div>
${c ? `${c.notes?.length ? `<section class="alerts">${c.notes.map(n => `<p class="alert ${esc(c.state)}">${esc(n)}</p>`).join('')}</section>` : '<p class="notice">Last check found no problems.</p>'}
<div class="panels">
<section class="panel"><h2>DNS</h2><p class="muted">resolved via ${esc(c.dns?.via || '—')}</p>
${['A', 'AAAA', 'CNAME', 'MX', 'NS', 'TXT'].map(t => `<div class="kv"><span>${t}</span><div class="mono">${(rec[t] || []).length ? (rec[t] || []).map(v => esc(String(v).slice(0, 180))).join('<br>') : '<span class="muted">—</span>'}</div></div>`).join('')}</section>
<section class="panel"><h2>TLS certificate</h2>${c.tls?.available
      ? `<div class="kv"><span>Subject</span><div class="mono">${esc(c.tls.subject || '—')}</div></div>
<div class="kv"><span>Issuer</span><div class="mono">${esc(c.tls.issuer || '—')}</div></div>
<div class="kv"><span>Expires</span><div class="mono">${esc((c.tls.validTo || '').slice(0, 10))} (${c.tls.daysLeft}d)</div></div>
<div class="kv"><span>Trusted</span><div class="mono">${c.tls.authorized ? 'yes' : 'no — ' + esc(c.tls.authError || '')}</div></div>
<div class="kv"><span>Protocol</span><div class="mono">${esc(c.tls.protocol || '—')}</div></div>
<div class="kv"><span>Names</span><div class="mono">${(c.tls.names || []).map(esc).join('<br>') || '—'}</div></div>`
      : `<p class="muted">${esc(c.tls?.error || 'Not probed')}</p>`}</section>
<section class="panel"><h2>HTTPS</h2>${c.http?.available
      ? (c.http.hops || []).map(hop => `<div class="kv"><span>${hop.status || '—'}</span><div class="mono">${esc(hop.url)}${hop.location ? '<br>→ ' + esc(hop.location) : ''}${hop.server ? '<br><span class="muted">' + esc(hop.server) + '</span>' : ''}${hop.note ? '<br><span class="muted">' + esc(hop.note) + '</span>' : ''}</div></div>`).join('')
      : `<p class="muted">${esc(c.http?.error || 'Not probed')}</p>`}</section>
</div>` : '<p class="notice">No check has run for this host yet.</p>'}
<section><h2>Record</h2><form method="post" action="/host/${h.id}"><input type="hidden" name="csrf" value="${esc(csrf)}">
<div class="form-grid">
${field('host', 'Hostname', h.host, 'text', 'required')}
${field('label', 'What it is for', h.label)}
${field('registrar', 'Registrar', h.registrar)}
${field('dnsProvider', 'DNS / hosting provider', h.dnsProvider)}
${field('expiresAt', 'Registration expires', h.expiresAt, 'date')}
${field('expectedTarget', 'Expected redirect target', h.expectedTarget, 'url')}
</div>
<label class="check"><input type="checkbox" name="monitored" ${h.monitored ? 'checked' : ''}> Include in checks</label>
<label class="check"><input type="checkbox" name="autoRenew" ${h.autoRenew ? 'checked' : ''}> Auto-renew is on at the registrar</label>
${area('notes', 'Notes', h.notes, 'rows="4"')}
<button class="button">Save host</button></form></section>
<section><details><summary>Delete this host</summary><form method="post" action="/host/${h.id}/delete"><input type="hidden" name="csrf" value="${esc(csrf)}">
<p class="muted">Removes it from Serverius only. Nothing at your registrar or DNS provider changes.</p>
${field('confirm', 'Type DELETE to confirm')}<button class="button danger">Delete permanently</button></form></details></section>
${history.length > 1 ? `<section><h2>Check history</h2>${history.slice(0, 20).map(x => `<p class="histrow">${pill(x.state)} <span class="mono">${esc(x.checkedAt.slice(0, 16).replace('T', ' '))}</span> <span class="muted">${esc((x.notes || []).join(' · ') || 'no problems')}</span></p>`).join('')}</section>` : ''}`;
}

function newHostPage(csrf) {
  return `<p><a href="/">← Control center</a></p><h1>Add host</h1>
<form method="post" action="/host"><input type="hidden" name="csrf" value="${esc(csrf)}">
<div class="form-grid">${field('host', 'Hostname', '', 'text', 'required placeholder="code.uzleeder.uz"')}${field('label', 'What it is for')}${field('registrar', 'Registrar')}${field('dnsProvider', 'DNS / hosting provider')}${field('expiresAt', 'Registration expires', '', 'date')}${field('expectedTarget', 'Expected redirect target', '', 'url')}</div>
<label class="check"><input type="checkbox" name="monitored" checked> Include in checks</label>
${area('notes', 'Notes', '', 'rows="3"')}<button class="button">Add host</button></form>`;
}

function discoverPage(csrf) {
  return `<div class="page-head"><div><span class="eyebrow">DISCOVERY</span><h1>Find your subdomains</h1>
<p class="muted">Reads public certificate transparency logs and sweeps common labels over DNS. It only queries domains you list as your own, and changes nothing.</p></div></div>
<form method="post" action="/discover" class="inline"><input type="hidden" name="csrf" value="${esc(csrf)}">
${field('root', 'Root domain', store.roots[0] || '', 'text', 'required')}<button class="button">Run discovery</button></form>
<p class="muted">A full run probes ${labels().length + 1} names and can take a minute.</p>
${store.runs.length ? `<section><h2>Previous runs</h2>${store.runs.map(r => `<div class="runrow"><div><strong>${esc(r.root)}</strong><small>${esc(r.startedAt.slice(0, 16).replace('T', ' '))}</small></div>
<div>${r.found} found · ${r.added} new</div>
<div class="sources">${(r.sources || []).map(s => `<span class="${s.ok ? 'ok' : 'failed'}">${esc(s.name)}: ${s.ok ? s.found : esc(s.error || 'failed')}</span>`).join('')}</div></div>`).join('')}</section>` : ''}`;
}

function settingsPage(csrf) {
  const s = store.settings;
  return `<h1>Settings</h1>
<form method="post" action="/settings"><input type="hidden" name="csrf" value="${esc(csrf)}">
${area('roots', 'Root domains you own (one per line)', store.roots.join('\n'), 'rows="4"')}
<label>Preferred DoH resolver<select name="resolver">${RESOLVERS.map(r => `<option ${r === s.resolver ? 'selected' : ''}>${esc(r)}</option>`).join('')}</select></label>
<label class="check"><input type="checkbox" name="probeTls" ${s.probeTls ? 'checked' : ''}> Probe TLS certificates</label>
<label class="check"><input type="checkbox" name="probeHttp" ${s.probeHttp ? 'checked' : ''}> Probe HTTPS responses and redirects</label>
${area('wordlist', 'Extra labels to sweep (comma or newline separated)', s.wordlist, 'rows="5"')}
<button class="button">Save settings</button></form>
<section><h2>About this instance</h2>
<div class="kv"><span>Listening</span><div class="mono">http://${esc(HOST)}:${PORT}</div></div>
<div class="kv"><span>Data file</span><div class="mono">${esc(storePath)}</div></div>
<div class="kv"><span>Egress proxy</span><div class="mono">${proxy ? esc(new URL(proxy).host) : 'direct'}</div></div>
<div class="kv"><span>Password gate</span><div class="mono">${PASSWORD ? 'enabled' : 'off (loopback only)'}</div></div>
<div class="kv"><span>Built-in labels</span><div class="mono">${WORDLIST.length}</div></div></section>`;
}

/* --------------------------------- sessions -------------------------------- */
const sessions = new Map();
const pwSalt = randomBytes(32);
const pwHash = PASSWORD ? scryptSync(PASSWORD, pwSalt, 64) : null;
const cookieOf = (req, name) => req.headers.cookie?.split(';').map(s => s.trim()).find(s => s.startsWith(name + '='))?.slice(name.length + 1);

function sessionFor(req, res) {
  const token = cookieOf(req, 'serverius');
  let s = token && sessions.get(token);
  if (s && s.expires < Date.now()) { sessions.delete(token); s = null; }
  if (!s) {
    const fresh = randomBytes(24).toString('hex');
    s = {token: fresh, csrf: randomBytes(24).toString('hex'), authed: !PASSWORD, expires: Date.now() + 8 * 3600 * 1000};
    sessions.set(fresh, s);
    if (sessions.size > 500) for (const [k, v] of sessions) if (v.expires < Date.now()) sessions.delete(k);
    res.setHeader('Set-Cookie', `serverius=${fresh}; HttpOnly; SameSite=Strict; Path=/${COOKIE_SECURE ? '; Secure' : ''}`);
  }
  return s;
}

async function formBody(req) {
  let size = 0; const chunks = [];
  for await (const chunk of req) {
    size += chunk.length;
    if (size > 512 * 1024) error(413, 'Request too large');
    chunks.push(chunk);
  }
  return new URLSearchParams(Buffer.concat(chunks).toString('utf8'));
}

function send(res, status, body, type = 'text/html; charset=utf-8') {
  res.writeHead(status, {'Content-Type': type, 'Cache-Control': 'no-store'});
  res.end(body);
}
const redirect = (res, url) => { res.writeHead(303, {Location: url}); res.end(); };

const assets = {
  '/style.css': ['text/css; charset=utf-8', resolve(root, 'public/style.css')],
  '/app.js': ['application/javascript; charset=utf-8', resolve(root, 'public/app.js')]
};

/* ---------------------------------- router --------------------------------- */
export const server = http.createServer(async (req, res) => {
  res.setHeader('X-Content-Type-Options', 'nosniff');
  res.setHeader('X-Frame-Options', 'DENY');
  res.setHeader('Referrer-Policy', 'no-referrer');
  res.setHeader('X-Robots-Tag', 'noindex, nofollow');
  res.setHeader('Content-Security-Policy', "default-src 'self'; style-src 'self'; script-src 'self'; img-src 'self'; base-uri 'none'; form-action 'self'; frame-ancestors 'none'; object-src 'none'");
  try {
    const url = new URL(req.url, `http://${HOST}:${PORT}`);
    const path = url.pathname.replace(/\/+$/, '') || '/';

    if (assets[path] && req.method === 'GET') {
      const [type, file] = assets[path];
      res.writeHead(200, {'Content-Type': type, 'Cache-Control': 'no-cache'});
      return res.end(readFileSync(file));
    }

    const session = sessionFor(req, res);

    // Password gate, only active when SERVERIUS_PASSWORD is set.
    if (PASSWORD && !session.authed) {
      if (req.method === 'POST' && path === '/login') {
        const f = await formBody(req);
        const given = scryptSync(f.get('password') || '', pwSalt, 64);
        if (given.length === pwHash.length && timingSafeEqual(given, pwHash)) { session.authed = true; return redirect(res, '/'); }
        error(401, 'Incorrect password');
      }
      if (req.method !== 'GET') error(401, 'Sign in required');
      return send(res, 200, layout('Sign in', `<div class="login"><span class="eyebrow">SERVERIUS</span><h1>Domain control center</h1>
<form method="post" action="/login">${field('password', 'Password', '', 'password', 'required autocomplete="current-password"')}<button class="button">Sign in</button></form></div>`, {path}));
    }

    if (req.method === 'POST') {
      const f = await formBody(req);
      if (f.get('csrf') !== session.csrf) error(403, 'Session expired. Reload the page and try again.');
      if (req.headers.origin && req.headers.origin !== `http://${HOST}:${PORT}` && req.headers.origin !== `http://localhost:${PORT}`) error(403, 'Invalid request origin');

      if (path === '/logout') { sessions.delete(session.token); return redirect(res, '/'); }

      if (path === '/settings') {
        const roots = (f.get('roots') || '').split('\n').map(cleanHost).filter(Boolean);
        if (!roots.length) error(400, 'At least one valid root domain is required');
        store.roots = [...new Set(roots)];
        store.settings.resolver = RESOLVERS.includes(f.get('resolver')) ? f.get('resolver') : RESOLVERS[0];
        store.settings.probeTls = f.has('probeTls');
        store.settings.probeHttp = f.has('probeHttp');
        store.settings.wordlist = (f.get('wordlist') || '').slice(0, 20000);
        save();
        return redirect(res, '/settings?saved=1');
      }

      if (path === '/discover') {
        const rootName = cleanHost(f.get('root'));
        if (!rootName) error(400, 'Enter a valid root domain');
        if (!store.roots.includes(rootName)) { store.roots.push(rootName); save(); }
        const run = await discover(rootName);
        return redirect(res, `/discover?found=${run.found}&added=${run.added}`);
      }

      if (path === '/check-all') {
        const targets = store.hosts.filter(h => h.monitored);
        for (const h of targets) { try { await runCheck(h.id); } catch {} }
        return redirect(res, `/?checked=${targets.length}`);
      }

      if (path === '/host') {
        const name = cleanHost(f.get('host'));
        if (!name) error(400, 'Enter a valid public hostname');
        if (hostByName(name)) error(409, 'That host is already tracked');
        const rootName = store.roots.find(r => isSub(name, r)) || name.split('.').slice(-2).join('.');
        adopt(name, rootName, 'manual');
        const created = hostByName(name);
        Object.assign(created, {
          label: (f.get('label') || '').slice(0, 200),
          registrar: (f.get('registrar') || '').slice(0, 120),
          dnsProvider: (f.get('dnsProvider') || '').slice(0, 120),
          expiresAt: /^\d{4}-\d{2}-\d{2}$/.test(f.get('expiresAt') || '') ? f.get('expiresAt') : '',
          expectedTarget: (f.get('expectedTarget') || '').slice(0, 300),
          notes: (f.get('notes') || '').slice(0, 4000),
          monitored: f.has('monitored')
        });
        save();
        return redirect(res, '/host/' + created.id);
      }

      const m = path.match(/^\/host\/(\d+)(?:\/(check|delete))?$/);
      if (m) {
        const h = hostById(m[1]);
        if (!h) error(404, 'Host not found');
        if (m[2] === 'check') { await runCheck(h.id); return redirect(res, '/host/' + h.id); }
        if (m[2] === 'delete') {
          if (f.get('confirm') !== 'DELETE') error(400, 'Type DELETE to confirm');
          store.hosts = store.hosts.filter(x => x.id !== h.id);
          store.checks = store.checks.filter(c => c.hostId !== h.id);
          save();
          return redirect(res, '/');
        }
        const name = cleanHost(f.get('host'));
        if (!name) error(400, 'Enter a valid public hostname');
        if (name !== h.host && hostByName(name)) error(409, 'Another record already uses that hostname');
        Object.assign(h, {
          host: name,
          label: (f.get('label') || '').slice(0, 200),
          registrar: (f.get('registrar') || '').slice(0, 120),
          dnsProvider: (f.get('dnsProvider') || '').slice(0, 120),
          expiresAt: /^\d{4}-\d{2}-\d{2}$/.test(f.get('expiresAt') || '') ? f.get('expiresAt') : '',
          expectedTarget: (f.get('expectedTarget') || '').slice(0, 300),
          notes: (f.get('notes') || '').slice(0, 4000),
          monitored: f.has('monitored'),
          autoRenew: f.has('autoRenew'),
          updatedAt: now()
        });
        save();
        return redirect(res, '/host/' + h.id);
      }
      error(404, 'Not found');
    }

    if (req.method !== 'GET' && req.method !== 'HEAD') error(405, 'Method not allowed');

    if (path === '/api/hosts') {
      return send(res, 200, JSON.stringify({roots: store.roots, hosts: store.hosts.map(h => ({...h, lastCheck: latestCheck(h.id)}))}, null, 1), 'application/json; charset=utf-8');
    }
    if (path === '/') return send(res, 200, layout('Control center', dashboard(session.csrf), {path, csrf: session.csrf}));
    if (path === '/host/new') return send(res, 200, layout('Add host', newHostPage(session.csrf), {path, csrf: session.csrf}));
    if (path === '/discover') return send(res, 200, layout('Discovery', discoverPage(session.csrf), {path, csrf: session.csrf}));
    if (path === '/settings') return send(res, 200, layout('Settings', settingsPage(session.csrf), {path, csrf: session.csrf}));
    const hm = path.match(/^\/host\/(\d+)$/);
    if (hm) {
      const h = hostById(hm[1]);
      if (!h) error(404, 'Host not found');
      return send(res, 200, layout(h.host, hostPage(h, session.csrf), {path, csrf: session.csrf}));
    }
    error(404, 'Page not found');
  } catch (e) {
    const status = e.status || 500;
    if (status === 500) console.error('Request failed:', e);
    send(res, status, layout(status === 404 ? 'Not found' : 'Error',
      `<div class="login"><span class="eyebrow">${status}</span><h1>${status === 404 ? 'Nothing here' : 'Something went wrong'}</h1>
<p class="muted">${esc(status === 500 ? 'Unexpected error. Check the server log.' : e.message)}</p><a class="button" href="/">Back to control center</a></div>`, {path: '/'}));
  }
});

if (process.env.NODE_ENV !== 'test') {
  server.listen(PORT, HOST, () => console.log(`Serverius listening on http://${HOST}:${PORT}  (data: ${storePath})`));
}
