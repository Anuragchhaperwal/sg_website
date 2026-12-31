This is a [Next.js](https://nextjs.org) project bootstrapped with [`create-next-app`](https://nextjs.org/docs/app/api-reference/cli/create-next-app).

## Getting Started

First, run the development server:

```bash
npm run dev
# or
yarn dev
# or
pnpm dev
# or
bun dev
```

Open [http://localhost:3000](http://localhost:3000) with your browser to see the result.

You can start editing the page by modifying `src/app/page.tsx`. The page auto-updates as you edit the file.

This project uses [`next/font`](https://nextjs.org/docs/app/building-your-application/optimizing/fonts) to automatically optimize and load [Geist](https://vercel.com/font), a new font family for Vercel.

## Homepage customization

The homepage uses Samdani Marble Group's name, company background, and five
collection names from its [existing website](https://samdanigroup.com/). Each collection
has its own page at `/collections/<slug>`. The collection descriptions, palettes,
finishes, and applications are placeholder copy; confirm them with Samdani
Marble Group before publishing. The logo in the shared header and footer is sourced from
Samdani Marble Group's website; the project photos are placeholders.

- Page content and footer contact details: `src/app/page.tsx`
- Contact page and inquiry form: `src/app/contact/page.tsx`
- Collection detail pages: `src/app/collections/[slug]/page.tsx`
- Shared navigation: `src/components/site-header.tsx`
- Shared footer: `src/app/site-footer.tsx`
- Samdani Marble Group logo and mark: `public/images/samdani-group-logo.png` and
  `public/images/samdani-group-mark.png` (from
  [Samdani Marble Group's website](https://samdanigroup.com/))
- Stone collection data and detail copy: `src/lib/collections.ts`
- Homepage styling: `src/app/globals.css`
- Footer styling: `src/app/footer.module.css`
- Contact page styling: `src/app/contact/contact.module.css`
- Collection page styling: `src/app/collections/[slug]/collection.module.css`
- Homepage slideshow (GSAP): `src/components/stone-slideshow.tsx` and
  `src/components/stone-slideshow.module.css`
- Slideshow images, captions, and linked collections: `src/lib/showcase.ts`
- Page title and description: `src/app/layout.tsx`

The locally stored interior photographs are placeholders from Unsplash:
[hero](https://images.unsplash.com/photo-1618221195710-dd6b41faaea6) and
[about section](https://images.unsplash.com/photo-1556912172-45b7abe8b7e1).
The slideshow photographs are also from Unsplash:
[living room](https://images.unsplash.com/photo-1600607687939-ce8a6c25118c),
[bathroom](https://images.unsplash.com/photo-1620626011761-996317b8d101),
[entrance](https://images.unsplash.com/photo-1600566753190-17f0baa2a6c3), and
[residence](https://images.unsplash.com/photo-1600585154340-be6161a56a0c).
They are available under the [Unsplash License](https://unsplash.com/license).
The [marble texture](https://commons.wikimedia.org/wiki/File:Marble_Texture.png)
is available under CC0. The footer's published address, email, phone number,
collections, and social links were taken from
[Samdani Marble Group's website](https://samdanigroup.com/).

## Catalogue PDF sharing

The catalogue tools are available on the standalone `/catalogue` page, without
the main site's navigation or footer. Sign in once to generate links for PDFs
(up to 10 MB) or manage uploaded catalogues. The default username is `admin`;
optionally set `CATALOGUE_ADMIN_USERNAME` to change it. Set
`CATALOGUE_ADMIN_PASSWORD_BASE64` to the Base64-encoded password in the server
environment (or local `.env.local`); Base64 is reversible encoding, not
encryption, so keep it secret and do not commit it. The legacy
`CATALOGUE_ADMIN_PASSWORD` setting is also accepted. The page creates
shareable URLs using each PDF's filename; links open PDFs inline in a browser.
Duplicate names receive a numbered suffix. `/catalogue/manage` redirects to
the combined catalogue tools page. Uploads are stored in `.data/catalogues` by
default; set `CATALOGUE_UPLOAD_DIR` to use another directory. Serve the site
over HTTPS.

This filesystem storage requires a persistent Node.js server and shared storage
for multiple server instances. On serverless hosting, configure persistent
object storage instead; local deployment files may not persist between
deployments or be available to every instance.

## MySQL blog

The public journal is available at `/blog`, with individual published articles
at `/blog/<slug>`. Manage drafts and published posts at `/blog/manage`, and edit
page titles and headings at `/admin/pages`, using the same admin username and
password as the catalogue tools.

Create a MySQL database and user in MilesWeb, then import
[`database/blog-schema.sql`](./database/blog-schema.sql) into that database
using phpMyAdmin. This schema creates the blog and page-content tables. Set
`DATABASE_URL` as a server-side environment variable in
the form `mysql://DB_USER:DB_PASSWORD@DB_HOST:3306/DB_NAME`, replacing each
placeholder with the values from MilesWeb. Use the TCP host and port shown by
your hosting panel; for local development, use your local MySQL host and
credentials. URL-encode special characters in the username or password. Do not
prefix the variable with `NEXT_PUBLIC_` or commit credentials. Apply the schema
before opening the public journal or signing in to the management page. Cover
images can use an absolute `https://` URL or an image path available from the
site. Posts from the previous PostgreSQL setup are not migrated; recreate them
in the blog manager after configuring MySQL. Database connections use TLS but
do not verify the server certificate or hostname. This accepts self-signed
certificates, but makes the connection vulnerable to interception; use only
with a trusted database network and prefer certificate verification whenever
possible.

For an existing database, run
[`database/add-home-about-content.sql`](./database/add-home-about-content.sql)
once to add the homepage story heading and subtitle fields. New databases
created from the updated schema already include them.

The page manager lists the homepage, journal, catalogue tools, contact page,
and all five collection pages. It updates each page's browser/search title and
main heading. The homepage entry also edits the Our Story heading and subtitle.
Changes are stored in MySQL and read by the live pages on request.
The page manager and other admin endpoints require the configured catalogue
admin credentials; serve them over HTTPS.

## Learn More

To learn more about Next.js, take a look at the following resources:

- [Next.js Documentation](https://nextjs.org/docs) - learn about Next.js features and API.
- [Learn Next.js](https://nextjs.org/learn) - an interactive Next.js tutorial.

You can check out [the Next.js GitHub repository](https://github.com/vercel/next.js) - your feedback and contributions are welcome!

## Deploy on Vercel

The easiest way to deploy your Next.js app is to use the [Vercel Platform](https://vercel.com/new?utm_medium=default-template&filter=next.js&utm_source=create-next-app&utm_campaign=create-next-app-readme) from the creators of Next.js.

Check out our [Next.js deployment documentation](https://nextjs.org/docs/app/building-your-application/deploying) for more details.
