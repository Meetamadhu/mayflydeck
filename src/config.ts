// Address of the Mayfly site. Set VITE_DEMO_URL to point the deck at a different one.
export const DEMO_URL = (import.meta.env.VITE_DEMO_URL || 'https://mayflypreviews.cv').replace(/\/$/, '');

export const demoLink = (path = '') => `${DEMO_URL}${path}`;

/** "Book a demo" opens the contact page, the same as on the site. */
export const BOOK_DEMO_URL = demoLink('/contact');
