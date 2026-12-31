# Approved peer-polish experiment

Base: b676b75. Branch: experiment/portfolio-peer-polish. Production is unchanged.

Scope: implement recommendations 3–7. Preserve project-card and preview output, the compact hero, existing games, palette, sidebar, and footer fix. The requested FPGA block diagrams are additions to its case study.

## Sources and ownership

- User-authored CCW workflow document: implementation planning, Stage 4 Arena and Stage 6A tournament setup; subsequent team-formation, history and integration fixes. Planned checklists are not completion evidence for every stage.
- FPGA repository d36ddce6db7b1aa77868d21804cc557664a7dced: indexed all 117 files; trace lob_core.v, its instantiated storage/occupancy/BBO modules, network entry, top-level wiring and golden/integration tests. Do not claim the whole system as individual work.
- CCW repository a8a30a761c1931e9433e39f4f8112c40bafc4556: verify formats, registration, gameplay, runtime projection, reconciliation and tests. Current MongoDB-backed reconciliation/Redis Lua projection/SSE differs from the original Socket.io/Lua-claim plan; describe the evolution explicitly.
- Existing owner-provided board check remains 13 Ethernet events and 53 matching RAM readbacks. New source review is not a board benchmark. Keep keyboard/VGA hardware status qualified.

## Implementation

1. Case-study-specific content overrides keep cards unchanged. Explain CCW’s current features, then distinguish Aditya’s ownership. Add engineering decisions and commit-pinned source links.
2. Original responsive SVG block diagrams show FPGA controller interfaces and conceptual validation/commit flow; a CCW handoff diagram shows sequential prerequisites and the parallel team/tournament tracks. Provide text equivalents and keyboard-accessible enlargement.
3. About expresses measurable self-improvement and competitive problem-solving in first person, using the user’s account without inventing hobbies or achievements.
4. Now uses an explicit maintained date and separates practising, learning and next. Home/About links remain; no sidebar entry.
5. Writing gains confirmed dates, RSS and a short prerequisites/outcome line. Publication date 2026-12-29 is supported by the first writing commit and first production merge; update date reflects this edit. Reuse the existing Print/PDF action.
6. Related-work links are curated to provide an actual thematic connection. Existing related-article ranking remains intact.

## Validation

Run the existing suite and targeted date/feed/navigation tests. Verify static HTML, XML escaping, clean paths and internal anchors; card output stays identical. Review mobile/desktop and all themes, no-JS content, reduced motion, diagram dialogs, existing demos, print output and footer. Provide a separate local/branch preview for approval; do not merge production.
## Completed validation

- 36 automated tests pass, including strict publication/update date validation, RSS escaping and ordering, immutable case-study overrides, and valid related-work destinations.
- 135 page/size/theme combinations across all 15 public pages: no horizontal overflow, sampled text-contrast failures, unnamed controls, browser exceptions or missing local assets.
- 21 browser interaction checks pass: responsive controller diagrams, accessible modal IDs, zoom/Fit/pan, Escape and focus return, native disclosure, the existing FPGA request trace and CCW arbitration demo, Now metadata, related links, filters, RSS parsing, browser printing and no-JavaScript content.
- All 16 generated HTML documents pass the internal-target, fragment and duplicate-ID audit. RSS also parses with Python’s XML parser.
- All seven project-card renderings match the pre-experiment snapshot exactly.
- The printable article was generated with Chrome, inspected with Poppler/PyPDF, and corrected to white A4 pages. First, equation and last pages were visually reviewed; print controls and sidebar toggle are hidden. The generated PDF is a temporary QA artifact, not an added site asset.

Preview comparison: http://localhost:4174/ is the experiment; http://localhost:4173/ serves an archive of b676b75. Backup: backups/b676b75-before-peer-polish.zip in the original workspace.

Source review indexed all 117 FPGA repository files and traced the controller’s storage interfaces, top-level wiring and verification files. The CCW source and user-authored workflow were checked for current features and individual ownership. No remote project code was changed or executed, and no new physical FPGA benchmark is claimed.

Production master remains 3998121b607ec6a5ddd9d26b7485f61c065a4225. This experiment requires review before a production merge.
