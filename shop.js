/*
  Golden Touch Dimension – book catalogue, cart, school bulk orders and WhatsApp checkout.
  Book data (prices, descriptions, preview paths) lives in books-data.js.
  No online payment is taken: orders are sent to WhatsApp for confirmation.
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
  const MAX_QTY = 999;
  const MAX_BULK = 99999;

  const byId = {};
  BOOKS.forEach(b => { byId[b.id] = b; });

  const $ = (s, el = document) => el.querySelector(s);
  const $$ = (s, el = document) => Array.from(el.querySelectorAll(s));
  const esc = s => String(s == null ? '' : s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const money = n => CURRENCY + Math.round(Number(n) || 0).toLocaleString('en-NG');
  const label = b => b.title + ' (' + b.grade + ')';
  const clamp = (q, max) => { q = Math.floor(Number(q)); return Number.isFinite(q) ? Math.min(Math.max(q, 0), max) : 0; };
  const waUrl = text => 'https://wa.me/' + PHONE + '?text=' + encodeURIComponent(text);
  const waIconEl = $('.whatsapp-contact svg');
  const waIcon = () => (waIconEl ? waIconEl.outerHTML : '');

  const ICON = {
    zoom: '<svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true"><circle cx="11" cy="11" r="7"/><path d="m20 20-4-4M11 8v6M8 11h6"/></svg>',
    page: '<svg viewBox="0 0 24 24" width="30" height="30" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M14 3H6a1 1 0 0 0-1 1v16a1 1 0 0 0 1 1h12a1 1 0 0 0 1-1V8z"/><path d="M14 3v5h5M9 13h6M9 17h4"/></svg>'
  };

  function openWhatsApp(url) {
    const w = window.open(url, '_blank');
    if (w) { try { w.opener = null; } catch (e) { /* ignore */ } } else { window.location.href = url; }
  }

  // Insert the shared WhatsApp icon wherever the markup asks for it.
  $$('[data-wa-icon]').forEach(el => { el.outerHTML = waIcon(); });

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
  function saveCart() { try { localStorage.setItem(STORAGE_KEY, JSON.stringify(cart)); } catch (e) { /* storage unavailable */ } }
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

  /* ---------- Catalogue ---------- */
  const list = $('#books-list');
  if (list && BOOKS.length) {
    const empty = $('#books-empty');
    if (empty) empty.hidden = true;
    list.innerHTML = BOOKS.map(b => `
      <article class="book-item">
        <button class="book-cover" type="button" data-zoom="${esc(b.id)}" aria-label="Enlarge cover: ${esc(label(b))}">
          <img src="${esc(b.cover)}" alt="${esc(b.title)} — ${esc(b.grade)} cover" loading="lazy" decoding="async" width="300" height="400">
          <span class="zoom-hint">${ICON.zoom}</span>
        </button>
        <p class="grade">${esc(b.grade)}</p>
        <h3>${esc(b.title)}</h3>
        <p class="book-author">by ${esc(b.author)}</p>
        <p class="book-price"><strong>${money(b.price)}</strong><span class="sample-badge">Sample price</span></p>
        <div class="book-actions">
          <button class="button outline" type="button" data-details="${esc(b.id)}" aria-label="View details: ${esc(label(b))}">View details</button>
          <button class="button primary" type="button" data-add="${esc(b.id)}" aria-label="Add ${esc(label(b))} to cart">Add to cart</button>
        </div>
      </article>`).join('');
  }

  /* ---------- Dialogs ---------- */
  const coverDialog = $('#cover-dialog');
  const bookDialog = $('#book-dialog');
  const cartDrawer = $('#cart-drawer');
  function openDialog(d) {
    if (!d || d.open) return;
    if (typeof d.showModal === 'function') d.showModal(); else d.setAttribute('open', '');
  }
  function closeDialog(d) { if (d && d.open) { if (typeof d.close === 'function') d.close(); else d.removeAttribute('open'); } }
  $$('dialog').forEach(d => d.addEventListener('click', e => {
    if (e.target === d || e.target.closest('[data-close]')) closeDialog(d);
  }));

  function openZoom(src, title) {
    const img = $('#cover-dialog-img');
    img.src = src; img.alt = title;
    $('#cover-dialog-title').textContent = title;
    openDialog(coverDialog);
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
            <img src="${esc(b.cover)}" alt="${esc(b.title)} — ${esc(b.grade)} cover" width="300" height="420">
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

  function openDetails(id) {
    const b = byId[id];
    if (!b || !bookDialog) return;
    $('#book-dialog-body').innerHTML = detailHTML(b);
    bookDialog.dataset.book = id;
    openDialog(bookDialog);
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

  function openCart() {
    closeDialog(bookDialog);
    closeDialog(coverDialog);
    hideToast();
    renderCart();
    openDialog(cartDrawer);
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

  /* ---------- Global actions ---------- */
  document.addEventListener('click', e => {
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
      openDetails(t.dataset.details);
    } else if (t.hasAttribute('data-zoom')) {
      const b = byId[t.dataset.zoom];
      if (b) openZoom(b.cover, label(b) + ' — cover');
    } else if (t.hasAttribute('data-zoom-src')) {
      openZoom(t.dataset.zoomSrc, t.dataset.zoomTitle || 'Sample page');
    } else if (t.hasAttribute('data-open-cart')) {
      e.preventDefault();
      openCart();
    }
  });

  /* ---------- Cart drawer ---------- */
  const cartList = $('#cart-items');
  function itemHTML(i) {
    const b = i.book, id = esc(b.id), name = esc(label(b));
    return `
      <li class="cart-item">
        <img src="${esc(b.cover)}" alt="" width="56" height="78" loading="lazy">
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
  ['#cart-name', '#cart-location'].forEach(s => { const el = $(s); if (el) el.addEventListener('input', updateCheckout); });
  const clearBtn = $('#cart-clear');
  if (clearBtn) clearBtn.addEventListener('click', () => {
    if (window.confirm('Remove all books from your cart?')) { cart = {}; saveCart(); renderCart(); $('#cart-title').focus(); }
  });
  const checkout = $('#cart-checkout');
  if (checkout) checkout.addEventListener('click', e => { if (!cartItems().length) e.preventDefault(); else updateCheckout(); });

  // Keep the cart in sync across browser tabs.
  window.addEventListener('storage', e => { if (e.key === STORAGE_KEY) { cart = loadCart(); renderCart(); } });

  /* ---------- School bulk orders ---------- */
  const bulkForm = $('#bulk-form');
  if (bulkForm && BOOKS.length) {
    const rows = $('#bulk-book-list');
    const sameTitle = BOOKS.every(b => b.title === BOOKS[0].title);
    const series = $('#bulk-series');
    if (series && sameTitle) series.textContent = `${BOOKS[0].title} by ${BOOKS[0].author}`;
    rows.innerHTML = BOOKS.map(b => `
      <div class="bulk-row">
        <label for="bulk-qty-${esc(b.id)}"><span>${esc(sameTitle ? b.grade : label(b))}</span><small>${money(b.price)} each · sample price</small></label>
        <input type="number" id="bulk-qty-${esc(b.id)}" data-id="${esc(b.id)}" min="0" max="${MAX_BULK}" step="1" inputmode="numeric" value="0">
        <output id="bulk-line-${esc(b.id)}" for="bulk-qty-${esc(b.id)}" aria-live="off">${money(0)}</output>
      </div>`).join('');

    const qtyInputs = () => $$('input[data-id]', rows);
    const bulkLines = () => qtyInputs().map(i => ({ book: byId[i.dataset.id], qty: clamp(i.value, MAX_BULK) })).filter(l => l.qty > 0);
    const errorEl = $('#bulk-error');
    const successEl = $('#bulk-success');
    function setStatus(type, msg, list) {
      errorEl.hidden = true; successEl.hidden = true;
      if (!type) return;
      const el = type === 'error' ? errorEl : successEl;
      el.innerHTML = esc(msg) + (list && list.length ? `<ul>${list.map(x => `<li>${esc(x)}</li>`).join('')}</ul>` : '');
      el.hidden = false;
    }
    function updateBulk() {
      qtyInputs().forEach(i => {
        const b = byId[i.dataset.id];
        $('#bulk-line-' + b.id).textContent = money(clamp(i.value, MAX_BULK) * b.price);
      });
      const ls = bulkLines();
      $('#bulk-copies').textContent = ls.reduce((s, l) => s + l.qty, 0).toLocaleString('en-NG');
      $('#bulk-total').textContent = money(ls.reduce((s, l) => s + l.qty * l.book.price, 0));
    }
    rows.addEventListener('input', updateBulk);

    $('#bulk-from-cart').addEventListener('click', () => {
      if (!cartItems().length) { setStatus('error', 'Your cart is empty. Add books to your cart first, or enter quantities below.'); return; }
      qtyInputs().forEach(i => { i.value = cart[i.dataset.id] || 0; });
      updateBulk();
      setStatus('success', 'Quantities copied from your cart. You can adjust them before sending.');
    });

    const required = [
      { el: $('#bulk-school'), msg: 'Enter the school name.' },
      { el: $('#bulk-contact'), msg: "Enter the contact person's name." },
      { el: $('#bulk-phone'), msg: 'Enter a valid phone number (7 to 15 digits).', phone: true },
      { el: $('#bulk-location'), msg: 'Enter the school location.' }
    ];
    required.forEach(f => f.el.addEventListener('input', () => {
      if (f.el.getAttribute('aria-invalid') === 'true') f.el.removeAttribute('aria-invalid');
    }));

    function bulkMessage(ls) {
      const v = id => $(id).value.trim();
      const lines = [
        'Hello Golden Touch Dimension, I would like to place a school bulk order.', '',
        `School: ${v('#bulk-school')}`,
        `Contact person: ${v('#bulk-contact')}`,
        `Phone: ${v('#bulk-phone')}`,
        `Location: ${v('#bulk-location')}`, '',
        'Books required:'
      ];
      ls.forEach((l, n) => lines.push(`${n + 1}. ${l.book.title} – ${l.book.grade} × ${l.qty} = ${money(l.qty * l.book.price)}`));
      lines.push('', `Total copies: ${ls.reduce((s, l) => s + l.qty, 0)}`, `Estimated total: ${money(ls.reduce((s, l) => s + l.qty * l.book.price, 0))} (sample prices)`);
      const notes = v('#bulk-notes');
      if (notes) lines.push('', `Additional instructions: ${notes}`);
      lines.push('', 'Please confirm prices, availability and delivery. Thank you.');
      return lines.join('\n');
    }

    bulkForm.addEventListener('submit', e => {
      e.preventDefault();
      const errors = [];
      let firstInvalid = null;
      required.forEach(f => {
        const val = f.el.value.trim();
        let ok = val.length > 0;
        if (ok && f.phone) {
          const digits = val.replace(/\D/g, '');
          ok = /^[+\d\s().-]+$/.test(val) && digits.length >= 7 && digits.length <= 15;
        }
        if (ok) f.el.removeAttribute('aria-invalid'); else { f.el.setAttribute('aria-invalid', 'true'); errors.push(f.msg); firstInvalid = firstInvalid || f.el; }
      });
      const ls = bulkLines();
      if (!ls.length) { errors.push('Enter a quantity for at least one book.'); firstInvalid = firstInvalid || qtyInputs()[0]; }
      if (errors.length) { setStatus('error', 'Please check the following:', errors); firstInvalid.focus(); return; }
      openWhatsApp(waUrl(bulkMessage(ls)));
      setStatus('success', 'WhatsApp has opened with your bulk order. Review the message, then press send.');
    });
    updateBulk();
  }

  renderCart();
})();
