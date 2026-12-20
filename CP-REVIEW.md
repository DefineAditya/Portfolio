# C++ / competitive programming page review

The revision puts verified contest results first, adds an explorable Codeforces rating history and submission breakdown, and gives C++ its own context and an interactive Fenwick example. Personal achievements come from the updated repository résumé; Codeforces history and practice counts come from its official API. The example code is labelled as illustrative. Systems programming and low-level C++ remain learning goals.

The explorer supports previous/next, a native contest selector, selectable chart points and a readable table. The Fenwick example supports prefix sums, range sums and point updates, shows lowest-set-bit arithmetic, and includes a complete C++17 class. Incomplete updates are discarded when restarted; completed updates affect later queries. Reduced motion runs Play steps immediately.

The existing official-API/localStorage path now stores contest metadata and practice summaries. Older caches are upgraded, failed refreshes retain saved data, and malformed summaries fall back safely. The homepage and CP page share the same contest explorer, with axes, selected-contest details, controls and an accessible table.

Validation: baseline browser checks preceded edits; npm test covers the derived submission counts, historical metadata, direct-sum oracles for prefix/range operations and point updates. The displayed C++17 example was compiled and executed. Browser checks cover functionality, old/new/malformed caches, failed refreshes, four viewport widths (360/768/1024/1440), all three themes, sampled text contrast, and related routes.

Run npm test and npm run build. Open the preview at /#/cp. The production branch at the start of this change was master; the preview branch is improve-cpp-cp.

## Follow-up: bar visibility and IST

Fixed high-contrast Matrix bars: tracks now use a neutral background instead of the accent color, so fill lengths remain visible. Regression checks compare both computed colors and the rendered fill/track width ratios.

Activity uses IST calendar days (UTC+05:30), counting every public submission verdict once per day. The current run includes yesterday when today is still open; it expires after a complete inactive IST day. Both current and longest runs are displayed. Cached day lists allow rollover to be recalculated without another API request, and UTC-era caches refresh without relabelling their old counts. Unavailable IST data is shown as unknown.

The public history inspected for this follow-up had no submissions on 29 September and 2 October 2026. It yields 151 days for the longest run and 79 days for the latest run, rather than the estimated 230 days. Counts remain derived from the official public API; private or otherwise absent activity is not invented.

Additional tests cover IST midnight/year rollover, non-accepted submissions, duplicate days, grace for the unfinished current day, missing days, invalid/future data and cache migration. The production branch remains pending user review.
