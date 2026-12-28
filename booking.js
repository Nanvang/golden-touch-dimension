/*
  Golden Touch Dimension – Phase 2, Module 2: Class Booking & Reading Assessment System.
  Sends structured class booking and reading assessment requests to WhatsApp (+234 812 637 6023).
  No online payments are collected and no bookings are automatically confirmed.
*/
(function () {
  'use strict';

  const PHONE = (typeof WHATSAPP_NUMBER !== 'undefined' && WHATSAPP_NUMBER) || '2348126376023';
  const VALID_OPTIONS = [
    'Phonics & Early Reading',
    'Diction & Pronunciation',
    'Learn English',
    'Reading Assessment'
  ];

  const $ = (s, el = document) => el.querySelector(s);
  const $$ = (s, el = document) => Array.from(el.querySelectorAll(s));
  const esc = s => String(s == null ? '' : s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));

  // Replace any remaining [data-wa-icon] placeholders if not already replaced.
  const waSvg = $('.whatsapp-contact svg');
  if (waSvg) {
    $$('[data-wa-icon]').forEach(el => { el.outerHTML = waSvg.outerHTML; });
  }

  const form = $('#booking-form');
  if (!form) return;

  const progSelect = $('#booking-programme');
  const learnerInput = $('#booking-learner');
  const ageInput = $('#booking-age');
  const gradeSelect = $('#booking-grade');
  const parentInput = $('#booking-parent');
  const phoneInput = $('#booking-phone');
  const formatGroup = $('#format-group');
  const typeGroup = $('#type-group');
  const dateInput = $('#booking-date');
  const timeInput = $('#booking-time');
  const notesInput = $('#booking-notes');
  const guardianInput = $('#booking-guardian');
  const modeLabel = $('#booking-mode-label');
  const formTitle = $('#booking-form-title');
  const submitText = $('#booking-submit-text');
  const errorEl = $('#booking-error');
  const successEl = $('#booking-success');
  const trackCards = $$('.track-card[data-book-option]');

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
    try {
      return new Intl.DateTimeFormat('en-GB', { weekday: 'long', day: 'numeric', month: 'short', year: 'numeric' }).format(dt);
    } catch (e) {
      return val;
    }
  }

  function formatFriendlyTime(val) {
    const m = /^(\d{2}):(\d{2})/.exec(val || '');
    if (!m) return val;
    const h24 = Number(m[1]), mins = m[2];
    if (h24 < 0 || h24 > 23) return val;
    const period = h24 >= 12 ? 'PM' : 'AM';
    const h12 = h24 % 12 || 12;
    return `${h12}:${mins} ${period}`;
  }

  function openWhatsApp(url) {
    const w = window.open(url, '_blank');
    if (w) {
      try { w.opener = null; } catch (e) { /* ignore */ }
    } else {
      window.location.href = url;
    }
  }

  // Enforce minimum selectable date to today.
  dateInput.min = todayISO();

  function syncMode(option) {
    const isAssessment = option === 'Reading Assessment';
    trackCards.forEach(btn => {
      const active = btn.dataset.bookOption === option;
      btn.classList.toggle('active', active);
      btn.setAttribute('aria-pressed', String(active));
    });
    if (modeLabel) modeLabel.textContent = isAssessment ? 'Reading assessment request' : 'Class booking request';
    if (formTitle) formTitle.textContent = isAssessment ? 'Reading assessment details' : 'Learner & session details';
    if (submitText) submitText.textContent = isAssessment ? 'Request Reading Assessment on WhatsApp' : 'Send class booking request on WhatsApp';
    if (isAssessment && !form.querySelector('input[name="classType"]:checked')) {
      const ind = form.querySelector('input[name="classType"][value="Individual (1-on-1)"]');
      if (ind) ind.checked = true;
      typeGroup.removeAttribute('aria-invalid');
    }
  }

  function selectBookingOption(option, scrollToForm) {
    if (VALID_OPTIONS.indexOf(option) === -1) return;
    progSelect.value = option;
    progSelect.removeAttribute('aria-invalid');
    syncMode(option);
    if (scrollToForm) {
      form.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
    }
  }

  $$('[data-book-option]').forEach(btn => {
    btn.addEventListener('click', () => {
      const isDedicatedBtn = btn.id === 'request-assessment-btn';
      const narrow = window.innerWidth <= 960;
      selectBookingOption(btn.dataset.bookOption, isDedicatedBtn || narrow);
      if (isDedicatedBtn) learnerInput.focus({ preventScroll: true });
    });
  });

  progSelect.addEventListener('change', () => {
    progSelect.removeAttribute('aria-invalid');
    syncMode(progSelect.value);
  });

  // Clear validation markers on user input.
  [learnerInput, ageInput, gradeSelect, parentInput, phoneInput, dateInput, timeInput].forEach(el => {
    const evt = el.tagName === 'SELECT' ? 'change' : 'input';
    el.addEventListener(evt, () => {
      if (el.getAttribute('aria-invalid') === 'true') el.removeAttribute('aria-invalid');
    });
    if (evt !== 'change') {
      el.addEventListener('change', () => {
        if (el.getAttribute('aria-invalid') === 'true') el.removeAttribute('aria-invalid');
      });
    }
  });
  $$('input[name="learningFormat"]', form).forEach(r => r.addEventListener('change', () => formatGroup.removeAttribute('aria-invalid')));
  $$('input[name="classType"]', form).forEach(r => r.addEventListener('change', () => typeGroup.removeAttribute('aria-invalid')));
  guardianInput.addEventListener('change', () => {
    if (guardianInput.checked) guardianInput.removeAttribute('aria-invalid');
  });

  function setStatus(type, msg, items) {
    errorEl.hidden = true;
    successEl.hidden = true;
    if (!type) return;
    const target = type === 'error' ? errorEl : successEl;
    target.innerHTML = esc(msg) + (items && items.length ? `<ul>${items.map(x => `<li>${esc(x)}</li>`).join('')}</ul>` : '');
    target.hidden = false;
  }

  function buildWhatsAppMessage(data) {
    const isAssessment = data.programme === 'Reading Assessment';
    const intro = isAssessment
      ? 'Hello Golden Touch Dimension, I would like to request a Reading Assessment.'
      : 'Hello Golden Touch Dimension, I would like to request a class booking.';
    const lines = [
      intro,
      '',
      `Request type: ${isAssessment ? 'Reading Assessment Request' : 'Class Booking Request'}`,
      `Programme: ${data.programme}`,
      `Learner's name: ${data.learner}`,
      `Learner's age: ${data.age} years`,
      `Current grade: ${data.grade}`,
      `Parent / guardian: ${data.parent}`,
      `WhatsApp number: ${data.phone}`,
      `Preferred format: ${data.format} (subject to confirmation)`,
      `Preferred class type: ${data.classType} (subject to confirmation)`,
      `Preferred date: ${formatFriendlyDate(data.date)}`,
      `Preferred time: ${formatFriendlyTime(data.time)}`
    ];
    if (data.notes) {
      lines.push('', `Additional information: ${data.notes}`);
    }
    lines.push(
      '',
      isAssessment
        ? 'Please confirm availability, assessment schedule and applicable assessment fees. Thank you.'
        : 'Please confirm availability, class schedule and applicable fees. Thank you.'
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

    // Refresh minimum date in case page stayed open overnight.
    const minDate = todayISO();
    dateInput.min = minDate;

    const programme = progSelect.value;
    if (VALID_OPTIONS.indexOf(programme) === -1) {
      fail(progSelect, progSelect, 'Select a programme or Reading Assessment.');
    } else {
      progSelect.removeAttribute('aria-invalid');
    }

    const learner = learnerInput.value.trim();
    if (!learner) fail(learnerInput, learnerInput, "Enter the learner's name.");
    else learnerInput.removeAttribute('aria-invalid');

    const ageRaw = ageInput.value.trim();
    const ageNum = Number(ageRaw);
    if (!ageRaw || !Number.isInteger(ageNum) || ageNum < 2 || ageNum > 99) {
      fail(ageInput, ageInput, "Enter the learner's age in whole years (2 to 99).");
    } else {
      ageInput.removeAttribute('aria-invalid');
    }

    const grade = gradeSelect.value.trim();
    if (!grade) fail(gradeSelect, gradeSelect, "Select the learner's current grade.");
    else gradeSelect.removeAttribute('aria-invalid');

    const parent = parentInput.value.trim();
    if (!parent) fail(parentInput, parentInput, "Enter the parent or guardian's name.");
    else parentInput.removeAttribute('aria-invalid');

    const phone = phoneInput.value.trim();
    const digits = phone.replace(/\D/g, '');
    if (!phone || !/^[+\d\s().-]+$/.test(phone) || digits.length < 7 || digits.length > 15) {
      fail(phoneInput, phoneInput, 'Enter a valid WhatsApp phone number (7 to 15 digits).');
    } else {
      phoneInput.removeAttribute('aria-invalid');
    }

    const formatChecked = form.querySelector('input[name="learningFormat"]:checked');
    if (!formatChecked) {
      fail(formatGroup, form.querySelector('input[name="learningFormat"]'), 'Select a preferred learning format (Online or Physical).');
    } else {
      formatGroup.removeAttribute('aria-invalid');
    }

    const typeChecked = form.querySelector('input[name="classType"]:checked');
    if (!typeChecked) {
      fail(typeGroup, form.querySelector('input[name="classType"]'), 'Select a preferred class type (Individual or Group).');
    } else {
      typeGroup.removeAttribute('aria-invalid');
    }

    const dateVal = dateInput.value.trim();
    const parsedDate = parseISODate(dateVal);
    if (!dateVal || !parsedDate || dateVal < minDate) {
      fail(dateInput, dateInput, 'Select a valid preferred date (today or a future date).');
    } else {
      dateInput.removeAttribute('aria-invalid');
    }

    const timeVal = timeInput.value.trim();
    if (!timeVal || !/^([01]\d|2[0-3]):[0-5]\d/.test(timeVal)) {
      fail(timeInput, timeInput, 'Select a preferred time.');
    } else {
      timeInput.removeAttribute('aria-invalid');
    }

    if (!guardianInput.checked) {
      fail(guardianInput, guardianInput, 'Confirm parent or guardian authority and booking confirmation terms.');
    } else {
      guardianInput.removeAttribute('aria-invalid');
    }

    if (errors.length) {
      setStatus('error', 'Please check the following:', errors);
      if (firstInvalid && typeof firstInvalid.focus === 'function') firstInvalid.focus();
      return;
    }

    const msg = buildWhatsAppMessage({
      programme,
      learner,
      age: ageNum,
      grade,
      parent,
      phone,
      format: formatChecked.value,
      classType: typeChecked.value,
      date: dateVal,
      time: timeVal,
      notes: notesInput.value.trim()
    });

    openWhatsApp('https://wa.me/' + PHONE + '?text=' + encodeURIComponent(msg));
    setStatus(
      'success',
      'WhatsApp has opened with your request. Review and send the message in WhatsApp — GTD will reply to confirm availability, schedule and fees.'
    );
  });

  syncMode(progSelect.value);
})();
