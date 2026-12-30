# Static pages and content corrections

The portfolio uses complete static HTML documents and native browser navigation. JavaScript enhances widgets and preferences; it does not replace page content or act as a router.

- `templates/shell.html` owns the shared sidebar, footer and dialogs.
- `dist/page-views.js` defines the page catalogue and renders project case studies.
- `scripts/build-site.mjs` combines views and prepared articles, writes every HTML file and generates the sitemap.
- `scripts/render-page.mjs` supplies each page's title, description, canonical URL, social metadata and structured data.
- `dist/portfolio.js` binds only the controls relevant to the current document.
- `dist/legacy-routes.js` redirects known old hash bookmarks to clean paths. Normal section fragments remain native anchors.
- `dist/now-page.js` lists the current learning topics and distinguishes active learning from the next subject.

## Evidence and presentation

Project cards explain the purpose, implementation and outcome. Demonstration values are not presented as project achievements. The FPGA card leads with the board readback check, while cycle-derived timing remains qualified in the technical detail. CCW ownership follows the supplied résumé: Arena reveal/arbitration, score correction, room reconciliation and bracket progression. The owner confirmed usage by 100+ internal club members and no external users.

The homepage mentions IIT Guwahati, Codeforces Expert with a peak rating of 1681, and specific backend/hardware work before the project list. The Codeforces mention is an inline link to the CP page. The Now page is linked from Home and About rather than the sidebar. Terminal and Matrix controls live in the sidebar, including the mobile navigation menu.

Known résumé statistics are rendered directly in HTML. Activity streak and rated-contest tiles remain hidden until finite values are available from the official API or its valid local cache. No unknown statistics are invented or rendered as dashes. Current streak calculation still uses IST.

## Checks

The tests cover complete HTML and metadata for every public route, clean internal links, nested preview routing, real 404 responses, legacy bookmark mapping, source-backed project summaries, the current-learning links and the no-JavaScript statistics fallback. Existing algorithm and article tests remain in place.

Browser review also checks native navigation/reload/history, disabled JavaScript, failed and cached Codeforces responses, mobile menus, sidebar/theme persistence, project demos, article controls and responsive layout.
