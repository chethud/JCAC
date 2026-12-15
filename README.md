# JCAC Mysuru

[Separate read-only review deployment](https://jcac-mysuru-cultural-preview-1215.vercel.app) · [Content inventory](INVENTORY.md)

This is a review build. Vercel assigned the first deployment to Production on a separate project with the owner's approval. Only compiled public files were deployed. The preview has a noindex header, static seed, no connected database, and disabled submissions and admin. The live JCAC domain has not been changed.

## Local setup

Use Node 24 and npm. Run from jcac-mysuru. The lockfile uses the project .npmrc and pins the tldts pair for registry compatibility.

```powershell
npm ci
npm run dev
```

Development without credentials loads src/preview.json. For a deliberate static review build only, set $env:VITE_PREVIEW='true' in PowerShell and run npm run build followed by npx vite preview. Clear the flag before connected builds. Production builds fail without configuration unless preview is explicitly enabled. Running node seed.mjs regenerates both seed files. Never place private data in either file.

## Connect a fresh Supabase project

1. Use a separate staging project. In SQL Editor run supabase/migrations/202612150001_core.sql once, then supabase/seed.sql. The migration requires Supabase Auth and Storage schemas. It creates the public media bucket for public imagery only, with a 5 MB limit, and restricts changes to administrators. Never upload private records. The seed skips existing slugs.
2. Disable public signups in Auth. Configure Site URL, allowed recovery redirects ending in /admin/login and email delivery. Invite or create an administrator using Supabase Dashboard. Verify their identity and copy their user UUID. In the SQL Editor as project owner run the following with that UUID.

```sql
insert into public.profiles(id,admin) values ('REPLACE_WITH_AUTH_USER_UUID',true)
on conflict(id) do update set admin=true;
```

3. Copy .env.example to .env.development.local. Set VITE_SUPABASE_URL, VITE_SUPABASE_ANON_KEY (public client key), VITE_SITE_URL (absolute origin without trailing slash), optional VITE_GOOGLE_MAPS_EMBED_URL and VITE_PREVIEW=false. Configure the same values separately in Vercel. No service role or backend key belongs in Vite. Keep CLI-generated .env.local, .vercel and all real credentials private.
4. Sign in at /admin/login. Test recovery, logout and denial for an unprivileged account before sharing access. Revoke access by setting profiles.admin=false and revoking Auth sessions. Public submit_request runs in Postgres with a fixed search path, table allowlist and event lock. Review proxy IP handling, retention, backups, abuse controls and monitoring before real collection. No payment or outbound newsletter delivery service is connected.

## Editorial guide

Create drafts first. Use lower-case hyphenated slugs, unique per table. Preserve the seeded contact settings record and page slugs. Upload only approved images. Smaller position numbers appear first. Enter faculty and album references as slugs. Gallery uploads create separate drafts. Edit their captions, alt text, order, category and album before publishing. Media bucket objects are public even for drafts. Removing a database record leaves its file in Storage. Remove unused files separately after checking references.

Enter dates in YYYY-MM-DD or YYYY-MM-DDTHH:mm in India time. Use timed starts for internal registration. A date-only start closes registration at midnight. Enter positive integer capacities or leave blank. Use HTTPS for external booking. Choose closed for historical events. For courses use Dance or Music and a schedule like Monday, Thursday · 5–6 pm. Admissions via WhatsApp use the official contact. The current UI stores schedules and faculty references in course JSON. The normalized schedule and join tables are reserved for future multi-teacher use. The admin search and pagination operate on fetched batches. Keep exports private.

## Build and deployment

Run npm run build to type-check, bundle and prerender published routes. dist contains HTML, assets, shell.html and sitemap.xml. React refreshes content from the catalog RPC. Rebuild after publishing or removing content so HTML, metadata and the sitemap follow database changes. The static preview used localhost as the build-time canonical origin. Set the approved origin for real deployments.

Use the Vite preset with this directory as root, npm run build and dist. Deploy to a Vercel Preview environment first for subsequent changes. Test deep links and public forms on a staging database. Do not attach jcacmysuru.com until explicit owner approval. After approval, record current DNS, preserve mail and verification records, add the approved apex and www hostnames in Vercel and use the exact records Vercel supplies. Verify TLS, redirects, canonical URLs, Search Console and form delivery. Retain the previous host and DNS records for rollback.

## Verification and gaps

- npm run build, TypeScript and npm run lint passed. Vite reported ignored library use-client directives and a large JS chunk.
- npm test passed four Vitest checks including React Testing Library. node tests/database.mjs passed using embedded PostgreSQL with mocked platform schemas, including all six form types, capacity, duplicate email, guardian validation and private reads. This does not exercise a real Supabase gateway or concurrent clients.
- npx playwright test passed a Chrome journey using local preview. Screenshots and overflow checks at 320, 375, 390, 768, 1024, 1280, 1440 and 1920. Covers slider, mobile navigation, gallery, archive, calendar, form visibility and disconnected admin. Requires installed Chrome and a free port 5188. Remote homepage, Kathak and disconnected admin returned HTTP 200. Slide change verified after scripts loaded.
- Local mobile Lighthouse 12 on the second compiled preview measured performance 35, accessibility 100, best practices 96 and SEO 100. Performance misses target. Reduce main-thread work and startup JS, improve initial interactivity and retest on a clean device. The prerender is replaced at startup, so controls can appear before scripts are ready.
- Live authentication, email, admin mutations, storage, CSV workflows, public submissions and concurrent booking have not been verified against hosted Supabase. Run those tests in staging. Review input bounds, date validation, cancellation/reactivation, server-side media verification, CSV safety, rate limits and permissions before launch. Role-based access currently uses a single administrator level.
- Some section headings, discovery tiles, navigation and banners remain in code. Historical migration is partial. Review legal wording, photo permissions and official content. There is no fabricated testimonial, booking, fee or successful submission in preview.

