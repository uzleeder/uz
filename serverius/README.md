# Serverius

A domain control center for the domains you own. It keeps an inventory of your
root domains and subdomains, discovers subdomains you forgot about, and checks
each one's DNS, TLS certificate and HTTPS response.

Serverius is a **separate application** from the UzLeeder site. It has its own
server, its own data file and its own port. It does not share the UzLeeder
database, session system or admin login, and nothing in the UzLeeder app links
to it.

**It is read-only.** It never edits DNS, never contacts a registrar API and
holds no provider credentials. It looks, records and warns.

## Run

Requires Node.js 20 or newer. No dependencies to install.

```bash
cd serverius
npm start
```

Open <http://localhost:1111>.

Copy `.env.example` to `.env` to change anything. Defaults: port `1111`, bound
to `127.0.0.1`, data in `./data/serverius.json`.

`npm test` runs the integration suite against a temporary data directory and
makes no network calls. `npm run check` checks syntax.

## What it does

**Inventory** — one record per host: what it is for, registrar, DNS/hosting
provider, registration expiry, whether auto-renew is on, an expected redirect
target and free-form notes. Hostnames are normalised, so pasting
`https://code.example.com/path` stores `code.example.com`.

**Discovery** (`/discover`) finds subdomains of a root domain you own, from two
sources that need no API key and no credentials:

1. **Certificate Transparency** — public certificate logs via crt.sh.
2. **DNS sweep** — resolves ~1,100 built-in labels against your root domain:
   standard infrastructure names (`www`, `api`, `cdn`, `staging`), product and
   education terms (`academy`, `courses`, `lms`), Uzbek and Russian labels
   (`talim`, `kurs`, `darslik`, `dokon`, `yangiliklar`), and brand combinations.
   Add your own in Settings.

   Before trusting a negative result, check that the root has no wildcard DNS:
   if `anything-random.example.com` resolves, every label will appear to exist
   and a sweep tells you nothing.

Anything that resolves is added to the inventory. Discovery only queries the
root domains listed in Settings.

**Checks** (per host, or *Check all*):

- **DNS** — A, AAAA, CNAME, MX, NS, SOA, CAA and TXT, resolved over
  DNS-over-HTTPS with the system resolver as a fallback. The SOA contact is
  surfaced as the **zone operator**, which is how the real DNS provider shows
  up even when the apex points somewhere else entirely. CAA shows which
  certificate authorities are permitted to issue for the name.
- **TLS** — issuer, subject, validity window, days remaining, the names the
  certificate covers, and whether it is actually trusted.
- **HTTPS** — status code, `Server` header and the full redirect chain, up to
  five hops. Headers only; response bodies are never downloaded.

Each check is graded **Healthy**, **Attention** or **Failing**, with the
reasons listed on the dashboard. Attention covers a certificate expiring within
21 days, a registration expiring within 30 days, a 4xx response, a certificate
that does not list the hostname, or a redirect that does not reach the expected
target. Failing covers DNS that does not resolve, an untrusted or expired
certificate, and 5xx responses.

The last 20 checks per host are kept as history.

## Security

- Binds to `127.0.0.1` only. Binding any other interface **requires**
  `SERVERIUS_PASSWORD` of at least 16 characters; the server refuses to start
  otherwise, because this tool makes outbound requests on your behalf.
- Every mutation requires a CSRF token bound to an HttpOnly, SameSite=Strict
  session cookie, plus an origin check.
- Only public DNS hostnames are accepted. IP literals, `localhost`, `.local`,
  `.internal` and anything with a port are rejected, so the tool cannot be
  pointed at internal infrastructure.
- All user-supplied text is HTML-escaped. CSP, anti-framing and `noindex`
  headers are set on every response. Response bodies from probed hosts are
  never stored or rendered.
- The data file is written atomically and is never overwritten if it fails to
  parse.
- `data/` and `.env` are git-ignored: your domain inventory is not committed.

## Known limits

- **Discovery is not exhaustive.** A DNS sweep only finds labels that are in
  the wordlist. If you use unusual names, add them in Settings and run it again.
- **A wildcard certificate hides subdomains from Certificate Transparency.** If
  your domain is served by a `*.example.com` certificate, CT logs will list the
  wildcard and nothing else, and the DNS sweep is the only source that helps.
- crt.sh is a free public service and intermittently returns 502 or times out.
  A failed source is reported per run rather than silently ignored.
- TLS and HTTPS probes need direct outbound access to port 443. Behind an egress
  proxy that allowlists hosts, probes to non-allowed hosts report
  "Proxy refused the connection" rather than a real result. DNS over HTTPS still
  works. `HTTPS_PROXY` is honoured when set.
- Checks run when you ask for them. There is no scheduler, no email or Telegram
  alerting and no history beyond the last 20 checks per host.
- Registration expiry is whatever you type in. There is no WHOIS/RDAP lookup,
  so it is not verified against the registrar.
- Single user by design. No accounts, roles or sign-up.
