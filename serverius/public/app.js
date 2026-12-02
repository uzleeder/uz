// Progressive enhancement only: the app works with JavaScript disabled.
// Long-running buttons (discovery, check-all) get a pending state so a slow
// sweep does not look like a hung page.
for (const form of document.querySelectorAll('form[action="/discover"], form[action="/check-all"], form[action$="/check"]')) {
  form.addEventListener('submit', () => {
    const button = form.querySelector('button');
    if (!button || button.disabled) return;
    button.dataset.label = button.textContent;
    button.textContent = form.getAttribute('action') === '/discover' ? 'Discovering…' : 'Checking…';
    button.disabled = true;
    // Re-enable if the browser restores the page from cache.
    window.addEventListener('pageshow', () => { button.disabled = false; button.textContent = button.dataset.label; }, {once: true});
  });
}
const confirmField = document.querySelector('input[name="confirm"]');
if (confirmField) {
  const form = confirmField.closest('form');
  form.addEventListener('submit', event => {
    if (confirmField.value !== 'DELETE') { event.preventDefault(); confirmField.focus(); }
  });
}
