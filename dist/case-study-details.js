const fpga='https://github.com/Group-09-FPGA/FPGA-Project/blob/d36ddce6db7b1aa77868d21804cc557664a7dced/';
const ccw='https://github.com/Coding-Club-IITG/CCW/blob/a8a30a761c1931e9433e39f4f8112c40bafc4556/';
export const engineeringSources={
 fpga:{controller:fpga+'rtl/lob/lob_core.v',add:fpga+'rtl/lob/lob_core.v#L636-L675',replace:fpga+'rtl/lob/lob_core.v#L749-L838',accept:fpga+'rtl/lob/lob_core.v#L356-L358',fail:fpga+'rtl/lob/lob_core.v#L382-L400',top:fpga+'rtl/top/top_system.v',merge:fpga+'rtl/ui/order_merge.v',memory:fpga+'rtl/lob/lob_price_ram.v',definitions:fpga+'rtl/lob/lob_defines.vh',tests:fpga+'sim/run_ci_tests.sh',golden:fpga+'sim/golden/tb_lob_golden.v',integration:fpga+'sim/integration/tb_system_top.v',status:fpga+'README.md'},
 ccw:{gameplay:ccw+'src/lib/contests/gameplay.ts',runtime:ccw+'src/lib/contests/roomRuntime.ts',registration:ccw+'src/lib/contests/registration.ts',reconciliation:ccw+'src/lib/contests/workers/reconciliation.ts',bracket:ccw+'src/lib/contests/bracket.ts',models:ccw+'src/models/ContestMatch.ts',tests:ccw+'tests/integration/contests-gameplay.test.ts',registrationTests:ccw+'tests/integration/contests-registration.test.ts',bugfixTests:ccw+'tests/integration/contests-bugfix-drive-e2e.test.ts',guide:'https://codingclub.in/blog/ccw-contests-usage-guide'}
};
const details={
 ccw:{
  intro:'I planned the implementation handoffs, built Arena and the Stage 6A tournament setup, then helped fix team formation, match history and lifecycle bugs across the platform.',
  role:'Implementation planning, Arena and tournament setup · Coding Club IITG',
  context:'CCW Contests turns Codeforces problems into live matches for Coding Club IITG. Players can compete alone or in teams, choose Blitz or Arena, and follow a tournament through its bracket and results. It is used by 100+ internal club members; there are no external users at present. This is a team-built platform. My original ownership was the build plan, Arena mechanics and Stage 6A tournament setup, followed by fixes across the shared backend.',
  cardRole:'My part: build plan, Arena, Stage 6A setup and later backend fixes',
  contribution:[
   'Developed the phased implementation plan: sequential prerequisites, independently testable handoffs, and parallel team-mode and tournament tracks after Arena.',
   'Implemented Stage 4 Arena: simultaneous problem reveal, submission-time claim ordering, and correction when an earlier eligible solve arrives later.',
   'Completed Stage 6A tournament setup: configuration and registration flows, preset handling and the data contracts needed by the tournament work that followed.',
   'Joined the bug-fix drive, fixing team formation and registration guards, history persistence, room reconciliation, cleanup and result-progression issues.'
  ],
  validation:[
   'Used by 100+ internal Coding Club IITG members. This is an adoption figure, separate from the tests below.',
   'The original Arena arbitration check used 10 concurrent claimants for one problem. The tournament simulation covered eight players over three rounds and checked cleanup.',
   'The current repository contains gameplay, registration and lifecycle regression tests for late verdicts, judging deadlines and team changes.'
  ],
  diagram:['Submit on Codeforces','Queued verdict sync','Durable reconciliation','Redis runtime + SSE','Results and bracket progression'],
  deepDive:null,
  sources:[{url:engineeringSources.ccw.guide,label:'Member guide · current features and screenshots'},{url:engineeringSources.ccw.gameplay,label:'Gameplay reconciliation and claim ordering'},{url:engineeringSources.ccw.registration,label:'Team registration and leadership changes'},{url:engineeringSources.ccw.runtime,label:'Revision-checked Redis runtime projection'},{url:engineeringSources.ccw.tests,label:'Gameplay regression cases'}]
 },
 fpga:{
  intro:'My part of our five-person FPGA order-book project was the transaction controller: accepting a decoded event, validating it, and sequencing the memory updates that keep the book consistent.',
  context:'Our Nexys A7-100T system receives market data over Ethernet, decodes it into a 256-bit event and updates an on-chip limit order book. I worked on the transaction-control RTL inside lob_core.v. It coordinates the order-ID lookup, order slots, free list, price totals and best-price logic for Add, Execute, Cancel, Delete and Replace. The network, CPU, display and other modules are part of the team’s system.',
  contribution:[
   'Implemented the transaction-control paths for Add, Execute, Cancel, Delete and Replace, including event validation and memory-interface sequencing.',
   'Overlapped independent hash, free-list, price and occupancy reads within a transaction, while accepting only one event at a time.',
   'Handled registered-memory alignment, quantity overflow and underflow, missing or duplicate IDs, and fail-stop invalidation.',
   'Reused the existing order slot for Replace and sequenced updates to its ID mapping and the old and new price levels.'
  ],
  deepDive:[
   {title:'One event at a time, several reads in flight',text:'Serializing transactions makes the update order explicit. It does not mean every internal lookup has to wait for the previous one: the Add path starts the hash lookup, free-slot read, price read and occupancy prefetch together. The controller waits for the required responses before it commits.'},
   {title:'Check before consuming a slot',text:'The free list exposes its next slot before allocation is committed. The controller checks for a duplicate ID, capacity and quantity overflow first, then pulses the hash, slot, price and free-list writes. This keeps a rejected Add from consuming an order slot.'},
   {title:'Replace keeps the slot, but takes several cycles',text:'Replace validates the old and new IDs, reads both price levels, and reuses the existing slot. Its commit has separate remove and insert phases. This simplifies slot management, but it is not an atomic snapshot for the read-only debug ports: they can observe intermediate memory state.'},
   {title:'A damaged feed makes the book untrustworthy',text:'The board configuration enables fail-stop. A feed fault invalidates the book and stops new events. Error and successful-completion signals are distinct. Recovery needs reinitialization and a consistent replay or snapshot, not just a cleared error flag.'}
  ],
  sources:[{url:engineeringSources.fpga.controller,label:'Transaction controller · lob_core.v'},{url:engineeringSources.fpga.add,label:'Add: overlapped reads, validation and commit'},{url:engineeringSources.fpga.replace,label:'Replace: reuse and two commit phases'},{url:engineeringSources.fpga.top,label:'Top-level network, controller and supervisor wiring'},{url:engineeringSources.fpga.tests,label:'Simulation suite and integration coverage'},{url:engineeringSources.fpga.status,label:'Repository hardware-verification status'}]
 }
};
export const caseStudyDetails=project=>({...project,...details[project.id]});
export const ccwFeatures=[
 ['Match formats','Play 1v1, share a room with other solo players, enter as a team of three, or compete through a single- or double-elimination bracket.'],
 ['Team formation','Create a public or private team, join an open roster, request approval, or accept an invitation. Registration changes stop at the deadline.'],
 ['Problem selection','Choose a rating band or supply exact Codeforces IDs. Bulk selection excludes recorded solves; organizers can configure points and Blitz problem limits.'],
 ['Code workspace','Read the statement, run samples or custom tests, and keep separate drafts per language and problem. Submit on Codeforces, then sync the verdict to score.'],
 ['Live matches','Readiness, clocks, scores and judging updates stay in the room. Reconnecting restores the current state; play and deadlines continue while a player is away.'],
 ['Events and results','Reuse presets, control spectator access, and follow seeded brackets, byes and final resets. Final results retain the scoring contributions and match history.']
];
