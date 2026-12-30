# JCAC utility pages

Run the normal build before starting Next.js. The public directory, search, archives and sitemap are generated from the same navigation and catalogue. Set VITE_SITE_URL to the canonical HTTPS site origin before building outside Vercel. Vercel uses its production project hostname by default.

Set JCAC_MAINTENANCE=1 at build time for a 503 response on visitor routes. Set JCAC_LAUNCH=1 for a temporary homepage redirect to /coming-soon. Remove these flags and rebuild to restore normal routes. A total hosting outage needs an independent fallback at the hosting layer. The service worker caches only the offline visitor page after the first successful visit.

The ads.txt endpoint declares no authorised sellers. The security.txt contact defaults to the catalogue contact. Set JCAC_SECURITY_EMAIL to the approved reporting address.

## Email and staff accounts

Configure these server-only environment variables through the hosting dashboard. Use isolated stores for preview and production.

- JCAC_REDIS_URL and JCAC_REDIS_TOKEN for an HTTPS Redis REST endpoint supporting GETDEL.
- RESEND_API_KEY and JCAC_FROM for a verified transactional email sender.
- JCAC_STAFF_EMAIL for the single designated CMS account.
- JCAC_PUBLIC_ORIGIN for the trusted HTTPS origin of the public website.
- JCAC_DEMO_HASH remains the initial staff credential until the first reset. Protect and back up the Redis store. Deleting its password record restores the initial credential.

Set VITE_JCAC_NEWSLETTER=1 at build time to route homepage subscriptions through the same email confirmation process as /coming-soon. Keep the existing homepage preview disabled until the services are configured. The newsletter preferences hash jcac:newsletter records weekly, monthly or off for each confirmed address. Campaign delivery must consult this list and exclude off records. No marketing emails or existing lists are imported by this change.

A successful submission pushes jcac_submission with the form name to window.dataLayer. Connect an analytics listener if needed. Run the account tests with npx vitest run tests/account.test.ts. They mock both services.

## Editing the website

Open /admin and sign in with the existing staff ID and password. The overview lists upcoming events, festival days, outstanding ticket links and teacher records missing a portrait or biography. Choose a section, search for a record and edit the form. Cancel restores the last saved values. The website link opens the saved public page for the selected record where available.

- Homepage edits the volunteer heading, newsletter text and featured YouTube video. Home slides supports multiple title lines and slide ordering.
- Choose Manage calendar, select a day, then choose Event by JCAC or Event by Others. Enter the start and end times in IST, venue, admission, description and any booking details. Save each session separately. Select an existing title to edit it. Back to calendar returns to the selected date.
- Use Programme type to also list a dated event under Festivals, Workshops, Exhibitions or Artist Residencies. The organiser controls its main listing. Finished events appear in Past Events & Archives. Use the separate Festivals and Workshops editors for ongoing programme descriptions.
- On 22–26 January 2027 choose Uttarayana session for festival entries. Other events on the same date share the calendar popup. The festival shortcut is specific to this edition.
- Photo gallery controls the public collection. Choose an album to also include a photo in that album and the homepage journal. Facility photos controls the images on individual space pages. Partner logos and Supporter list control the Partners page.
- Videos & Shorts accepts YouTube links. Select the format, add a title and save. New videos appear first. Reorder records with the arrow buttons.
- Pages covers long articles and policies. Page introductions manages headings and introductory copy on existing directory pages.
- Events uses local Mysuru dates and times. External registration needs a booking link. Internal registration depends on the public form service. Closed events do not offer registration.
- Uttarayana has separate festival days and free or ticketed admission. Making a session free clears the ticket URL. Add the confirmed link before selling tickets.
- Create a teacher before assigning them to a course. Move linked courses or photos before removing their teacher or album. Built-in pages and linked records are protected.
- Use Photo library for existing images or upload a JPG, PNG or WebP under 2.8 MB. Uploads are public immediately and may remain stored after a record is removed. Avoid uploading personal or unpublished material.

Local saves update .jcac/catalog.json and .jcac/media. Back up both together. Local changes are excluded from deployment. On Vercel, configure JCAC_REDIS_URL and JCAC_REDIS_TOKEN for durable publishing. The first publish starts with the deployed catalogue. Later releases keep the saved catalogue. Use separate credentials for each environment. Without storage, Vercel runs in tab preview mode and cannot upload images.

The static HTML and XML sitemap are build snapshots. Newly created entries use dynamic links. Visitors receive saved content through /api/catalog. Rebuild using an up-to-date source catalogue to refresh static metadata.
