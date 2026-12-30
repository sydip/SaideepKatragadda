/* ==========================================================================
   SITE DATA
   Everything the site renders lives here. Edit this file to update content.
   - `skills[].links` attaches each skill to the project(s) / roles that use it.
     Ids must match a project `id` or an experience `id` below.
   - `cover` on a role or project is its album cover: put a square image in
     assets/covers/ and write its path, e.g. cover: "assets/covers/courtvision.jpg".
     While it is "", a drawn cover in the record's colours stands in.
   - `look` is the record's colours [main, second, text, optional fourth], taken from its cover, the drawn
     cover's pattern, and (optionally) a shorter title for the music bubble.
   - `upcoming` on a role that has not started: the one sentence that is shown for it.
   ========================================================================== */

window.SITE = {
  profile: {
    name: "Saideep Katragadda",
    first: "Saideep",
    last: "Katragadda",
    roles: [
      "Software Engineer",
      "Machine Learning Builder",
      "Quantitative Developer",
      "Undergraduate Researcher",
      "Data Scientist",
    ],
    intro:
      "Computer Science student at Texas A&M building full-stack analytics platforms, machine learning systems, and AI automation — from NBA Monte Carlo simulations to airline demand forecasting.",
    location: "College Station, TX",
    phone: "512-648-7227",
    email: "sdkatragadda@gmail.com",
    linkedin: "https://www.linkedin.com/in/saideep-katragadda-85907a2ba",
    linkedinLabel: "linkedin.com/in/saideep-katragadda",
    github: "https://github.com/sydip",
    githubLabel: "github.com/sydip",
    resume: "assets/Saideep_Katragadda_Resume.pdf?v=20261228",
    // the pop-up shows a picture of the PDF's page: when the PDF changes, make a new picture too.
    // links are laid over the ones on the page: [address, left %, width %]
    photo: "assets/me.webp",
    resumePage: "assets/resume-page.webp?v=20261228",
    resumeLinks: [
      ["mailto:sdkatragadda@gmail.com", 5.8, 18.29],
      ["https://www.linkedin.com/in/saideep-katragadda", 25.85, 25.89],
      ["https://github.com/sydip", 53.49, 12.82],
      ["https://sydip.github.io/SaideepKatragadda", 68.06, 25.48],
    ],
    // About's opening paragraph
    about:
      "I'm a Computer Science student at Texas A&amp;M University, building software for full-stack engineering and machine learning. I led a six-person team forecasting airline demand for American Airlines, built AI automation agents as an intern at UFCU, and won 1st place in the Salesforce Ignite Challenge with Lead Router. Right now I'm researching exoskeleton adoption and building ML trading models for a student-managed fund. I also love sports, which drives Senna, my Formula 1 analytics platform.",
    // shown one after another on the home screen, after "Building as a": an equalizer on its side wipes from one to the next
    buildingAs: ["Software Engineer", "Machine Learning Engineer", "Full-Stack Developer"],
  },

  /* About's "Focused on" list, drawn from the resume. `open` is the record a row opens. */
  focus: [
    { title: "Forecasting", open: "experience/american-airlines", figure: "R² 0.974", label: "on a 60K-record holdout",
      text: "Led a 6-person team that predicted airline market demand up to 2 years ahead for American Airlines Network Planning." },
    { title: "AI agents", open: "projects/partswap", figure: "90%", label: "accuracy, vs. 20% baseline",
      text: "Tool-calling agents kept in check by deterministic guardrails, from part swaps on NVIDIA Nemotron to sprint automation at UFCU." },
    { title: "Quant trading", open: "experience/maroon", figure: "36%", label: "backtested, vs. 14% S&P 500",
      text: "Buy and sell classifiers on NVDA, AMZN and META for a student-managed fund with $70K+ under management." },
    { title: "Data at scale", open: "projects/lead-router", figure: "8.6 s", label: "for 1M+ sales leads",
      text: "Lead Router won 1st place at the Salesforce Ignite Challenge. Senna served 19.8M+ Formula 1 samples at 89 ms p95." },
    { title: "Simulation", open: "experience/research", figure: "Agent-based", label: "Python and NetLogo",
      text: "Modeling why construction workers adopt exoskeletons for the long term, or stop using them." },
  ],

  education: {
    school: "Texas A&M University",
    degree: "Bachelor of Science in Computer Science",
    location: "College Station, TX",
    dates: "Expected May 2028",
    organizations: ["Aggie Data Science Club (ADSC)", "Maroon Investment Club"],
    coursework: [
      { code: "ENGR 102", name: "Python Computation" },
      { code: "ISTM 209", name: "Business Information Systems Concepts" },
      { code: "CSCE 222", name: "Discrete Structures" },
      { code: "CSCE 120", name: "Program Design and Concepts" },
      { code: "CSCE 221", name: "Data Structures and Algorithms" },
      { code: "STAT 211", name: "Principles of Statistics" },
      { code: "CSCE 314", name: "Programming Languages" },
      { code: "MATH 304", name: "Linear Algebra" },
    ],
    certifications: [
      "IT Specialist – Java (Certiport)",
      "Microsoft Office Specialist – Word, Excel, PowerPoint, Access",
    ],
  },

  experience: [
    {
      id: "ibm",
      cover: "assets/covers/ibm.webp",
      look: { colors: ["#0f62fe", "#002d9c", "#ffffff", "#5b4cff"], art: "bars", title: "IBM" },
      role: "Software Engineer Intern",
      org: "IBM",
      upcoming: "Incoming Software Engineer Intern for Enterprise Platform-as-a-Service at IBM for Summer 2027",
    },
    {
      id: "american-airlines",
      cover: "assets/covers/american-airlines.webp",
      look: { colors: ["#0a1c3d","#d01f26","#ffffff","#19a5dc"], art: "chevrons", title: "American Airlines" },
      role: "Software Engineer Team Lead",
      org: "American Airlines × ADSC",
      location: "College Station, TX",
      dates: "Oct 2026 – Nov 2026",
      current: false,
      bullets: [
        "Led a <b>team of 6</b> working with <b>American Airlines</b> to build a <b>time-series forecasting model</b> that predicted how many people would want to fly to different places <b>up to two years ahead</b>, for the airline's <b>Network Planning</b> team.",
        "Built an <b>XGBoost regression baseline</b> on <b>300K+ flight records</b> that reached <b>R² = 0.974</b> (MAE ≈ 2.1K) on a <b>60K-record holdout set</b>; feature-importance analysis showed <b>cabin class drove ~91%</b> of the model's gain.",
        "Guided the team on which factors, like <b>GDD</b>, regional and population (demographic) trends, drove travel demand, and checked our predictions against what actually happened in past years.",
      ],
    },
    {
      id: "research",
      cover: "assets/covers/research.webp",
      look: { colors: ["#ede5da","#500000","#500000","#c9a79f"], art: "dots", title: "Exoskeleton Research" },
      role: "Undergraduate Researcher",
      org: "Texas A&M University",
      location: "College Station, TX",
      dates: "Oct 2026 – Present",
      current: true,
      bullets: [
        "Building an <b>agent-based model</b> (<b>Python</b>, <b>NetLogo</b>) of how construction workers and crews decide whether to start, and keep, using <b>wearable exoskeletons</b>: assistive suits that reduce physical strain on the job.",
        "Basing the simulation's parameters on published studies and expert input, then running <b>sensitivity analysis</b> to find <b>what drives long-term adoption</b> versus discontinuation: what makes workers stick with the technology or give it up.",
      ],
    },
    {
      id: "ufcu",
      cover: "assets/covers/ufcu.webp",
      look: { colors: ["#191942","#e8641b","#ff9a5c","#1f5674"], art: "steps", title: "UFCU" },
      role: "Software Developer Intern",
      org: "University Federal Credit Union (UFCU)",
      location: "Austin, TX",
      dates: "Jun 2026 – Aug 2026",
      current: false,
      bullets: [
        "Built <b>AI-powered automation agents</b> in <b>Azure DevOps</b> that took over routine project-management work for software teams, like <b>sprint management and backlog tracking</b>.",
        "Built a <b>meeting intelligence pipeline</b> that transcribed <b>Microsoft Teams meetings</b> and published AI-generated summaries of decisions and next steps to the project wikis.",
        "Diagnosed and fixed an issue that was causing some <b>loan requests to fail</b> in a banking <b>loan imaging API</b>.",
      ],
    },
    {
      id: "maroon",
      cover: "assets/covers/maroon.webp",
      look: { colors: ["#5c262d","#c9b09c","#ffffff","#a35058"], art: "bars", title: "Maroon Investment" },
      role: "Quantitative Developer",
      org: "Maroon Investment Club",
      location: "College Station, TX",
      dates: "Mar 2026 – Present",
      current: true,
      bullets: [
        "Built a <b>dual-model XGBoost</b> classification system in <b>Python</b> that spots good moments to buy and sell stocks when the market swings sharply (market dislocations).",
        "Tested on past market data, it earned a <b>36% return</b>, compared with <b>14% for the S&amp;P 500</b>.",
        "Built a <b>feature-engineering pipeline</b> from <b>RSI</b>, the <b>VIX</b>, moving averages and momentum indicators, and used <b>SMOTE</b> class balancing with <b>walk-forward validation</b> to reduce overfitting and improve out-of-sample performance.",
      ],
    },
  ],

  projects: [
    {
      id: "courtvision",
      cover: "assets/covers/courtvision.webp",
      look: { colors: ["#0a66ab","#e4294f","#ffffff","#ffffff"], art: "arcs" },
      github: "https://github.com/sydip/CourtVision",
      name: "CourtVision",
      kicker: "NBA Analytics Platform",
      stack: ["Python", "Scikit-Learn", "JavaScript", "TypeScript", "PostgreSQL", "FastAPI", "Next.js", "Docker"],
      stats: [
        { value: 131000, suffix: "+", label: "Player game logs" },
        { value: 6151, label: "Games ingested" },
        { value: 19, label: "Random-forest models" },
        { value: 10000, label: "Monte Carlo runs" },
        { value: 80, suffix: "%", label: "MVP/ROY top-3 hit rate" },
        { value: 95, suffix: "%", label: "AI query routing" },
      ],
      bullets: [
        "Built a full-stack NBA analytics platform (FastAPI, PostgreSQL, Next.js) that ingested <b>131,000+ player game logs</b> across <b>6,151 games</b> and <b>26 draft classes</b>, with raw-cached, validated, and resumable data pipelines.",
        "Developed a <b>random-forest prediction engine with 19 models</b> and a <b>10,000-run Monte Carlo</b> Finals simulation that ranked the actual MVP and Rookie of the Year in the top 3 in <b>80% of backtested seasons</b>.",
        "Reached <b>94+% player similarity modeling accuracy</b>, which powered an AI basketball assistant with <b>95% query-routing accuracy</b> that turned statistical output into natural-language insights.",
        "Delivered 10+ analytics features: performance trends, matchup splits, player comparisons, playoff analysis, draft evaluation, and roster tracking.",
      ],
    },
    {
      id: "senna",
      cover: "assets/covers/senna.webp",
      look: { colors: ["#0e0b0d","#e10600","#ffffff","#8d8d90"], art: "speed" },
      github: "https://github.com/DevinT7/F1-Project",
      name: "Senna",
      kicker: "Formula 1 Telemetry Platform",
      stack: ["React", "TypeScript", "Python", "FastAPI", "Tailwind CSS", "PostgreSQL / TimescaleDB", "Redis", "Docker", "Prometheus"],
      stats: [
        { text: "19.8M+", label: "Telemetry samples" },
        { value: 26955, label: "Laps ingested" },
        { text: "±35 ms", label: "Lap alignment" },
        { value: 1290, suffix: "+", label: "Tests" },
        { value: 90, suffix: "%+", label: "Test coverage" },
        { text: "0.37 s", label: "Tire-deg forecast MAE" },
        { value: 89, suffix: " ms", label: "p95 cached comparisons" },
        { value: 26649, label: "Load-test requests, 0 errors" },
      ],
      bullets: [
        "Engineered a full-stack F1 telemetry analytics platform that ingested <b>19.8M+ samples</b> across <b>26,955 laps</b> into <b>PostgreSQL/TimescaleDB</b>, with <b>±35 ms lap alignment</b> and a <b>1,290+ test suite</b> at <b>90%+ coverage</b>.",
        "Designed a <b>tire-degradation forecaster</b> (<b>0.37 s MAE</b>, leave-one-race-out validated) and a <b>fact-validated AI engineer</b>, and served cached comparisons at <b>89 ms p95</b> with <b>0 errors</b> across <b>26,649 load-test requests</b>.",
      ],
    },
    {
      id: "gridiron",
      cover: "assets/covers/gridiron.webp",
      look: { colors: ["#023368","#c91017","#ffffff","#ffffff"], art: "tiles" },
      github: "https://github.com/sydip/Gridiron",
      name: "Gridiron",
      kicker: "NFL Against-the-Spread Analytics",
      stack: ["Python", "Pandas", "Scikit-Learn", "Seaborn", "FastAPI", "React", "TypeScript"],
      stats: [
        { value: 489000, suffix: "+", label: "Plays ingested" },
        { value: 2911, label: "Games" },
        { value: 737, label: "Tests" },
        { value: 11, label: "Engineered features" },
        { value: 1828, label: "Out-of-sample games" },
        { value: 181, label: "Team-games recovered" },
      ],
      bullets: [
        "Engineered a full-stack NFL against-the-spread analytics platform that ingested <b>489,000+ plays</b> across <b>2,911 games</b> with validated, idempotent pipelines and a <b>737-test suite</b> that guaranteed byte-identical served data.",
        "Developed a <b>leakage-safe logistic-regression model</b> with <b>11 engineered features</b> (rolling offensive/defensive EPA, pace, rest, recent form, betting lines), validated via <b>7-fold walk-forward</b> testing on <b>1,828 out-of-sample games</b>.",
        "Caught a silent data-join fault that had dropped <b>181 team-games</b> of EPA and pace data, and generated weekly matchup probabilities, confidence rankings, backtests, and seaborn reports.",
      ],
    },
    {
      id: "pixel-pathology",
      cover: "assets/covers/pixel-pathology.webp",
      look: { colors: ["#f5f2f2","#e01b24","#b8121b","#77797c"], art: "pixels" },
      github: "https://github.com/TAMU-Aggie-Data-Science-Club/fall2026-pixel-pathology",
      name: "Pixel Pathology",
      kicker: "Interpretable Medical Imaging · ADSC",
      stack: ["Python", "PyTorch", "TensorFlow", "Pandas", "Streamlit", "CNNs", "Git/GitHub"],
      stats: [
        { value: 10015, label: "HAM10000 images" },
        { value: 7, label: "Lesion classes" },
        { value: 7470, label: "Unique lesions, leakage-safe splits" },
        { text: "58:1", label: "Class imbalance handled" },
        { text: "CNN", label: "Transfer-learned classifier" },
        { text: "Grad-CAM", label: "Explainability" },
        { text: "Transfer", label: "Learning strategy" },
      ],
      bullets: [
        "Built an interpretable <b>CNN medical image classifier</b> in <b>PyTorch</b> with <b>data augmentation</b>: a skin-lesion classifier trained on <b>10,015 HAM10000 images</b> across <b>7 classes</b>.",
        "Fine-tuned <b>ResNet50</b> and <b>EfficientNet-B0</b> with <b>two-stage transfer learning</b>.",
        "Generated <b>Grad-CAM heatmaps</b> that highlighted the image regions behind each prediction, so model decisions could be inspected, and showed them in a <b>Streamlit demo</b>.",
        "Built a <b>leakage-safe data pipeline</b> that grouped <b>7,470 unique lesions</b> into seeded train/val/test splits and handled a <b>58:1 class imbalance</b> (67% nevi) with class-balanced sampling, scored on <b>macro F1</b> and <b>balanced accuracy</b>.",
      ],
    },
    {
      id: "cosmos",
      cover: "assets/covers/cosmos.webp",
      look: { colors: ["#1b1a45","#3fefdc","#6ff3e6","#f9cc8b"], art: "orbits" },
      github: "https://github.com/Pri1s/cosmos",
      name: "Cosmos",
      kicker: "NASA Knowledge Graph",
      stack: ["React", "Vite", "D3.js", "JavaScript", "HTML/CSS"],
      stats: [
        { value: 60, label: "FPS rendering" },
        { text: "WebGL", label: "Canvas renderer" },
        { text: "Stella", label: "AI guide" },
      ],
      bullets: [
        "Developed an interactive knowledge-graph platform using <b>React, Vite, and D3 force simulations</b> to visualize NASA exoplanet and mission data in a dynamic spiral-galaxy layout.",
        "Implemented <b>WebGL-accelerated canvas rendering</b> with react-force-graph-2d for force-directed nodes, animated star fields, and mission relationships at a smooth <b>60 FPS</b>.",
        "Created <b>“Stella,”</b> an AI conversational guide with session memory that answered natural-language questions about exoplanets and NASA missions.",
        "Engineered custom graph physics and coordinate mapping to balance galaxy aesthetics, collision resolution, and detail-panel positioning during real-time pan and zoom.",
      ],
    },
    {
      id: "partswap",
      cover: "assets/covers/partswap.webp",
      look: { colors: ["#f1f5f8","#f7901e","#075f8c","#00aeef"], art: "swap" },
      github: "https://github.com/sohamjad789/partswap",
      name: "PartSwap",
      kicker: "AI Part-Substitution Agent",
      stack: ["Python", "FastAPI", "NVIDIA Nemotron", "React", "TypeScript", "Vite", "pytest"],
      stats: [
        { value: 90, suffix: "%", label: "Eval accuracy (vs. 20% naive)" },
        { value: 20, label: "Labeled swap pairs" },
        { value: 14, label: "Dangerous swaps tested" },
        { value: 5, label: "Part categories" },
        { value: 4, label: "Verdict levels" },
      ],
      bullets: [
        "Built an agent that took a <b>bill of materials</b> and a design context (input voltage, temperature range, preferred manufacturer) and, for each part, returned one verdict: <b>drop-in</b>, <b>drop-in with caveats</b>, <b>needs redesign</b>, or <b>no safe match</b>.",
        "Split the work so <b>deterministic Python</b> owned unit conversion, spec thresholds, package and pinout checks, and a verdict floor no model could loosen, while <b>NVIDIA Nemotron</b> picked candidates, read datasheet test conditions, tightened verdicts and wrote the explanation.",
        "Ran the <b>evaluation</b> on <b>20 labeled swap pairs</b> (14 of them dangerous): PartSwap reached <b>90% accuracy</b> with <b>1 false drop-in</b>, against <b>20%</b> and <b>11 false drop-ins</b> for a naive spec-matching baseline.",      ],
    },
    {
      id: "lead-router",
      cover: "assets/covers/lead-router.webp",
      look: { colors: ["#25262c","#00a1e0","#5cc8f7","#1c6480"], art: "routes" },
      github: "https://github.com/Kumario1/salesforce-challenge",
      name: "Lead Router",
      kicker: "Sales Lead Routing · Salesforce Ignite Challenge",
      stack: ["Python", "React", "JavaScript", "HTML/CSS", "pytest", "LLM APIs (Claude)"],
      stats: [
        { text: "1M", label: "Leads cleaned & scored in 8.6 s" },
        { text: "0.64 s", label: "Upload → routed, 50K leads" },
        { text: "0", label: "Wrong fixes on 666K made-up mistakes" },
        { text: "90.9%", label: "New mistakes auto-corrected" },
        { value: 516, label: "Tests" },
      ],
      bullets: [
        "Built a lead-routing system for the <b>2026 Ignite Design Challenge (Salesforce track)</b> that cleaned, scored and routed <b>50,000 leads to 1,600 reps</b> end to end in <b>0.64 seconds</b> through its API.",
        "Wrote a <b>three-layer data cleaner</b> (exact, contained, close match) built on one rule, no answer beats a wrong answer: on <b>666,000 made-up mistakes</b> it fixed <b>90.9%</b>, sent the rest to review, and got <b>0 wrong</b>.",
        "Routed each lead by score to the least-full rep with the right region, language, industry and seniority, sending the rest to <b>Manager Review</b> with a reason, and added a <b>what-if planner</b> that re-routed every lead to test a hire before making it.",
        "Built the first iteration of the <b>React manager dashboard</b>: KPIs, a sortable lead queue, team capacity, and a <b>Claude-powered ask box</b>.",
      ],
    },
  ],

  /* "Highlights" on the front page: four records, by section and id. `note` is the line under the name. */
  favorites: [
    { open: "projects/lead-router", note: "Salesforce Ignite Challenge" },
    { open: "experience/ufcu", note: "Software Developer Intern" },
    { open: "experience/american-airlines", note: "Software Engineer Team Lead" },
    { open: "projects/partswap", note: "AI Part-Substitution Agent" },
  ],

  /* The Hobbies tab on the About page. `photo` is the picture in the frame, `shape` the frame's width over its height:
     each row of three adds up to 3.2, so both rows are as wide as the page. While `photo` is "", the frame shows a line
     drawing (js/sketches.js). */
  hobbies: [
    { id: "golf", title: "Golf", photo: "assets/hobbies/golf.webp", shape: 0.75 },
    { id: "basketball", title: "Basketball", photo: "assets/hobbies/basketball.webp", shape: 1.5 },
    { id: "soccer", title: "Soccer", photo: "assets/hobbies/soccer.webp", shape: 0.95 },
    { id: "football", title: "Football", photo: "assets/hobbies/football.webp", shape: 1.2 },
    { id: "cooking", title: "Cooking", photo: "assets/hobbies/cooking.webp", shape: 0.75 },
    { id: "lego", title: "Legos", photo: "assets/hobbies/lego.webp", shape: 1.25 },
  ],

  /* The Travel tab: every city is a dot on the globe, [name, latitude, longitude, state], under its country. A label says the city and its state,
     or without one the country's `short`. The ones marked "shines" sparkle like stars instead of pulsing. A country's outline is
     in js/map.js under the same `id`. Opened, a country shows its cities, sorted by state where they have one, and below them its photos: the ones from the
     gallery, and any more listed here as photos: [{ photo: "assets/travel/…", city: "Ensenada" }, …] */
  states: { AZ: "Arizona", CA: "California", FL: "Florida", GA: "Georgia", HI: "Hawaii", IN: "Indiana", KY: "Kentucky", MD: "Maryland", MI: "Michigan", MN: "Minnesota", MO: "Missouri", NC: "North Carolina",
    NY: "New York", OR: "Oregon", PA: "Pennsylvania", SC: "South Carolina", TN: "Tennessee", TX: "Texas", ON: "Ontario", QC: "Quebec" }, // the headings on an opened country; a new state needs its name here
  travel: [
    { id: "united-states", name: "United States", cities: [
      ["Atlanta", 33.749, -84.388, "GA"], ["Austin", 30.267, -97.743, "TX", "shines"], ["Baltimore", 39.290, -76.612, "MD"], ["Big Island", 19.600, -155.520, "HI"], ["Buffalo", 42.886, -78.878, "NY"],
      ["College Station", 30.628, -96.334, "TX", "shines"], ["Dallas", 32.777, -96.797, "TX"], ["Destin", 30.394, -86.496, "FL"], ["Detroit", 42.331, -83.046, "MI"],
      ["Durham", 35.994, -78.899, "NC"], ["Flagstaff", 35.198, -111.651, "AZ"], ["Houston", 29.760, -95.370, "TX"], ["Indianapolis", 39.768, -86.158, "IN"],
      ["Los Angeles", 34.052, -118.244, "CA"], ["Louisville", 38.253, -85.759, "KY"], ["Maui", 20.798, -156.332, "HI"], ["Memphis", 35.150, -90.049, "TN"],
      ["Minneapolis", 44.978, -93.265, "MN"], ["Myrtle Beach", 33.689, -78.887, "SC"], ["Nashville", 36.163, -86.781, "TN"], ["New York City", 40.713, -74.006, "NY"],
      ["Orlando", 28.538, -81.379, "FL"], ["Panama City", 30.159, -85.660, "FL"], ["Phoenix", 33.448, -112.074, "AZ"], ["Pittsburgh", 40.441, -79.996, "PA"],
      ["Portland", 45.515, -122.679, "OR"], ["San Antonio", 29.424, -98.494, "TX"], ["Sedona", 34.870, -111.761, "AZ"], ["St. Louis", 38.627, -90.199, "MO"],
    ] },
    { id: "canada", name: "Canada", cities: [
      ["Montreal", 45.502, -73.567, "QC"], ["Niagara Falls", 43.090, -79.085, "ON"], ["Quebec City", 46.814, -71.208, "QC"], ["Toronto", 43.653, -79.383, "ON"], ["Windsor", 42.315, -83.036, "ON"],
    ] },
    { id: "mexico", name: "Mexico", short: "MEX", cities: [
      ["Cabo San Lucas", 22.891, -109.917], ["Costa Maya", 18.714, -87.709], ["Cozumel", 20.423, -86.922], ["Ensenada", 31.867, -116.596],
    ] },
    { id: "honduras", name: "Honduras", short: "HON", cities: [["Roatan", 16.317, -86.537]] },
    { id: "costa-rica", name: "Costa Rica", short: "CRC", cities: [
      ["Arenal", 10.463, -84.703], ["Manuel Antonio", 9.392, -84.137], ["Monteverde", 10.301, -84.813], ["San Jose", 9.928, -84.091],
    ] },
    { id: "dominican-republic", name: "Dominican Republic", short: "DOM", cities: [["Punta Cana", 18.582, -68.405]] },
    { id: "india", name: "India", short: "IND", cities: [["Hyderabad", 17.385, 78.487], ["New Delhi", 28.614, 77.209], ["Vijayawada", 16.506, 80.648]] },
    { id: "qatar", name: "Qatar", short: "QAT", cities: [["Doha", 25.285, 51.531]] },
    { id: "united-arab-emirates", name: "United Arab Emirates", short: "UAE", cities: [["Dubai", 25.205, 55.271]] },
  ],
  /* The gallery that drifts by under the map. Every photo is shown as 3:2 (cut to 1200 × 800), with "City, Country" in
     small letters under it. `country` is an id from the list above. While `photo` is "", the frame shows the country's outline. */
  highlights: [
    { country: "united-states", city: "College Station", state: "Texas", photo: "assets/travel/college-station.webp" },
    { country: "dominican-republic", city: "Punta Cana", photo: "assets/travel/punta-cana.webp" },
    { country: "united-states", city: "Austin", state: "Texas", photo: "assets/travel/austin.webp" },
    { country: "costa-rica", city: "Arenal", photo: "assets/travel/arenal.webp" },
    { country: "united-states", city: "Sedona", state: "Arizona", photo: "assets/travel/sedona.webp" },
    { country: "canada", city: "Niagara Falls", state: "Ontario", photo: "assets/travel/niagara-falls.webp" },
    { country: "united-states", city: "Orlando", state: "Florida", photo: "assets/travel/orlando-1.webp" },
    { country: "costa-rica", city: "Manuel Antonio", photo: "assets/travel/manuel-antonio.webp" },
    { country: "united-states", city: "San Antonio", state: "Texas", photo: "assets/travel/san-antonio.webp" },
    { country: "costa-rica", city: "San Jose", photo: "assets/travel/san-jose.webp" },
    { country: "united-states", city: "Orlando", state: "Florida", photo: "assets/travel/orlando-2.webp" },
  ],

  /* Skills section: six categories, one for each track of the record on the player (js/turntable.js), from its rim inwards.
     Everything in the resume's Technical Skills section (except the certifications), plus the skills that come up across
     several projects or roles and the ones a project is built on (XGBoost, D3.js…). */
  skillSets: [
    { id: "languages", name: "Languages", blurb: "What everything else here is written in.",
      skills: ["Python", "Java", "C++", "TypeScript", "JavaScript", "SQL", "HTML/CSS"] },
    { id: "data", name: "Data & Simulation", blurb: "Cleaning, modeling and simulating real-world data.",
      skills: ["Pandas", "NumPy", "Seaborn", "Monte Carlo Simulation", "Agent-Based Modeling (NetLogo)", "Data Cleaning & Fuzzy Matching", "PDF Extraction (PyMuPDF / pdfplumber)"] },
    { id: "backend", name: "Backend", blurb: "APIs, data pipelines and the databases behind them.",
      skills: ["FastAPI", "PostgreSQL", "Redis", "Docker", "Postman"] },
    { id: "ml", name: "Machine Learning & AI", blurb: "Models that learn, forecast and explain themselves.",
      skills: ["Scikit-Learn", "PyTorch / TensorFlow", "XGBoost", "Time-Series Forecasting", "Walk-Forward Validation", "LLM APIs (Claude / Gemini)", "AI Agents (Tool Calling)", "NVIDIA Nemotron"] },
    { id: "frontend", name: "Frontend", blurb: "Interactive interfaces and data visualization.",
      skills: ["React", "Next.js", "Tailwind CSS", "D3.js", "Recharts", "Vite"] },
    { id: "tools", name: "Tools & Testing", blurb: "Shipping, testing and collaborating on code.",
      skills: ["Git / GitHub", "Azure DevOps", "pytest", "Vitest", "VS Code", "Eclipse"] },
  ],

  /* An alternative grouping of the skills, not shown on the site at the moment.
     A skill can sit in more than one domain; any skill left out lands in "Other". */
  skillDomains: [
    { id: "ml", name: "Machine Learning & AI", icon: "brain", blurb: "Models that learn, forecast and explain themselves.",
      skills: ["PyTorch / TensorFlow", "CNNs & Transfer Learning", "Scikit-Learn", "XGBoost", "Time-Series Forecasting", "Walk-Forward Validation", "LLM APIs (Claude / Gemini)", "joblib"] },
    { id: "data", name: "Data Science & Analytics", icon: "chart", blurb: "Cleaning, modeling and simulating real-world data.",
      skills: ["Python", "Pandas", "NumPy", "SQL", "Matplotlib", "Seaborn", "Monte Carlo Simulation", "Agent-Based Modeling (NetLogo)", "Plotly"] },
    { id: "backend", name: "Backend", icon: "server", blurb: "APIs, data pipelines and the databases behind them.",
      skills: ["Python", "FastAPI", "Pydantic", "SQLAlchemy / Alembic", "PostgreSQL", "SQL", "Java", "C++"] },
    { id: "frontend", name: "Frontend", icon: "window", blurb: "Interactive interfaces and data visualization.",
      skills: ["JavaScript", "TypeScript", "React", "HTML/CSS", "Tailwind CSS", "D3.js", "Recharts", "Plotly", "TanStack Query", "Zustand", "Vite"] },
    { id: "fullstack", name: "Full Stack", icon: "layers", blurb: "End-to-end apps, from the database to the browser.",
      skills: ["Next.js", "React", "TypeScript", "FastAPI", "PostgreSQL", "OpenAPI / openapi-typescript", "TanStack Query", "Docker"] },
    { id: "devops", name: "DevOps & Tooling", icon: "terminal", blurb: "Shipping, testing and collaborating on code.",
      skills: ["Git / GitHub", "Docker", "Azure DevOps", "Postman", "VS Code", "Eclipse"] },
    { id: "testing", name: "Testing & Quality", icon: "check", blurb: "Tests, types and linting that keep code honest.",
      skills: ["pytest", "Hypothesis", "Vitest", "Testing Library", "Playwright", "Load Testing (k6 / Locust)", "mypy", "Ruff", "ESLint", "Prettier"] },
  ],

  /* Skill → where it's used. Add / refine freely; links can point at project ids or experience ids. */
  skillCategories: ["Languages", "Frameworks & Libraries", "ML & Data", "Tools & Infrastructure"],
  skills: [
    { name: "Python", cat: "Languages", links: ["courtvision", "senna", "gridiron", "pixel-pathology", "maroon", "research", "american-airlines", "ufcu", "partswap", "lead-router"] },
    { name: "TypeScript", cat: "Languages", links: ["courtvision", "senna", "gridiron", "partswap"] },
    { name: "JavaScript", cat: "Languages", links: ["courtvision", "cosmos", "lead-router"] },
    { name: "SQL", cat: "Languages", links: ["courtvision", "senna"] },
    { name: "HTML/CSS", cat: "Languages", links: ["cosmos", "lead-router"] },
    { name: "Java", cat: "Languages", links: [], note: "Certiport IT Specialist – Java" },
    { name: "C++", cat: "Languages", links: [], note: "CSCE 120 · Program Design and Concepts" },

    { name: "React", cat: "Frameworks & Libraries", links: ["courtvision", "senna", "gridiron", "cosmos", "partswap", "lead-router"] },
    { name: "Next.js", cat: "Frameworks & Libraries", links: ["courtvision"] },
    { name: "FastAPI", cat: "Frameworks & Libraries", links: ["courtvision", "senna", "gridiron", "partswap"] },
    { name: "Tailwind CSS", cat: "Frameworks & Libraries", links: ["courtvision", "senna", "gridiron"] },
    { name: "Pydantic", cat: "Frameworks & Libraries", links: ["courtvision"] },
    { name: "D3.js", cat: "Frameworks & Libraries", links: ["cosmos"] },
    { name: "Recharts", cat: "Frameworks & Libraries", links: ["courtvision", "gridiron"] },
    { name: "SQLAlchemy / Alembic", cat: "Frameworks & Libraries", links: ["courtvision"] },
    { name: "Vite", cat: "Frameworks & Libraries", links: ["cosmos", "gridiron", "partswap"] },
    { name: "Plotly", cat: "Frameworks & Libraries", links: [] },
    { name: "TanStack Query", cat: "Frameworks & Libraries", links: ["courtvision"] },
    { name: "Zustand", cat: "Frameworks & Libraries", links: [] },
    { name: "OpenAPI / openapi-typescript", cat: "Frameworks & Libraries", links: [] },

    { name: "PyTorch / TensorFlow", cat: "ML & Data", links: ["pixel-pathology"] },
    { name: "CNNs & Transfer Learning", cat: "ML & Data", links: ["pixel-pathology"] },
    { name: "Scikit-Learn", cat: "ML & Data", links: ["courtvision", "gridiron"] },
    { name: "NumPy", cat: "ML & Data", links: ["courtvision", "gridiron"] },
    { name: "joblib", cat: "ML & Data", links: ["courtvision", "gridiron"] },
    { name: "XGBoost", cat: "ML & Data", links: ["maroon", "american-airlines"] },
    { name: "Pandas", cat: "ML & Data", links: ["gridiron", "courtvision", "american-airlines", "pixel-pathology"] },
    { name: "Matplotlib", cat: "ML & Data", links: ["gridiron"] },
    { name: "Seaborn", cat: "ML & Data", links: ["gridiron"] },
    { name: "LLM APIs (Claude / Gemini)", cat: "ML & Data", links: ["courtvision", "cosmos", "partswap", "lead-router"] },
    { name: "Monte Carlo Simulation", cat: "ML & Data", links: ["courtvision"] },
    { name: "Time-Series Forecasting", cat: "ML & Data", links: ["american-airlines", "senna"] },
    { name: "Walk-Forward Validation", cat: "ML & Data", links: ["gridiron", "maroon"] },
    { name: "Agent-Based Modeling (NetLogo)", cat: "ML & Data", links: ["research"] },
    { name: "Streamlit", cat: "ML & Data", links: ["pixel-pathology"] },
    { name: "Sensitivity Analysis", cat: "ML & Data", links: ["research"] },
    { name: "SMOTE / Class Balancing", cat: "ML & Data", links: ["maroon", "pixel-pathology"] },
    { name: "AI Agents (Tool Calling)", cat: "ML & Data", links: ["partswap"] },
    { name: "NVIDIA Nemotron", cat: "ML & Data", links: ["partswap"] },
    { name: "Data Cleaning & Fuzzy Matching", cat: "ML & Data", links: ["lead-router"] },
    { name: "PDF Extraction (PyMuPDF / pdfplumber)", cat: "ML & Data", links: ["partswap"] },

    { name: "PostgreSQL", cat: "Tools & Infrastructure", links: ["courtvision", "senna"] },
    { name: "Docker", cat: "Tools & Infrastructure", links: ["courtvision", "senna"] },
    { name: "Git / GitHub", cat: "Tools & Infrastructure", links: ["pixel-pathology", "gridiron", "courtvision", "senna", "partswap", "lead-router"] },
    { name: "Azure DevOps", cat: "Tools & Infrastructure", links: ["ufcu"] },
    { name: "Postman", cat: "Tools & Infrastructure", links: ["ufcu"] },
    { name: "pytest", cat: "Tools & Infrastructure", links: ["courtvision", "gridiron", "partswap", "lead-router"] },
    { name: "Vitest", cat: "Tools & Infrastructure", links: ["courtvision", "cosmos"] },
    { name: "Prettier", cat: "Tools & Infrastructure", links: ["courtvision"] },
    { name: "ESLint", cat: "Tools & Infrastructure", links: ["courtvision", "cosmos"] },
    { name: "Ruff", cat: "Tools & Infrastructure", links: ["courtvision", "gridiron"] },
    { name: "mypy", cat: "Tools & Infrastructure", links: ["courtvision"] },
    { name: "Hypothesis", cat: "Tools & Infrastructure", links: [] },
    { name: "Testing Library", cat: "Tools & Infrastructure", links: ["courtvision"] },
    { name: "Playwright", cat: "Tools & Infrastructure", links: ["courtvision"] },
    { name: "Load Testing (k6 / Locust)", cat: "Tools & Infrastructure", links: [] },
    { name: "VS Code", cat: "Tools & Infrastructure", links: [] },
    { name: "Eclipse", cat: "Tools & Infrastructure", links: [] },
    { name: "Redis", cat: "Tools & Infrastructure", links: ["senna"] },
    { name: "TimescaleDB", cat: "Tools & Infrastructure", links: ["senna"] },
    { name: "Prometheus", cat: "Tools & Infrastructure", links: ["senna"] },
    { name: "Azure Cloud Services", cat: "Tools & Infrastructure", links: ["ufcu"] },
  ],
};
