export const projects = [
  {
    "id": "cf-deep-practice",
    "name": "CF Deep Practice",
    "category": "Tools",
    "kind": "Personal flagship · deliberate practice",
    "date": "Personal project",
    "role": "Independent creator · Built for my own Codeforces practice",
    "intro": "An Accepted verdict wasn’t enough feedback on my practice, so I built a Codeforces extension to record sessions, score solves and schedule revision.",
    "stack": [
      "JavaScript",
      "Chrome Manifest V3",
      "Codeforces API",
      "Chrome storage"
    ],
    "metric": "Automatic practice feedback",
    "metricNote": "Verdict tracking, personal baselines and scheduled revision",
    "repo": "https://github.com/DefineAditya/cf-deep-practice",
    "context": "I built CF Deep Practice because an Accepted verdict alone wasn’t telling me enough about my practice. The extension adds a two-phase HUD to Codeforces: think through the algorithm first, then implement it. It detects submissions through the Codeforces API, calculates a personal baseline from previous clean solves, and uses that baseline, assistance, logic restarts and verdicts to calculate SQI and a separate practice Elo. I wanted the record-keeping to happen while I solve, rather than maintain another spreadsheet afterward.",
    "contribution": [
      "Built the problem-page HUD, phase transitions, tag/rating blinding and gated editorial access. The background service worker polls for submissions and records their verdicts.",
      "Implemented personal median baselines, the four-component Solution Quality Index and an internal Elo system with placement sessions, streak multipliers and rating tiers.",
      "Added practice, virtual-contest and unrated learning modes; matchmaking, upsolve-debt checks and a 3/7/14-day cold revisit loop.",
      "Built an analytics dashboard, real-contest ledger sync, tag mastery tracking, idea notes and Markdown debrief exports. Session data and settings are stored locally in the browser."
    ],
    "validation": [
      "The repository has tests for the timing split, contest ledger, cold-zone metrics, and revisit logic.",
      "Timing reconciliation flags sessions where the recorded durations don’t add up. Local-storage migrations add new fields without rewriting old SQI or Elo values."
    ],
    "validationHeading": "Implementation notes",
    "diagram": [
      "Phase HUD + Codeforces API",
      "Automatic session record",
      "Personal baseline + SQI / Elo",
      "Dashboard + revisit queue"
    ],
    "accent": "mint",
    "sources": [
      {
        "url": "https://github.com/DefineAditya/cf-deep-practice/blob/main/README.md",
        "label": "README · features, mathematics and setup"
      },
      {
        "url": "https://github.com/DefineAditya/cf-deep-practice/blob/main/utils/sqi.js",
        "label": "Baseline and SQI calculation"
      },
      {
        "url": "https://github.com/DefineAditya/cf-deep-practice/blob/main/utils/elo.js",
        "label": "Internal Elo engine"
      },
      {
        "url": "https://github.com/DefineAditya/cf-deep-practice/blob/main/utils/timing.js",
        "label": "Automatic timing reconciliation"
      }
    ],
    "deepDive": [
      {
        "title": "What gets recorded automatically",
        "text": "The HUD’s phase transitions and submission timestamps supply the timing record. Background polling detects verdicts. The baseline, SQI, Elo, charts and revisit schedule are calculated from those records. The user still marks when the idea is ready, requests assistance and identifies a wrong idea."
      },
      {
        "title": "How the baseline is chosen",
        "text": "Five or more clean accepted solves near the target rating provide a median. With sparse history, the engine can scale a global middle solve by difficulty, with low confidence. With too little history it has no baseline, so speed contributes zero rather than inventing one."
      },
      {
        "title": "Coming back to what I learned",
        "text": "Learning mode is unrated. The revisit queue asks for later independent solves at 3, 7 and 14 days. The contest ledger compares real contest pacing with practice baselines, while idea notes and the mastery ladder help identify topics to revisit."
      },
      {
        "title": "What the scores mean",
        "text": "SQI and practice Elo are feedback within this extension. They do not change the official Codeforces rating or promise a particular live-contest result. The calculator above uses the same scoring functions as the repository, with a hypothetical history."
      }
    ],
    "outcomeTitle": "Practice records without a separate spreadsheet",
    "outcome": "Submission verdicts are detected automatically. Personal baselines turn the session history into feedback and a 3/7/14-day review queue.",
    "cardRole": "Personal project · browser extension"
  },
  {
    "id": "ccw",
    "name": "CCW Contests",
    "category": "Backend",
    "kind": "Concurrent systems",
    "date": "Jul – Sep 2026",
    "role": "Arena scoring and tournament backend · Coding Club IITG",
    "intro": "I implemented submission-order arbitration, score reconciliation and tournament progression for Coding Club IITG’s competitive programming platform.",
    "stack": [
      "TypeScript",
      "Redis Lua",
      "BullMQ",
      "MongoDB",
      "SSE"
    ],
    "metric": "100+ internal club members",
    "metricNote": "Internal Coding Club IITG platform; no external users at present",
    "repo": "https://github.com/Coding-Club-IITG/CCW",
    "context": "CCW Contests is Coding Club IITG’s internal multiplayer competitive programming platform, used by more than 100 club members. It supports Blitz, Arena, team matches and knockout brackets. I implemented simultaneous problem reveal and Arena’s atomic Redis Lua arbitration, including lock reassignment and score correction when an earlier submission arrives late. I also integrated room-result reconciliation, persisted standings and bracket progression. The code runner and the rest of the website are team work.",
    "contribution": [
      "Implemented simultaneous problem reveal and atomic Redis Lua arbitration for Arena. Earlier submissions arriving out of order can reclaim locks and correct scores.",
      "Integrated BullMQ room reconciliation with MongoDB standings, Redis sorted-set leaderboards and bracket progression.",
      "Fixed premature cache deletion during concurrent room completions, missing timeout SSE events and incorrect forfeit results. Added role-based spectator access, private join codes and team registration guards."
    ],
    "validation": [
      "Used by 100+ internal Coding Club IITG members; there are no external users at present.",
      "Arbitration test: 10 concurrent claimants competed for a problem; the test checked claim ownership and score correction.",
      "Tournament simulation: eight players completed three rounds, with final Redis key cleanup verified."
    ],
    "diagram": [
      "Codeforces submissions",
      "Atomic Redis arbitration",
      "BullMQ reconciliation",
      "MongoDB + SSE"
    ],
    "accent": "mint",
    "sources": [
      {
        "url": "https://codingclub.in/blog/ccw-contests-usage-guide",
        "label": "CCW usage guide · screenshots and platform behavior"
      },
      {
        "url": "https://github.com/Coding-Club-IITG/CCW",
        "label": "Platform repository"
      }
    ],
    "deepDive": [
      {
        "title": "The rest of the platform",
        "text": "Players register, ready up, solve problems, sync submissions, and wait for judging. There’s also a code runner and tournament brackets. The screenshots below show the team’s platform; my work was on the backend features listed above."
      },
      {
        "title": "When submissions arrive out of order",
        "text": "An earlier Codeforces submission can reach our server later than another one. I worked on Arena arbitration so the earlier eligible solve can take the claim and the score is corrected."
      },
      {
        "title": "When a match is actually finished",
        "text": "Submitting and judging have different deadlines. Judging grace lets an on-time submission receive its verdict; it doesn’t let someone submit late. Brackets need the finalized result before advancing the winner."
      }
    ],
    "outcomeTitle": "Used by 100+ internal club members",
    "outcome": "Arena claims follow the earliest eligible submission even when verdicts arrive out of order; finalized results feed standings and tournament brackets.",
    "cardRole": "Backend contribution · Redis Lua, BullMQ, MongoDB"
  },
  {
    "id": "fpga",
    "name": "FPGA Limit Order Book",
    "category": "Systems",
    "kind": "Hardware & verification",
    "date": "Sep – Nov 2026",
    "role": "Transaction-controller RTL · Hardware lab project · Team of five",
    "intro": "Market-data events need consistent order-book updates. I wrote the Verilog transaction controller for our team’s FPGA implementation.",
    "stack": [
      "Verilog-2001",
      "Nexys A7-100T",
      "RV32IM",
      "50 MHz"
    ],
    "metric": "Board-verified book updates",
    "metricNote": "53 memory readbacks matched after 13 Ethernet events",
    "repo": "https://github.com/Group-09-FPGA/FPGA-Project",
    "context": "Our five-person hardware-lab team built a market-data pipeline on a Nexys A7-100T. It receives Ethernet packets, decodes IPv4/UDP and MoldUDP64/ITCH, crosses into the core clock domain, and applies order events to a hardware book. An RV32IM supervisor observes the system and supports status output. My responsibility was the Verilog transaction controller: deciding whether each Add, Execute, Cancel, Delete or Replace is legal and keeping the memories consistent through its multi-cycle update.",
    "contribution": [
      "Implemented canonical-event validation and the multi-cycle transaction controller in lob_event_decoder.v and lob_core.v. Structural checks happen in the decoder; state-dependent checks follow memory reads.",
      "Sequenced Add, Execute, Cancel, Delete and Replace across hash lookup, order slots, free-list allocation, price RAM, occupancy and BBO logic. Independent reads overlap inside an otherwise serialized transaction.",
      "Handled ready/valid backpressure, synchronous-memory wait states, quantity overflow and underflow, and fail-stop invalidation. Replace reuses its existing slot and updates old and new price levels."
    ],
    "validation": [
      "RTL verification includes 31 golden-vector events and randomized tests. The controller timing figures are cycle-derived at 50 MHz; they are not new board-latency measurements.",
      "Physical board: 13 direct-Ethernet events, with 53/53 RAM readbacks matching expected values.",
      "Repository status distinguishes board-verified Ethernet/UART behavior from keyboard input and VGA imagery, which were not yet hardware-verified."
    ],
    "diagram": [
      "RMII Ethernet",
      "IPv4 / UDP",
      "MoldUDP64 + ITCH",
      "Event FIFO",
      "Hardware order book",
      "RV32IM supervisor"
    ],
    "accent": "copper",
    "sources": [
      {
        "url": "https://github.com/Group-09-FPGA/FPGA-Project/tree/main/rtl/lob",
        "label": "Order-book RTL"
      },
      {
        "url": "https://github.com/Group-09-FPGA/FPGA-Project",
        "label": "System repository and verification status"
      }
    ],
    "deepDive": [
      {
        "title": "Checking an event before changing the book",
        "text": "The controller accepts an event only when it is idle, initialized, enabled, and the book is valid. For Add, it overlaps the ID lookup, free-slot read, price read, and occupancy prefetch. It consumes the free slot only after the checks pass."
      },
      {
        "title": "Getting the memory timing right",
        "text": "A registered read request isn’t consumed by the memory on the same edge that creates it. I used alignment states so the controller doesn’t read an old response. The code-derived Add example takes seven 20 ns periods to complete; public BBO outputs settle a little later through their own pipeline."
      },
      {
        "title": "Handling errors",
        "text": "Fail-stop marks the book invalid and stops accepting events. Successful completion and errors have separate signals. After a feed loss, recovery needs initialization and a consistent snapshot or replay—not just a cleared error flag."
      },
      {
        "title": "Some design limits",
        "text": "This implementation has one Ethernet event source. order_merge forwards ready/valid and records metadata; a two-source arbiter wasn’t implemented. Transactions run one at a time, and Replace writes across several cycles. Debug readers can therefore see intermediate state."
      },
      {
        "title": "FSM and register counts",
        "text": "The RTL has 40 declared state constants, with 39 used, and 1,245 bits of controller registers before synthesis. These aren’t mapped utilization figures. To get the controller’s actual LUT, FF, BRAM and DSP usage, I’d use a hierarchical synthesis report rather than the whole-system totals."
      }
    ],
    "outcomeTitle": "Order-book state checked on the FPGA board",
    "outcome": "After 13 direct-Ethernet events, all 53 RAM readbacks matched the expected book state. My controller validates events and sequences the memory updates.",
    "cardRole": "My part: transaction-control RTL · five-person course team"
  },
  {
    "id": "fleet",
    "name": "Fleet Routing Engine",
    "category": "Backend",
    "kind": "Data & orchestration",
    "date": "Jan – Feb 2026",
    "role": "Backend developer · Kriti 2026",
    "intro": "Our transport planner needed to turn employee spreadsheets into saved itineraries. I built the Node.js APIs and connected them to a separate Python optimizer.",
    "stack": [
      "Node.js",
      "Express",
      "MongoDB",
      "JWT",
      "Python integration"
    ],
    "metric": "30+",
    "metricNote": "Documented REST endpoints",
    "repo": "https://github.com/Vamsi-Startup/node-backend",
    "context": "For our Kriti 2026 transport-planning project, I worked on the Node.js/Express backend connecting company and employee data to a separate Python optimizer. The application accepts a spreadsheet, sends its file URL to the selected optimizer endpoint, and saves the returned plan as fleets and trips in MongoDB. My work covered the APIs, authentication, upload handling and integration; I did not write the route-optimization algorithm.",
    "contribution": [
      "Developed 30+ documented REST endpoints across seven modules: authentication, upload, company, employee, fleet, trip and vehicle management.",
      "Built the spreadsheet-to-itinerary workflow: accept a multipart upload, store the file in Cloudinary, call the selected Python optimizer endpoint, process the workbook and optimizer response, and persist fleets and trips.",
      "Supported company-admin and employee JWT authentication, Haversine or Google Maps routing options, and retrieval of fleets, rides, vehicles and trip itineraries."
    ],
    "validation": [
      "Documented 30+ REST endpoints across seven backend modules.",
      "Connected ingestion, optimization and persistence into the application workflow."
    ],
    "diagram": [
      "Excel upload",
      "Cloudinary file URL",
      "Python optimizer",
      "Fleet + trip records"
    ],
    "accent": "blue",
    "sources": [
      {
        "url": "https://github.com/Vamsi-Startup/node-backend/blob/main/controllers/upload.controller.js",
        "label": "Upload and optimizer orchestration"
      },
      {
        "url": "https://github.com/Vamsi-Startup/node-backend/blob/main/README.md",
        "label": "Documented API modules"
      }
    ],
    "deepDive": [
      {
        "title": "Calling the optimizer",
        "text": "The upload controller stores the spreadsheet in Cloudinary and sends its URL to the Python service. It checks whether the service has woken up before making the request. Choosing Haversine uses a separate optimizer endpoint."
      },
      {
        "title": "Saving fleets and trips",
        "text": "After reading the workbook and the optimizer’s response, the backend creates the fleet record and generates its trips. Those records are then available to the company dashboard and employee ride views."
      },
      {
        "title": "Changes since the earlier version",
        "text": "The résumé describes CSV parsing from an earlier version. The current upload controller receives structured data from the optimizer instead. Both are part of the project’s integration work."
      }
    ],
    "outcomeTitle": "Spreadsheet-to-itinerary workflow",
    "outcome": "The backend accepts uploads, calls the selected optimizer and saves fleets and trips in MongoDB, through 30+ documented endpoints across seven modules.",
    "cardRole": "My part: APIs, authentication and optimizer integration"
  },
  {
    "id": "prefetch",
    "name": "Best-Offset Prefetching in gem5",
    "category": "Systems",
    "kind": "Architecture experiment",
    "date": "Course project",
    "role": "Team benchmark · Three contributors",
    "intro": "We benchmarked gem5’s existing Best-Offset Prefetcher to find when predicting memory accesses actually reduces execution time.",
    "stack": [
      "C",
      "Python",
      "gem5"
    ],
    "metric": "1.922×",
    "metricNote": "Stride-three speedup · simulated",
    "repo": "https://github.com/X3-BEST-OFFSET-PREFETCHER/x3-bo",
    "context": "For CS2201, three of us compared gem5’s existing Best-Offset prefetcher against no L2 prefetching. We wrote a C benchmark and Python scripts for sequential, stride-three, and pseudorandom accesses. We left gem5’s CPU, cache, and prefetcher source unchanged.",
    "contribution": [
      "Contributed to the three-person benchmark study: bench.c generates sequential, stride-three and fixed-seed pseudorandom accesses; config.py defines the machine and measured region; run.py launches paired experiments and summarizes results.",
      "Used work-begin/end markers to isolate the read loop, reset statistics at its start, and check paired output checksums and instruction counts.",
      "Investigated the misleading whole-program random-access result and separated initialization from the measurement interval."
    ],
    "validation": [
      "Sequential: 0.062031 s without BOP versus 0.037848 s with BOP; 1.639× speedup and 79.8% fewer L2 demand misses.",
      "Stride-three: 0.039131 s versus 0.020356 s; 1.922× speedup. Pseudorandom: 0.403278 s versus 0.403266 s, essentially unchanged.",
      "All paired runs matched expected checksums and instruction counts. One run per configuration; warm cache/predictor state from initialization was retained."
    ],
    "diagram": [
      "C workload",
      "gem5 simulation",
      "L2 prefetcher",
      "Compare results"
    ],
    "accent": "blue",
    "sources": [
      {
        "url": "https://github.com/X3-BEST-OFFSET-PREFETCHER/x3-bo",
        "label": "Benchmark, configuration and results repository"
      }
    ],
    "deepDive": [
      {
        "title": "The setup",
        "text": "We used one 2 GHz TimingSimpleCPU, 32 KiB L1I, 64 KiB L1D, a 2 MiB 8-way L2, and 64-byte cache lines. The array was 16 MiB, larger than L2. BOP was attached only at L2. Stride-three advanced 192 bytes per read."
      },
      {
        "title": "The misleading random result",
        "text": "Our early whole-program measurement showed 97.25% random-access prefetch accuracy. That included sequential array initialization. After putting the measurement markers around just the read loop, random accuracy was 11.93% and its runtime was essentially unchanged. We reset counters, but kept the cache and predictor state left by initialization."
      },
      {
        "title": "What we didn’t measure",
        "text": "Each configuration ran once, with one array size and one random seed. We didn’t record selected offsets, memory traffic, energy, or cache pollution. The regular loops improved in this setup; that isn’t enough to claim the same for arbitrary programs."
      }
    ],
    "outcomeTitle": "Regular reads improved; random reads did not",
    "outcome": "In our simulated kernels, stride-three reads ran 1.92× faster. Isolated pseudorandom reads showed essentially no speedup.",
    "cardRole": "Three-person course study · simulated kernel measurements"
  },
  {
    "id": "fronteditor",
    "name": "Fronteditor",
    "category": "Web",
    "kind": "Independent developer tool",
    "date": "2022",
    "role": "Independent creator",
    "intro": "I built a browser workspace for writing HTML, CSS and JavaScript and seeing the result beside the code.",
    "stack": [
      "JavaScript",
      "CodeMirror",
      "localStorage",
      "JSZip"
    ],
    "metric": "Creator Fund",
    "metricNote": "Selected by Replit · 2022",
    "repo": "https://github.com/DefineAditya/Fronteditor",
    "live": "https://frontyd.vercel.app/",
    "context": "Fronteditor was one of the web tools I made before college. The official site lets you create a named project, start from a template, write HTML, CSS, JavaScript and document-head content, and preview the result beside the code. It uses CodeMirror for highlighting and hints. Projects stay in localStorage on that browser, and you can download the code when you want to take it elsewhere.",
    "contribution": [
      "Built the browser editor and preview workflow, with separate HTML, CSS, JavaScript and document-head buffers.",
      "Added local project creation and reopening, external CDN/script/style support, and downloadable project code.",
      "Included starter templates. The live site offers Vanilla, React, Tailwind CSS, Angular.js, React Router, Vue and p5.js choices."
    ],
    "validation": [
      "Independently built in 2022, before college.",
      "Selected for the Replit Creator Fund, as recorded in my résumé."
    ],
    "diagram": [
      "Create or reopen local project",
      "Edit code and head content",
      "Preview in the browser",
      "Download project code"
    ],
    "accent": "mint",
    "sources": [
      {
        "url": "https://frontyd.vercel.app/",
        "label": "Official Fronteditor website · inspected in Chrome"
      },
      {
        "url": "https://frontyd.vercel.app/templates",
        "label": "Official template selection"
      }
    ],
    "deepDive": [
      {
        "title": "Keeping projects on the browser",
        "text": "The official site makes the storage model explicit: projects stay in localStorage on the current browser. A project does not become a shareable hosted link. Downloading the code is how it leaves that workspace."
      },
      {
        "title": "The original tool, in this page",
        "text": "The screenshots above show the actual deployed application, including a sample project entered into its CodeMirror editors. The optional iframe loads frontyd.vercel.app itself. It is not a portfolio recreation of the editor."
      }
    ],
    "validationHeading": "Project context",
    "outcomeTitle": "A working editor with local projects and export",
    "outcome": "Projects can be reopened from browser storage and downloaded as code. Fronteditor was selected for the Replit Creator Fund in 2022.",
    "cardRole": "Independent project · built before college"
  },
  {
    "id": "agents",
    "name": "Social & Relationship AI Suite",
    "category": "AI",
    "kind": "Hackathon collaboration",
    "date": "2026",
    "role": "AI Agent 101 Hackathon · AI Club IIT Guwahati",
    "intro": "Our hackathon team built agents for relationship management, community engagement and volunteer scheduling, using LangGraph and local models.",
    "stack": [
      "Python",
      "LangGraph",
      "Ollama"
    ],
    "metric": "Winner",
    "metricNote": "AI Agent 101 Hackathon",
    "repo": "https://github.com/ronits2407/git-illiterate-code",
    "context": "I worked on a team project for the AI Agent 101 Hackathon at IIT Guwahati. We built a suite of agents around relationship management, community engagement, and volunteer scheduling.",
    "contribution": [
      "Worked on a suite of agents for relationship management, community engagement and volunteer scheduling.",
      "Used Python, LangGraph and local LLM inference through Ollama, as described in the earlier résumé."
    ],
    "validation": [
      "Winner of AI Agent 101 Hackathon, listed in the updated résumé."
    ],
    "diagram": [
      "Context",
      "Agent workflow",
      "Constraints",
      "Action"
    ],
    "accent": "copper",
    "outcomeTitle": "Won AI Agent 101 at IIT Guwahati",
    "outcome": "The team project combined Python agent workflows with local inference through Ollama.",
    "cardRole": "Team project · AI Agent 101 Hackathon"
  }
];
