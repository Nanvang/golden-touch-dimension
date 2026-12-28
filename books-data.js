/*
  Golden Touch Dimension – book catalogue data.
  Edit this file to update books, prices, descriptions and preview pages. No other file needs to change.

  Fields
  - id:          unique short name (used for the cart; do not change once customers are using it)
  - title, author, grade
  - price:       SAMPLE price in Naira, as a plain number (e.g. 2500). Prices are shown as "subject to confirmation".
  - cover:       path to the cover image
  - description: short description shown on the details screen
  - details:     extra product information rows ("Label": "Value")
  - previews:    paths to real interior sample pages, e.g. ['assets/books/previews/nursery-1/page-1.jpg'].
                 Leave as [] until the founder supplies the pages. Clearly labelled placeholders are shown instead.
*/
window.GTD_SHOP = {
  currency: '₦',
  priceNote: 'Sample price, subject to confirmation. GTD will confirm the final price and availability on WhatsApp.',
  previewPlaceholders: 3,
  books: [
    {
      id: 'nursery-1',
      title: 'A Complete Guide to Good Pronunciation',
      author: 'Goodness C. Oyibo-Ikechukwu',
      grade: 'Nursery 1',
      price: 2500,
      cover: 'assets/books/nursery-1.jpg',
      description: 'The Nursery 1 edition of A Complete Guide to Good Pronunciation. A full description will be added when supplied by the author.',
      details: { Series: 'A Complete Guide to Good Pronunciation (Nursery 1 to Grade 5)', Format: 'To be confirmed', Pages: 'To be confirmed', ISBN: 'To be confirmed' },
      previews: []
    },
    {
      id: 'nursery-2',
      title: 'A Complete Guide to Good Pronunciation',
      author: 'Goodness C. Oyibo-Ikechukwu',
      grade: 'Nursery 2',
      price: 2500,
      cover: 'assets/books/nursery-2.jpg',
      description: 'The Nursery 2 edition of A Complete Guide to Good Pronunciation. A full description will be added when supplied by the author.',
      details: { Series: 'A Complete Guide to Good Pronunciation (Nursery 1 to Grade 5)', Format: 'To be confirmed', Pages: 'To be confirmed', ISBN: 'To be confirmed' },
      previews: []
    },
    {
      id: 'grade-1',
      title: 'A Complete Guide to Good Pronunciation',
      author: 'Goodness C. Oyibo-Ikechukwu',
      grade: 'Grade 1',
      price: 3000,
      cover: 'assets/books/grade-1.jpg',
      description: 'The Grade 1 edition of A Complete Guide to Good Pronunciation. A full description will be added when supplied by the author.',
      details: { Series: 'A Complete Guide to Good Pronunciation (Nursery 1 to Grade 5)', Format: 'To be confirmed', Pages: 'To be confirmed', ISBN: 'To be confirmed' },
      previews: []
    },
    {
      id: 'grade-2',
      title: 'A Complete Guide to Good Pronunciation',
      author: 'Goodness C. Oyibo-Ikechukwu',
      grade: 'Grade 2',
      price: 3000,
      cover: 'assets/books/grade-2.jpg',
      description: 'The Grade 2 edition of A Complete Guide to Good Pronunciation. A full description will be added when supplied by the author.',
      details: { Series: 'A Complete Guide to Good Pronunciation (Nursery 1 to Grade 5)', Format: 'To be confirmed', Pages: 'To be confirmed', ISBN: 'To be confirmed' },
      previews: []
    },
    {
      id: 'grade-3',
      title: 'A Complete Guide to Good Pronunciation',
      author: 'Goodness C. Oyibo-Ikechukwu',
      grade: 'Grade 3',
      price: 3500,
      cover: 'assets/books/grade-3.jpg',
      description: 'The Grade 3 edition of A Complete Guide to Good Pronunciation. A full description will be added when supplied by the author.',
      details: { Series: 'A Complete Guide to Good Pronunciation (Nursery 1 to Grade 5)', Format: 'To be confirmed', Pages: 'To be confirmed', ISBN: 'To be confirmed' },
      previews: []
    },
    {
      id: 'grade-4',
      title: 'A Complete Guide to Good Pronunciation',
      author: 'Goodness C. Oyibo-Ikechukwu',
      grade: 'Grade 4',
      price: 3500,
      cover: 'assets/books/grade-4.jpg',
      description: 'The Grade 4 edition of A Complete Guide to Good Pronunciation. A full description will be added when supplied by the author.',
      details: { Series: 'A Complete Guide to Good Pronunciation (Nursery 1 to Grade 5)', Format: 'To be confirmed', Pages: 'To be confirmed', ISBN: 'To be confirmed' },
      previews: []
    },
    {
      id: 'grade-5',
      title: 'A Complete Guide to Good Pronunciation',
      author: 'Goodness C. Oyibo-Ikechukwu',
      grade: 'Grade 5',
      price: 4000,
      cover: 'assets/books/grade-5.jpg',
      description: 'The Grade 5 edition of A Complete Guide to Good Pronunciation. A full description will be added when supplied by the author.',
      details: { Series: 'A Complete Guide to Good Pronunciation (Nursery 1 to Grade 5)', Format: 'To be confirmed', Pages: 'To be confirmed', ISBN: 'To be confirmed' },
      previews: []
    }
  ]
};
