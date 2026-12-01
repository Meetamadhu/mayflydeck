// Address of the live Mayfly server. Set VITE_DEMO_URL to switch to the permanent domain.
export const DEMO_URL = (import.meta.env.VITE_DEMO_URL || 'https://13-202-0-130.sslip.io').replace(/\/$/, '');

export const demoLink = (path = '') => `${DEMO_URL}${path}`;
