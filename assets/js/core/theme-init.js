(function () {
  let stored;
  try {
    stored = localStorage.getItem('kodingu.theme');
  } catch (error) {
    stored = null;
  }

  const storedTheme = stored === 'light' || stored === 'dark' ? stored : null;
  const systemTheme =
    window.matchMedia?.('(prefers-color-scheme: dark)').matches === true ? 'dark' : 'light';
  const theme = storedTheme || systemTheme;

  document.documentElement.dataset.theme = theme;
  const scheme = document.querySelector('meta[name="color-scheme"]');
  if (scheme) scheme.content = storedTheme || 'light dark';

  document.querySelectorAll('meta[name="theme-color"]').forEach((meta) => {
    let activeTheme = theme;
    if (!storedTheme) {
      const media = meta.getAttribute('media') || '';
      activeTheme = media.includes('dark') ? 'dark' : 'light';
    }
    meta.content = activeTheme === 'dark' ? '#181918' : '#F8F7F4';
  });

  // Reading pages only load this script, so skip-link focus lives here too.
  const focusMain = () => {
    document.querySelector('#main')?.focus({ preventScroll: true });
  };
  document.addEventListener('click', (event) => {
    const link = event.target instanceof Element ? event.target.closest('.skip-link') : null;
    if (link?.getAttribute('href') === '#main') {
      window.requestAnimationFrame(focusMain);
    }
  });
  if (window.location.hash === '#main') {
    document.addEventListener('DOMContentLoaded', focusMain, { once: true });
  }

  // Static reading pages only load this script, so registration lives here.
  const local = ['localhost', '127.0.0.1'].includes(window.location.hostname);
  if ('serviceWorker' in navigator && (window.location.protocol === 'https:' || local)) {
    window.addEventListener('load', () => {
      navigator.serviceWorker
        .register('/sw.js')
        .then((registration) => {
          // Keep an empty live region mounted before announcing a waiting
          // update. Never move focus, reload, or force worker activation.
          const notice = document.createElement('div');
          notice.className = 'shell';
          notice.id = 'worker-update-status';
          notice.setAttribute('role', 'status');
          notice.setAttribute('aria-live', 'polite');
          notice.setAttribute('aria-atomic', 'true');
          const header = document.querySelector('.site-header');
          if (header) header.after(notice);
          else document.body.prepend(notice);
          const announce = () => {
            const text = registration.waiting && navigator.serviceWorker.controller
              ? 'A Kodingu update is ready. Save your work, close all Kodingu tabs, then reopen the site.'
              : '';
            if (notice.textContent !== text) notice.textContent = text;
          };
          const watch = () => {
            registration.installing?.addEventListener('statechange', announce);
            announce();
          };
          registration.addEventListener('updatefound', watch);
          navigator.serviceWorker.addEventListener('controllerchange', announce);
          window.addEventListener('pageshow', announce);
          window.addEventListener('focus', announce);
          watch();
          const cachePage = () => navigator.serviceWorker.controller?.postMessage({
            type: 'cache-page', url: window.location.href
          });
          navigator.serviceWorker.addEventListener('controllerchange', cachePage);
          navigator.serviceWorker.ready.then(cachePage).catch(() => {});
          cachePage();
        })
        .catch((error) => {
          // Offline support is optional; the page still works online.
          console.warn('Kodingu: the offline worker did not register.', error);
        });
    });
  }
})();
