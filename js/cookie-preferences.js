(() => {
  const storageKey = 'b2k_facebook_consent_v1';
  const frame = document.querySelector('[data-facebook-src]');
  const placeholder = document.querySelector('[data-facebook-placeholder]');
  const settings = document.querySelectorAll('[data-cookie-settings]');
  const banner = document.createElement('section');
  banner.className = 'cookie-banner';
  banner.hidden = true;
  banner.setAttribute('aria-labelledby', 'cookie-banner-title');
  banner.innerHTML = `
    <h2 id="cookie-banner-title" tabindex="-1">Preferenze cookie</h2>
    <p>Se attivi il riquadro Facebook, Meta riceve dati di navigazione e può usare cookie o altri strumenti di tracciamento. Puoi cambiare scelta in fondo a ogni pagina.</p>
    <a href="./privacy.html#cookie">Informativa sui cookie</a>
    <div class="cookie-actions">
      <button type="button" value="denied">Rifiuta</button>
      <button type="button" value="allowed">Consenti Facebook</button>
    </div>
  `;
  document.body.append(banner);

  let choice;
  let opener;
  try {
    choice = localStorage.getItem(storageKey);
  } catch {
    // The preference still works on this page if browser storage is blocked.
  }

  function updateFacebook() {
    if (!frame) return;
    const allowed = choice === 'allowed';
    placeholder.hidden = allowed;
    frame.hidden = !allowed;
    if (allowed && !frame.hasAttribute('src')) {
      const url = new URL(frame.dataset.facebookSrc);
      const width = Math.min(500, frame.parentElement.clientWidth || 500);
      url.searchParams.set('width', width);
      frame.src = url.href;
    } else if (!allowed) {
      frame.removeAttribute('src');
    }
  }

  for (const button of settings) {
    button.hidden = false;
    button.addEventListener('click', () => {
      opener = button;
      banner.hidden = false;
      banner.querySelector('h2').focus();
    });
  }

  for (const button of banner.querySelectorAll('button')) {
    button.addEventListener('click', () => {
      choice = button.value;
      try {
        localStorage.setItem(storageKey, choice);
      } catch {
        // Keep the choice in memory for the current page.
      }
      updateFacebook();
      banner.hidden = true;
      const focusTarget = opener?.closest('[hidden]') ? settings[settings.length - 1] : opener;
      (focusTarget ?? settings[settings.length - 1])?.focus({ preventScroll: true });
    });
  }

  window.addEventListener('storage', (event) => {
    if (event.key !== storageKey && event.key !== null) return;
    choice = event.newValue;
    updateFacebook();
    banner.hidden = choice === 'allowed' || choice === 'denied';
  });

  updateFacebook();
  banner.hidden = choice === 'allowed' || choice === 'denied';
})();
