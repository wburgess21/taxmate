/**
 * The site-wide link preview (app/opengraph-image.tsx). A page that sets its own `openGraph` replaces the layout's,
 * so the image has to be named again: pages without an image of their own pass this.
 */
export const DEFAULT_OG_IMAGES = [{ url: "/opengraph-image", width: 1200, height: 630, alt: "TaxMate: Your UK tax, made clearer" }];
