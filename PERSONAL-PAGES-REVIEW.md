# About, Contact and practice-calendar review

About previously repeated much of its chronology in both a long opening and a timeline. It now keeps a shorter personal introduction, a compact education panel, in-page navigation, and a timeline whose main facts stay visible. Native expanders contain more of Aditya's supplied story. Skills link to relevant project evidence, and current learning remains explicitly in progress. Existing personal facts and achievements are retained.

Contact previously offered a bare email action and repeated the same profile links. It now has a prominent address, three optional email subjects, copy feedback, résumé viewing/downloading, and profile links with descriptions. These are ordinary mailto links; the site does not collect messages. No response time, availability dates or employment details were invented.

The CP page gains a discoverable, initially collapsed IST calendar from the already-cached public activity days. Visitors can inspect recorded and missing days and select 12, 26 or 52 weeks. Desktop starts at 26 weeks; smaller screens start at 12. A single tab stop and arrow-key navigation keep the calendar usable without tabbing through every day. Longer periods scroll within the component on small screens. The calendar does not infer private activity or change the computed streak.

Baseline screenshots and layout checks preceded edits. Validation passed 13 Node tests, 19 browser behavior checks, and 36 route/viewport/theme combinations. Browser checks cover keyboard expanders, in-page focus and route preservation, all email subjects, clipboard success/denial, résumé and profile destinations, recorded/missing calendar days, period expansion, calendar keyboard navigation, internal mobile scrolling, sampled text contrast and uncaught exceptions. There were no detected overflow or sampled contrast failures.

Changes remain on improve-cpp-cp for visual review. Production master was not updated. The pre-change source is backed up outside the repository at backups/before-about-contact-8a2e6f7.zip in the original workspace.

Run npm test and npm run build. After reloading the local preview, visit /#/about, /#/contact and /#/cp.
