/**
 * Universal links for the TaxMate iOS app (App Store id 6757307991, bundle com.woodyburgess.CalTax, team 25477M47V5).
 *
 * Only /open and /open/* belong to the app, so the rest of the site (calculators, salary pages, the blog) keeps opening
 * in the browser even for people who have the app. Use https://www.taxmate-app.com/open/... in App Store events,
 * emails and posts: with the app installed (and its Associated Domains entitlement set to applinks:www.taxmate-app.com)
 * it opens the app; without it, next.config.ts redirects /open/<page> to the same page on the site.
 *
 * Apple fetches this file through its CDN and wants JSON at this exact path with no redirect and no extension.
 */
export const dynamic = "force-static";

const APP_ID = "25477M47V5.com.woodyburgess.CalTax";

export function GET() {
  return Response.json({
    applinks: {
      details: [
        {
          appIDs: [APP_ID],
          components: [
            { "/": "/open", comment: "Open the app" },
            { "/": "/open/*", comment: "Open the app at a page" },
          ],
        },
      ],
    },
  });
}
