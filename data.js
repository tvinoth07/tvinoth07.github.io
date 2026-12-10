/* ==========================================================
   EDIT THIS FILE ONLY — every word on the site comes from here.
   ========================================================== */
/* Placeholders filled in automatically from careerStart, so they never go stale:
     {exp}      → "5 Yrs" / "5 Yrs 2 Mos"      {expShort} → "5" / "5.2"
     {expLong}  → "5 years" / "5 years and 2 months"
     {projects} → number of projects below     {year}     → current year            */
window.PORTFOLIO = {
  shortName: "Vinoth",
  fullName: "Vinoth Kumar T",
  photo: "assets/me.webp?v=2",
  location: "Bangalore, Karnataka",
  careerStart: "2021-12",                         // YYYY-MM of your first job

  heroName: "VINO",                                   // the giant title
  heroSub: ["THE KAVACH ENGINEER", "RAILWAY TOOL BUILDER", "SIL-4 SAFETY TESTER", "FIELD TRIAL ENGINEER"], // red line under the name; rotates through these
  heroMeta: { tag: "SIL-4", items: ["2021 – Present", "{exp}", "{projects} Projects", "4 Companies"] },
  roleLine: "SENIOR TEST ENGINEER • KAVACH / TCAS • RAILWAY SAFETY TOOLS",
  floats: [                                           // glass tags beside the photo (live: true = pulsing green dot)
    { title: "{expShort} YRS", sub: "Railway Safety" },
    { title: "RDSO Field Trials", sub: "5 speeds · 60 → 120 km/h" },
    { title: "Now building", sub: "RAILVEX VDU", live: true },
  ],
  heroLine:
    "A Senior Test Engineer in Railway Safety & Signalling who tests India's KAVACH collision-avoidance system on live track with RDSO, and builds the packet injectors, decoders, DMI simulators and 3D tools the team uses every day, with Python, C, React, Qt and FastAPI.",

  // "Play Intro" — a short demo reel. Each scene's words live here; the "type" picks its animation.
  intro: [
    { big: "{expLong}", small: "in railway safety & signalling" },
    { big: "KAVACH · TCAS", small: "India's SIL-4 train collision avoidance system" },
    { big: "60 → 120 km/h", small: "live-track collision trials with RDSO at five speeds" },
    { big: "{projects} projects", small: "test tools that replace track time with lab time" },
  ],
  demo: [
    { type: "open", label: "Hello", kicker: "DEMO REEL · {year}", small: "Senior Test Engineer · KAVACH / TCAS" },
    { type: "years", label: "Experience", big: "{expLong}", small: "in railway safety & signalling", from: "2021", to: "{year}" },
    { type: "kavach", label: "KAVACH", big: "KAVACH · TCAS", small: "India's indigenous SIL-4 train collision avoidance system",
      chips: ["Radio packets", "RFID tags", "On-board DMI", "Automatic braking"] },
    { type: "speeds", label: "Speeds", kicker: "FIELD TRIALS ON LIVE TRACK", big: "Not just 120 km/h.",
      small: "SPAD, head-on and rear-end collision trials at five speeds, on live track with RDSO.",
      speeds: [60, 80, 100, 110, 120] },
    { type: "tests", label: "Trials", kicker: "TESTED AT EVERY SPEED", big: "Three ways a train can go wrong.",
      small: "Validated KAVACH's automatic braking and collision avoidance in each one.",
      tests: [
        { t: "SPAD", s: "Signal passed at danger" },
        { t: "HEAD-ON", s: "Two trains, one line" },
        { t: "REAR-END", s: "A train standing ahead" },
      ],
      chips: ["E70 locomotives · multiple OEMs", "EMU & WAP-7 trials · multiple zones"], note: "ILLUSTRATIVE ANIMATION" },
    { type: "certify", label: "RDSO", kicker: "WITH RDSO · AT IRISET", big: "With RDSO, at every step.",
      plans: [
        { t: "ATP", s: "Acceptance Test Plan" },
        { t: "ETCT", s: "Environmental & Climatic Test" },
        { t: "FTP", s: "Functional Test Plan" },
      ],
      partners: ["GGT", "Medha", "Kernex", "HBL"],
      stats: [{ v: 15, suf: "+", l: "critical failures resolved in live trials" }, { v: 0, l: "safety incidents" }] },
    { type: "tools", label: "Tools", big: "{projects} projects", small: "test tools that replace track time with lab time" },
    { type: "end", label: "Next", big: "Safety first, always.", small: "Thanks for watching" },
  ],

  // Live Lab console — simulated, illustrative telemetry (not real network data)
  live: {
    title: "A Live Look at My Test Bench",
    sub: "A running console modelled on the kind of tools I build: packet streams, speed supervision and TDMA slots.",
    note: "SIMULATED · ILLUSTRATIVE DATA",
    nodes: ["STN-01", "STN-02", "LOCO-A", "LOCO-B", "LOCO-C"],
    types: ["Regular", "Access Req", "MA Update", "Ack", "Position", "SoS"],
  },

  about:
    "Senior Test Engineer with {expLong} in Railway Safety & Signalling. I test India's indigenous Train Collision Avoidance System on live track and in the lab, and I build the specification-compliant tools that make that testing faster and safer: packet injectors and decoders, DMI simulators, specification Q&A and automated test infrastructure. I use AI-assisted development (Claude Code, prompt engineering) to ship them quickly, then prove every result with automated tests.",
  highlights: [
    { title: "KAVACH / TCAS", sub: "Safety-critical testing" },
    { title: "RDSO / IRISET", sub: "Certification & interop" },
    { title: "AI-Assisted", sub: "Tools development" },
  ],
  stats: [
    { value: "{expShort}", label: "Years in railway safety" },
    { value: "15+", label: "Critical failures resolved in live trials" },
    { value: "120", label: "km/h top of 5 field-trial speeds" },
  ],

  skills: [
    "C++", "C", "Python", "JavaScript", "TypeScript", "C#", "HTML", "CSS",
    "React", "Vite", "FastAPI", "WebSocket", "PySide6 / Qt", "Qt 6 Widgets", "Three.js / R3F", "Docker", "Nginx",
    "MySQL 8", "PostgreSQL", "SQLite", "Vitest", "Selenium", "Shell Scripting", "RPA Tools",
    "Claude Code", "Prompt Engineering", "OCR", "Blender", "Postman", "Git", "Linux",
    "KAVACH Annexure A1–D", "TDMA", "CRC-32", "RFID Tags", "Radio Modems", "Numato Relays", "Serial / UDP",
  ],

  roadmap: [
    { title: "KAVACH Testing & Field Trials", text: "SPAD, head-on and rear-end collision trials on live track at 60, 80, 100, 110 and 120 km/h, plus ATP, ETCT and FTP with RDSO.", tag: "Safety-critical · SIL-4" },
    { title: "Test Tools Development", text: "Packet injectors, decoders, DMI simulators and log analysers that replace track time with lab time.", tag: "Python · C · React · Qt" },
    { title: "AI-Assisted Engineering", text: "Precise prompts, spec-grounded answers and AI-generated code reviewed against the specification and proven with tests.", tag: "Claude Code · Prompting" },
    { title: "Desktop, Web & 3D", text: "Real-time web dashboards, Qt desktop apps and 3D simulators built from real station-yard data.", tag: "FastAPI · Qt · Three.js" },
  ],

  // Screenshots: put images in assets/projects/ and add to a project
  //   shots: [{ src: "assets/projects/name.webp", caption: "what the screen shows" }, ...]
  // The first one shows on the card; all of them show in the project's detail view.
  projects: [
    {
      featured: true,
      category: "Lab Test Platform",
      title: "PINJ: KAVACH Packet Injector & Decoder",
      text: "A station and loco simulator that replaces track time: it simulates, injects, decodes and visualises KAVACH radio traffic in the lab.",
      tech: ["React", "Vite", "FastAPI", "Python", "C", "WebSocket", "Serial / UDP", "MySQL 8"],
      shots: [
        { src: "assets/projects/pinj-home.webp", caption: "Home: the station, the loco and the radio tower, with the KAVACH packets they exchange" },
        { src: "assets/projects/pinj-live-dmi.webp", caption: "LIVE DMI: the loco's speed, target distance, movement authority and signal, drawn from the live packets" },
        { src: "assets/projects/pinj-live-profile.webp", caption: "LIVE TRACK PROFILE: four locos on the same 10 km line with speed limits, LC gates, turnouts and RFID tags" },
        { src: "assets/projects/pinj-svk-scene.webp", caption: "SVK SIM: the station transmitting C.4.2 MA / SSP while the loco reports its position" },
        { src: "assets/projects/pinj-svk-track.webp", caption: "SVK SIM track profile: speed steps, restrictions, radio holes and powerless sections from the APD" },
        { src: "assets/projects/pinj-decode.webp", caption: "A C.4.6 Access Request decoded field by field: raw bits, values and a passing CRC-32" },
        { src: "assets/projects/pinj-dmi-sim.webp", caption: "DMI SIM: set any Annexure-B region by hand and see it on the LP-OCIP screen" },
        { src: "assets/projects/pinj-log-replay.webp", caption: "Log replay: a recorded SVK SIM test played back packet by packet" },
        { src: "assets/projects/pinj-signin.webp", caption: "Sign-in: one isolated test bench per user on the LAN" },
        { src: "assets/projects/pinj-monitor.webp", caption: "Server monitor: every tester's activity live, with sign-ins, uploads, decodes and transmits (demo data: names and IPs are dummy values)" },
      ],
      points: [
        "Tests stationary and onboard KAVACH in the lab by playing the station or the loco: signal aspects, speed restrictions, LC gates, SoS, modes and braking.",
        "Encodes RDSO packets C.4.2–C.4.6 from Excel/CSV storyboards and transmits one frame per 2-second slot over the Guardian radio modem, UDP/HTTP or SIM loopback.",
        "Closed-loop station behaviour: the matching MA row overrides the storyboard when the loco reports its last RFID tag.",
        "Decodes every packet field by field (header, eight C.4.2 sub-packet groups, CRC-32), with export to Excel/CSV.",
        "LIVE packet feed, Annexure-B LP-OCIP DMI, multi-loco LIVE PROFILE and LIVE TRACK views.",
        "Fault injection and a DMI SIM that lights up every DMI region A–M (Calling-On, Trip, SPAD, SoS).",
        "Multi-user LAN edition with admin approval, an isolated engine per tester and a secure Modem Agent.",
        "C encoder ported to Python and proven identical: 2,703 checks over 213,355 packets.",
      ],
    },
    {
      category: "Real-Time Platform",
      title: "DecodeX: KAVACH Signal Intelligence",
      text: "A full-stack, real-time platform that decodes safety-critical KAVACH radio packets at the bit level, compliant with RDSO/SPN/196/2020.",
      tech: ["React", "Vite", "FastAPI", "Python", "WebSocket", "C (ctypes)", "Docker", "Nginx"],
      points: [
        "Live telemetry monitoring with FastAPI and WebSockets to receive, decode and visualise packets in real time.",
        "CRC-32 integrity verification aligned with the KAVACH specification.",
        "C-based SVK simulator integrated through ctypes to generate realistic radio traffic without hardware.",
        "Interactive TDMA frame visualisation of slot allocation and channel utilisation.",
        "Multi-source ingestion: JSON uploads, direct packet input, HTTP APIs and WebSocket streams.",
        "DMI emulation dashboard for Movement Authority, speed restrictions, train IDs and emergency status.",
        "Containerised production deployment with Docker, Nginx and health monitoring.",
      ],
    },
    {
      featured: true,
      category: "Yard Design Tool",
      title: "RAILVEX: Railway Visual Engineering eXpert",
      text: "A desktop tool for designing station yards and the objects placed on them, with a built-in VDU panel that tests the yard live.",
      tech: ["C++17", "Qt 6 Widgets", "CMake", "JSON", "Excel / CSV", "Modbus TCP"],
      shots: [
        { src: "assets/projects/railvex-design.webp", caption: "Design workspace: object library, the station yard drawing and its layout summary" },
        { src: "assets/projects/railvex-designer.webp", caption: "Object designer: a signal built from its shapes, with the attribute rules that colour each lamp" },
      ],
      points: [
        "Draw tracks, points, signals, RFID tags, boards and the station building on a snapping grid, with full undo / redo.",
        "Imports and exports the station layout JSON; a round trip gives back an identical file.",
        "Object designer for the library itself: shapes, attributes and the rules that set text, colour and visibility.",
        "Check layout (F7) finds open track ends, junctions without points, duplicate names and objects off their track.",
        "Trace a new yard over a PDF of the RFID tag / TIN layout, then export PNG or A3 PDF.",
        "No metre scale on purpose: real distances come only from absolute locations, never from the drawing.",
        "One code base for Windows and Linux, with a self test that drives the whole UI and a controlled header on every source file.",
      ],
    },
    {
      featured: true,
      category: "VDU Test Panel",
      title: "RAILVEX VDU: Live Station Panel",
      text: "A station master's VDU for the test bench: set routes from the Table of Control, show signal aspects, throw points and drive the bench relays.",
      tech: ["C++17", "Qt 6", "Modbus TCP / RTU", "Numato", "Excel TOC"],
      shots: [
        { src: "assets/projects/railvex-vdu-route.webp", caption: "Route S4 → S6 set from the Table of Control: points, TINs, overlap, MA and linking checked, and S4 cleared to Yellow" },
        { src: "assets/projects/railvex-vdu-rat.webp", caption: "Relay Address Table: every input relay bound to the drawing and following the panel live, with a signal aspect card open" },
      ],
      points: [
        "Loads the station Table of Control (TOC) and sets routes: points move and lock, the route lights green and the signal clears.",
        "Refuses conflicting points, shared or occupied track and a wrong exit aspect, and says why.",
        "Signal cards for every head (main, calling-on, shunt), point cards with negative tests and simulated failures, and level-crossing gates.",
        "The Relay Address Table maps each relay to its board channel and drives Waveshare (Modbus) and Numato relay boards from the panel.",
        "A separate locked VDU program for the bench: nothing in the drawing can be moved or edited.",
        "A visual aid for testing only, not an interlocking.",
      ],
    },
    {
      featured: true,
      category: "3D Simulator",
      title: "KAVACH Sentinel: 3D Simulator & ATI Engine",
      text: "A 3D simulator for KAVACH on-board installation and loco crew training, built on real station-yard data.",
      tech: ["React", "TypeScript", "Three.js (R3F)", "Zustand", "Vitest"],
      shots: [
        { src: "assets/projects/sentinel-live.webp", caption: "Trackside view driven by PINJ's live feed, with the LP-OCIP DMI window" },
        { src: "assets/projects/sentinel-ati.webp", caption: "ATI Control: driver cab in 3D, the DMI and the vital command log" },
      ],
      points: [
        "Uses the real Shankarpalli RFID/TIN yard layout, stored as JSON.",
        "Automatic Testing Infrastructure (ATI) master engine that runs test sequences across PINJ, Loco Sim and IXL tools.",
        "Drives the cab key, reverser and DMI buttons through relays, and speed through a pulse generator.",
        "Arm-before-send and an ALL SAFE fail-safe built in.",
      ],
    },
    {
      featured: true,
      category: "Spec Q&A",
      title: "KAVACH Spec Finder",
      text: "An offline specification Q&A tool that gives instant answers from the SRS, FRS and Annexures A1–P.",
      tech: ["Python", "Windows OCR", "HTML", "JavaScript"],
      shots: [
        { src: "assets/projects/specfinder-answer.webp", caption: "A question answered from the A1.4 matrix, with every exit ranked by priority and cited" },
        { src: "assets/projects/specfinder-matrix.webp", caption: "The full Annexure-A1 mode-transition matrix: click any cell for its conditions" },
      ],
      points: [
        "Every answer cites the document, clause and page, with no invented rules.",
        "A1.4/A1.5 mode-transition matrix encoded as data.",
        "Scanned PDFs made searchable with OCR.",
      ],
    },
    {
      featured: true,
      category: "Desktop Tool",
      title: "PINJ Decoder",
      text: "An offline desktop decoder for KAVACH radio packets (Annexure-C) and RFID tags (Annexure-D).",
      tech: ["Python", "PySide6 (Qt)", "PyInstaller"],
      shots: [
        { src: "assets/projects/decoder-packets.webp", caption: "Radio packets from a MIT log, decoded field by field with bits, offsets and a CRC-32 check" },
        { src: "assets/projects/decoder-tags.webp", caption: "RFID tags (Annexure-D) decoded with a colour bit map and a CRC-30 check" },
      ],
      points: [
        "Released as a Windows EXE for the test team.",
        "Versioned releases (v1.x) with release notes.",
      ],
    },
    {
      category: "HIL Test Bench",
      title: "KAVACH HIL Studio",
      text: "A hardware-in-the-loop bench that drives a KAVACH test setup from one place: station interlocking relays, loco driver inputs and any bench hardware.",
      tech: ["C++17", "Qt 6 Widgets", "Modbus TCP / RTU", "MQTT", "Serial", "CMake"],
      shots: [
        { src: "assets/projects/hil-yard.webp", caption: "Yard / IXL page: every signal with the aspects its relays can show, points N / R and track circuits" },
        { src: "assets/projects/hil-relays.webp", caption: "Relay Control: 210 relays from the station and loco tables, filtered by group, with SET / DROP on each" },
      ],
      points: [
        "Starts in Simulation Mode every time; Live only after an arming checklist.",
        "ALL SAFE (F12) puts every output back to its default and disarms.",
        "Never picks unsafe pairs together: Forward / Reverse, Leading / Non-Leading, a point's N / R detection.",
        "One driver interface for Modbus TCP / RTU, Waveshare, Numato USB and Ethernet, HTTP relay boards, MQTT and ASCII.",
        "Cab Console for the BL key, reverser and KAVACH keys, plus a raw terminal and a full command log.",
      ],
    },
    {
      category: "Radio Monitor",
      title: "RMON: KAVACH Radio Monitor",
      text: "Listens to a radio modem and logs every packet it hears, so testers can see what is on the air, on which channel, and whether it is valid.",
      tech: ["Python", "pyserial", "MySQL", "HTML", "JavaScript"],
      points: [
        "Listen-only by design: the modem's transmit key is held low, so it never transmits.",
        "A central server with live cards per laptop: status, channel, valid / bad / noise counts, RSSI and carrier.",
        "Accounts with admin approval, roles, an activity log and hashed passwords with lock-out.",
        "Runs on plain Python with nothing to install.",
      ],
    },
    {
      featured: true,
      category: "Training Simulator",
      title: "Brake Pressure Simulator",
      text: "An offline learning tool for an electric loco and air-braked train: BP, BC, MR and FP pressures, with KAVACH service and emergency braking.",
      tech: ["HTML", "CSS", "JavaScript", "Canvas", "Python"],
      shots: [
        { src: "assets/projects/brake-kavach.webp", caption: "KAVACH applying a Normal Service Brake through the BIU: live gauges, brake rigging and pressure chart" },
        { src: "assets/projects/brake-eb.webp", caption: "Emergency brake from 86 km/h, with the deceleration (DC) chart by speed band" },
      ],
      points: [
        "Cab-style gauges: BC1 / BC2, MR / FP, the BP flow indicator, brake pipe and speedometer.",
        "A9 automatic and SA9 independent brakes, plus KAVACH NSB, FSB and EB.",
        "Explains what is happening in plain words and checks each pressure against the expected band.",
        "Train presets and reference values from the workbook; demo scenarios for training.",
      ],
    },
    {
      category: "Test Management",
      title: "TTE: Test Tracking Engine",
      text: "A web app for tracking system-level functional testing of KAVACH, built around the official RDSO test cases.",
      tech: ["Flask", "SQLAlchemy", "MySQL", "React", "Vite"],
      points: [
        "Keeps the official test-case definitions unchanged.",
        "A complete execution history for every test case that is never overwritten.",
        "Dashboard, test-case list and details, test execution and Excel import from a template.",
      ],
    },
    {
      category: "Desktop Tool",
      title: "TCAS Log Analyzer",
      text: "A desktop diagnostic app for Loco TCAS logs, with automated event detection, a timeline view and structured reports.",
      tech: ["C++17", "Qt 6", "Qt Widgets", "QRegularExpression", "STL"],
      points: [
        "Helps engineers and QA teams identify, classify and investigate anomalies in on-board logs.",
        "Timeline visualisation and structured reporting.",
      ],
    },
    {
      category: "Configuration",
      title: "Library Manager",
      text: "A railway object configuration platform for creating and managing the Object Library: signals, track circuits, axle counters and point machines.",
      tech: ["C++", "Qt Widgets", "QPainter", "XML"],
      points: [
        "Defines every railway object's visual representation and logical properties.",
        "Desktop GUI for railway engineers.",
      ],
    },
    {
      category: "Field Testing",
      title: "KAVACH / TCAS Field Validation",
      text: "Testing, integration and field deployment of India's indigenous Automatic Train Protection system (SIL-4).",
      tech: ["Radio Modems", "RFID", "Relay Control", "Shell", "Log Analysis"],
      points: [
        "SPAD, Head-On and Rear-End Collision trials at 60, 80, 100, 110 and 120 km/h with E70 locomotives across multiple OEMs.",
        "Loco field trials across multiple railway zones with EMU local trains and WAP-7 locomotives, alongside RDSO.",
        "Station and loco installations at IRISET for interoperability testing with GGT, Medha, Kernex and HBL.",
        "Executed ATP, ETCT and FTP with RDSO.",
        "Resolved 15+ critical system failures during live trials with zero safety incidents.",
      ],
    },
    {
      category: "Encoder · Hardware",
      title: "Radio Packet Encoder & Numato Relay Control",
      text: "An encoder for end-to-end encode-decode validation alongside DecodeX, plus a relay-control tool for hardware test workflows.",
      tech: ["Python", "C", "Serial", "Numato Relays"],
      points: [
        "End-to-end encode-decode validation of KAVACH radio protocols.",
        "Relay-based hardware control to automate test workflows.",
        "AI-assisted log analysis scripts that flag anomalies automatically.",
      ],
    },
    {
      category: "3D Animation",
      title: "Railway Communication & Interlocking in 3D",
      text: "Blender simulations that show train movement, signalling, RFID tracking and electronic interlocking across complex stations.",
      tech: ["Blender", "3D Animation"],
      points: [
        "RFID tag-based train tracking and authentication.",
        "Radio communication between trains and control centres.",
        "Electronic Interlocking: signal control logic, route locking and safe track clearance.",
        "Reusable assets used in client presentations and training programmes.",
      ],
    },
    {
      category: "Personal · Assistant",
      title: "LUNA: Desktop Assistant",
      text: "A cinematic workspace assistant for Windows: one click or \"Hey LUNA\" opens your apps, and a full-screen HUD shows your system and day.",
      tech: ["Python", "HTML", "JavaScript", "Windows Speech"],
      points: [
        "Natural commands and an offline wake word.",
        "Live dashboard: CPU, memory, network, weather, calendar, tasks, meetings and screen time.",
        "Workspace modes, meeting reminders and an optional phone remote.",
      ],
    },
    {
      category: "Personal · Web App",
      title: "SCRIPTURA: Bible Study App",
      text: "An offline Bible study web app in English (KJV) and Tamil (IRV), with links between chapters and guided study activities.",
      tech: ["HTML", "CSS", "JavaScript", "PWA", "Python"],
      shots: [
        { src: "assets/projects/scriptura-home.webp", caption: "Home: reading progress and guided study activities" },
        { src: "assets/projects/scriptura-reader.webp", caption: "English and Tamil side by side" },
      ],
      points: [
        "Cross-references on every verse and the most connected chapters at the end of each one.",
        "11 study activities, a searchable journal and memory verses with spaced repetition.",
        "Works on desktop and phone, with four themes.",
      ],
    },
    {
      category: "Personal · Mobile App",
      title: "HydroDay: Water & Wellness App",
      text: "A water reminder and daily wellness app for iOS and Android.",
      tech: ["React Native", "Expo", "TypeScript"],
      points: [
        "Progress ring, one-tap cups and local reminders between wake-up and bed time.",
        "7-day stats with streaks, daily health tips and a goal calculator.",
        "Works offline: all data stays on the phone, no account.",
      ],
    },
    {
      category: "Personal · Website",
      title: "Shop Website with WhatsApp Ordering",
      text: "A website for a family chicken and mutton shop, with animated scenes, an online cart and ordering through WhatsApp.",
      tech: ["HTML", "CSS", "JavaScript"],
      points: [
        "Customers choose the cut, weight and quantity, then send the order on WhatsApp.",
        "All prices and products edited in one config file; no server or database.",
      ],
    },
    {
      category: "Personal · Utility",
      title: "Screen Recorder",
      text: "A tiny (about 30 KB) Windows screen recorder with nothing to install.",
      tech: ["C#", ".NET Framework"],
      points: [
        "Pick a screen, frame rate and quality; pause and resume with hotkeys.",
        "Save, Save As or Delete when you stop.",
      ],
    },
  ],

  journey: [
    { when: "Aug 2026 to Present", title: "Senior Test Engineer", where: "Nova Control Tecnologix", text: "KAVACH system testing and test tools development: PINJ, PINJ Decoder, KAVACH Spec Finder and KAVACH Sentinel." },
    { when: "Feb 2026 to Aug 2026", title: "Software Engineer", where: "Bulwark Rail Systems Pvt Ltd", text: "Railway safety software: DecodeX, Library Manager and TCAS Log Analyzer." },
    { when: "Feb 2024 to Feb 2026", title: "Software Engineer: KAVACH/TCAS Specialist", where: "Quadrant Future Tek Ltd", text: "Led KAVACH testing, integration and live field trials with RDSO and Indian Railways, supporting ATP and ETCT approvals." },
    { when: "Dec 2021 to Feb 2024", title: "Junior Software Engineer", where: "Precede Systems Pvt Ltd", text: "Yard configuration software, serial relay activation, Python/Shell test automation and 3D railway visualisation in Blender." },
    { when: "2021", title: "Bachelor of Computer Applications", where: "VHNSN College, Virudhunagar", text: "BCA graduate." },
  ],

  certifications: [
    { title: "Railway Safety Systems Training", issuer: "RDSO-approved programme", year: "", link: "" },
    { title: "Prompt Engineering for Developers", issuer: "Self-paced certification", year: "", link: "" },
    { title: "Software Testing in Safety-Critical Systems", issuer: "Professional development", year: "", link: "" },
  ],

  achievements: [
    { icon: "🛡️", title: "Friends of Police", text: "Worked with senior police authorities on public safety during COVID-19." },
    { icon: "🚴", title: "NSS Cycle Rally: 240 km", text: "Led the rally for environmental awareness." },
    { icon: "🏏", title: "Cricket Champion", text: "First place in the college cricket tournament." },
    { icon: "💃", title: "Dance Awards", text: "Top honours in several inter-college dance competitions." },
  ],

  languages: "English · Tamil · Kannada · Telugu",

  contact: {
    email: "tvinothkumar004@gmail.com",
    // Contact form, option 1 (in use): a Google Form. Messages are saved in the form's Google Sheet and
    // Google emails you each one (Responses tab → ⋮ → "Get email notifications for new responses").
    //   action  = the form's ".../formResponse" address
    //   name / email / message = the "entry.NNNN" id of each of the three questions
    googleForm: {
      action: "https://docs.google.com/forms/d/e/1FAIpQLScGXMK4cmQjoy0HQemuVcnixmFUhpopa4HZaugTzvORiQn9bg/formResponse",
      name: "entry.1517648892",
      email: "entry.2055643768",
      message: "entry.819993911",
    },
    // Option 2: Web3Forms (https://web3forms.com, free access key by email). Used only when no Google Form is set.
    web3formsKey: "",
    phone: "",            // add "+91 ..." if you want it shown publicly
    github: "",           // e.g. "https://github.com/your-username"
    linkedin: "https://www.linkedin.com/in/tvinoth-kumar/",         // e.g. "https://linkedin.com/in/your-username"
  },
};
