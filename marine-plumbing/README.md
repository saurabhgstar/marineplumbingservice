# Marine Plumbing Service website

Next.js 16, React 19 and Three.js, with its own dashboard at `/admin/`.

## Run it on your computer

You need Node.js 22.13 or newer.

1. Copy `.env.example` to `.env.local`. Set `SITE_URL=http://localhost:3000`, `ADMIN_EMAIL` and `ADMIN_PASSWORD` (10 characters or more).
2. `npm install`
3. `npm run dev`, then open http://localhost:3000. The dashboard is at http://localhost:3000/admin/.

With no `DATABASE_URL`, everything is stored in `data/site.db`. The first start fills it with the client's content.

## Go live on Hostinger

Do these in order. **Step 4 must happen while the old WordPress site is still on the domain.**

1. Create a MySQL database in hPanel.
2. Create a Node.js website on a temporary address and deploy this folder. Build command `npm run build`, start command `npm start`.
3. Set the environment variables from `.env.example`. `DATABASE_URL` uses host `127.0.0.1`. Set `SITE_URL` to the temporary address for now.
4. Sign in and open **Import**. Copy the photos and files from the old site. It should end with "Nothing depends on the old website."
5. Check that the Google reviews scroll on the home page. Then work through "Left to set up" on the Overview page.
6. Back up the WordPress site, then move the domain here. Change `SITE_URL` to `https://marineplumbingservice.com`, rebuild and restart.
7. Add the site in Google Search Console and submit `/sitemap.xml`.

Every page and article keeps its old address. The old blog list, category and author pages redirect.

While testing on a temporary address, turn off "Let search engines list this site" in SEO settings. Turn it back on at launch.

It also runs on any host with Node and MySQL. On Vercel, use an external MySQL database.

## Where things are

| Path | What it holds |
| --- | --- |
| `app/(site)` | Public pages and `site.css` |
| `app/admin` | Dashboard |
| `components/three` | The nine 3D models |
| `lib/schema.ts` | Every content field. Add one here and it appears in the dashboard |
| `lib/seed` | Starting content, used only when the database is empty |
| `lib/seo.ts` | Page metadata and structured data |

## What you can change in the dashboard

- **Pages, All pages**: every page, with its subpages under it. Add, edit, hide or move pages here. Moving or renaming a page redirects the old address.
- **Blog**: articles and the blog page.
- **Design**: header and footer menus, repeated headings, logo, favicon, brand colors, files, and custom code for the header, start of the body and footer.
- **SEO**: search settings, meta tags for the whole site, and a check of every page. Each page also has its own title, description, share image and meta tags at the bottom of its edit screen.
- **Settings, Contact form**: who gets the requests, the mail account that sends them, the automatic reply, the questions and the wording. Press "Send a test" after saving.

Custom code, logo, contact form, SEO settings and business details need the admin role. Editors can change everything else.

The mail password is stored encrypted. The key comes from `APP_SECRET`, or `DATABASE_URL` if that isn't set. If either changes, enter the mail password again.

If custom code breaks the website, open `/admin/s/code/`. The dashboard never runs that code, so it always opens.

## Reviews and the job map

- **Google and BBB reviews** come live from the client's own Elfsight widgets, the same ones the old site used. The IDs are in Business details, under "Live reviews and jobs". The client's Elfsight plan must stay active, and the new domain must be allowed in it.
- If Elfsight is ever cancelled, clear the ID. The site then scrolls the reviews added under Reviews in the dashboard.
- Setting `GOOGLE_PLACES_API_KEY` uses Google's own feed instead (up to five reviews). Google charges for it beyond a free allowance.
- **Recent jobs map:** paste the script address from the client's RealWork account into the same settings section.

## Backups

Text, photos, uploads, requests and accounts are all in the database. Back that up and you have everything.

## Locked out

Set `ADMIN_RESET=1` with `ADMIN_EMAIL` and `ADMIN_PASSWORD`, restart, sign in, then remove `ADMIN_RESET`.
