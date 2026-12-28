# Golden Touch Dimension
Mobile-first static one-page website for parents, learners and schools.

## Preview
Open index.html or run `python -m http.server 8000` in this directory, then visit http://localhost:8000.

## WhatsApp launch setup
WhatsApp is configured to +234 812 637 6023, as provided by the owner. The site opens the WhatsApp chat and the enquiry form pre-fills the selected service and message. Confirm the number is registered to the business before public launch.

## Book catalogue & ordering system
The Books section contains seven editions of A Complete Guide to Good Pronunciation by Goodness C. Oyibo-Ikechukwu, from Nursery 1 and 2 to Grades 1–5, using the original supplied covers:
- **Catalogue & details:** Each edition displays title, author, grade level, sample price (clearly marked as subject to confirmation), cover zoom lightbox, View Details dialog (with clearly labelled temporary sample-page placeholders until the author supplies interior pages), and Add to Cart.
- **Shopping cart:** Persisted in `localStorage` (`gtd-cart-v1`) with item badge count, quantity controls, automatic estimated subtotals, and WhatsApp checkout (`+234 812 637 6023`). No online payment is taken.
- **School bulk ordering:** Dedicated bulk order form capturing school name, contact person, phone number, school location, required books/quantities (or copied from cart), and additional instructions, formatted for WhatsApp confirmation.
- **Editing book data:** Edit `books-data.js` (`window.GTD_SHOP`) to update prices, descriptions, product details, or interior sample preview paths (`previews: [...]`).

## Class booking & reading assessment
The `#booking` section (`booking.js`) lets parents, guardians, and adult learners request **Phonics & Early Reading**, **Diction & Pronunciation**, **Learn English**, or a **Reading Assessment**:
- Captures learner's name, age, current grade, parent/guardian name and WhatsApp number, online/physical format preference, individual/group class preference, preferred date and time, optional notes, and parent/guardian authority confirmation.
- All requests are sent as a structured WhatsApp message to `+234 812 637 6023`. Availability, schedules, class fees, and reading assessment fees are confirmed directly by GTD; no online payment or automatic booking confirmation is performed.

## School partnerships
The `#partnerships` section (`partnerships.js`) presents GTD's five school offerings (Literacy & Phonics, Diction & Pronunciation, English Learning, Bulk Textbook Supply, and planned Teacher Training), a 4-step partnership process, a school-specific FAQ, and a multi-service **Request a Proposal** form directed to WhatsApp (`+234 812 637 6023`).

## Credibility & trust (Supabase-ready)
`credibility-data.js` (`window.GTD_CREDIBILITY`) and `credibility.js` (`window.GTD_CREDIBILITY_UI`) prepare six reusable sections: **Founder Credentials** (`#founder-credentials`), **Our Impact** (`#impact`), **Success Stories** (`#success-stories`), **Testimonials** (`#testimonials`), **Partner Schools** (`#partner-schools`), and **Photo & Video Gallery** (`#gallery` + `#media-dialog` lightbox/video player):
- **Public behaviour:** All six arrays start empty (`[]`), and any empty section remains completely hidden (`hidden`) on the public website until genuine, verified records are added. No fictional quotes, people, schools, statistics, or stock photos are included.
- **Local developer preview:** Open `http://localhost:8000/?preview=credibility` (only active on `localhost` / `127.0.0.1` / `file://`) to preview all six layouts, filter tabs, image enlargement, and video player modal using structural wireframe slots.
- **Future Supabase integration:** Flat `snake_case` record schemas (`id`, `sort_order`, `published`, etc.) match future PostgreSQL tables and can be rendered asynchronously via `window.GTD_CREDIBILITY_UI.render(data)`.

## GitHub Pages
Create a repository named golden-touch-dimension, upload or push the project files in its root, then open Settings > Pages, choose Deploy from a branch > main > /(root), and Save. No build required. The site works from a repository subpath.

Teacher Training and Future Programmes are shown as planned, not active services. The teaching scene is an AI-generated illustration based on the founder's photograph. Review this and verify all copy before public launch.

## Programme images
Each programme card shows a 3:2 illustrative image (assets/phonics.png, diction.png, learn-english.png, school-programmes.png, teacher-training.png, future-programmes.png). These are AI-generated illustrations; no visible caption is shown on the site, and each image keeps descriptive alt text. The Books & Learning Resources card uses the existing book covers.
