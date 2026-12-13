# MittenBox

MittenBox is a React and Vite editor for handmade scrapbook calendars. The existing Render static site can host the public home page and local editor preview.

## Publishing

The publication API stores a versioned calendar snapshot, including door coordinates, paper settings, content and uploaded images. Images are stored inside the private database document and returned through the same authorized endpoint as the rest of the calendar. A publication accepts up to 30 MiB of JSON with supported raster images, including base64 encoding overhead. The separate recipient and edit tokens are hashed in storage and checked against the 30-day deadline on the server. Editing keeps the same links and expiry.

Render Static Staging uses the Supabase Edge Function in `supabase/functions/mittenbox-publishing`. The frontend build uses `VITE_MITTENBOX_PUBLICATIONS_URL` for the public endpoint, with no database key in the bundle. The function uses Supabase's server-only service credentials and checks each recipient or edit capability. Its browser CORS access is limited to the Staging origin.

For a same-origin Node deployment, apply `supabase/publishing.sql` to the Staging Supabase project. Host the built app on a Node web service with `npm ci && npm test && npm run build` as the build command and `npm start` as the start command. Configure `SUPABASE_URL` and the server-only `SUPABASE_SERVICE_ROLE_KEY` in the service environment. The server serves the UI and API from the same origin. A static-only deployment cannot run the publication API.

For development, set `MITTENBOX_LOCAL_DATA_DIR` to a private temporary directory before running `npm run dev`. This enables a local file-backed store. The hosted server requires Supabase and disables publishing when its configuration is absent.

The public homepage is eligible for discovery through its title, description and robots file. Private link tokens travel in URL fragments and API authorization headers. API responses are private, non-cacheable and marked noindex. See [the handoff](docs/handoff.md) for the original design requirements.

The optional creator support link below the published links defaults to `https://ezdn.app/zubxmuu`. To override it, set `VITE_MITTENBOX_SUPPORT_URL` to a public HTTPS URL before building. An explicitly empty setting hides the section.

## Cozy experience and environment metadata

Unconfigured builds are treated as staging and emit generic social metadata and a
crawlable noindex directive. A future public deployment must explicitly set
`MITTENBOX_SITE_ENV=production` and `MITTENBOX_PUBLIC_URL` to the approved HTTPS
base URL to emit canonical metadata, WebSite structured data and a sitemap.

Optional scheduled gifts are enabled in the creator UI only when the publication
API advertises scheduling support. The view endpoint sends generic countdown
metadata before release, while the edit endpoint retains capability-protected
access. The release must be before the existing expiry. Clients who already
received content before an owner adds a schedule may still retain their copy.
