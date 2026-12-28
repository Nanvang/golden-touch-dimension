/*
  Golden Touch Dimension – Phase 2, Module 4: Credibility & Trust Data Store.

  IMPORTANT CONTENT RULES:
  - Keep every array empty ([]) until genuine, verified GTD records and media are supplied.
  - Any section whose array is empty is automatically hidden on the public website.
  - Do NOT add fictional testimonials, people, success stories, qualifications, statistics,
    partner schools, or stock photographs.

  LOCAL DEVELOPER PREVIEW:
  - Open the site locally on localhost / 127.0.0.1 / file:// with `?preview=credibility`
    (e.g. http://localhost:8000/?preview=credibility) to preview all six prepared layouts
    with clearly labelled structural wireframe slots. Preview mode is disabled on public hosts.

  FUTURE SUPABASE INTEGRATION:
  - Each collection uses flat, snake_case record fields aligned 1:1 with future Supabase
    PostgreSQL tables (`id`, `sort_order`, `published`, plus table-specific columns).
  - When a Supabase client is introduced later, fetch published rows ordered by `sort_order`
    and pass the result object to `window.GTD_CREDIBILITY_UI.render(data)`.

  RECORD SCHEMAS:
  1. founder_credentials:
     { id, category: 'qualification'|'certification'|'experience', title, institution, period, summary, sort_order, published: true }
  2. impact_stats:
     { id, metric_key: 'learners'|'schools'|'publications'|'training_programmes', value, label, detail, sort_order, published: true }
  3. success_stories:
     { id, programme, learner_stage, starting_point, progress_achieved, timeframe, sort_order, published: true }
  4. testimonials:
     { id, role_category: 'parent'|'teacher'|'administrator', quote, author_name, author_role, organisation, sort_order, published: true }
  5. partner_schools:
     { id, name, location, logo_url, partnership_scope, website_url, sort_order, published: true }
  6. gallery_items:
     { id, media_type: 'photo'|'video', src, poster_url, title, caption, alt_text, recorded_label, sort_order, published: true }
*/
window.GTD_CREDIBILITY = {
  schemaVersion: 1,
  tables: {
    founder_credentials: 'founder_credentials',
    impact_stats: 'impact_stats',
    success_stories: 'success_stories',
    testimonials: 'testimonials',
    partner_schools: 'partner_schools',
    gallery_items: 'gallery_items'
  },
  founder_credentials: [],
  impact_stats: [],
  success_stories: [],
  testimonials: [],
  partner_schools: [],
  gallery_items: []
};
