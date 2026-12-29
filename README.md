# Aditya Kumar — independent portfolio

This is the complete source and assets for the portfolio, prepared for your own GitHub repository and Vercel account. It runs as static HTML, CSS and browser JavaScript. No ChatGPT/Sites account, OpenAI API key, private service, database or runtime server is required. The Matrix game, project demos, themes, screenshots, résumé and Codeforces cache are included.

## Deploy with GitHub and Vercel

1. Create a repository in your own GitHub account. Put the **contents of this folder** at its root: `package.json`, `vercel.json`, `site.config.json`, `scripts/`, `templates/`, `content/` and `dist/`. Do not upload the entire surrounding workspace of screenshots, earlier projects and backups.
2. In Vercel, choose **Add New → Project** and import that repository. Grant Vercel access to the repository if asked. Use the repository root as the Root Directory.
3. `vercel.json` supplies these settings: Framework Preset **Other**, Build Command **npm run build**, Output Directory **dist**, and dependency installation with **npm ci**. Leave Vercel system environment variables enabled. No secrets are needed. Deploy.
4. Open the assigned `*.vercel.app` URL and try a project, the résumé and Matrix. Later pushes to the connected production branch will rebuild and deploy the site.

If you prefer the terminal, create an empty GitHub repository, then run these commands **from this folder**, replacing the remote URL:

```sh
git init -b main
git add .
git commit -m "Initial portfolio"
git remote add origin https://github.com/YOUR_USERNAME/YOUR_REPOSITORY.git
git push -u origin main
```

Official references: [Git deployment](https://vercel.com/docs/git), [build configuration](https://vercel.com/docs/builds/configure-a-build), [vercel.json](https://vercel.com/docs/project-configuration/vercel-json).

## Add your custom domain

1. Open your Vercel project → **Settings → Domains → Add Existing** and enter the hostname you own, such as `example.com`.
2. Add `www.example.com` too if wanted, and configure one to redirect to your chosen main hostname in Vercel.
3. At your DNS provider, add the **exact A/CNAME and any verification records shown by Vercel**. Do not copy IP addresses from an old tutorial. Resolve conflicting records for that hostname while retaining unrelated email/MX/TXT records.
4. Wait for Vercel to show valid domain configuration and certificate status, then test the HTTPS URL.
5. Set **SITE_ORIGIN** in Vercel's project Environment Variables to your preferred main address, e.g. `https://example.com`, for Production and Preview, and **redeploy**. This pins canonical links, social-image URLs and the sitemap to your preferred domain.

If SITE_ORIGIN is not set, the build uses Vercel's `VERCEL_PROJECT_PRODUCTION_URL` (the shortest production custom domain, otherwise the production vercel.app domain), then `VERCEL_URL`. Adding a domain does not rebuild existing HTML, so redeploy after domain changes. `site.config.json` also supports a fixed `origin`; SITE_ORIGIN takes precedence.

Official references: [custom domains](https://vercel.com/docs/domains/working-with-domains/add-a-domain), [system environment variables](https://vercel.com/docs/environment-variables/system-environment-variables).

## Edit and preview locally

Install Node.js 22 or later. Run `npm ci` once to install the Markdown and math build tools. Article equations are rendered during the build, so visitors do not download a math-rendering script.

```sh
npm run dev
```

Open `http://localhost:4173`. The command builds once, then serves the static files. After changing source files, run `npm run build` and refresh. `npm run preview` serves the existing build without rebuilding.

For a local production build, set the origin once in `site.config.json` or use your shell's environment variable support. PowerShell example:

```powershell
$env:SITE_ORIGIN = 'https://example.com'
npm run build
```

Without a configured public origin or Vercel environment, a local build uses `http://localhost:4173`. Vercel builds replace it automatically. Domain URLs and SITE_ORIGIN are public configuration, not credentials.

## Where to change things

| What | Source |
| --- | --- |
| Name, page title, SEO description, fixed origin | `site.config.json` |
| Project descriptions, technologies, evidence and links | `dist/content.js` |
| Home and shared project cards | `dist/personal-views.js` |
| Articles and Writing index metadata | `content/writing/` |
| Article reader and styles | `dist/writing.js`, `dist/writing.css`, `dist/reading-ui.css` |
| Writing filters, cards and related-post ranking | `dist/writing-shared.js` |
| Collapsible desktop sidebar | `dist/sidebar-controls.js` |
| Static article and equation build | `scripts/writing-build.mjs` |
| About, skills, timeline and Contact | `dist/personal-pages.js` |
| C++/CP page | `dist/cp-page.js` |
| Personal page and activity-calendar styles | `dist/personal-pages.css` |
| Codeforces history and IST activity | `dist/cf-live.js`, `dist/rating-history.js`, `dist/activity-streak.js`, `dist/activity-calendar.js` |
| Social links and footer webring handle | `dist/social-links.js` |
| Shared document shell and navigation | `templates/shell.html` |
| Static page definitions and case studies | `dist/page-views.js` |
| Current learning topics | `dist/now-page.js` |
| Browser enhancements and legacy bookmarks | `dist/portfolio.js`, `dist/legacy-routes.js` |
| Document metadata and static generation | `scripts/render-page.mjs`, `scripts/build-site.mjs` |
| Base layout and personal styling | `dist/portfolio.css`, `dist/personal.css` |
| Matrix styling and progressive blur | `dist/matrix-*.css`, `dist/reference-theme.css` |
| Matrix game and session | `dist/binary-game.js`, `dist/matrix-room.js`, `dist/matrix-mode.js` |
| Project demos | `dist/project-labs.js` and the scoring, request-path, Fronteditor and Fenwick modules |
| Images, fonts, social preview | `dist/assets/` |
| Résumé | Replace `dist/aditya-kumar-resume.pdf` |

The individual CSS files are the sources. `dist/site.css`, the homepage content in `dist/index.html`, metadata, robots and sitemap are refreshed by the build. Edit view modules and source CSS, then rebuild rather than editing their generated copies. The source page shell/navigation are in `templates/shell.html`. All HTML documents under `dist/` are generated. Commit `dist/` as well as `scripts/`: this project currently keeps source and generated files together there.

Every page is a complete static document: `/projects`, `/projects/ccw`, `/cp`, `/about`, `/writing`, `/now` and `/contact`. Navigation uses normal links and browser history; JavaScript enhances the pages rather than rendering their contents. Vercel serves extensionless paths with `cleanUrls`; no SPA catch-all rewrite is used. Existing `/#/…` bookmarks redirect to their matching clean paths when JavaScript is available. The preview server follows the same path structure and returns a genuine 404 for missing pages.

Writing sources are Markdown files under `content/writing/`, listed in `posts.json`. Run `npm run build` after editing a post. The article gets a static HTML page and clean URL under `/writing/`. Tags supply the keyword filters and related-post matching. Add an optional `publishedAt` field with the real publication date (`YYYY-MM-DD`) for chronological sorting; undated entries keep their metadata order after dated entries. The homepage features the two newest entries. Article footers recommend up to two other posts, prioritizing shared tags and using recency to order ties and fill remaining places. Recommendations stay hidden until another post exists. Section headings provide permanent links, and the desktop sidebar preference is stored locally. If you change the downloadable C++ examples, run `npm run test:article` with a C++17 compiler first so the verification report matches the code. Codeforces uses its official API with localStorage cache and a labelled résumé fallback. Its availability and the optional Fronteditor iframe depend on those external services, not on ChatGPT. Coding Club's webring registry still needs to recognize `define_aditya` before previous/next links find neighboring members.

Font and icon license notices are included with their assets; keep those notices when redistributing the site.
