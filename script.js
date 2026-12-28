// Shared configuration, mobile navigation, active link state and footer year across all GTD pages.
const WHATSAPP_NUMBER = '2348126376023';
const WHATSAPP_SVG = '<svg viewBox="0 0 24 24" width="24" height="24" fill="currentColor" aria-hidden="true"><path d="M17.47 14.38c-.3-.15-1.77-.87-2.04-.97-.27-.1-.47-.15-.67.15-.2.3-.77.97-.94 1.17-.17.2-.35.22-.65.07-.3-.15-1.27-.47-2.42-1.49-.9-.8-1.5-1.78-1.67-2.08-.17-.3-.02-.46.13-.61.13-.13.3-.35.45-.52.15-.17.2-.3.3-.5.1-.2.05-.37-.02-.52-.08-.15-.67-1.62-.92-2.22-.24-.58-.49-.5-.67-.51l-.57-.01c-.2 0-.52.08-.8.37-.27.3-1.05 1.03-1.05 2.5 0 1.48 1.08 2.9 1.23 3.1.15.2 2.12 3.24 5.14 4.55.72.31 1.28.5 1.72.64.72.23 1.38.2 1.9.12.58-.09 1.77-.72 2.02-1.42.25-.7.25-1.3.17-1.42-.07-.13-.27-.2-.57-.35ZM12 2C6.48 2 2 6.48 2 12c0 1.76.46 3.47 1.32 4.98L2 22l5.16-1.36A9.97 9.97 0 0 0 12 22c5.52 0 10-4.48 10-10S17.52 2 12 2Zm0 18.25c-1.6 0-3.15-.46-4.48-1.32l-.32-.2-3.05.8.82-2.98-.21-.34A8.24 8.24 0 0 1 3.75 12a8.25 8.25 0 1 1 8.25 8.25Z"/></svg>';
window.GTD_WA_SVG = WHATSAPP_SVG;

(function () {
  'use strict';

  const menu = document.querySelector('.menu');
  const nav = document.querySelector('#site-nav');

  function closeMenu() {
    if (!nav || !menu) return;
    nav.classList.remove('open');
    menu.setAttribute('aria-expanded', 'false');
    menu.setAttribute('aria-label', 'Open navigation');
  }

  if (menu && nav) {
    menu.addEventListener('click', () => {
      const isOpen = nav.classList.toggle('open');
      menu.setAttribute('aria-expanded', String(isOpen));
      menu.setAttribute('aria-label', isOpen ? 'Close navigation' : 'Open navigation');
    });
    nav.querySelectorAll('a, button').forEach(el => el.addEventListener('click', closeMenu));
    document.addEventListener('keydown', e => {
      if (e.key === 'Escape' && nav.classList.contains('open')) {
        closeMenu();
        menu.focus();
      }
    });
  }

  // Ensure active page navigation link carries aria-current="page" and .active class.
  if (nav) {
    const rawFile = (window.location.pathname.split('/').pop() || 'index.html').toLowerCase();
    const currentFile = rawFile === '' ? 'index.html' : rawFile;
    nav.querySelectorAll('a[href]').forEach(a => {
      const target = a.getAttribute('href').split('#')[0].split('?')[0].toLowerCase();
      if (target === currentFile) {
        a.classList.add('active');
        a.setAttribute('aria-current', 'page');
      }
    });
  }

  document.querySelectorAll('[data-wa-icon]').forEach(el => {
    el.outerHTML = WHATSAPP_SVG;
  });

  const yearEl = document.querySelector('#year');
  if (yearEl) yearEl.textContent = String(new Date().getFullYear());
})();
