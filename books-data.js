/*
  Golden Touch Dimension – book catalogue data (8 editions: Reception through Grade 5).
  Edit this file to update books, prices, descriptions, mockups, flat covers and preview pages.

  Fields
  - id:          unique short name (used for the cart; do not change once customers are using it)
  - title, author, grade, shortGrade
  - price:       SAMPLE price in Naira, as a plain number (e.g. 2500). Prices & availability are subject to confirmation.
  - mockup:      path to the trimmed 3D standalone book mockup PNG shown on product cards
  - cover:       path to the original flat cover image opened when a visitor enlarges the cover
  - description: short description shown on the details screen
  - details:     extra product information rows ("Label": "Value")
  - previews:    paths to real interior sample pages. Leave as [] until supplied by the author.
*/
window.GTD_SHOP = {
  currency: '₦',
  priceNote: 'Sample price and availability subject to confirmation. GTD will confirm final pricing, stock and delivery on WhatsApp.',
  previewPlaceholders: 3,
  books: [
    {
      id: 'reception',
      title: 'A Complete Guide to Good Pronunciation',
      author: 'Goodness C. Oyibo-Ikechukwu',
      grade: 'Reception (Kindergarten)',
      shortGrade: 'Reception',
      price: 2500,
      mockup: 'assets/books/reception-mockup.png',
      cover: 'assets/books/reception-mockup.png',
      description: 'The Reception (Kindergarten) edition of A Complete Guide to Good Pronunciation, introducing foundational sounds and early speech habits. Availability and final price are subject to confirmation.',
      details: { Series: 'A Complete Guide to Good Pronunciation (Reception to Grade 5)', Availability: 'Subject to confirmation', Format: 'To be confirmed', Pages: 'To be confirmed', ISBN: 'To be confirmed' },
      previews: []
    },
    {
      id: 'nursery-1',
      title: 'A Complete Guide to Good Pronunciation',
      author: 'Goodness C. Oyibo-Ikechukwu',
      grade: 'Nursery 1',
      shortGrade: 'Nursery 1',
      price: 2500,
      mockup: 'assets/books/nursery-1-mockup.png',
      cover: 'assets/books/nursery-1.jpg',
      description: 'The Nursery 1 edition of A Complete Guide to Good Pronunciation. A full description will be added when supplied by the author.',
      details: { Series: 'A Complete Guide to Good Pronunciation (Reception to Grade 5)', Format: 'To be confirmed', Pages: 'To be confirmed', ISBN: 'To be confirmed' },
      previews: []
    },
    {
      id: 'nursery-2',
      title: 'A Complete Guide to Good Pronunciation',
      author: 'Goodness C. Oyibo-Ikechukwu',
      grade: 'Nursery 2',
      shortGrade: 'Nursery 2',
      price: 2500,
      mockup: 'assets/books/nursery-2-mockup.png',
      cover: 'assets/books/nursery-2.jpg',
      description: 'The Nursery 2 edition of A Complete Guide to Good Pronunciation. A full description will be added when supplied by the author.',
      details: { Series: 'A Complete Guide to Good Pronunciation (Reception to Grade 5)', Format: 'To be confirmed', Pages: 'To be confirmed', ISBN: 'To be confirmed' },
      previews: []
    },
    {
      id: 'grade-1',
      title: 'A Complete Guide to Good Pronunciation',
      author: 'Goodness C. Oyibo-Ikechukwu',
      grade: 'Grade 1',
      shortGrade: 'Grade 1',
      price: 3000,
      mockup: 'assets/books/grade-1-mockup.png',
      cover: 'assets/books/grade-1.jpg',
      description: 'The Grade 1 edition of A Complete Guide to Good Pronunciation. A full description will be added when supplied by the author.',
      details: { Series: 'A Complete Guide to Good Pronunciation (Reception to Grade 5)', Format: 'To be confirmed', Pages: 'To be confirmed', ISBN: 'To be confirmed' },
      previews: []
    },
    {
      id: 'grade-2',
      title: 'A Complete Guide to Good Pronunciation',
      author: 'Goodness C. Oyibo-Ikechukwu',
      grade: 'Grade 2',
      shortGrade: 'Grade 2',
      price: 3000,
      mockup: 'assets/books/grade-2-mockup.png',
      cover: 'assets/books/grade-2.jpg',
      description: 'The Grade 2 edition of A Complete Guide to Good Pronunciation. A full description will be added when supplied by the author.',
      details: { Series: 'A Complete Guide to Good Pronunciation (Reception to Grade 5)', Format: 'To be confirmed', Pages: 'To be confirmed', ISBN: 'To be confirmed' },
      previews: []
    },
    {
      id: 'grade-3',
      title: 'A Complete Guide to Good Pronunciation',
      author: 'Goodness C. Oyibo-Ikechukwu',
      grade: 'Grade 3',
      shortGrade: 'Grade 3',
      price: 3500,
      mockup: 'assets/books/grade-3-mockup.png',
      cover: 'assets/books/grade-3.jpg',
      description: 'The Grade 3 edition of A Complete Guide to Good Pronunciation. A full description will be added when supplied by the author.',
      details: { Series: 'A Complete Guide to Good Pronunciation (Reception to Grade 5)', Format: 'To be confirmed', Pages: 'To be confirmed', ISBN: 'To be confirmed' },
      previews: []
    },
    {
      id: 'grade-4',
      title: 'A Complete Guide to Good Pronunciation',
      author: 'Goodness C. Oyibo-Ikechukwu',
      grade: 'Grade 4',
      shortGrade: 'Grade 4',
      price: 3500,
      mockup: 'assets/books/grade-4-mockup.png',
      cover: 'assets/books/grade-4.jpg',
      description: 'The Grade 4 edition of A Complete Guide to Good Pronunciation. A full description will be added when supplied by the author.',
      details: { Series: 'A Complete Guide to Good Pronunciation (Reception to Grade 5)', Format: 'To be confirmed', Pages: 'To be confirmed', ISBN: 'To be confirmed' },
      previews: []
    },
    {
      id: 'grade-5',
      title: 'A Complete Guide to Good Pronunciation',
      author: 'Goodness C. Oyibo-Ikechukwu',
      grade: 'Grade 5',
      shortGrade: 'Grade 5',
      price: 4000,
      mockup: 'assets/books/grade-5-mockup.png',
      cover: 'assets/books/grade-5.jpg',
      description: 'The Grade 5 edition of A Complete Guide to Good Pronunciation. A full description will be added when supplied by the author.',
      details: { Series: 'A Complete Guide to Good Pronunciation (Reception to Grade 5)', Format: 'To be confirmed', Pages: 'To be confirmed', ISBN: 'To be confirmed' },
      previews: []
    }
  ]
};
