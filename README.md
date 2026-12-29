# Golden Touch Dimension
Multi-page static website for parents, learners and schools, built for GitHub Pages without backend dependencies.

## Pages
- **Home (`index.html`):** Brand overview, featured learning pathways, bookstore highlight, founder profile, collapsible general FAQ, and Module 4 Credibility & Trust containers (hidden until verified records are added).
- **Bookstore (`books.html`):** Eight graded editions of *A Complete Guide to Good Pronunciation* by Goodness C. Oyibo-Ikechukwu (Reception / Kindergarten to Grade 5) displayed with trimmed 3D standalone book mockups, grade filter pills, sample prices (`₦2,500`–`₦4,000`, availability and prices subject to confirmation), original flat-cover zoom lightbox, product details modal with temporary sample-page placeholders, persistent shopping cart, and school bulk order trigger.
- **Programmes & Services (`programmes.html`):** Phonics & Early Reading, Diction & Pronunciation, Learn English, 1-on-1 Reading Assessment, Planned Teacher Training, Future Programmes, and the School Partnerships showcase & 4-step process.

## Progressive-disclosure modal forms (`modals.js` & `shop.js`)
Lengthy forms are never displayed directly on any page. Clicking the corresponding action button opens an accessible `<dialog>` modal (centered on desktop/tablet, full-screen panel on mobile) with draft persistence (`sessionStorage`) and WhatsApp submission to `+234 812 637 6023`:
1. **Class booking** (`data-open-modal="booking"`)
2. **Reading assessment** (`data-open-modal="assessment"`)
3. **School partnership proposal** (`data-open-modal="partnership"`)
4. **Book order & checkout** (slide-over `#cart-drawer` persisted in `localStorage`, plus `#bulk-order-dialog` via `data-open-modal="bulk-order"`)
5. **General enquiry** (`data-open-modal="enquiry"`)
6. **Teacher training registration of interest** (`data-open-modal="teacher-training"`)

## Editing data & local Credibility preview
- **Book catalogue:** Edit `books-data.js` (`window.GTD_SHOP`) to update prices, descriptions, specs, or interior sample preview paths (`previews: [...]`).
- **Credibility & trust (Supabase-ready):** Edit `credibility-data.js` (`window.GTD_CREDIBILITY`). All six collections start empty (`[]`) and remain hidden on the public website until genuine verified content is supplied. Open `http://localhost:8000/?preview=credibility` locally to preview all six prepared layouts.
