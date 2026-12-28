/*
  Golden Touch Dimension – Phase 2, Module 4: Credibility & Trust UI Components.
  - Renders Founder Credentials, Our Impact, Success Stories, Testimonials, Partner Schools and Gallery
    from centralized Supabase-ready data in credibility-data.js (window.GTD_CREDIBILITY).
  - Automatically hides any section with zero published records on the public website.
  - Provides a local-only Developer Layout Preview (?preview=credibility on localhost / 127.0.0.1 / file://)
    using structural wireframe slots — never fictional people, quotes, schools, stats or stock photos.
*/
(function () {
  'use strict';

  const $ = (s, el = document) => el.querySelector(s);
  const $$ = (s, el = document) => Array.from(el.querySelectorAll(s));
  const esc = s => String(s == null ? '' : s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));

  const ICONS = {
    qualification: '<svg viewBox="0 0 24 24" width="24" height="24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M22 10 12 5 2 10l10 5 10-5Z"/><path d="M6 12.5v4.5c0 1.7 2.7 3 6 3s6-1.3 6-3v-4.5M22 10v6"/></svg>',
    certification: '<svg viewBox="0 0 24 24" width="24" height="24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="12" cy="9" r="6"/><path d="m8.5 14-1.5 7 5-2.5 5 2.5-1.5-7"/><path d="m9.8 9 1.5 1.5 3-3"/></svg>',
    experience: '<svg viewBox="0 0 24 24" width="24" height="24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="3" y="7" width="18" height="13" rx="2"/><path d="M8 7V5a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2M3 12h18"/></svg>',
    learners: '<svg viewBox="0 0 24 24" width="26" height="26" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="9" cy="8" r="3.5"/><path d="M2.5 19v-1.5a5.5 5.5 0 0 1 11 0V19"/><circle cx="17.5" cy="9.5" r="2.5"/><path d="M16 14.5a4.5 4.5 0 0 1 5.5 4.4V19"/></svg>',
    schools: '<svg viewBox="0 0 24 24" width="26" height="26" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M3 21V9l9-6 9 6v12H3Z"/><path d="M9 21v-6h6v6M7 11h.01M17 11h.01"/></svg>',
    publications: '<svg viewBox="0 0 24 24" width="26" height="26" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 6.5C9.2 4.2 5.7 4 2.5 5v14c3.2-1 6.7-.8 9.5 1.5 2.8-2.3 6.3-2.5 9.5-1.5V5c-3.2-1-6.7-.8-9.5 1.5Z"/><path d="M12 6.5V20.5"/></svg>',
    training_programmes: '<svg viewBox="0 0 24 24" width="26" height="26" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="3" y="4" width="18" height="12" rx="2"/><path d="M8 20h8M12 16v4M7 9h10M7 12h6"/></svg>',
    quote: '<svg viewBox="0 0 24 24" width="28" height="28" fill="currentColor" aria-hidden="true"><path d="M10.5 6.5C7.2 8 5.2 10.6 5 14.3c0 2.5 1.6 4.2 3.8 4.2 2 0 3.5-1.4 3.5-3.3 0-1.8-1.3-3.1-3-3.2.4-1.8 1.6-3.1 3.5-4l-2.3-1.5Zm9 0c-3.3 1.5-5.3 4.1-5.5 7.8 0 2.5 1.6 4.2 3.8 4.2 2 0 3.5-1.4 3.5-3.3 0-1.8-1.3-3.1-3-3.2.4-1.8 1.6-3.1 3.5-4l-2.3-1.5Z"/></svg>',
    crest: '<svg viewBox="0 0 24 24" width="28" height="28" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 3 4 6.5v5.5c0 5 3.4 8.2 8 9.8 4.6-1.6 8-4.8 8-9.8V6.5L12 3Z"/><path d="M9 12h6M12 9v6"/></svg>',
    zoom: '<svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true"><circle cx="11" cy="11" r="7"/><path d="m20 20-4-4M11 8v6M8 11h6"/></svg>',
    play: '<svg viewBox="0 0 24 24" width="22" height="22" fill="currentColor" aria-hidden="true"><path d="M8 5.5v13l11-6.5-11-6.5Z"/></svg>'
  };

  function wireframeDataURI(labelText, subText) {
    const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 800 600"><rect width="800" height="600" fill="#fff5e1"/><rect x="28" y="28" width="744" height="544" rx="22" fill="none" stroke="#d4a537" stroke-width="4" stroke-dasharray="14 10"/><text x="400" y="285" text-anchor="middle" font-family="Georgia,serif" font-size="30" fill="#142b49">${labelText}</text><text x="400" y="330" text-anchor="middle" font-family="Arial,sans-serif" font-size="18" fill="#536278">${subText}</text></svg>`;
    return 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(svg);
  }

  // Structural wireframe slots used ONLY in local developer preview mode — zero fictional data or stock photos.
  const PREVIEW_SLOTS = {
    founder_credentials: [
      { id: 'slot-qual', category: 'qualification', title: '[Academic qualification slot]', institution: '[Institution name]', period: '[Year]', summary: 'Awaiting verified academic qualification record.', is_placeholder: true },
      { id: 'slot-cert', category: 'certification', title: '[Professional certification slot]', institution: '[Certifying body]', period: '[Year]', summary: 'Awaiting verified literacy, diction or teaching certification.', is_placeholder: true },
      { id: 'slot-exp', category: 'experience', title: '[Teaching & leadership experience slot]', institution: '[Role / context]', period: '[Years]', summary: 'Awaiting verified professional experience summary.', is_placeholder: true }
    ],
    impact_stats: [
      { id: 'slot-learners', metric_key: 'learners', value: '—', label: 'Learners Supported', detail: '[Awaiting verified count]', is_placeholder: true },
      { id: 'slot-schools', metric_key: 'schools', value: '—', label: 'Partner Schools', detail: '[Awaiting verified count]', is_placeholder: true },
      { id: 'slot-pubs', metric_key: 'publications', value: '—', label: 'Educational Publications', detail: '[Awaiting verified count]', is_placeholder: true },
      { id: 'slot-training', metric_key: 'training_programmes', value: '—', label: 'Training Programmes', detail: '[Awaiting verified count]', is_placeholder: true }
    ],
    success_stories: [
      { id: 'slot-s1', programme: 'Phonics & Early Reading', learner_stage: '[Learner stage slot]', starting_point: '[Verified baseline observation prior to lessons]', progress_achieved: '[Verified reading or blending milestone achieved]', timeframe: '[Duration slot]', is_placeholder: true },
      { id: 'slot-s2', programme: 'Diction & Pronunciation', learner_stage: '[Learner stage slot]', starting_point: '[Verified baseline articulation note]', progress_achieved: '[Verified pronunciation & spoken confidence outcome]', timeframe: '[Duration slot]', is_placeholder: true },
      { id: 'slot-s3', programme: 'Learn English', learner_stage: '[Learner stage slot]', starting_point: '[Verified baseline comprehension note]', progress_achieved: '[Verified communication & comprehension milestone]', timeframe: '[Duration slot]', is_placeholder: true }
    ],
    testimonials: [
      { id: 'slot-t-parent', role_category: 'parent', quote: '[Verified parent feedback quote will appear in this card once genuine feedback is supplied.]', author_name: '[Verified parent attribution]', author_role: 'Parent', organisation: '', is_placeholder: true },
      { id: 'slot-t-teacher', role_category: 'teacher', quote: '[Verified teacher feedback quote will appear in this card once genuine feedback is supplied.]', author_name: '[Verified educator attribution]', author_role: 'Classroom Teacher', organisation: '[School slot]', is_placeholder: true },
      { id: 'slot-t-admin', role_category: 'administrator', quote: '[Verified school administrator feedback quote will appear in this card once genuine feedback is supplied.]', author_name: '[Verified administrator attribution]', author_role: 'School Administrator', organisation: '[School slot]', is_placeholder: true }
    ],
    partner_schools: [
      { id: 'slot-ps-1', name: '[Verified partner school slot 1]', location: '[Town / State]', logo_url: '', partnership_scope: '[Programme / textbook scope]', is_placeholder: true },
      { id: 'slot-ps-2', name: '[Verified partner school slot 2]', location: '[Town / State]', logo_url: '', partnership_scope: '[Programme / textbook scope]', is_placeholder: true },
      { id: 'slot-ps-3', name: '[Verified partner school slot 3]', location: '[Town / State]', logo_url: '', partnership_scope: '[Programme / textbook scope]', is_placeholder: true },
      { id: 'slot-ps-4', name: '[Verified partner school slot 4]', location: '[Town / State]', logo_url: '', partnership_scope: '[Programme / textbook scope]', is_placeholder: true }
    ],
    gallery_items: [
      { id: 'slot-g-photo-1', media_type: 'photo', src: wireframeDataURI('Gallery Photo Slot 1', 'Wireframe layout preview · No stock photography'), title: '[Verified activity photo title slot]', caption: 'Wireframe photo slot — click to test full-screen image enlargement.', alt_text: 'Wireframe layout placeholder for gallery photo 1', recorded_label: '[Session / event label]', is_placeholder: true },
      { id: 'slot-g-photo-2', media_type: 'photo', src: wireframeDataURI('Gallery Photo Slot 2', 'Wireframe layout preview · No stock photography'), title: '[Verified school workshop photo slot]', caption: 'Wireframe photo slot — replace with genuine GTD classroom photography.', alt_text: 'Wireframe layout placeholder for gallery photo 2', recorded_label: '[Session / event label]', is_placeholder: true },
      { id: 'slot-g-video-1', media_type: 'video', src: '', poster_url: wireframeDataURI('Gallery Video Slot', 'Wireframe layout preview · Click to test video modal'), title: '[Verified session video clip slot]', caption: 'Wireframe video slot — supply a verified .mp4 or .webm file in credibility-data.js for playback.', alt_text: 'Wireframe layout placeholder for gallery video', recorded_label: '[Video clip label]', is_placeholder: true }
    ]
  };

  function isLocalHost() {
    const h = window.location.hostname;
    return h === 'localhost' || h === '127.0.0.1' || h === '[::1]' || h === '::1' || window.location.protocol === 'file:';
  }

  function queryWantsPreview() {
    try {
      const p = new URLSearchParams(window.location.search).get('preview');
      return p === 'credibility' || p === '1' || p === 'true' || p === 'all';
    } catch (e) {
      return false;
    }
  }

  let previewMode = isLocalHost() && queryWantsPreview();
  let currentData = window.GTD_CREDIBILITY || {};
  let activeGalleryItems = [];
  let testimonialFilter = 'all';
  let galleryFilter = 'all';

  function publishedRows(arr) {
    if (!Array.isArray(arr)) return [];
    return arr
      .filter(item => item && item.published !== false)
      .slice()
      .sort((a, b) => (Number(a.sort_order) || 0) - (Number(b.sort_order) || 0));
  }

  function resolveCollection(key, data) {
    const real = publishedRows(data && data[key]);
    if (real.length) return { items: real, isPreview: false };
    if (previewMode && isLocalHost()) return { items: PREVIEW_SLOTS[key] || [], isPreview: true };
    return { items: [], isPreview: false };
  }

  /* ---------- Subtle scroll reveal ---------- */
  const reduceMotion = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const observer = (!reduceMotion && 'IntersectionObserver' in window)
    ? new IntersectionObserver(entries => {
        entries.forEach(entry => {
          if (entry.isIntersecting) {
            entry.target.classList.add('is-visible');
            observer.unobserve(entry.target);
          }
        });
      }, { threshold: 0.08 })
    : null;

  function activateReveals(root) {
    $$('.cred-reveal', root).forEach(el => {
      if (observer) observer.observe(el);
      else el.classList.add('is-visible');
    });
  }

  function slotBadge(isPlaceholder) {
    return isPlaceholder ? '<span class="cred-slot-badge">Layout slot</span>' : '';
  }

  /* ---------- 1. Founder Credentials ---------- */
  const CRED_GROUPS = [
    { key: 'qualification', label: 'Qualifications', icon: ICONS.qualification },
    { key: 'certification', label: 'Certifications', icon: ICONS.certification },
    { key: 'experience', label: 'Professional Experience', icon: ICONS.experience }
  ];

  function renderCredentials(data) {
    const sec = $('#founder-credentials');
    const grid = $('#credentials-grid');
    if (!sec || !grid) return;
    const { items } = resolveCollection('founder_credentials', data);
    if (!items.length) { sec.hidden = true; grid.innerHTML = ''; return; }

    const groups = CRED_GROUPS.map(g => ({
      meta: g,
      rows: items.filter(i => (i.category || 'qualification') === g.key)
    })).filter(g => g.rows.length > 0);

    grid.innerHTML = groups.map(g => `
      <article class="cred-card cred-group-card cred-reveal">
        <div class="cred-group-head">
          <span class="cred-icon">${g.meta.icon}</span>
          <h3>${esc(g.meta.label)}</h3>
        </div>
        <ul class="cred-entry-list">
          ${g.rows.map(r => `
            <li class="cred-entry${r.is_placeholder ? ' is-slot' : ''}">
              <div class="cred-entry-top">
                <strong>${esc(r.title)}</strong>
                ${slotBadge(r.is_placeholder)}
              </div>
              ${(r.institution || r.period) ? `<p class="cred-entry-meta">${esc([r.institution, r.period].filter(Boolean).join(' · '))}</p>` : ''}
              ${r.summary ? `<p class="cred-entry-summary">${esc(r.summary)}</p>` : ''}
            </li>`).join('')}
        </ul>
      </article>`).join('');
    sec.hidden = false;
    activateReveals(sec);
  }

  /* ---------- 2. Our Impact ---------- */
  function renderImpact(data) {
    const sec = $('#impact');
    const grid = $('#impact-grid');
    if (!sec || !grid) return;
    const { items } = resolveCollection('impact_stats', data);
    if (!items.length) { sec.hidden = true; grid.innerHTML = ''; return; }

    grid.innerHTML = items.map(item => {
      const icon = ICONS[item.metric_key] || ICONS.learners;
      return `
        <article class="impact-card cred-reveal${item.is_placeholder ? ' is-slot' : ''}">
          <div class="impact-top">
            <span class="impact-icon">${icon}</span>
            ${slotBadge(item.is_placeholder)}
          </div>
          <p class="impact-value">${esc(item.value)}</p>
          <h3 class="impact-label">${esc(item.label)}</h3>
          ${item.detail ? `<p class="impact-detail">${esc(item.detail)}</p>` : ''}
        </article>`;
    }).join('');
    sec.hidden = false;
    activateReveals(sec);
  }

  /* ---------- 3. Success Stories ---------- */
  function renderStories(data) {
    const sec = $('#success-stories');
    const grid = $('#stories-grid');
    if (!sec || !grid) return;
    const { items } = resolveCollection('success_stories', data);
    if (!items.length) { sec.hidden = true; grid.innerHTML = ''; return; }

    grid.innerHTML = items.map(s => `
      <article class="cred-card story-card cred-reveal${s.is_placeholder ? ' is-slot' : ''}">
        <div class="story-head">
          <span class="track-tag">${esc(s.programme || 'Programme')}</span>
          ${s.learner_stage ? `<span class="story-stage">${esc(s.learner_stage)}</span>` : ''}
          ${slotBadge(s.is_placeholder)}
        </div>
        <div class="story-steps">
          <div class="story-step">
            <span class="story-step-label">Starting point</span>
            <p>${esc(s.starting_point || '')}</p>
          </div>
          <div class="story-step achieved">
            <span class="story-step-label">Progress achieved</span>
            <p>${esc(s.progress_achieved || '')}</p>
          </div>
        </div>
        ${s.timeframe ? `<p class="story-meta">Timeframe: <strong>${esc(s.timeframe)}</strong></p>` : ''}
      </article>`).join('');
    sec.hidden = false;
    activateReveals(sec);
  }

  /* ---------- 4. Testimonials ---------- */
  const ROLE_LABELS = {
    all: 'All feedback',
    parent: 'Parents',
    teacher: 'Teachers',
    administrator: 'School Administrators'
  };
  const ROLE_BADGE = {
    parent: 'Parent',
    teacher: 'Teacher',
    administrator: 'School Administrator'
  };

  function renderTestimonials(data) {
    const sec = $('#testimonials');
    const grid = $('#testimonials-grid');
    const filterBar = $('#testimonials-filters');
    if (!sec || !grid || !filterBar) return;
    const { items } = resolveCollection('testimonials', data);
    if (!items.length) { sec.hidden = true; filterBar.hidden = true; grid.innerHTML = ''; return; }

    const rolesPresent = Array.from(new Set(items.map(i => i.role_category).filter(r => ROLE_LABELS[r])));
    if (testimonialFilter !== 'all' && rolesPresent.indexOf(testimonialFilter) === -1) {
      testimonialFilter = 'all';
    }

    if (rolesPresent.length > 1) {
      const tabs = ['all'].concat(rolesPresent);
      filterBar.innerHTML = tabs.map(role => `
        <button type="button" class="cred-filter-btn${testimonialFilter === role ? ' active' : ''}" data-testimonial-filter="${esc(role)}" aria-pressed="${testimonialFilter === role}">
          ${esc(ROLE_LABELS[role])}
        </button>`).join('');
      filterBar.hidden = false;
    } else {
      filterBar.hidden = true;
      filterBar.innerHTML = '';
    }

    const visible = testimonialFilter === 'all' ? items : items.filter(i => i.role_category === testimonialFilter);
    grid.innerHTML = visible.map(t => {
      const badge = ROLE_BADGE[t.role_category] || t.author_role || 'Community';
      const sub = [t.author_role, t.organisation].filter(Boolean).join(' · ');
      return `
        <figure class="cred-card testimonial-card cred-reveal${t.is_placeholder ? ' is-slot' : ''}">
          <div class="testimonial-top">
            <span class="quote-mark">${ICONS.quote}</span>
            <div class="testimonial-badges">
              <span class="track-tag">${esc(badge)}</span>
              ${slotBadge(t.is_placeholder)}
            </div>
          </div>
          <blockquote><p>${esc(t.quote)}</p></blockquote>
          <figcaption>
            <strong>${esc(t.author_name || '')}</strong>
            ${sub ? `<small>${esc(sub)}</small>` : ''}
          </figcaption>
        </figure>`;
    }).join('');
    sec.hidden = false;
    activateReveals(sec);
  }

  /* ---------- 5. Partner Schools ---------- */
  function renderPartnerSchools(data) {
    const sec = $('#partner-schools');
    const grid = $('#cred-schools-grid');
    if (!sec || !grid) return;
    let resolved = resolveCollection('partner_schools', data);
    if (!resolved.items.length && Array.isArray(window.GTD_PARTNER_SCHOOLS)) {
      const legacy = publishedRows(window.GTD_PARTNER_SCHOOLS).filter(s => s.name);
      if (legacy.length) resolved = { items: legacy, isPreview: false };
    }
    if (!resolved.items.length) { sec.hidden = true; grid.innerHTML = ''; return; }

    grid.innerHTML = resolved.items.map(s => {
      const logoSrc = s.logo_url || s.logo || '';
      const media = logoSrc
        ? `<img src="${esc(logoSrc)}" alt="${esc(s.name)} logo" width="68" height="68" loading="lazy" decoding="async">`
        : `<span class="school-crest-slot" aria-hidden="true">${ICONS.crest}</span>`;
      const nameBlock = s.website_url
        ? `<a href="${esc(s.website_url)}" target="_blank" rel="noopener noreferrer" class="school-link">${esc(s.name)} <span aria-hidden="true">↗</span></a>`
        : `<strong>${esc(s.name)}</strong>`;
      return `
        <article class="cred-card school-card cred-reveal${s.is_placeholder ? ' is-slot' : ''}">
          <div class="school-logo-wrap">${media}</div>
          <div class="school-meta">
            ${slotBadge(s.is_placeholder)}
            ${nameBlock}
            ${s.location ? `<span class="school-loc">${esc(s.location)}</span>` : ''}
            ${s.partnership_scope ? `<small>${esc(s.partnership_scope)}</small>` : ''}
          </div>
        </article>`;
    }).join('');
    sec.hidden = false;
    activateReveals(sec);
  }

  /* ---------- 6. Gallery (Photo Enlargement & Video Playback) ---------- */
  const GALLERY_LABELS = { all: 'All media', photo: 'Photos', video: 'Videos' };

  function renderGallery(data) {
    const sec = $('#gallery');
    const grid = $('#gallery-grid');
    const filterBar = $('#gallery-filters');
    if (!sec || !grid || !filterBar) return;
    const { items } = resolveCollection('gallery_items', data);
    activeGalleryItems = items;
    if (!items.length) { sec.hidden = true; filterBar.hidden = true; grid.innerHTML = ''; return; }

    const typesPresent = Array.from(new Set(items.map(i => i.media_type === 'video' ? 'video' : 'photo')));
    if (galleryFilter !== 'all' && typesPresent.indexOf(galleryFilter) === -1) {
      galleryFilter = 'all';
    }

    if (typesPresent.length > 1) {
      filterBar.innerHTML = ['all'].concat(typesPresent).map(tp => `
        <button type="button" class="cred-filter-btn${galleryFilter === tp ? ' active' : ''}" data-gallery-filter="${esc(tp)}" aria-pressed="${galleryFilter === tp}">
          ${esc(GALLERY_LABELS[tp])}
        </button>`).join('');
      filterBar.hidden = false;
    } else {
      filterBar.hidden = true;
      filterBar.innerHTML = '';
    }

    const visible = items
      .map((item, idx) => ({ item, idx }))
      .filter(entry => galleryFilter === 'all' || (entry.item.media_type === 'video' ? 'video' : 'photo') === galleryFilter);

    grid.innerHTML = visible.map(({ item, idx }) => {
      const isVideo = item.media_type === 'video';
      const thumb = isVideo ? (item.poster_url || wireframeDataURI('Video Clip', item.title || 'Click to play')) : item.src;
      const actionLabel = isVideo ? `Play video: ${item.title || 'Gallery video'}` : `Enlarge photo: ${item.title || 'Gallery photo'}`;
      return `
        <article class="cred-card gallery-card cred-reveal${item.is_placeholder ? ' is-slot' : ''}">
          <button type="button" class="gallery-trigger" data-gallery-open="${idx}" aria-label="${esc(actionLabel)}">
            <img src="${esc(thumb)}" alt="${esc(item.alt_text || item.title || '')}" width="600" height="450" loading="lazy" decoding="async">
            <span class="gallery-type-pill">${isVideo ? 'Video' : 'Photo'}</span>
            <span class="gallery-action-icon${isVideo ? ' is-video' : ''}">${isVideo ? ICONS.play : ICONS.zoom}</span>
          </button>
          <div class="gallery-body">
            <div class="gallery-meta-row">
              ${item.recorded_label ? `<span class="gallery-date">${esc(item.recorded_label)}</span>` : ''}
              ${slotBadge(item.is_placeholder)}
            </div>
            <h3>${esc(item.title || '')}</h3>
            ${item.caption ? `<p>${esc(item.caption)}</p>` : ''}
          </div>
        </article>`;
    }).join('');
    sec.hidden = false;
    activateReveals(sec);
  }

  /* ---------- Media Dialog (Image Lightbox + Video Player) ---------- */
  const mediaDialog = $('#media-dialog');
  const mediaStage = $('#media-dialog-stage');
  const mediaTitle = $('#media-dialog-title');
  const mediaCaption = $('#media-dialog-caption');

  function cleanupMediaStage() {
    if (!mediaStage) return;
    const vid = $('video', mediaStage);
    if (vid) {
      try { vid.pause(); } catch (e) { /* ignore */ }
      vid.removeAttribute('src');
      try { vid.load(); } catch (e) { /* ignore */ }
    }
    mediaStage.innerHTML = '';
  }

  if (mediaDialog) {
    mediaDialog.addEventListener('close', cleanupMediaStage);
    mediaDialog.addEventListener('click', e => {
      if (e.target === mediaDialog || e.target.closest('[data-close]')) {
        if (typeof mediaDialog.close === 'function') mediaDialog.close();
        else { mediaDialog.removeAttribute('open'); cleanupMediaStage(); }
      }
    });
  }

  function openMediaItem(index) {
    const item = activeGalleryItems[index];
    if (!item || !mediaDialog || !mediaStage) return;
    cleanupMediaStage();
    const isVideo = item.media_type === 'video';
    if (isVideo) {
      if (item.src) {
        mediaStage.innerHTML = `<video id="media-dialog-video" class="media-dialog-video" controls playsinline preload="metadata"${item.poster_url ? ` poster="${esc(item.poster_url)}"` : ''} src="${esc(item.src)}">Your browser does not support HTML5 video playback.</video>`;
      } else {
        mediaStage.innerHTML = `
          <div class="media-video-slot">
            <video id="media-dialog-video" class="media-dialog-video" controls playsinline${item.poster_url ? ` poster="${esc(item.poster_url)}"` : ''}></video>
            <p class="media-slot-notice">Video player ready — add a verified <code>.mp4</code> or <code>.webm</code> path to <code>gallery_items</code> in <code>credibility-data.js</code> to enable video playback.</p>
          </div>`;
      }
    } else {
      mediaStage.innerHTML = `<img id="media-dialog-img" class="media-dialog-img" src="${esc(item.src)}" alt="${esc(item.alt_text || item.title || '')}">`;
    }
    if (mediaTitle) mediaTitle.textContent = item.title || '';
    if (mediaCaption) mediaCaption.textContent = item.caption || '';
    if (!mediaDialog.open) {
      if (typeof mediaDialog.showModal === 'function') mediaDialog.showModal();
      else mediaDialog.setAttribute('open', '');
    }
    if (isVideo && item.src) {
      const vid = $('#media-dialog-video', mediaStage);
      if (vid && typeof vid.play === 'function') vid.play().catch(() => {});
    }
  }

  /* ---------- Delegated Events & Developer Preview Banner ---------- */
  const devBanner = $('#cred-dev-banner');
  const devExitBtn = $('#cred-dev-exit');

  function syncDevBanner() {
    if (!devBanner) return;
    devBanner.hidden = !(previewMode && isLocalHost());
  }

  function renderAll(data) {
    if (data && typeof data === 'object') currentData = data;
    syncDevBanner();
    renderCredentials(currentData);
    renderImpact(currentData);
    renderStories(currentData);
    renderTestimonials(currentData);
    renderPartnerSchools(currentData);
    renderGallery(currentData);
  }

  function setPreview(enable) {
    if (!isLocalHost()) {
      previewMode = false;
      renderAll(currentData);
      return false;
    }
    previewMode = Boolean(enable);
    renderAll(currentData);
    return previewMode;
  }

  if (devExitBtn) {
    devExitBtn.addEventListener('click', () => {
      setPreview(false);
      try {
        const u = new URL(window.location.href);
        u.searchParams.delete('preview');
        window.history.replaceState({}, '', u.pathname + u.search + u.hash);
      } catch (e) { /* ignore */ }
    });
  }

  document.addEventListener('click', e => {
    const tBtn = e.target.closest('[data-testimonial-filter]');
    if (tBtn) {
      testimonialFilter = tBtn.dataset.testimonialFilter;
      renderTestimonials(currentData);
      return;
    }
    const gBtn = e.target.closest('[data-gallery-filter]');
    if (gBtn) {
      galleryFilter = gBtn.dataset.galleryFilter;
      renderGallery(currentData);
      return;
    }
    const openBtn = e.target.closest('[data-gallery-open]');
    if (openBtn) {
      openMediaItem(Number(openBtn.dataset.galleryOpen));
    }
  });

  window.GTD_CREDIBILITY_UI = {
    render: renderAll,
    setPreview,
    isLocalHost,
    isPreviewActive: () => previewMode && isLocalHost()
  };

  renderAll(currentData);
})();
