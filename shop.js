/*
  Golden Touch Dimension – Cross-page Bookstore, Shopping Cart & Cover/Detail Modals.
  - Book data (prices, descriptions, preview paths) lives in books-data.js (window.GTD_SHOP).
  - Cart items persist across index.html, books.html and programmes.html via localStorage ('gtd-cart-v1').
  - Checkout fields (customer name & delivery location) persist in sessionStorage ('gtd-cart-meta-v1').
  - Injects shared #cart-drawer, #cover-dialog, #book-dialog and #toast on every page so visitors can
    review their cart and checkout on WhatsApp (+234 812 637 6023) from anywhere on the site.
*/
(function () {
  'use strict';

  const SHOP = window.GTD_SHOP || { books: [] };
  const BOOKS = Array.isArray(SHOP.books) ? SHOP.books : [];
  const PHONE = (typeof WHATSAPP_NUMBER !== 'undefined' && WHATSAPP_NUMBER) || '2348126376023';
  const CURRENCY = SHOP.currency || '₦';
  const PRICE_NOTE = SHOP.priceNote || 'Sample price, subject to confirmation.';
  const PLACEHOLDERS = Number.isInteger(SHOP.previewPlaceholders) ? SHOP.previewPlaceholders : 3;
  const STORAGE_KEY = 'gtd-cart-v1';
  const META_KEY = 'gtd-cart-meta-v1';
  const MAX_QTY = 999;

  const byId = {};
  BOOKS.forEach(b => { byId[b.id] = b; });

  const $ = (s, el = document) => el.querySelector(s);
  const $$ = (s, el = document) => Array.from(el.querySelectorAll(s));
  const esc = s => String(s == null ? '' : s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const money = n => CURRENCY + Math.round(Number(n) || 0).toLocaleString('en-NG');
  const label = b => b.title + ' (' + b.grade + ')';
  const clamp = (q, max) => { q = Math.floor(Number(q)); return Number.isFinite(q) ? Math.min(Math.max(q, 0), max) : 0; };
  const waUrl = text => 'https://wa.me/' + PHONE + '?text=' + encodeURIComponent(text);
  const waIcon = () => window.GTD_WA_SVG || '';

  const ICON = {
    zoom: '<svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true"><circle cx="11" cy="11" r="7"/><path d="m20 20-4-4M11 8v6M8 11h6"/></svg>',
    page: '<svg viewBox="0 0 24 24" width="30" height="30" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M14 3H6a1 1 0 0 0-1 1v16a1 1 0 0 0 1 1h12a1 1 0 0 0 1-1V8z"/><path d="M14 3v5h5M9 13h6M9 17h4"/></svg>'
  };

  /* ---------- Ensure shared cart & book dialogs exist on every page ---------- */
  function ensureOverlays() {
    if (!$('#cover-dialog')) {
      document.body.insertAdjacentHTML('beforeend', `
        <dialog id="cover-dialog" class="cover-dialog" aria-labelledby="cover-dialog-title">
          <div class="dialog-inner">
            <button class="dialog-close" type="button" data-close aria-label="Close enlarged image">×</button>
            <img id="cover-dialog-img" alt="">
            <p id="cover-dialog-title" class="cover-caption"></p>
          </div>
        </dialog>`);
    }
    if (!$('#book-dialog')) {
      document.body.insertAdjacentHTML('beforeend', `
        <dialog id="book-dialog" class="book-dialog" aria-labelledby="book-dialog-title">
          <div class="dialog-inner">
            <button class="dialog-close" type="button" data-close aria-label="Close book details">×</button>
            <div id="book-dialog-body"></div>
          </div>
        </dialog>`);
    }
    if (!$('#cart-drawer')) {
      document.body.insertAdjacentHTML('beforeend', `
        <dialog id="cart-drawer" class="cart-drawer" aria-labelledby="cart-title">
          <div class="cart-panel">
            <div class="cart-head">
              <h2 id="cart-title" tabindex="-1">Your cart <span id="cart-head-count"></span></h2>
              <button class="dialog-close" type="button" data-close aria-label="Close cart">×</button>
            </div>
            <div class="cart-body">
              <ul id="cart-items" class="cart-items"></ul>
              <div id="cart-empty" class="cart-empty">
                <p>Your cart is empty.</p>
                <a class="button outline" href="books.html">Browse Bookstore</a>
              </div>
            </div>
            <div id="cart-foot" class="cart-foot" hidden>
              <div class="cart-subtotal"><span>Estimated subtotal</span><strong id="cart-subtotal">₦0</strong></div>
              <p class="cart-note">Sample prices, subject to confirmation. GTD will confirm the final price, availability and delivery on WhatsApp. No payment is taken online.</p>
              <div class="cart-fields">
                <label for="cart-name">Your name (optional)<input id="cart-name" type="text" autocomplete="name" maxlength="120"></label>
                <label for="cart-location">Delivery location (optional)<input id="cart-location" type="text" maxlength="160"></label>
              </div>
              <a id="cart-checkout" class="button whatsapp" href="#" target="_blank" rel="noopener noreferrer">${waIcon()} Checkout on WhatsApp</a>
              <div class="cart-secondary-actions">
                <button type="button" class="link-button" data-open-modal="bulk-order">Ordering for a school?</button>
                <button id="cart-clear" class="link-button cart-clear" type="button">Clear cart</button>
              </div>
            </div>
          </div>
        </dialog>`);
    }
    if (!$('#toast')) {
      document.body.insertAdjacentHTML('beforeend', '<div id="toast" class="toast" role="status" aria-live="polite"></div>');
    }
  }
  ensureOverlays();

  /* ---------- Cart state (persisted in localStorage) ---------- */
  function loadCart() {
    try {
      const raw = JSON.parse(localStorage.getItem(STORAGE_KEY) || '{}');
      const out = {};
      if (raw && typeof raw === 'object') {
        Object.keys(raw).forEach(id => { const q = clamp(raw[id], MAX_QTY); if (byId[id] && q > 0) out[id] = q; });
      }
      return out;
    } catch (e) { return {}; }
  }
  let cart = loadCart();
  function saveCart() { try { localStorage.setItem(STORAGE_KEY, JSON.stringify(cart)); } catch (e) { /* ignore */ } }
  const cartItems = () => BOOKS.filter(b => cart[b.id]).map(b => ({ book: b, qty: cart[b.id] }));
  const cartCount = () => cartItems().reduce((s, i) => s + i.qty, 0);
  const cartTotal = () => cartItems().reduce((s, i) => s + i.qty * i.book.price, 0);

  function setQty(id, q) {
    if (!byId[id]) return;
    q = clamp(q, MAX_QTY);
    if (q > 0) cart[id] = q; else delete cart[id];
    saveCart();
    renderCart();
  }
  function addToCart(id) { setQty(id, (cart[id] || 0) + 1); bumpCount(); }

  /* ---------- Preserve checkout meta (name & delivery location) ---------- */
  function loadMeta() {
    try { return JSON.parse(sessionStorage.getItem(META_KEY) || '{}') || {}; } catch (e) { return {}; }
  }
  function saveMeta() {
    try {
      sessionStorage.setItem(META_KEY, JSON.stringify({
        name: ($('#cart-name') || {}).value || '',
        location: ($('#cart-location') || {}).value || ''
      }));
    } catch (e) { /* ignore */ }
  }
  const initialMeta = loadMeta();
  if ($('#cart-name') && initialMeta.name) $('#cart-name').value = initialMeta.name;
  if ($('#cart-location') && initialMeta.location) $('#cart-location').value = initialMeta.location;

  const cardImg = b => b.mockup || b.cover;
  const flatCover = b => b.cover || b.mockup;

  /* ---------- Catalogue & Grade Filters (on books.html) ---------- */
  const list = $('#books-list');
  const filterBar = $('#books-filters');
  let activeGrade = 'all';

  function renderFilters() {
    if (!filterBar || !BOOKS.length) return;
    const pills = [{ id: 'all', text: `All editions (${BOOKS.length})` }]
      .concat(BOOKS.map(b => ({ id: b.id, text: b.shortGrade || b.grade })));
    filterBar.innerHTML = pills.map(p => `
      <button type="button" class="cred-filter-btn${activeGrade === p.id ? ' active' : ''}" data-book-filter="${esc(p.id)}" aria-pressed="${activeGrade === p.id}">
        ${esc(p.text)}
      </button>`).join('');
  }

  function renderCatalogue() {
    if (!list || !BOOKS.length) return;
    const empty = $('#books-empty');
    if (empty) empty.hidden = true;
    const visible = activeGrade === 'all' ? BOOKS : BOOKS.filter(b => b.id === activeGrade);
    list.innerHTML = visible.map(b => `
      <article class="book-item" data-book-id="${esc(b.id)}">
        <button class="book-cover" type="button" data-zoom="${esc(b.id)}" aria-label="Enlarge cover: ${esc(label(b))}">
          <img src="${esc(cardImg(b))}" alt="${esc(b.title)} — ${esc(b.grade)} 3D book mockup" loading="lazy" decoding="async" width="900" height="1080">
          <span class="zoom-hint">${ICON.zoom}</span>
        </button>
        <div class="book-body">
          <p class="grade">${esc(b.grade)}</p>
          <h3>${esc(b.title)}</h3>
          <p class="book-author">by ${esc(b.author)}</p>
          <p class="book-price"><strong>${money(b.price)}</strong><span class="sample-badge">Sample price</span></p>
          <div class="book-actions">
            <button class="button outline" type="button" data-details="${esc(b.id)}" aria-label="View details: ${esc(label(b))}">View details</button>
            <button class="button primary" type="button" data-add="${esc(b.id)}" aria-label="Add ${esc(label(b))} to cart">Add to cart</button>
          </div>
        </div>
      </article>`).join('');
  }

  if (list && BOOKS.length) {
    renderFilters();
    renderCatalogue();
  }

  /* ---------- Dialog helpers with focus restoration ---------- */
  const coverDialog = $('#cover-dialog');
  const bookDialog = $('#book-dialog');
  const cartDrawer = $('#cart-drawer');
  let lastTrigger = null;

  function openDialog(d, trigger) {
    if (!d || d.open) return;
    if (trigger) lastTrigger = trigger;
    if (typeof d.showModal === 'function') d.showModal(); else d.setAttribute('open', '');
  }
  function closeDialog(d) {
    if (!d || !d.open) return;
    if (typeof d.close === 'function') d.close(); else d.removeAttribute('open');
  }
  [coverDialog, bookDialog, cartDrawer].forEach(d => {
    if (!d) return;
    d.addEventListener('click', e => {
      if (e.target === d || e.target.closest('[data-close]')) closeDialog(d);
    });
    d.addEventListener('close', () => {
      if (lastTrigger && document.contains(lastTrigger) && !document.querySelector('dialog[open]')) {
        try { lastTrigger.focus({ preventScroll: true }); } catch (e) { /* ignore */ }
      }
    });
  });

  function openZoom(src, title, trigger) {
    const img = $('#cover-dialog-img');
    img.src = src; img.alt = title;
    $('#cover-dialog-title').textContent = title;
    openDialog(coverDialog, trigger);
  }

  function detailHTML(b) {
    const specs = Object.assign({ Title: b.title, Author: b.author, 'Grade level': b.grade }, b.details || {});
    const specRows = Object.keys(specs).map(k => {
      const v = specs[k];
      const tbc = /^to be confirmed$/i.test(String(v));
      return `<div><dt>${esc(k)}</dt><dd${tbc ? ' class="tbc"' : ''}>${esc(v)}</dd></div>`;
    }).join('');
    const previews = Array.isArray(b.previews) ? b.previews.filter(Boolean) : [];
    const previewBody = previews.length
      ? `<div class="preview-grid">${previews.map((src, i) => `<button type="button" class="preview-page" data-zoom-src="${esc(src)}" data-zoom-title="${esc(label(b))} — sample page ${i + 1}" aria-label="Enlarge sample page ${i + 1}"><img src="${esc(src)}" alt="${esc(label(b))}, sample page ${i + 1}" loading="lazy"></button>`).join('')}</div>`
      : `<p class="preview-note"><strong>Temporary placeholders.</strong> Interior sample pages have not yet been supplied by the author. The frames below are placeholders only and are not pages from the book.</p>
         <div class="preview-grid">${Array.from({ length: PLACEHOLDERS }, (_, i) => `
           <div class="preview-placeholder" role="img" aria-label="Placeholder for sample page ${i + 1}. Not an actual book page.">
             <span class="ph-badge" aria-hidden="true">Placeholder</span>
             <span class="ph-icon" aria-hidden="true">${ICON.page}</span>
             <span class="ph-text" aria-hidden="true">Sample page ${i + 1}</span>
             <small aria-hidden="true">Awaiting author's pages</small>
           </div>`).join('')}</div>`;
    return `
      <div class="book-detail">
        <div class="bd-media">
          <button class="book-cover bd-cover" type="button" data-zoom="${esc(b.id)}" aria-label="Enlarge cover: ${esc(label(b))}">
            <img src="${esc(cardImg(b))}" alt="${esc(b.title)} — ${esc(b.grade)} book" width="900" height="1080">
            <span class="zoom-hint">${ICON.zoom}</span>
          </button>
        </div>
        <div class="bd-info">
          <p class="eyebrow">${esc(b.grade)}</p>
          <h2 id="book-dialog-title" class="bd-title">${esc(b.title)}</h2>
          <p class="bd-author">by ${esc(b.author)}</p>
          <p class="bd-price"><strong>${money(b.price)}</strong><span class="sample-badge">Sample price</span></p>
          <p class="bd-price-note">${esc(PRICE_NOTE)}</p>
          <p class="bd-desc">${esc(b.description || '')}</p>
          <dl class="bd-specs">${specRows}</dl>
          <div class="bd-actions">
            <button class="button primary" type="button" data-add="${esc(b.id)}">Add to cart</button>
            <a class="button whatsapp" href="${esc(waUrl('Hello Golden Touch Dimension, I am interested in ' + label(b) + '.'))}" target="_blank" rel="noopener noreferrer">${waIcon()} Ask on WhatsApp</a>
          </div>
          <p class="bd-status" role="status" aria-live="polite"></p>
        </div>
        <section class="bd-preview" aria-labelledby="bd-preview-title">
          <h3 id="bd-preview-title">Sample preview</h3>
          ${previewBody}
        </section>
      </div>`;
  }

  function openDetails(id, trigger) {
    const b = byId[id];
    if (!b || !bookDialog) return;
    $('#book-dialog-body').innerHTML = detailHTML(b);
    bookDialog.dataset.book = id;
    openDialog(bookDialog, trigger);
    bookDialog.scrollTop = 0;
    renderDetailStatus(false);
  }
  function renderDetailStatus(justAdded) {
    if (!bookDialog) return;
    const id = bookDialog.dataset.book;
    const el = $('.bd-status', bookDialog);
    if (!el || !id) return;
    const q = cart[id] || 0;
    el.innerHTML = q ? `${justAdded ? 'Added to cart. ' : ''}${q} in your cart. <button type="button" class="link-button" data-open-cart>View cart</button>` : '';
  }

  function openCart(trigger) {
    closeDialog(bookDialog);
    closeDialog(coverDialog);
    hideToast();
    renderCart();
    openDialog(cartDrawer, trigger);
  }

  /* ---------- Toast ---------- */
  const toastEl = $('#toast');
  let toastTimer;
  function toast(msg) {
    if (!toastEl) return;
    toastEl.innerHTML = `<span>${esc(msg)}</span><button type="button" data-open-cart>View cart (${cartCount()})</button>`;
    toastEl.classList.add('show');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(hideToast, 4000);
  }
  function hideToast() { if (toastEl) toastEl.classList.remove('show'); }
  function bumpCount() {
    $$('.cart-count').forEach(el => { el.classList.remove('bump'); void el.offsetWidth; el.classList.add('bump'); });
  }
  function flashAdded(btn) {
    if (btn.dataset.busy) return;
    btn.dataset.busy = '1';
    const original = btn.textContent;
    btn.textContent = 'Added ✓';
    btn.classList.add('added');
    setTimeout(() => { btn.textContent = original; btn.classList.remove('added'); delete btn.dataset.busy; }, 1400);
  }

  /* ---------- Global click delegation ---------- */
  document.addEventListener('click', e => {
    // If "Browse Bookstore" is clicked inside cart while already on books.html, just close the drawer.
    const browse = e.target.closest('#cart-empty a[href="books.html"]');
    if (browse && (window.location.pathname.toLowerCase().endsWith('books.html'))) {
      e.preventDefault();
      closeDialog(cartDrawer);
      const sec = $('#books');
      if (sec) sec.scrollIntoView({ behavior: 'smooth' });
      return;
    }

    const filterBtn = e.target.closest('[data-book-filter]');
    if (filterBtn) {
      activeGrade = filterBtn.dataset.bookFilter;
      renderFilters();
      renderCatalogue();
      return;
    }

    const t = e.target.closest('[data-add],[data-details],[data-zoom],[data-zoom-src],[data-open-cart]');
    if (!t) return;
    if (t.hasAttribute('data-add')) {
      const id = t.dataset.add;
      const b = byId[id];
      if (!b) return;
      addToCart(id);
      if (t.closest('#book-dialog')) renderDetailStatus(true);
      else { flashAdded(t); toast(b.grade + ' added to cart'); }
    } else if (t.hasAttribute('data-details')) {
      openDetails(t.dataset.details, t);
    } else if (t.hasAttribute('data-zoom')) {
      const b = byId[t.dataset.zoom];
      if (b) openZoom(flatCover(b), label(b) + ' — cover', t);
    } else if (t.hasAttribute('data-zoom-src')) {
      openZoom(t.dataset.zoomSrc, t.dataset.zoomTitle || 'Sample page', t);
    } else if (t.hasAttribute('data-open-cart')) {
      e.preventDefault();
      openCart(t);
    }
  });

  /* ---------- Cart drawer rendering ---------- */
  const cartList = $('#cart-items');
  function itemHTML(i) {
    const b = i.book, id = esc(b.id), name = esc(label(b));
    return `
      <li class="cart-item">
        <img src="${esc(cardImg(b))}" alt="" width="56" height="67" loading="lazy">
        <div class="ci-main">
          <p class="ci-title">${esc(b.title)}</p>
          <p class="ci-meta">${esc(b.grade)} · ${money(b.price)} each</p>
          <div class="qty" role="group" aria-label="Quantity for ${name}">
            <button type="button" class="qty-btn" data-action="dec" data-id="${id}" aria-label="Decrease quantity of ${name}"${i.qty <= 1 ? ' disabled' : ''}>−</button>
            <input type="number" class="qty-input" data-action="set" data-id="${id}" min="1" max="${MAX_QTY}" step="1" inputmode="numeric" value="${i.qty}" aria-label="Quantity of ${name}">
            <button type="button" class="qty-btn" data-action="inc" data-id="${id}" aria-label="Increase quantity of ${name}"${i.qty >= MAX_QTY ? ' disabled' : ''}>+</button>
          </div>
        </div>
        <div class="ci-side">
          <strong class="ci-line">${money(i.qty * b.price)}</strong>
          <button type="button" class="ci-remove" data-action="remove" data-id="${id}">Remove<span class="sr-only"> ${name}</span></button>
        </div>
      </li>`;
  }

  function cartMessage() {
    const items = cartItems();
    const name = ($('#cart-name') || {}).value || '';
    const loc = ($('#cart-location') || {}).value || '';
    const lines = ['Hello Golden Touch Dimension, I would like to order the following books:', ''];
    items.forEach((i, n) => lines.push(`${n + 1}. ${i.book.title} – ${i.book.grade} × ${i.qty} = ${money(i.qty * i.book.price)}`));
    lines.push('', `Total copies: ${cartCount()}`, `Estimated total: ${money(cartTotal())} (sample prices)`);
    if (name.trim() || loc.trim()) lines.push('');
    if (name.trim()) lines.push(`Name: ${name.trim()}`);
    if (loc.trim()) lines.push(`Delivery location: ${loc.trim()}`);
    lines.push('', 'Please confirm the final prices, availability and delivery. Thank you.');
    return lines.join('\n');
  }

  function updateCheckout() {
    const a = $('#cart-checkout');
    if (a) a.href = cartItems().length ? waUrl(cartMessage()) : '#';
  }

  function renderCart() {
    const n = cartCount();
    const items = cartItems();
    $$('.cart-count').forEach(el => { el.textContent = n > 99 ? '99+' : String(n); el.classList.toggle('has-items', n > 0); });
    $$('.cart-toggle').forEach(el => el.setAttribute('aria-label', `Open cart, ${n} ${n === 1 ? 'item' : 'items'}`));
    const headCount = $('#cart-head-count');
    if (headCount) headCount.textContent = n ? `(${n})` : '';
    if (!cartList) return;

    const active = document.activeElement;
    const key = active && cartList.contains(active) ? { action: active.dataset.action, id: active.dataset.id } : null;
    cartList.innerHTML = items.map(itemHTML).join('');
    $('#cart-empty').hidden = items.length > 0;
    $('#cart-foot').hidden = items.length === 0;
    $('#cart-subtotal').textContent = money(cartTotal());
    updateCheckout();
    if (key) {
      let el = cartList.querySelector(`[data-action="${key.action}"][data-id="${key.id}"]`);
      if (!el || el.disabled) el = cartList.querySelector(`[data-id="${key.id}"]:not(:disabled)`);
      (el || $('#cart-title')).focus();
    }
  }

  if (cartList) {
    cartList.addEventListener('click', e => {
      const b = e.target.closest('button[data-action]');
      if (!b) return;
      const id = b.dataset.id, q = cart[id] || 0;
      if (b.dataset.action === 'inc') setQty(id, q + 1);
      else if (b.dataset.action === 'dec') setQty(id, Math.max(1, q - 1));
      else if (b.dataset.action === 'remove') setQty(id, 0);
    });
    cartList.addEventListener('change', e => {
      const input = e.target.closest('input[data-action="set"]');
      if (input) setQty(input.dataset.id, Math.max(1, clamp(input.value, MAX_QTY)));
    });
  }
  ['#cart-name', '#cart-location'].forEach(s => {
    const el = $(s);
    if (el) el.addEventListener('input', () => { saveMeta(); updateCheckout(); });
  });
  const clearBtn = $('#cart-clear');
  if (clearBtn) clearBtn.addEventListener('click', () => {
    if (window.confirm('Remove all books from your cart?')) { cart = {}; saveCart(); renderCart(); $('#cart-title').focus(); }
  });
  const checkout = $('#cart-checkout');
  if (checkout) checkout.addEventListener('click', e => { if (!cartItems().length) e.preventDefault(); else updateCheckout(); });

  window.addEventListener('storage', e => { if (e.key === STORAGE_KEY) { cart = loadCart(); renderCart(); } });
  window.addEventListener('pageshow', () => { cart = loadCart(); renderCart(); });

  // Expose cart snapshot helper so the School Bulk Order modal can copy cart quantities.
  window.GTD_CART_API = {
    getMap: () => Object.assign({}, cart),
    hasItems: () => cartItems().length > 0,
    closeCart: () => closeDialog(cartDrawer)
  };

  renderCart();
})();
