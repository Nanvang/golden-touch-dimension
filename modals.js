/*
  Golden Touch Dimension – Progressive Disclosure Modal Forms (modals.js).
  All six forms remain hidden inside accessible <dialog> modals (centered on desktop/tablet,
  full-screen panel on mobile) until the visitor clicks an action button ([data-open-modal]):
    1. booking          – Class booking request
    2. assessment       – Reading assessment request
    3. partnership      – School partnership proposal request
    4. bulk-order       – School bulk book order & checkout
    5. enquiry          – General enquiry
    6. teacher-training – Planned teacher training registration of interest
  Entered draft fields are preserved on close and across pages in sessionStorage ('gtd-form-drafts-v1').
*/
(function () {
  'use strict';

  const PHONE = (typeof WHATSAPP_NUMBER !== 'undefined' && WHATSAPP_NUMBER) || '2348126376023';
  const SHOP = window.GTD_SHOP || { books: [], currency: '₦' };
  const BOOKS = Array.isArray(SHOP.books) ? SHOP.books : [];
  const CURRENCY = SHOP.currency || '₦';
  const DRAFT_KEY = 'gtd-form-drafts-v1';
  const MAX_BULK = 99999;

  const $ = (s, el = document) => el.querySelector(s);
  const $$ = (s, el = document) => Array.from(el.querySelectorAll(s));
  const esc = s => String(s == null ? '' : s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const money = n => CURRENCY + Math.round(Number(n) || 0).toLocaleString('en-NG');
  const clamp = (q, max) => { q = Math.floor(Number(q)); return Number.isFinite(q) ? Math.min(Math.max(q, 0), max) : 0; };
  const waIcon = () => window.GTD_WA_SVG || '';
  const waUrl = text => 'https://wa.me/' + PHONE + '?text=' + encodeURIComponent(text);

  function openWhatsApp(url) {
    const w = window.open(url, '_blank');
    if (w) { try { w.opener = null; } catch (e) { /* ignore */ } } else { window.location.href = url; }
  }

  function todayISO() {
    const d = new Date();
    return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
  }

  function parseISODate(val) {
    const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(val || '');
    if (!m) return null;
    const y = Number(m[1]), mo = Number(m[2]), day = Number(m[3]);
    const dt = new Date(y, mo - 1, day, 12, 0, 0);
    if (dt.getFullYear() !== y || dt.getMonth() !== mo - 1 || dt.getDate() !== day) return null;
    return dt;
  }

  function formatFriendlyDate(val) {
    const dt = parseISODate(val);
    if (!dt) return val;
    try { return new Intl.DateTimeFormat('en-GB', { weekday: 'long', day: 'numeric', month: 'short', year: 'numeric' }).format(dt); }
    catch (e) { return val; }
  }

  function formatFriendlyTime(val) {
    const m = /^(\d{2}):(\d{2})/.exec(val || '');
    if (!m) return val;
    const h24 = Number(m[1]), mins = m[2];
    if (h24 < 0 || h24 > 23) return val;
    return `${h24 % 12 || 12}:${mins} ${h24 >= 12 ? 'PM' : 'AM'}`;
  }

  function validPhone(val) {
    const s = (val || '').trim();
    const digits = s.replace(/\D/g, '');
    return Boolean(s && /^[+\d\s().-]+$/.test(s) && digits.length >= 7 && digits.length <= 15);
  }

  const GRADE_OPTIONS = `
    <option value="" disabled selected>Select grade</option>
    <option>Pre-Nursery / Early Years</option>
    <option>Reception (Kindergarten)</option>
    <option>Nursery 1</option>
    <option>Nursery 2</option>
    <option>Grade 1</option>
    <option>Grade 2</option>
    <option>Grade 3</option>
    <option>Grade 4</option>
    <option>Grade 5</option>
    <option>Grade 6 / Upper Primary</option>
    <option>Secondary (JSS / SSS)</option>
    <option>Adult learner</option>
    <option>Other / Not yet in school</option>`;

  /* ---------- Inject all 6 progressive-disclosure modal dialogs ---------- */
  function injectModals() {
    if ($('#booking-dialog')) return;
    const minD = todayISO();
    const sameBookTitle = BOOKS.length && BOOKS.every(b => b.title === BOOKS[0].title);
    const bulkRows = BOOKS.map(b => `
      <div class="bulk-row">
        <label for="bulk-qty-${esc(b.id)}"><span>${esc(sameBookTitle ? b.grade : b.title + ' (' + b.grade + ')')}</span><small>${money(b.price)} each · sample price</small></label>
        <input type="number" id="bulk-qty-${esc(b.id)}" name="bulk_${esc(b.id)}" data-id="${esc(b.id)}" min="0" max="${MAX_BULK}" step="1" inputmode="numeric" value="0">
        <output id="bulk-line-${esc(b.id)}" for="bulk-qty-${esc(b.id)}" aria-live="off">${money(0)}</output>
      </div>`).join('');

    document.body.insertAdjacentHTML('beforeend', `
      <!-- 1. Class Booking Modal -->
      <dialog id="booking-dialog" class="form-modal" aria-labelledby="booking-modal-title">
        <div class="modal-shell">
          <div class="modal-head">
            <div><p class="eyebrow">Classes</p><h2 id="booking-modal-title">Book a class</h2></div>
            <button type="button" class="dialog-close" data-close aria-label="Close class booking form">×</button>
          </div>
          <form id="booking-form" class="modal-body" novalidate>
            <p class="modal-note">Format, class type, dates and times are preference requests. GTD will reply on WhatsApp to confirm availability, timetable and fees. No payment is taken online. Bookings for under-18s must be submitted by a parent or guardian.</p>
            <div class="field">
              <label for="booking-programme">Class programme</label>
              <select id="booking-programme" name="programme" required>
                <option value="Phonics & Early Reading" selected>Phonics &amp; Early Reading</option>
                <option value="Diction & Pronunciation">Diction &amp; Pronunciation</option>
                <option value="Learn English">Learn English</option>
              </select>
            </div>
            <div class="field-row">
              <div class="field"><label for="booking-learner">Learner's name</label><input id="booking-learner" name="learner" type="text" required maxlength="100" placeholder="First name is fine"></div>
              <div class="field-split">
                <div class="field"><label for="booking-age">Age (years)</label><input id="booking-age" name="age" type="number" required min="2" max="99" step="1" inputmode="numeric" placeholder="e.g. 6"></div>
                <div class="field"><label for="booking-grade">Current grade</label><select id="booking-grade" name="grade" required>${GRADE_OPTIONS}</select></div>
              </div>
            </div>
            <div class="field-row">
              <div class="field"><label for="booking-parent">Parent or guardian's name</label><input id="booking-parent" name="parent" type="text" required autocomplete="name" maxlength="120" placeholder="Full name (or your own if 18+)"></div>
              <div class="field"><label for="booking-phone">Parent / guardian WhatsApp number</label><input id="booking-phone" name="phone" type="tel" required autocomplete="tel" inputmode="tel" maxlength="24" placeholder="e.g. 0803 000 0000"></div>
            </div>
            <div class="field-row">
              <fieldset class="choice-group" id="format-group"><legend>Preferred format <small>(subject to confirmation)</small></legend><div class="choice-grid">
                <label class="choice-pill"><input type="radio" name="learningFormat" value="Online" required><span><strong>Online</strong><small>Live virtual</small></span></label>
                <label class="choice-pill"><input type="radio" name="learningFormat" value="Physical (in-person)"><span><strong>Physical</strong><small>In-person</small></span></label>
              </div></fieldset>
              <fieldset class="choice-group" id="type-group"><legend>Preferred class type <small>(subject to confirmation)</small></legend><div class="choice-grid">
                <label class="choice-pill"><input type="radio" name="classType" value="Individual (1-on-1)" required><span><strong>Individual</strong><small>1-on-1</small></span></label>
                <label class="choice-pill"><input type="radio" name="classType" value="Group class"><span><strong>Group</strong><small>Small group</small></span></label>
              </div></fieldset>
            </div>
            <div class="field-row">
              <div class="field"><label for="booking-date">Preferred start date</label><input id="booking-date" name="date" type="date" min="${minD}" required></div>
              <div class="field"><label for="booking-time">Preferred time</label><input id="booking-time" name="time" type="time" required></div>
            </div>
            <div class="field"><label for="booking-notes">Additional information (optional)</label><textarea id="booking-notes" name="notes" rows="2" maxlength="600" placeholder="Learning goals or preferred days (please do not share home addresses or sensitive data)"></textarea></div>
            <label class="guardian-check" for="booking-guardian"><input id="booking-guardian" name="guardian" type="checkbox" required><span>I confirm that I am the parent or legal guardian submitting this request for a minor (or an adult learner aged 18+), and I understand availability, schedules and fees will be confirmed by GTD.</span></label>
            <p id="booking-error" class="form-error" role="alert" hidden></p>
            <p id="booking-success" class="form-success" role="status" hidden></p>
            <button type="submit" id="booking-submit" class="button whatsapp">${waIcon()} Send class booking request on WhatsApp</button>
          </form>
        </div>
      </dialog>

      <!-- 2. Reading Assessment Modal -->
      <dialog id="assessment-dialog" class="form-modal" aria-labelledby="assessment-modal-title">
        <div class="modal-shell">
          <div class="modal-head">
            <div><p class="eyebrow">1-on-1 Evaluation</p><h2 id="assessment-modal-title">Request a Reading Assessment</h2></div>
            <button type="button" class="dialog-close" data-close aria-label="Close reading assessment form">×</button>
          </div>
          <form id="assessment-form" class="modal-body" novalidate>
            <p class="modal-note">A one-on-one Reading Assessment identifies your child's current phonics, blending and pronunciation level. Availability, schedule and assessment fees will be confirmed by GTD on WhatsApp. No online payment is taken.</p>
            <div class="field-row">
              <div class="field"><label for="assess-learner">Learner's name</label><input id="assess-learner" name="learner" type="text" required maxlength="100" placeholder="First name is fine"></div>
              <div class="field-split">
                <div class="field"><label for="assess-age">Age (years)</label><input id="assess-age" name="age" type="number" required min="2" max="99" step="1" inputmode="numeric" placeholder="e.g. 6"></div>
                <div class="field"><label for="assess-grade">Current grade</label><select id="assess-grade" name="grade" required>${GRADE_OPTIONS}</select></div>
              </div>
            </div>
            <div class="field-row">
              <div class="field"><label for="assess-parent">Parent or guardian's name</label><input id="assess-parent" name="parent" type="text" required autocomplete="name" maxlength="120" placeholder="Full name"></div>
              <div class="field"><label for="assess-phone">Parent / guardian WhatsApp number</label><input id="assess-phone" name="phone" type="tel" required autocomplete="tel" inputmode="tel" maxlength="24" placeholder="e.g. 0803 000 0000"></div>
            </div>
            <fieldset class="choice-group" id="assess-format-group"><legend>Preferred assessment format <small>(1-on-1 · subject to confirmation)</small></legend><div class="choice-grid">
              <label class="choice-pill"><input type="radio" name="assessFormat" value="Online" required><span><strong>Online</strong><small>Live virtual assessment</small></span></label>
              <label class="choice-pill"><input type="radio" name="assessFormat" value="Physical (in-person)"><span><strong>Physical</strong><small>In-person assessment</small></span></label>
            </div></fieldset>
            <div class="field-row">
              <div class="field"><label for="assess-date">Preferred date</label><input id="assess-date" name="date" type="date" min="${minD}" required></div>
              <div class="field"><label for="assess-time">Preferred time</label><input id="assess-time" name="time" type="time" required></div>
            </div>
            <div class="field"><label for="assess-notes">Reading goals or observations (optional)</label><textarea id="assess-notes" name="notes" rows="2" maxlength="600" placeholder="e.g. Needs confidence blending words or pronouncing sounds"></textarea></div>
            <label class="guardian-check" for="assess-guardian"><input id="assess-guardian" name="guardian" type="checkbox" required><span>I confirm that I am the parent or legal guardian submitting this request (or an adult learner aged 18+), and I understand assessment availability, schedule and fees will be confirmed by GTD.</span></label>
            <p id="assess-error" class="form-error" role="alert" hidden></p>
            <p id="assess-success" class="form-success" role="status" hidden></p>
            <button type="submit" id="assess-submit" class="button whatsapp">${waIcon()} Request Reading Assessment on WhatsApp</button>
          </form>
        </div>
      </dialog>

      <!-- 3. School Partnership Modal -->
      <dialog id="partnership-dialog" class="form-modal form-modal-wide" aria-labelledby="partnership-modal-title">
        <div class="modal-shell">
          <div class="modal-head">
            <div><p class="eyebrow">School Partnerships</p><h2 id="partnership-modal-title">Request a school proposal</h2></div>
            <button type="button" class="dialog-close" data-close aria-label="Close school partnership form">×</button>
          </div>
          <form id="partnership-form" class="modal-body" novalidate>
            <p class="modal-note">Submitting this enquiry starts a WhatsApp consultation with GTD. Scope, timetables and institutional fees are tailored and confirmed directly with your school—no online payment or automatic contract is created.</p>
            <div class="field-row">
              <div class="field"><label for="partner-school">School name</label><input id="partner-school" name="schoolName" type="text" required autocomplete="organization" maxlength="140" placeholder="Full name of school"></div>
              <div class="field"><label for="partner-location">School location</label><input id="partner-location" name="schoolLocation" type="text" required autocomplete="address-level2" maxlength="160" placeholder="Town or city, state"></div>
            </div>
            <div class="field-row">
              <div class="field"><label for="partner-contact">Contact person's name</label><input id="partner-contact" name="contactName" type="text" required autocomplete="name" maxlength="120" placeholder="Full name"></div>
              <div class="field"><label for="partner-position">Position / role</label><input id="partner-position" name="position" type="text" required autocomplete="organization-title" maxlength="100" placeholder="e.g. Proprietor, Principal, Head Teacher"></div>
            </div>
            <div class="field-row">
              <div class="field"><label for="partner-phone">Phone / WhatsApp number</label><input id="partner-phone" name="phone" type="tel" required autocomplete="tel" inputmode="tel" maxlength="24" placeholder="e.g. 0803 000 0000"></div>
              <div class="field"><label for="partner-email">Official email address</label><input id="partner-email" name="email" type="email" required autocomplete="email" inputmode="email" maxlength="140" placeholder="name@school.edu.ng"></div>
            </div>
            <div class="field"><label for="partner-learners">Estimated number of learners</label><input id="partner-learners" name="learners" type="number" required min="1" max="50000" step="1" inputmode="numeric" placeholder="Approximate number of pupils involved (e.g. 180)"></div>
            <fieldset class="multi-group" id="partner-grades-group"><legend>Grade levels involved <small>(select all that apply)</small></legend><div class="multi-grid">
              <label class="check-card"><input type="checkbox" name="partnerGrades" value="Early Years (Reception & Nursery)"><span>Early Years (Reception &amp; Nursery)</span></label>
              <label class="check-card"><input type="checkbox" name="partnerGrades" value="Lower Primary (Grades 1–3)"><span>Lower Primary (Grades 1–3)</span></label>
              <label class="check-card"><input type="checkbox" name="partnerGrades" value="Upper Primary (Grades 4–6)"><span>Upper Primary (Grades 4–6)</span></label>
              <label class="check-card"><input type="checkbox" name="partnerGrades" value="Secondary (JSS / SSS)"><span>Secondary (JSS / SSS)</span></label>
            </div></fieldset>
            <fieldset class="multi-group" id="partner-services-group"><legend>Required services <small>(select one or more)</small></legend><div class="multi-grid services-multi">
              <label class="check-card"><input type="checkbox" name="partnerServices" value="School Literacy & Phonics Programmes"><span><strong>School Literacy &amp; Phonics Programmes</strong><small>Early reading, letter sounds &amp; blending</small></span></label>
              <label class="check-card"><input type="checkbox" name="partnerServices" value="Diction & Pronunciation"><span><strong>Diction &amp; Pronunciation</strong><small>Clear speech &amp; confident articulation</small></span></label>
              <label class="check-card"><input type="checkbox" name="partnerServices" value="English Learning Programmes"><span><strong>English Learning Programmes</strong><small>Grammar, comprehension &amp; communication</small></span></label>
              <label class="check-card"><input type="checkbox" name="partnerServices" value="Bulk Textbook Supply (Reception – Grade 5)"><span><strong>Bulk Textbook Supply</strong><small>A Complete Guide to Good Pronunciation (8 editions)</small></span></label>
              <label class="check-card"><input type="checkbox" name="partnerServices" value="Teacher Training (Planned — register interest)"><span><strong>Teacher Training <em class="inline-tag">Planned</em></strong><small>Register early interest for educator workshops</small></span></label>
            </div></fieldset>
            <div class="field"><label for="partner-notes">Additional information (optional)</label><textarea id="partner-notes" name="notes" rows="2" maxlength="800" placeholder="Preferred term, learning goals or questions"></textarea></div>
            <p id="partner-error" class="form-error" role="alert" hidden></p>
            <p id="partner-success" class="form-success" role="status" hidden></p>
            <button type="submit" id="partner-submit" class="button whatsapp">${waIcon()} Request a Proposal</button>
          </form>
        </div>
      </dialog>

      <!-- 4. School Bulk Book Order Modal -->
      <dialog id="bulk-order-dialog" class="form-modal form-modal-wide" aria-labelledby="bulk-modal-title">
        <div class="modal-shell">
          <div class="modal-head">
            <div><p class="eyebrow">Bookstore · Schools</p><h2 id="bulk-modal-title">School bulk book order</h2></div>
            <button type="button" class="dialog-close" data-close aria-label="Close school bulk order form">×</button>
          </div>
          <form id="bulk-form" class="modal-body" novalidate>
            <p class="modal-note">Estimated totals use sample prices subject to confirmation. GTD will confirm final pricing, availability and delivery directly on WhatsApp. No payment is taken online.</p>
            <div class="field-row">
              <div class="field"><label for="bulk-school">School name</label><input id="bulk-school" name="school" type="text" required autocomplete="organization" maxlength="120"></div>
              <div class="field"><label for="bulk-contact">Contact person's name</label><input id="bulk-contact" name="contact" type="text" required autocomplete="name" maxlength="120"></div>
            </div>
            <div class="field-row">
              <div class="field"><label for="bulk-phone">Phone / WhatsApp number</label><input id="bulk-phone" name="phone" type="tel" required autocomplete="tel" inputmode="tel" maxlength="24" placeholder="e.g. 0803 000 0000"></div>
              <div class="field"><label for="bulk-location">School location</label><input id="bulk-location" name="location" type="text" required autocomplete="address-level2" maxlength="160" placeholder="Town or city, state"></div>
            </div>
            <fieldset class="bulk-books"><legend>Required books and quantities</legend>
              <p class="bulk-series">${BOOKS[0] ? esc(BOOKS[0].title + ' by ' + BOOKS[0].author) : ''}</p>
              <div id="bulk-book-list">${bulkRows}</div>
              <div class="bulk-summary">
                <button type="button" class="link-button" id="bulk-from-cart">Copy quantities from cart</button>
                <p><span id="bulk-copies">0</span> copies · Estimated total <strong id="bulk-total">${money(0)}</strong> <small>(sample prices)</small></p>
              </div>
            </fieldset>
            <div class="field"><label for="bulk-notes">Additional instructions (optional)</label><textarea id="bulk-notes" name="notes" rows="2" maxlength="800" placeholder="Delivery timing, invoicing details or other requests"></textarea></div>
            <p id="bulk-error" class="form-error" role="alert" hidden></p>
            <p id="bulk-success" class="form-success" role="status" hidden></p>
            <button type="submit" id="bulk-submit" class="button whatsapp">${waIcon()} Send bulk order on WhatsApp</button>
          </form>
        </div>
      </dialog>

      <!-- 5. General Enquiry Modal -->
      <dialog id="enquiry-dialog" class="form-modal" aria-labelledby="enquiry-modal-title">
        <div class="modal-shell">
          <div class="modal-head">
            <div><p class="eyebrow">Contact GTD</p><h2 id="enquiry-modal-title">Make an enquiry</h2></div>
            <button type="button" class="dialog-close" data-close aria-label="Close general enquiry form">×</button>
          </div>
          <form id="enquiry" class="modal-body" novalidate>
            <p class="modal-note">Send your question directly to Golden Touch Dimension on WhatsApp (+234 812 637 6023). You can review your message before sending.</p>
            <div class="field"><label for="enquiry-name">Your name (optional)</label><input id="enquiry-name" name="name" type="text" autocomplete="name" maxlength="120" placeholder="Your name"></div>
            <div class="field">
              <label for="service">Topic</label>
              <select id="service" name="service" required>
                <option value="" disabled selected>Select a topic</option>
                <option>Phonics &amp; Early Reading</option>
                <option>Diction &amp; Pronunciation</option>
                <option>Learn English</option>
                <option>Reading Assessment</option>
                <option>School Programmes</option>
                <option>Books &amp; Learning Resources</option>
                <option>Future Programmes</option>
                <option>General enquiry</option>
              </select>
            </div>
            <div class="field"><label for="message">Your message (optional)</label><textarea id="message" name="message" rows="3" maxlength="700" placeholder="Tell us a little about how we can help"></textarea></div>
            <p id="enquiry-error" class="form-error" role="alert" hidden></p>
            <p id="contact-status" class="form-hint">Opens WhatsApp so you can review your message before sending.</p>
            <button id="send" class="button whatsapp" type="submit">${waIcon()} Continue to WhatsApp</button>
          </form>
        </div>
      </dialog>

      <!-- 6. Teacher Training Registration of Interest Modal -->
      <dialog id="teacher-training-dialog" class="form-modal" aria-labelledby="training-modal-title">
        <div class="modal-shell">
          <div class="modal-head">
            <div><p class="eyebrow">Planned Programme</p><h2 id="training-modal-title">Teacher Training — register interest</h2></div>
            <button type="button" class="dialog-close" data-close aria-label="Close teacher training registration form">×</button>
          </div>
          <form id="training-form" class="modal-body" novalidate>
            <p class="modal-note">Teacher Training is a <strong>planned</strong> offering and is not yet open for confirmed scheduling. Register your interest below and GTD will notify you via WhatsApp as programme dates and details are announced.</p>
            <div class="field-row">
              <div class="field"><label for="train-name">Full name</label><input id="train-name" name="name" type="text" required autocomplete="name" maxlength="120" placeholder="Your full name"></div>
              <div class="field">
                <label for="train-role">Role</label>
                <select id="train-role" name="role" required>
                  <option value="" disabled selected>Select your role</option>
                  <option>Classroom Teacher</option>
                  <option>Head Teacher / School Administrator</option>
                  <option>School Proprietor</option>
                  <option>Aspiring Educator / Other</option>
                </select>
              </div>
            </div>
            <div class="field-row">
              <div class="field"><label for="train-org">School or organisation (optional)</label><input id="train-org" name="organisation" type="text" autocomplete="organization" maxlength="140" placeholder="School name (if applicable)"></div>
              <div class="field"><label for="train-location">Location</label><input id="train-location" name="location" type="text" required autocomplete="address-level2" maxlength="140" placeholder="Town or city, state"></div>
            </div>
            <div class="field"><label for="train-phone">WhatsApp number</label><input id="train-phone" name="phone" type="tel" required autocomplete="tel" inputmode="tel" maxlength="24" placeholder="e.g. 0803 000 0000"></div>
            <fieldset class="multi-group" id="train-topics-group"><legend>Focus areas of interest <small>(select one or more)</small></legend><div class="multi-grid services-multi">
              <label class="check-card"><input type="checkbox" name="trainTopics" value="Phonics & Early Reading Delivery"><span>Phonics &amp; Early Reading Delivery</span></label>
              <label class="check-card"><input type="checkbox" name="trainTopics" value="Classroom Diction & Pronunciation"><span>Classroom Diction &amp; Pronunciation</span></label>
              <label class="check-card"><input type="checkbox" name="trainTopics" value="English Communication Teaching"><span>English Communication Teaching</span></label>
            </div></fieldset>
            <div class="field"><label for="train-notes">Notes (optional)</label><textarea id="train-notes" name="notes" rows="2" maxlength="500" placeholder="Number of educators or specific training interests"></textarea></div>
            <p id="train-error" class="form-error" role="alert" hidden></p>
            <p id="train-success" class="form-success" role="status" hidden></p>
            <button type="submit" id="train-submit" class="button whatsapp">${waIcon()} Register interest on WhatsApp</button>
          </form>
        </div>
      </dialog>
    `);
  }
  injectModals();

  /* ---------- Modal registry, open/close & focus restoration ---------- */
  const MODAL_MAP = {
    'booking': '#booking-dialog',
    'assessment': '#assessment-dialog',
    'partnership': '#partnership-dialog',
    'bulk-order': '#bulk-order-dialog',
    'enquiry': '#enquiry-dialog',
    'teacher-training': '#teacher-training-dialog'
  };

  let activeTrigger = null;

  function closeAllModals() {
    $$('dialog[open]').forEach(d => {
      if (typeof d.close === 'function') d.close(); else d.removeAttribute('open');
    });
  }

  function openModal(key, trigger) {
    const sel = MODAL_MAP[key];
    const dlg = sel ? $(sel) : null;
    if (!dlg) return;

    // Refresh date minimums whenever date modals open.
    const minD = todayISO();
    $$('input[type="date"]', dlg).forEach(i => { i.min = minD; });

    // Apply contextual pre-selections from trigger attributes.
    if (trigger) {
      if (key === 'booking' && trigger.dataset.programme) {
        const p = $('#booking-programme');
        if (p) { p.value = trigger.dataset.programme; p.removeAttribute('aria-invalid'); saveDrafts(); }
      }
      if (key === 'partnership' && trigger.dataset.partnerService) {
        const box = $$('input[name="partnerServices"]', dlg).find(i => i.value === trigger.dataset.partnerService);
        if (box) { box.checked = true; $('#partner-services-group').removeAttribute('aria-invalid'); saveDrafts(); }
      }
      if (key === 'enquiry' && trigger.dataset.service) {
        const s = $('#service');
        if (s) { s.value = trigger.dataset.service; s.removeAttribute('aria-invalid'); saveDrafts(); }
      }
    }

    if (window.GTD_CART_API && typeof window.GTD_CART_API.closeCart === 'function') {
      window.GTD_CART_API.closeCart();
    }
    closeAllModals();
    activeTrigger = trigger || null;
    if (typeof dlg.showModal === 'function') dlg.showModal();
    else dlg.setAttribute('open', '');
  }

  $$('dialog.form-modal').forEach(dlg => {
    dlg.addEventListener('click', e => {
      if (e.target === dlg || e.target.closest('[data-close]')) {
        if (typeof dlg.close === 'function') dlg.close(); else dlg.removeAttribute('open');
      }
    });
    dlg.addEventListener('close', () => {
      if (activeTrigger && document.contains(activeTrigger) && !$('dialog[open]')) {
        try { activeTrigger.focus({ preventScroll: true }); } catch (e) { /* ignore */ }
      }
    });
  });

  document.addEventListener('click', e => {
    const btn = e.target.closest('[data-open-modal]');
    if (btn) {
      e.preventDefault();
      openModal(btn.dataset.openModal, btn);
      return;
    }
    // Backwards-compatible support for any [data-service] link without [data-open-modal]
    const svc = e.target.closest('[data-service]:not([data-open-modal])');
    if (svc) {
      e.preventDefault();
      openModal('enquiry', svc);
    }
  });

  /* ---------- Session draft persistence across closes & pages ---------- */
  const FORM_IDS = ['booking-form', 'assessment-form', 'partnership-form', 'bulk-form', 'enquiry', 'training-form'];

  function serializeForm(form) {
    const data = {};
    $$('input, select, textarea', form).forEach(el => {
      if (!el.name) return;
      if (el.type === 'checkbox') {
        if (!Array.isArray(data[el.name])) data[el.name] = [];
        if (el.checked) data[el.name].push(el.value || 'on');
      } else if (el.type === 'radio') {
        if (el.checked) data[el.name] = el.value;
      } else {
        data[el.name] = el.value;
      }
    });
    return data;
  }

  function restoreForm(form, data) {
    if (!data || typeof data !== 'object') return;
    $$('input, select, textarea', form).forEach(el => {
      if (!el.name || !(el.name in data)) return;
      const val = data[el.name];
      if (el.type === 'checkbox') {
        el.checked = Array.isArray(val) && val.indexOf(el.value || 'on') !== -1;
      } else if (el.type === 'radio') {
        el.checked = val === el.value;
      } else if (val !== '' || el.tagName !== 'SELECT') {
        el.value = val;
      }
    });
  }

  function saveDrafts() {
    try {
      const all = {};
      FORM_IDS.forEach(id => {
        const f = document.getElementById(id);
        if (f) all[id] = serializeForm(f);
      });
      sessionStorage.setItem(DRAFT_KEY, JSON.stringify(all));
    } catch (e) { /* ignore */ }
  }

  function loadDrafts() {
    try {
      const all = JSON.parse(sessionStorage.getItem(DRAFT_KEY) || '{}') || {};
      FORM_IDS.forEach(id => {
        const f = document.getElementById(id);
        if (f && all[id]) restoreForm(f, all[id]);
      });
    } catch (e) { /* ignore */ }
  }
  loadDrafts();

  FORM_IDS.forEach(id => {
    const f = document.getElementById(id);
    if (!f) return;
    f.addEventListener('input', e => {
      if (e.target && e.target.getAttribute('aria-invalid') === 'true') e.target.removeAttribute('aria-invalid');
      saveDrafts();
    });
    f.addEventListener('change', e => {
      if (e.target) {
        e.target.removeAttribute('aria-invalid');
        const grp = e.target.closest('fieldset[aria-invalid="true"]');
        if (grp) grp.removeAttribute('aria-invalid');
      }
      saveDrafts();
    });
  });

  function showStatus(errEl, okEl, type, msg, items) {
    if (errEl) errEl.hidden = true;
    if (okEl) okEl.hidden = true;
    if (!type) return;
    const target = type === 'error' ? errEl : okEl;
    if (!target) return;
    target.innerHTML = esc(msg) + (items && items.length ? `<ul>${items.map(x => `<li>${esc(x)}</li>`).join('')}</ul>` : '');
    target.hidden = false;
  }

  /* ---------- 1. Class Booking Validation & WhatsApp ---------- */
  $('#booking-form').addEventListener('submit', e => {
    e.preventDefault();
    const f = e.currentTarget;
    const errors = [];
    let first = null;
    const fail = (el, focusEl, msg) => { if (el) el.setAttribute('aria-invalid', 'true'); errors.push(msg); if (!first) first = focusEl || el; };

    const minD = todayISO();
    const prog = $('#booking-programme').value;
    const learner = $('#booking-learner').value.trim();
    const ageRaw = $('#booking-age').value.trim();
    const age = Number(ageRaw);
    const grade = $('#booking-grade').value.trim();
    const parent = $('#booking-parent').value.trim();
    const phone = $('#booking-phone').value.trim();
    const fmt = $('input[name="learningFormat"]:checked', f);
    const cType = $('input[name="classType"]:checked', f);
    const dateVal = $('#booking-date').value.trim();
    const timeVal = $('#booking-time').value.trim();
    const guardian = $('#booking-guardian');

    if (!prog) fail($('#booking-programme'), $('#booking-programme'), 'Select a class programme.');
    if (!learner) fail($('#booking-learner'), $('#booking-learner'), "Enter the learner's name.");
    if (!ageRaw || !Number.isInteger(age) || age < 2 || age > 99) fail($('#booking-age'), $('#booking-age'), "Enter the learner's age in whole years (2 to 99).");
    if (!grade) fail($('#booking-grade'), $('#booking-grade'), "Select the learner's current grade.");
    if (!parent) fail($('#booking-parent'), $('#booking-parent'), "Enter the parent or guardian's name.");
    if (!validPhone(phone)) fail($('#booking-phone'), $('#booking-phone'), 'Enter a valid WhatsApp phone number (7 to 15 digits).');
    if (!fmt) fail($('#format-group'), $('input[name="learningFormat"]', f), 'Select a preferred learning format (Online or Physical).');
    if (!cType) fail($('#type-group'), $('input[name="classType"]', f), 'Select a preferred class type (Individual or Group).');
    if (!dateVal || !parseISODate(dateVal) || dateVal < minD) fail($('#booking-date'), $('#booking-date'), 'Select a valid preferred date (today or a future date).');
    if (!timeVal || !/^([01]\d|2[0-3]):[0-5]\d/.test(timeVal)) fail($('#booking-time'), $('#booking-time'), 'Select a preferred time.');
    if (!guardian.checked) fail(guardian, guardian, 'Confirm parent or guardian authority and booking confirmation terms.');

    if (errors.length) {
      showStatus($('#booking-error'), $('#booking-success'), 'error', 'Please check the following:', errors);
      if (first) first.focus();
      return;
    }

    const notes = $('#booking-notes').value.trim();
    const lines = [
      'Hello Golden Touch Dimension, I would like to request a class booking.', '',
      'Request type: Class Booking Request',
      `Programme: ${prog}`,
      `Learner's name: ${learner}`,
      `Learner's age: ${age} years`,
      `Current grade: ${grade}`,
      `Parent / guardian: ${parent}`,
      `WhatsApp number: ${phone}`,
      `Preferred format: ${fmt.value} (subject to confirmation)`,
      `Preferred class type: ${cType.value} (subject to confirmation)`,
      `Preferred date: ${formatFriendlyDate(dateVal)}`,
      `Preferred time: ${formatFriendlyTime(timeVal)}`
    ];
    if (notes) lines.push('', `Additional information: ${notes}`);
    lines.push('', 'Please confirm availability, class schedule and applicable fees. Thank you.');

    openWhatsApp(waUrl(lines.join('\n')));
    showStatus($('#booking-error'), $('#booking-success'), 'success', 'WhatsApp has opened with your class booking request. Review and send the message — GTD will reply to confirm availability, schedule and fees.');
  });

  /* ---------- 2. Reading Assessment Validation & WhatsApp ---------- */
  $('#assessment-form').addEventListener('submit', e => {
    e.preventDefault();
    const f = e.currentTarget;
    const errors = [];
    let first = null;
    const fail = (el, focusEl, msg) => { if (el) el.setAttribute('aria-invalid', 'true'); errors.push(msg); if (!first) first = focusEl || el; };

    const minD = todayISO();
    const learner = $('#assess-learner').value.trim();
    const ageRaw = $('#assess-age').value.trim();
    const age = Number(ageRaw);
    const grade = $('#assess-grade').value.trim();
    const parent = $('#assess-parent').value.trim();
    const phone = $('#assess-phone').value.trim();
    const fmt = $('input[name="assessFormat"]:checked', f);
    const dateVal = $('#assess-date').value.trim();
    const timeVal = $('#assess-time').value.trim();
    const guardian = $('#assess-guardian');

    if (!learner) fail($('#assess-learner'), $('#assess-learner'), "Enter the learner's name.");
    if (!ageRaw || !Number.isInteger(age) || age < 2 || age > 99) fail($('#assess-age'), $('#assess-age'), "Enter the learner's age in whole years (2 to 99).");
    if (!grade) fail($('#assess-grade'), $('#assess-grade'), "Select the learner's current grade.");
    if (!parent) fail($('#assess-parent'), $('#assess-parent'), "Enter the parent or guardian's name.");
    if (!validPhone(phone)) fail($('#assess-phone'), $('#assess-phone'), 'Enter a valid WhatsApp phone number (7 to 15 digits).');
    if (!fmt) fail($('#assess-format-group'), $('input[name="assessFormat"]', f), 'Select a preferred assessment format (Online or Physical).');
    if (!dateVal || !parseISODate(dateVal) || dateVal < minD) fail($('#assess-date'), $('#assess-date'), 'Select a valid preferred date (today or a future date).');
    if (!timeVal || !/^([01]\d|2[0-3]):[0-5]\d/.test(timeVal)) fail($('#assess-time'), $('#assess-time'), 'Select a preferred time.');
    if (!guardian.checked) fail(guardian, guardian, 'Confirm parent or guardian authority and assessment confirmation terms.');

    if (errors.length) {
      showStatus($('#assess-error'), $('#assess-success'), 'error', 'Please check the following:', errors);
      if (first) first.focus();
      return;
    }

    const notes = $('#assess-notes').value.trim();
    const lines = [
      'Hello Golden Touch Dimension, I would like to request a Reading Assessment.', '',
      'Request type: Reading Assessment Request',
      'Programme: Reading Assessment',
      `Learner's name: ${learner}`,
      `Learner's age: ${age} years`,
      `Current grade: ${grade}`,
      `Parent / guardian: ${parent}`,
      `WhatsApp number: ${phone}`,
      `Preferred format: ${fmt.value} (1-on-1 · subject to confirmation)`,
      `Preferred date: ${formatFriendlyDate(dateVal)}`,
      `Preferred time: ${formatFriendlyTime(timeVal)}`
    ];
    if (notes) lines.push('', `Reading observations / goals: ${notes}`);
    lines.push('', 'Please confirm availability, assessment schedule and applicable assessment fees. Thank you.');

    openWhatsApp(waUrl(lines.join('\n')));
    showStatus($('#assess-error'), $('#assess-success'), 'success', 'WhatsApp has opened with your Reading Assessment request. Review and send the message — GTD will confirm availability, schedule and fees.');
  });

  /* ---------- 3. School Partnership Validation & WhatsApp ---------- */
  $('#partnership-form').addEventListener('submit', e => {
    e.preventDefault();
    const f = e.currentTarget;
    const errors = [];
    let first = null;
    const fail = (el, focusEl, msg) => { if (el) el.setAttribute('aria-invalid', 'true'); errors.push(msg); if (!first) first = focusEl || el; };

    const school = $('#partner-school').value.trim();
    const location = $('#partner-location').value.trim();
    const contact = $('#partner-contact').value.trim();
    const position = $('#partner-position').value.trim();
    const phone = $('#partner-phone').value.trim();
    const email = $('#partner-email').value.trim();
    const learnersRaw = $('#partner-learners').value.trim();
    const learners = Number(learnersRaw);
    const grades = $$('input[name="partnerGrades"]:checked', f).map(i => i.value);
    const services = $$('input[name="partnerServices"]:checked', f).map(i => i.value);

    if (!school) fail($('#partner-school'), $('#partner-school'), 'Enter the school name.');
    if (!location) fail($('#partner-location'), $('#partner-location'), 'Enter the school location.');
    if (!contact) fail($('#partner-contact'), $('#partner-contact'), "Enter the contact person's name.");
    if (!position) fail($('#partner-position'), $('#partner-position'), "Enter the contact person's position or role.");
    if (!validPhone(phone)) fail($('#partner-phone'), $('#partner-phone'), 'Enter a valid phone or WhatsApp number (7 to 15 digits).');
    if (!email || !/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email)) fail($('#partner-email'), $('#partner-email'), 'Enter a valid official email address.');
    if (!learnersRaw || !Number.isInteger(learners) || learners < 1 || learners > 50000) fail($('#partner-learners'), $('#partner-learners'), 'Enter the estimated number of learners (1 to 50,000).');
    if (!grades.length) fail($('#partner-grades-group'), $('input[name="partnerGrades"]', f), 'Select at least one grade level.');
    if (!services.length) fail($('#partner-services-group'), $('input[name="partnerServices"]', f), 'Select at least one required service.');

    if (errors.length) {
      showStatus($('#partner-error'), $('#partner-success'), 'error', 'Please check the following:', errors);
      if (first) first.focus();
      return;
    }

    const notes = $('#partner-notes').value.trim();
    const lines = [
      'Hello Golden Touch Dimension, we would like to request a school partnership proposal.', '',
      `School name: ${school}`,
      `Location: ${location}`,
      `Contact person: ${contact}`,
      `Position: ${position}`,
      `Phone / WhatsApp: ${phone}`,
      `Email: ${email}`,
      `Estimated learners: ${learners.toLocaleString('en-NG')}`,
      `Grade levels: ${grades.join(', ')}`, '',
      'Required services:'
    ];
    services.forEach(s => lines.push(`- ${s}`));
    if (notes) lines.push('', `Additional information: ${notes}`);
    lines.push('', 'Please review our enquiry and contact us to discuss suitability, scheduling and a tailored proposal. Thank you.');

    openWhatsApp(waUrl(lines.join('\n')));
    showStatus($('#partner-error'), $('#partner-success'), 'success', 'WhatsApp has opened with your school proposal request. Review and send the message — GTD will contact you directly.');
  });

  /* ---------- 4. School Bulk Book Order Validation & WhatsApp ---------- */
  const bulkListEl = $('#bulk-book-list');
  const byBookId = {};
  BOOKS.forEach(b => { byBookId[b.id] = b; });
  const bulkInputs = () => $$('input[data-id]', bulkListEl);
  const bulkLines = () => bulkInputs().map(i => ({ book: byBookId[i.dataset.id], qty: clamp(i.value, MAX_BULK) })).filter(l => l.book && l.qty > 0);

  function updateBulkTotals() {
    if (!bulkListEl) return;
    bulkInputs().forEach(i => {
      const b = byBookId[i.dataset.id];
      const out = $('#bulk-line-' + i.dataset.id);
      if (b && out) out.textContent = money(clamp(i.value, MAX_BULK) * b.price);
    });
    const ls = bulkLines();
    $('#bulk-copies').textContent = ls.reduce((s, l) => s + l.qty, 0).toLocaleString('en-NG');
    $('#bulk-total').textContent = money(ls.reduce((s, l) => s + l.qty * l.book.price, 0));
  }
  if (bulkListEl) {
    bulkListEl.addEventListener('input', updateBulkTotals);
    updateBulkTotals();
  }

  $('#bulk-from-cart').addEventListener('click', () => {
    const api = window.GTD_CART_API;
    if (!api || !api.hasItems()) {
      showStatus($('#bulk-error'), $('#bulk-success'), 'error', 'Your cart is empty. Add books in the Bookstore first, or enter quantities below.');
      return;
    }
    const map = api.getMap();
    bulkInputs().forEach(i => { i.value = map[i.dataset.id] || 0; });
    updateBulkTotals();
    saveDrafts();
    showStatus($('#bulk-error'), $('#bulk-success'), 'success', 'Quantities copied from your cart. You can adjust them before sending.');
  });

  $('#bulk-form').addEventListener('submit', e => {
    e.preventDefault();
    const errors = [];
    let first = null;
    const fail = (el, msg) => { if (el) el.setAttribute('aria-invalid', 'true'); errors.push(msg); if (!first) first = el; };

    const school = $('#bulk-school').value.trim();
    const contact = $('#bulk-contact').value.trim();
    const phone = $('#bulk-phone').value.trim();
    const location = $('#bulk-location').value.trim();
    const ls = bulkLines();

    if (!school) fail($('#bulk-school'), 'Enter the school name.');
    if (!contact) fail($('#bulk-contact'), "Enter the contact person's name.");
    if (!validPhone(phone)) fail($('#bulk-phone'), 'Enter a valid phone number (7 to 15 digits).');
    if (!location) fail($('#bulk-location'), 'Enter the school location.');
    if (!ls.length) { errors.push('Enter a quantity for at least one book.'); if (!first) first = bulkInputs()[0]; }

    if (errors.length) {
      showStatus($('#bulk-error'), $('#bulk-success'), 'error', 'Please check the following:', errors);
      if (first) first.focus();
      return;
    }

    const notes = $('#bulk-notes').value.trim();
    const lines = [
      'Hello Golden Touch Dimension, I would like to place a school bulk order.', '',
      `School: ${school}`,
      `Contact person: ${contact}`,
      `Phone: ${phone}`,
      `Location: ${location}`, '',
      'Books required:'
    ];
    ls.forEach((l, n) => lines.push(`${n + 1}. ${l.book.title} – ${l.book.grade} × ${l.qty} = ${money(l.qty * l.book.price)}`));
    lines.push('', `Total copies: ${ls.reduce((s, l) => s + l.qty, 0)}`, `Estimated total: ${money(ls.reduce((s, l) => s + l.qty * l.book.price, 0))} (sample prices)`);
    if (notes) lines.push('', `Additional instructions: ${notes}`);
    lines.push('', 'Please confirm prices, availability and delivery. Thank you.');

    openWhatsApp(waUrl(lines.join('\n')));
    showStatus($('#bulk-error'), $('#bulk-success'), 'success', 'WhatsApp has opened with your bulk order. Review the message, then press send.');
  });

  /* ---------- 5. General Enquiry Validation & WhatsApp ---------- */
  $('#enquiry').addEventListener('submit', e => {
    e.preventDefault();
    const topicEl = $('#service');
    const topic = topicEl.value.trim();
    if (!topic) {
      topicEl.setAttribute('aria-invalid', 'true');
      showStatus($('#enquiry-error'), null, 'error', 'Please select a topic before continuing to WhatsApp.');
      topicEl.focus();
      return;
    }
    showStatus($('#enquiry-error'), null, null);
    const name = $('#enquiry-name').value.trim();
    const msg = $('#message').value.trim();
    const lines = [`Hello Golden Touch Dimension, I am enquiring about ${topic}.`];
    if (name) lines.push(`Name: ${name}`);
    if (msg) lines.push('', msg);
    openWhatsApp(waUrl(lines.join('\n')));
  });

  /* ---------- 6. Teacher Training Registration of Interest ---------- */
  $('#training-form').addEventListener('submit', e => {
    e.preventDefault();
    const f = e.currentTarget;
    const errors = [];
    let first = null;
    const fail = (el, focusEl, msg) => { if (el) el.setAttribute('aria-invalid', 'true'); errors.push(msg); if (!first) first = focusEl || el; };

    const name = $('#train-name').value.trim();
    const role = $('#train-role').value.trim();
    const org = $('#train-org').value.trim();
    const location = $('#train-location').value.trim();
    const phone = $('#train-phone').value.trim();
    const topics = $$('input[name="trainTopics"]:checked', f).map(i => i.value);

    if (!name) fail($('#train-name'), $('#train-name'), 'Enter your full name.');
    if (!role) fail($('#train-role'), $('#train-role'), 'Select your role.');
    if (!location) fail($('#train-location'), $('#train-location'), 'Enter your town or city and state.');
    if (!validPhone(phone)) fail($('#train-phone'), $('#train-phone'), 'Enter a valid WhatsApp phone number (7 to 15 digits).');
    if (!topics.length) fail($('#train-topics-group'), $('input[name="trainTopics"]', f), 'Select at least one focus area of interest.');

    if (errors.length) {
      showStatus($('#train-error'), $('#train-success'), 'error', 'Please check the following:', errors);
      if (first) first.focus();
      return;
    }

    const notes = $('#train-notes').value.trim();
    const lines = [
      'Hello Golden Touch Dimension, I would like to register interest in the planned Teacher Training programme.', '',
      `Name: ${name}`,
      `Role: ${role}`
    ];
    if (org) lines.push(`School / organisation: ${org}`);
    lines.push(
      `Location: ${location}`,
      `WhatsApp number: ${phone}`,
      `Focus areas: ${topics.join(', ')}`
    );
    if (notes) lines.push('', `Notes: ${notes}`);
    lines.push('', 'Please keep my details on file and share updates when training schedules are announced. Thank you.');

    openWhatsApp(waUrl(lines.join('\n')));
    showStatus($('#train-error'), $('#train-success'), 'success', 'WhatsApp has opened with your registration of interest. Review and send the message to complete.');
  });

  // Allow URL hash or ?modal=<key> deep-linking if ever used across pages.
  try {
    const m = new URLSearchParams(window.location.search).get('modal');
    if (m && MODAL_MAP[m]) openModal(m, null);
  } catch (e) { /* ignore */ }

  window.GTD_MODALS = { open: openModal, closeAll: closeAllModals };
})();
