import { Atkinson_Hyperlegible_Next } from 'next/font/google';

// Brand font (issue 233). Downloaded at build time and served by the site: no request to Google at runtime.
// Each root layout puts `brandFont.variable` on its <html>; app/globals.css reads it in --font-sans.
// The build warns "Failed to find font override values": Next.js has no metrics for this font, so the
// fallback while it loads is the plain system stack of --font-sans.
export const brandFont = Atkinson_Hyperlegible_Next({
    subsets: ['latin'],
    display: 'swap',
    variable: '--font-brand',
});
