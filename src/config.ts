// Address of the Mayfly site. Set VITE_DEMO_URL to point the deck at a different one.
export const DEMO_URL = (import.meta.env.VITE_DEMO_URL || 'https://mayflypreviews.cv').replace(/\/$/, '');

export const demoLink = (path = '') => `${DEMO_URL}${path}`;

/** Where the "Live demo" buttons go: the contact page, the same as "Book a demo" on the site. */
export const LIVE_DEMO_URL = demoLink('/contact');
