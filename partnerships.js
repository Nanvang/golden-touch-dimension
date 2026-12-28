/*
  Golden Touch Dimension – Phase 2, Module 3: School Partnership System.
  Handles multi-service school partnership proposal enquiries via WhatsApp (+234 812 637 6023)
  and prepares the future Partner Schools showcase container (empty until real verified schools are added).
*/
window.GTD_PARTNER_SCHOOLS = window.GTD_PARTNER_SCHOOLS || [
  // Add verified partner schools here ONLY after confirmed partnership and permission, e.g.:
  // { name: 'Example School', location: 'Lagos', logo: 'assets/partners/example.png' }
];

(function () {
  'use strict';

  const PHONE = (typeof WHATSAPP_NUMBER !== 'undefined' && WHATSAPP_NUMBER) || '2348126376023';
  const $ = (s, el = document) => el.querySelector(s);
  const $$ = (s, el = document) => Array.from(el.querySelectorAll(s));
  const esc = s => String(s == null ? '' : s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));

  // Replace any remaining [data-wa-icon] placeholders.
  const waSvg = $('.whatsapp-contact svg');
  if (waSvg) {
    $$('[data-wa-icon]').forEach(el => { el.outerHTML = waSvg.outerHTML; });
  }

  /* ---------- Future Partner Schools container (synced with centralized credibility-data.js) ---------- */
  const credSchools = (window.GTD_CREDIBILITY && Array.isArray(window.GTD_CREDIBILITY.partner_schools))
    ? window.GTD_CREDIBILITY.partner_schools
    : [];
  const legacySchools = Array.isArray(window.GTD_PARTNER_SCHOOLS) ? window.GTD_PARTNER_SCHOOLS : [];
  const schools = (credSchools.length ? credSchools : legacySchools).filter(s => s && s.name && s.published !== false);
  const schoolsSec = $('#partner-schools-section');
  const schoolsList = $('#partner-schools-list');
  const schoolsEmpty = $('#partner-schools-empty');
  if (schoolsSec && schoolsList && schoolsEmpty) {
    // Hidden on the public site when empty; dedicated #partner-schools section in credibility.js handles layout & local preview.
    schoolsSec.hidden = true;
    schoolsList.hidden = true;
    schoolsEmpty.hidden = true;
  }

  /* ---------- School Partnership Form ---------- */
  const form = $('#partnership-form');
  if (!form) return;

  const schoolInput = $('#partner-school');
  const locationInput = $('#partner-location');
  const contactInput = $('#partner-contact');
  const positionInput = $('#partner-position');
  const phoneInput = $('#partner-phone');
  const emailInput = $('#partner-email');
  const learnersInput = $('#partner-learners');
  const gradesGroup = $('#partner-grades-group');
  const servicesGroup = $('#partner-services-group');
  const notesInput = $('#partner-notes');
  const errorEl = $('#partner-error');
  const successEl = $('#partner-success');

  function openWhatsApp(url) {
    const w = window.open(url, '_blank');
    if (w) {
      try { w.opener = null; } catch (e) { /* ignore */ }
    } else {
      window.location.href = url;
    }
  }

  // Clicking "Select for proposal" on an offering card checks that service in the form (preserving other checked services).
  $$('[data-partner-service]').forEach(btn => {
    btn.addEventListener('click', () => {
      const val = btn.dataset.partnerService;
      const box = $$('input[name="partnerServices"]', form).find(i => i.value === val);
      if (box) {
        box.checked = true;
        servicesGroup.removeAttribute('aria-invalid');
      }
      form.scrollIntoView({ behavior: 'smooth', block: 'start' });
    });
  });

  // Clear invalid markers on input / change.
  [schoolInput, locationInput, contactInput, positionInput, phoneInput, emailInput, learnersInput].forEach(el => {
    ['input', 'change'].forEach(evt => el.addEventListener(evt, () => {
      if (el.getAttribute('aria-invalid') === 'true') el.removeAttribute('aria-invalid');
    }));
  });
  $$('input[name="partnerGrades"]', form).forEach(cb => cb.addEventListener('change', () => {
    if ($$('input[name="partnerGrades"]:checked', form).length) gradesGroup.removeAttribute('aria-invalid');
  }));
  $$('input[name="partnerServices"]', form).forEach(cb => cb.addEventListener('change', () => {
    if ($$('input[name="partnerServices"]:checked', form).length) servicesGroup.removeAttribute('aria-invalid');
  }));

  function setStatus(type, msg, items) {
    errorEl.hidden = true;
    successEl.hidden = true;
    if (!type) return;
    const target = type === 'error' ? errorEl : successEl;
    target.innerHTML = esc(msg) + (items && items.length ? `<ul>${items.map(x => `<li>${esc(x)}</li>`).join('')}</ul>` : '');
    target.hidden = false;
  }

  function buildProposalMessage(d) {
    const lines = [
      'Hello Golden Touch Dimension, we would like to request a school partnership proposal.',
      '',
      `School name: ${d.school}`,
      `Location: ${d.location}`,
      `Contact person: ${d.contact}`,
      `Position: ${d.position}`,
      `Phone / WhatsApp: ${d.phone}`,
      `Email: ${d.email}`,
      `Estimated learners: ${d.learners.toLocaleString('en-NG')}`,
      `Grade levels: ${d.grades.join(', ')}`,
      '',
      'Required services:'
    ];
    d.services.forEach(s => lines.push(`- ${s}`));
    if (d.notes) {
      lines.push('', `Additional information: ${d.notes}`);
    }
    lines.push(
      '',
      'Please review our enquiry and contact us to discuss suitability, scheduling and a tailored proposal. Thank you.'
    );
    return lines.join('\n');
  }

  form.addEventListener('submit', e => {
    e.preventDefault();
    const errors = [];
    let firstInvalid = null;
    const fail = (el, focusEl, msg) => {
      if (el) el.setAttribute('aria-invalid', 'true');
      errors.push(msg);
      if (!firstInvalid) firstInvalid = focusEl || el;
    };

    const school = schoolInput.value.trim();
    if (!school) fail(schoolInput, schoolInput, 'Enter the school name.');
    else schoolInput.removeAttribute('aria-invalid');

    const location = locationInput.value.trim();
    if (!location) fail(locationInput, locationInput, 'Enter the school location.');
    else locationInput.removeAttribute('aria-invalid');

    const contact = contactInput.value.trim();
    if (!contact) fail(contactInput, contactInput, "Enter the contact person's name.");
    else contactInput.removeAttribute('aria-invalid');

    const position = positionInput.value.trim();
    if (!position) fail(positionInput, positionInput, "Enter the contact person's position or role.");
    else positionInput.removeAttribute('aria-invalid');

    const phone = phoneInput.value.trim();
    const digits = phone.replace(/\D/g, '');
    if (!phone || !/^[+\d\s().-]+$/.test(phone) || digits.length < 7 || digits.length > 15) {
      fail(phoneInput, phoneInput, 'Enter a valid phone or WhatsApp number (7 to 15 digits).');
    } else {
      phoneInput.removeAttribute('aria-invalid');
    }

    const email = emailInput.value.trim();
    if (!email || !/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email)) {
      fail(emailInput, emailInput, 'Enter a valid official email address.');
    } else {
      emailInput.removeAttribute('aria-invalid');
    }

    const learnersRaw = learnersInput.value.trim();
    const learners = Number(learnersRaw);
    if (!learnersRaw || !Number.isInteger(learners) || learners < 1 || learners > 50000) {
      fail(learnersInput, learnersInput, 'Enter the estimated number of learners (whole number from 1 to 50,000).');
    } else {
      learnersInput.removeAttribute('aria-invalid');
    }

    const grades = $$('input[name="partnerGrades"]:checked', form).map(i => i.value);
    if (!grades.length) {
      fail(gradesGroup, $('input[name="partnerGrades"]', form), 'Select at least one grade level.');
    } else {
      gradesGroup.removeAttribute('aria-invalid');
    }

    const services = $$('input[name="partnerServices"]:checked', form).map(i => i.value);
    if (!services.length) {
      fail(servicesGroup, $('input[name="partnerServices"]', form), 'Select at least one required service.');
    } else {
      servicesGroup.removeAttribute('aria-invalid');
    }

    if (errors.length) {
      setStatus('error', 'Please check the following:', errors);
      if (firstInvalid && typeof firstInvalid.focus === 'function') firstInvalid.focus();
      return;
    }

    const msg = buildProposalMessage({
      school,
      location,
      contact,
      position,
      phone,
      email,
      learners,
      grades,
      services,
      notes: notesInput.value.trim()
    });

    openWhatsApp('https://wa.me/' + PHONE + '?text=' + encodeURIComponent(msg));
    setStatus(
      'success',
      'WhatsApp has opened with your school proposal request. Review and send the message in WhatsApp — GTD will contact you to discuss a tailored proposal.'
    );
  });
})();
