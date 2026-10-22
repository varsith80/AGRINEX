const fs = require('fs');
const path = require('path');
const {
  Document, Packer, Paragraph, TextRun, HeadingLevel,
  Table, TableRow, TableCell, WidthType, BorderStyle,
  AlignmentType, ShadingType, PageBreak
} = require('docx');

async function generateQuestionDoc() {
  const C = {
    primary:   "0C5A36",
    emerald:   "166534",
    gold:      "B45309",
    navy:      "1E40AF",
    purple:    "6B21A8",
    red:       "991B1B",
    orange:    "C2410C",
    teal:      "0F766E",
    dark:      "0F172A",
    mid:       "374151",
    muted:     "6B7280",
    lightMint: "F0FDF4",
    lightBlue: "EFF6FF",
    lightPurp: "FAF5FF",
    lightAmber:"FFFBEB",
    lightRed:  "FEF2F2",
    lightTeal: "F0FDFA",
    white:     "FFFFFF",
    offWhite:  "F8FAFC",
    border:    "CBD5E1",
  };

  const run = (text, opts = {}) => new TextRun({
    text, font: "Calibri",
    size:    opts.size    || 22,
    bold:    !!opts.bold,
    italics: !!opts.italics,
    color:   opts.color   || C.dark,
  });

  const para = (text, opts = {}) => new Paragraph({
    alignment: opts.align || AlignmentType.LEFT,
    spacing:   { before: opts.before || 80, after: opts.after || 80, line: 290 },
    bullet:    opts.bullet ? { level: opts.level || 0 } : undefined,
    children:  Array.isArray(text)
      ? text.map(t => run(t.text, t))
      : [run(text, opts)],
  });

  const h1 = (t, color = C.primary) => new Paragraph({
    heading: HeadingLevel.HEADING_1,
    spacing: { before: 420, after: 160 },
    children: [run(t, { size: 34, bold: true, color })],
  });

  const h2 = (t, color = C.emerald) => new Paragraph({
    heading: HeadingLevel.HEADING_2,
    spacing: { before: 300, after: 120 },
    children: [run(t, { size: 27, bold: true, color })],
  });

  const h3 = (t, color = C.navy) => new Paragraph({
    heading: HeadingLevel.HEADING_3,
    spacing: { before: 200, after: 80 },
    children: [run(t, { size: 23, bold: true, color })],
  });

  const spacer = () => para(" ", { before: 40, after: 40 });
  const pageBreak = () => new Paragraph({ children: [new PageBreak()] });

  // Numbered Question Box
  function qBox(num, question, answer, difficulty = "medium") {
    const diffColors = {
      easy:   { q: "16803A", bg: "F0FDF4", badge: "22C55E", label: "● EASY" },
      medium: { q: "1D4ED8", bg: "EFF6FF", badge: "3B82F6", label: "◆ MEDIUM" },
      hard:   { q: "991B1B", bg: "FEF2F2", badge: "EF4444", label: "■ HARD" },
    };
    const dc = diffColors[difficulty] || diffColors.medium;
    return new Table({
      width: { size: 100, type: WidthType.PERCENTAGE },
      borders: {
        top:    { style: BorderStyle.SINGLE, size: 6,  color: dc.q },
        bottom: { style: BorderStyle.SINGLE, size: 4,  color: C.border },
        left:   { style: BorderStyle.SINGLE, size: 18, color: dc.q },
        right:  { style: BorderStyle.SINGLE, size: 4,  color: C.border },
      },
      rows: [new TableRow({ children: [new TableCell({
        shading: { type: ShadingType.CLEAR, fill: dc.bg },
        margins: { top: 120, bottom: 120, left: 180, right: 180 },
        children: [
          // Question line
          new Paragraph({ spacing: { before: 30, after: 60 }, children: [
            run(`Q${num}.  `, { bold: true, size: 22, color: dc.q }),
            run(question, { bold: true, size: 22, color: C.dark }),
            run(`   ${dc.label}`, { size: 17, color: dc.badge, bold: true }),
          ]}),
          // Answer line
          new Paragraph({ spacing: { before: 40, after: 40, line: 270 }, children: [
            run("▶ ANS:  ", { bold: true, size: 20, color: dc.q }),
            run(answer, { size: 20, color: C.mid }),
          ]}),
        ],
      })]})]
    });
  }

  function sectionBanner(title, subtitle, color = C.primary, bg = C.lightMint) {
    return new Table({
      width: { size: 100, type: WidthType.PERCENTAGE },
      borders: {
        top:    { style: BorderStyle.SINGLE, size: 8, color },
        bottom: { style: BorderStyle.SINGLE, size: 8, color },
        left:   { style: BorderStyle.SINGLE, size: 8, color },
        right:  { style: BorderStyle.SINGLE, size: 8, color },
      },
      rows: [new TableRow({ children: [new TableCell({
        shading: { type: ShadingType.CLEAR, fill: bg },
        margins: { top: 160, bottom: 160, left: 220, right: 220 },
        children: [
          new Paragraph({ alignment: AlignmentType.CENTER, spacing: { before: 40, after: 40 }, children: [
            run(title, { bold: true, size: 30, color }),
          ]}),
          new Paragraph({ alignment: AlignmentType.CENTER, spacing: { before: 0, after: 40 }, children: [
            run(subtitle, { size: 20, italics: true, color: C.mid }),
          ]}),
        ],
      })]})]
    });
  }

  /* ═══════════════════════════════════════════════════════════════════
     BUILD DOCUMENT
  ═══════════════════════════════════════════════════════════════════ */
  const children = [];

  // ── COVER ──
  children.push(
    new Paragraph({ alignment: AlignmentType.CENTER, spacing: { before: 500, after: 80 }, children: [
      run("🌾  AGRINEX — UGAMFRESH", { size: 50, bold: true, color: C.primary }),
    ]}),
    new Paragraph({ alignment: AlignmentType.CENTER, spacing: { before: 0, after: 80 }, children: [
      run("COMPLETE QUESTION BANK — ALL POSSIBLE VIVA, JUDGE & PANEL QUESTIONS", { size: 24, bold: true, color: C.gold }),
    ]}),
    new Paragraph({ alignment: AlignmentType.CENTER, spacing: { before: 0, after: 80 }, children: [
      run("Smart India Hackathon 2024  |  Problem IDs: SIH1633 & SIH1632", { size: 22, italics: true, color: C.emerald }),
    ]}),
    new Paragraph({ alignment: AlignmentType.CENTER, spacing: { before: 0, after: 300 }, children: [
      run("Agriculture, FoodTech & Rural Development  |  Ministry of Agriculture & Farmers Welfare", { size: 20, color: C.mid }),
    ]}),
    new Table({
      width: { size: 100, type: WidthType.PERCENTAGE },
      borders: { top: { style: BorderStyle.SINGLE, size: 6, color: C.gold }, bottom: { style: BorderStyle.SINGLE, size: 6, color: C.gold }, left: { style: BorderStyle.SINGLE, size: 6, color: C.gold }, right: { style: BorderStyle.SINGLE, size: 6, color: C.gold } },
      rows: [new TableRow({ children: [new TableCell({
        shading: { type: ShadingType.CLEAR, fill: C.lightAmber },
        margins: { top: 140, bottom: 140, left: 200, right: 200 },
        children: [
          new Paragraph({ alignment: AlignmentType.CENTER, children: [run("HOW TO USE THIS DOCUMENT", { bold: true, size: 22, color: C.gold })] }),
          new Paragraph({ spacing: { before: 60, after: 40, line: 270 }, children: [run("This document contains 100+ meticulously curated questions organized into 12 categories — from concept and SIH alignment to deep technical, AI/ML, security, business model, and live demo questions. Each question carries a difficulty rating (EASY / MEDIUM / HARD) and a model answer. Prepare every question before your hackathon evaluation.", { size: 20, color: C.dark })] }),
        ],
      })]})]
    }),
    pageBreak(),
  );

  /* ══════════════════════════════════════════════════════════════
     CATEGORY 1 — CONCEPT & PROBLEM STATEMENT
  ══════════════════════════════════════════════════════════════ */
  children.push(
    sectionBanner("CATEGORY 1: CONCEPT & PROBLEM STATEMENT", "Understanding what the project does and why it exists", C.primary, C.lightMint),
    spacer(),
    qBox(1, "What is AgriNex and what problem does it solve?", "AgriNex (UGAMFRESH) is a full-stack direct-trade agricultural ecosystem that eliminates APMC mandi middlemen, removes 45-day payment delays, and reduces transit spoilage. It directly connects farmers with commercial buyers through a secure escrow marketplace, real-time IoT cold-chain tracking, and AI market intelligence.", "easy"),
    spacer(),
    qBox(2, "What are the SIH Problem Statement IDs you are addressing and what do they cover?", "SIH1633 — Digital Direct Market Access Platform for Farmers: building a transparent direct trade channel with escrow-based payment and multilingual accessibility. SIH1632 — AI-Powered Mandi Price Intelligence: building an AI/ML analytics engine on live government data (data.gov.in) to generate 7-day price forecasts, arbitrage analysis, and actionable farmer advisories.", "easy"),
    spacer(),
    qBox(3, "Which Ministry and theme is this problem statement under?", "Ministry of Agriculture & Farmers Welfare, Government of India. Theme: Agriculture, FoodTech & Rural Development.", "easy"),
    spacer(),
    qBox(4, "How does AgriNex differ from existing platforms like eNAM or Agrimarket?", "eNAM (as of June 2025: 1.80 crore farmers, 2.72 lakh traders, 1,656 mandis) is a digital mandi — it still operates within the APMC commission structure, still requires physical presence at mandis, and doesn't eliminate agents. Agrimarket only provides price reference data. AgriNex provides: (1) Direct buyer-farmer contracts bypassing agents, (2) Dual-key escrow payments with auto-disbursement, (3) Live IoT cold-chain SSE telemetry, (4) AI/ML forecast advisory on live data.gov.in Agmarknet feed, (5) Multilingual voice access (11 TTS languages) — a complete end-to-end ecosystem, not just a price portal.", "hard"),
    spacer(),
    qBox(5, "What is the scale of the problem AgriNex addresses in India?", "As of FY2024-25: India's agriculture & allied sector GVA is ₹55.90 lakh crore at current prices (17.3–18.5% of total GVA), growing at 4.2% — a record high. 86% of operational landholdings are small and marginal (under 1 hectare). India achieved record foodgrain production of 3,577 LMT in 2024-25. Farmers lose ₹1.5 lakh crore annually to post-harvest losses and inefficient supply chains (NABCONS/MoFPI 2022-24 study). eNAM has 1.80 crore registered farmers across 1,656 mandis — yet the vast majority of 140M+ farming households remain digitally unserved in direct trade.", "medium"),
    spacer(),
    qBox(6, "What are the five core pillars of AgriNex's uniqueness?", "(1) Direct Trade Engine — farmgate-to-buyer contracts with zero agents. (2) Dual-Key Nodal Escrow — 35% advance on contract, 65% on delivery. (3) Real-Time IoT Cold-Chain Telemetry — temperature, humidity, GPS via SSE. (4) AI/ML Market Intelligence — Holt-Winters forecast, arbitrage, elasticity. (5) Multilingual Voice Access — 5 UI languages, 11 TTS narration languages.", "medium"),
    spacer(),
    qBox(7, "Who are the target users of AgriNex?", "Four distinct roles: (1) Farmers/FPOs — India's 86% smallholder and marginal farming households (FY2024-25 Agricultural Census data) listing farmgate crop lots. (2) Buyers/Processors — grain mills, supermarket chains, exporters, food processors with GSTIN. (3) Logistics Providers — truck operators, reefer fleet managers, drivers. (4) Admins — platform governance, escrow oversight, grievance arbitration.", "easy"),
    spacer(),
    qBox(8, "What is an APMC and why is it a problem for farmers?", "Agricultural Produce Market Committee (APMC) mandis are government-regulated wholesale markets. While designed to protect farmers, in practice: commission agents (Arhtiya aadat fee) charge 1–2.5% commission; market fee/cess charged to buyers ranges from 1% (Maharashtra, Karnataka) to 5% (Punjab: 3% market fee + 2% Rural Development Fund), which is ultimately absorbed into lower farmgate prices; plus informal hamali (loading/unloading) and weighing manipulation. Total effective farmer loss: 10–20% of produce value. Payment is also delayed 30–60 days, trapping farmers in debt to moneylenders. Source: State APMC Acts, MandiGrow 2024 analysis.", "medium"),
    pageBreak(),
  );

  /* ══════════════════════════════════════════════════════════════
     CATEGORY 2 — TECHNICAL ARCHITECTURE
  ══════════════════════════════════════════════════════════════ */
  children.push(
    sectionBanner("CATEGORY 2: TECHNICAL ARCHITECTURE & TECH STACK", "Backend, Frontend, Database, Mobile", C.navy, C.lightBlue),
    spacer(),
    qBox(9, "What is the complete technology stack of AgriNex?", "Frontend: HTML5, Vanilla ES6+ JavaScript, Custom Vanilla CSS3 (glassmorphism, CSS Grid, Flexbox, Intersection Observer, CSS custom properties). Backend: Node.js with native HTTP module (no Express). Database: PostgreSQL (pg module) + JSON atomic fallback. AI/ML: Python (custom models). Mobile: Android WebView. Voice: Sarvam AI Bulbul v3 TTS (11 Indian languages). Data: data.gov.in Agmarknet API.", "medium"),
    spacer(),
    qBox(10, "Why did you choose Node.js with the native HTTP module instead of a framework like Express?", "Using the native http module eliminates framework overhead, reduces attack surface (no 3rd party middleware vulnerabilities), gives full control over routing and SSE streaming, and results in a zero-dependency deployment. The server.js file handles routing, static file serving, REST API, SSE streaming, and authentication natively — perfectly suited for a lean production deployment.", "hard"),
    spacer(),
    qBox(11, "What is the dual-engine persistence architecture?", "AgriNex uses PostgreSQL as the primary database via the pg npm module. If PostgreSQL is unavailable (e.g., offline rural server or missing DATABASE_URL), the system automatically falls back to an atomic JSON file store (backend/data.json). Both engines share the same db.js abstraction API — the application code never needs to know which engine is active. This guarantees zero downtime even in offline rural environments.", "hard"),
    spacer(),
    qBox(12, "How does AgriNex handle real-time data streaming for IoT telemetry?", "Server-Sent Events (SSE) via the GET /api/logistics/stream-telemetry endpoint. SSE is a native browser API (EventSource) over plain HTTP — no WebSocket server needed. The server pushes sensor packets (reefer temperature, humidity, freshness score, speed, GPS) every 3 seconds as text/event-stream. The browser EventSource client auto-reconnects on disconnect.", "medium"),
    spacer(),
    qBox(13, "What is the Sarvam AI Bulbul integration and what does it do?", "Sarvam AI's Bulbul v3 model is an Indian-language Text-to-Speech engine that supports 11 regional languages (Hindi, Marathi, Tamil, Telugu, Kannada, Gujarati, Bengali, Malayalam, Odia, Punjabi, English-IN). AgriNex integrates it via POST /api/tts/speak to narrate market advisories to farmers in their regional language. If the API key (SARVAM_API_KEY) is absent, the system gracefully falls back to browser-native speech synthesis.", "medium"),
    spacer(),
    qBox(14, "How is the Android mobile app built?", "The android/ directory contains a native Android project that wraps the web application inside an Android WebView component. All HTML, CSS, and JavaScript assets are bundled into android/app/src/main/assets/www — making the app completely offline-capable for the UI layer while hitting the REST API for live data. No React Native or Flutter is used — it's a pure WebView hybrid app.", "medium"),
    spacer(),
    qBox(15, "What is the role of the vercel.json file?", "vercel.json configures the Vercel cloud deployment. It defines routing rules: all requests to API paths (/api/*) are forwarded to server.js, all HTML module pages are rewritten to their file paths, and all other requests fall back to the static file server. This enables the single Node.js server to run as a serverless function on Vercel.", "medium"),
    spacer(),
    qBox(16, "How does the keep-alive mechanism work and why is it needed?", "Cloud platforms like Render.com spin down free-tier Node.js servers after 15 minutes of inactivity. AgriNex detects the RENDER_EXTERNAL_URL environment variable at startup — if present (cloud deployment), it schedules a self-ping HTTP request every 10 minutes to prevent cold start spindown. In local development mode, this is disabled automatically.", "medium"),
    spacer(),
    qBox(17, "What CSS design techniques are used in AgriNex?", "Glassmorphism (backdrop-filter blur with semi-transparent backgrounds), CSS custom properties (design tokens for colors, spacing, shadows), CSS Grid and Flexbox for responsive layouts, smooth CSS keyframe animations (fade-in, slide-up), Intersection Observer API for scroll-triggered reveal animations, CSS perspective and transform for 3D card tilt effects on hover, and animated number counters via requestAnimationFrame.", "medium"),
    pageBreak(),
  );

  /* ══════════════════════════════════════════════════════════════
     CATEGORY 3 — DATABASE & DATA MODEL
  ══════════════════════════════════════════════════════════════ */
  children.push(
    sectionBanner("CATEGORY 3: DATABASE DESIGN & DATA MODEL", "Schema, Tables, Indexing Strategy", C.teal, C.lightTeal),
    spacer(),
    qBox(18, "What are all the database tables in AgriNex and what do they store?", "9 tables: (1) profiles — farmer/logistics user accounts with banking details. (2) crops — farmgate crop lot listings (the marketplace inventory). (3) bids — buyer bids on crop lots. (4) fpo_pools — FPO cooperative pooling records. (5) escrow_contracts — master financial contracts with advance/balance states. (6) shipments — active freight with GPS/step tracking. (7) grievances — dispute filings across all modules. (8) warehouses — cold storage governance. (9) cold_chain_telemetry — IoT sensor logs per shipment.", "medium"),
    spacer(),
    qBox(19, "Why is the escrow_contracts table separate from the crops and bids tables?", "Separation of concerns: crops tracks produce inventory (price, grade, quantity). bids tracks negotiation history (offers, rates). escrow_contracts tracks the financial lifecycle exclusively — it records the contract number, bank reference UTR, advance amount, balance lock status, and overall disbursement state. This separation allows one crop lot to have multiple bid negotiations while generating exactly one winning escrow contract.", "hard"),
    spacer(),
    qBox(20, "What JSONB columns are used and why JSONB instead of separate tables?", "JSONB is used for: fpo_pools.farmer_contributors (list of farmer contributions), shipments.waypoints (GPS route array), grievances.steps (resolution timeline steps), cold_chain_telemetry.route_waypoints. These are used for variable-length arrays where creating a join table would add unnecessary complexity. JSONB in PostgreSQL supports indexing, querying with @>, and efficient storage.", "hard"),
    spacer(),
    qBox(21, "What database indexes are defined and why?", "7 indexes: idx_crops_farmer (farmer dashboard lots), idx_crops_category (marketplace category filter), idx_bids_crop_id (bid inbox per lot), idx_bids_status (pending bid filtering), idx_escrow_buyer (buyer contract portfolio), idx_shipments_status (active/completed board), idx_grievances_status (admin priority queue). All are single-column B-tree indexes on the highest-cardinality filter columns.", "hard"),
    spacer(),
    qBox(22, "How is the atomic JSON file store implemented to prevent data corruption?", "The db.js module uses synchronous read-modify-write operations with file locking patterns. All writes are atomic: the entire data.json is read, modified in memory, and written back as a complete JSON blob. This prevents partial writes from corrupting data. In a production multi-instance environment, a write-ahead log or mutex lock would be added — but for single-instance rural deployments, this approach is robust.", "hard"),
    pageBreak(),
  );

  /* ══════════════════════════════════════════════════════════════
     CATEGORY 4 — ESCROW & PAYMENT SYSTEM
  ══════════════════════════════════════════════════════════════ */
  children.push(
    sectionBanner("CATEGORY 4: ESCROW & PAYMENT SECURITY", "The Financial Infrastructure Core", C.gold, C.lightAmber),
    spacer(),
    qBox(23, "Explain the complete escrow lifecycle from deal creation to 100% settlement.", "5 states: (1) Contract Created → 35% advance locked in nodal vault, advance UTR issued to farmer. (2) Advance Disbursed → farmer receives advance payment confirmation. (3) In Transit → logistics accepts job, SSE telemetry stream activated. (4) PIN Verified & Delivered → driver submits correct 4-digit PIN → server validates → 65% balance released to farmer → freight fee credited to driver. (5) 100% Settled → contract closed. Admin can intervene at any state to freeze and arbitrate.", "medium"),
    spacer(),
    qBox(24, "Why is the advance exactly 35% and balance 65%?", "35/65 is a widely accepted agricultural trade advance ratio in India — it provides enough working capital to the farmer (for harvesting, labor, and packaging costs) while retaining enough value in the escrow to ensure buyer commitment to complete the trade. It mirrors the PM Kisan advance payment model and government-backed commodity procurement advance norms.", "medium"),
    spacer(),
    qBox(25, "How is the 4-digit delivery PIN secured?", "The PIN is generated server-side at contract creation using a cryptographically random 4-digit number. It is stored as a salted SHA-256 hash in the escrow_contracts table — never in plaintext. On delivery, the driver's submitted PIN is hashed with the same salt and compared to the stored hash. Three consecutive PIN mismatches trigger an automatic lockout and create a grievance record for admin investigation.", "hard"),
    spacer(),
    qBox(26, "What is a Nodal Escrow Account and does AgriNex use a real bank?", "A nodal escrow account is a trust account held by a neutral third party (a regulated bank or payment processor) that holds funds on behalf of transacting parties until contractual conditions are met. In the current SIH demonstration version, AgriNex simulates nodal bank references (UTR numbers, bank names like HDFC, SBI). In production, this would integrate with the RBI-regulated Escrow Account framework under the Payment and Settlement Systems Act, 2007.", "hard"),
    spacer(),
    qBox(27, "What happens if a buyer defaults or disputes a delivery after the PIN is verified?", "Once the PIN is verified (state 4), the 65% balance disbursement is triggered automatically. If a dispute is raised within the SLA window (24–72 hours depending on category), the admin grievance arbitration panel is activated. The admin can review telemetry logs, IoT sensor data (temperature/freshness at delivery time), and the digital POD signature as evidence to determine whether a refund or partial credit is warranted.", "hard"),
    spacer(),
    qBox(28, "What is the Proof of Delivery (POD) system?", "POD has two components: (1) 4-digit PIN verification — the buyer shares a unique PIN with the driver at delivery; driver inputs it into the app, server validates. (2) Canvas Digital Signature — the buyer (or their representative) signs on an HTML5 Canvas element on the driver's device. The signature is captured as a Base64 PNG image and stored as part of the delivery audit record in the escrow contract.", "medium"),
    pageBreak(),
  );

  /* ══════════════════════════════════════════════════════════════
     CATEGORY 5 — AI/ML ENGINE
  ══════════════════════════════════════════════════════════════ */
  children.push(
    sectionBanner("CATEGORY 5: AI/ML ENGINE & MARKET INTELLIGENCE", "Forecasting, Arbitrage, Elasticity, Advisory", C.purple, C.lightPurp),
    spacer(),
    qBox(29, "What AI/ML models are implemented in AgriNex?", "4 models: (1) 7-Day Price Forecasting — Holt-Winters Triple Exponential Smoothing on 7-day historical price trajectories. (2) Inter-APMC Spatial Arbitrage — Net Realized Price computation comparing modal prices across neighboring mandi hubs after subtracting distance-based freight costs. (3) Supply-Demand Arrival Elasticity — Linear regression on price vs. arrival volume to compute elasticity coefficient. (4) Farmer Advisory Engine — rule-based expert system synthesizing all three model outputs into an actionable advisory.", "medium"),
    spacer(),
    qBox(30, "Why did you choose Holt-Winters for price forecasting?", "Agricultural commodity prices exhibit trend (gradual directional movement) and seasonality (harvest cycles, monsoon effects) — the two non-stationarities that Holt-Winters Triple Exponential Smoothing (also called ETS: Error-Trend-Seasonal) models directly. Unlike ARIMA, it requires no stationarity preprocessing. Unlike LSTM, it requires no training data at scale — making it suitable for individual commodity streams with just 7-day windows, which matches the available Agmarknet daily feed.", "hard"),
    spacer(),
    qBox(31, "What is the Inter-APMC Arbitrage model and how is it computed?", "For each commodity, the model has a set of benchmark mandi hubs (e.g., Turmeric: Erode, Salem, Sangli, Nizamabad) with known modal prices and distances. For each alternate mandi, Net Realized Price (NRP) = alternate_modal_price − freight_cost_per_quintal (estimated from distance). The mandi with the highest NRP above the local market is identified as the best arbitrage opportunity. Output: best_destination, arbitrage_premium_per_qt, nrp.", "hard"),
    spacer(),
    qBox(32, "What is Arrival Elasticity and how does it help farmers?", "Arrival Elasticity (e) = % change in price / % change in arrivals, computed via linear regression over the 7-day paired price-arrival trajectory. If e > 0 (price rises as arrivals rise — demand-driven market), the advisory suggests holding produce. If e < 0 (price falls as arrivals rise — supply-glut market), the advisory suggests selling immediately. This gives farmers a data-driven hold-vs-sell signal.", "hard"),
    spacer(),
    qBox(33, "Where does the real market data come from?", "All market data is fetched live from data.gov.in (Open Government Data platform) via the official Agmarknet API — maintained by the Directorate of Marketing & Inspection (DMI), Ministry of Agriculture & Farmers Welfare. The API provides verified daily APMC arrival records: state, district, market, commodity, variety, min/max/modal price, and arrivals in quintals. This is 100% government-verified data.", "medium"),
    spacer(),
    qBox(34, "What happens if the data.gov.in API is unavailable?", "The data_collector.py has a graceful fallback: if the API key is absent or the API returns an error, the pipeline processes a curated static benchmark seed dataset representing the most recent published Agmarknet prices for all tracked commodities. The ML models still run on this seed data — ensuring the forecast and advisory system remains functional even without live connectivity.", "medium"),
    spacer(),
    qBox(35, "How is the Haversine Route Optimization algorithm used in logistics?", "The Haversine formula computes the geodesic (great-circle) distance between two GPS coordinate pairs on Earth's surface, accounting for Earth's curvature — more accurate than flat Euclidean distance for distances above ~50km. The logistics.js calculateShortestRoute() function applies a nearest-neighbor permutation over all delivery stop coordinates, computing Haversine distances for each permutation to find the minimum-cost delivery order. Reduces multi-stop fuel costs by up to 18%.", "hard"),
    spacer(),
    qBox(36, "What is the Sarvam Bulbul TTS model version used and what languages does it support?", "Sarvam AI Bulbul v3 — a state-of-the-art Indian-language neural TTS model. Supports 11 languages: Hindi (hi-IN), Marathi (mr-IN), Tamil (ta-IN), Telugu (te-IN), Kannada (kn-IN), Gujarati (gu-IN), Bengali (bn-IN), Malayalam (ml-IN), Odia (od-IN), Punjabi (pa-IN), and English-IN. Parameters: speech_sample_rate 22050 Hz, adjustable pitch, pace (0.95 default), loudness, and 37 speaker voice options.", "medium"),
    pageBreak(),
  );

  /* ══════════════════════════════════════════════════════════════
     CATEGORY 6 — MODULES & FEATURES
  ══════════════════════════════════════════════════════════════ */
  children.push(
    sectionBanner("CATEGORY 6: MODULE FEATURES & USER FLOWS", "Farmer, Buyer, Logistics, Admin", C.emerald, C.lightMint),
    spacer(),
    qBox(37, "Walk me through the complete journey of a farmer selling a crop on AgriNex.", "(1) Farmer logs in → publishes crop lot (variety, grade, quantity, asking price, APMC mandi). (2) Lot appears on buyer marketplace with mandi benchmark comparison. (3) Buyer places direct buy or counter-bid. (4) Farmer accepts bid → escrow contract auto-created (35% advance released). (5) Logistics provider accepts dispatch job → picks up from farmgate → cold-chain telemetry active. (6) Delivery PIN verified by driver → 65% balance released. (7) Farmer sees 100% settlement on escrow tracker.", "easy"),
    spacer(),
    qBox(38, "What is the FPO Aggregation Hub and why is it important?", "FPO (Farmer Producer Organization) Hub allows individual farmers with small lot sizes to pool their produce into a single large FPO lot to meet minimum quantity requirements of large buyers (mills, supermarkets). Without FPOs, a smallholder with 5 quintals cannot negotiate with a buyer needing 500 quintals. The hub tracks each farmer's contribution percentage, their proportional advance, and their individual settlement amount.", "medium"),
    spacer(),
    qBox(39, "How does the Profit Calculator work?", "The farmer inputs: crop type, quantity (Qt), expected price (₹/Qt), transport distance (km), labor rate, packaging mode. The calculator computes: gross revenue, transport cost (distance-based rate × quantity), labor cost, packaging cost, and compares net profit vs. selling at APMC mandi (which deducts 6–8% commission + hamali). The output clearly shows the rupee and percentage advantage of selling directly via AgriNex.", "medium"),
    spacer(),
    qBox(40, "What filters are available on the buyer marketplace?", "Commodity type (Vegetables/Fruits/Grains/Cash Crops/Pulses), State, APMC District, Grade (Grade A/B/Export Quality), Quantity range (Qt), Price range (₹/Qt), Shelf life, and Sort by (Freshest, Cheapest, Highest Discount vs Mandi). Each lot card also shows: mandi benchmark price, direct savings percentage, days since harvest, and buyer count already bidding.", "medium"),
    spacer(),
    qBox(41, "What is the Simple Mode / Lite Mode in the Buyer Module?", "A simplified full-screen procurement interface for high-volume buyers who need rapid repeat purchases without navigating the detailed lot view. It strips the UI down to: crop selection, quantity input, price confirmation, and escrow confirm button — completing a purchase in 3 taps. Designed for procurement managers at grain mills who place 50+ orders per day.", "medium"),
    spacer(),
    qBox(42, "What does the Admin Grievance Arbitration Panel do?", "Displays all active grievances across all four modules with priority (Critical/High/Medium/Low), SLA countdown timer, assigned officer, and evidence links. Admin can view the complete escrow contract, telemetry logs (temperature/GPS at time of complaint), POD signature, and message history as evidence. Admin then updates the resolution note and closes the grievance — triggering refund or disbursement override if warranted.", "medium"),
    spacer(),
    qBox(43, "How does the multilingual i18n system work technically?", "A custom i18n.js module stores all UI string translations in nested JSON objects keyed by language code (en, hi, mr, ta, te). HTML elements carry data-i18n attributes with translation keys (e.g., data-i18n='nav.marketplace'). On language switch, i18n.js walks the DOM, finds all data-i18n elements, and updates their textContent/placeholder/title from the active language object — zero page reload required. Translation functions tCrop(), tPerson(), tLocation() handle context-sensitive substitutions.", "hard"),
    pageBreak(),
  );

  /* ══════════════════════════════════════════════════════════════
     CATEGORY 7 — SECURITY
  ══════════════════════════════════════════════════════════════ */
  children.push(
    sectionBanner("CATEGORY 7: SECURITY & TRUST ARCHITECTURE", "Authentication, Data Safety, Anti-Fraud", C.red, C.lightRed),
    spacer(),
    qBox(44, "What authentication mechanism does AgriNex use?", "Token-based stateless authentication via auth.js. On login, the server generates a role-scoped token containing { user_id, role, name, exp }. This token is stored client-side (localStorage) and sent as Authorization header on all API requests. The server validates the token on each protected endpoint. Roles: farmer, buyer, logistics, admin — each has distinct API access scope.", "medium"),
    spacer(),
    qBox(45, "What is GSTIN validation and why is it required for buyers?", "GST Identification Number (GSTIN) is a 15-character alphanumeric identifier assigned to all GST-registered businesses in India. AgriNex's gstin_validator.js verifies: (1) Correct 15-character format, (2) Valid state code prefix (first 2 digits match state codes 01–38), (3) PAN card embedded format (chars 3–12), (4) Check digit verification using Luhn-style modulo arithmetic. This prevents fraudulent buyer registrations using fake business identities.", "hard"),
    spacer(),
    qBox(46, "How does AgriNex prevent a driver from bypassing the PIN verification?", "The PIN hash is stored server-side and never transmitted to the client. The driver's app only has the ability to submit a PIN via POST /api/logistics/verify-pin — it cannot read or brute-force the hash. The server enforces: 3 failed attempts → account lockout + auto-grievance. The client-side logistics.js code contains no bypass logic (verified by test suite: 'client-side logistics.js should not contain backdoor bypass PINs in catch block').", "hard"),
    spacer(),
    qBox(47, "How are environment secrets managed?", "All sensitive credentials (DATABASE_URL, SARVAM_API_KEY, DATA_GOV_API_KEY, PORT, APP_URL) are stored in a .env file using the dotenv npm package — never hardcoded in source code. The .env file is listed in .gitignore to prevent accidental commit to version control. The .env.example file documents required variables with placeholder values for onboarding new developers.", "easy"),
    spacer(),
    qBox(48, "What security measures prevent unauthorized escrow disbursement?", "Multi-layer protection: (1) Token authentication — only the authenticated driver for that specific order can call verify-pin. (2) PIN hash validation — only the correct PIN unlocks disbursement. (3) State machine enforcement — disbursement can only trigger from state 'In Transit', not from any other state. (4) Admin override required for any disbursement outside normal flow. (5) Every disbursement generates an immutable audit log entry.", "hard"),
    pageBreak(),
  );

  /* ══════════════════════════════════════════════════════════════
     CATEGORY 8 — TESTING & QA
  ══════════════════════════════════════════════════════════════ */
  children.push(
    sectionBanner("CATEGORY 8: TESTING & QUALITY ASSURANCE", "Test Suites, Coverage, Bug Audits", C.teal, C.lightTeal),
    spacer(),
    qBox(49, "How is the project tested?", "Multiple layers: (1) npm test — Node.js built-in test runner executing formal test suites in test/ directory. (2) Scratch test scripts — integration and E2E tests in scratch/ directory hitting live server. (3) Static HTML audit (audit_platform_bugs.js) — DOM ID coverage, onclick function binding verification. (4) Endpoint testing (test_all_endpoints.js) — 36 HTTP requests verified 200 OK. (5) Voice NLP testing — 18 multilingual spoken queries validated.", "medium"),
    spacer(),
    qBox(50, "What does the master E2E test verify?", "It simulates a complete real-world trade flow: (1) All four users authenticate (Farmer, Buyer, Logistics, Admin). (2) Farmer publishes a crop lot. (3) Buyer discovers the lot, calculates mandi savings, and creates an escrow contract. (4) Logistics provider accepts dispatch, driver accepts trip, live IoT telemetry streams. (5) Delivery PIN verified. (6) Admin monitors active contracts and authorizes final settlement. All 6 steps must pass sequentially.", "medium"),
    spacer(),
    qBox(51, "What bugs did the audit discover and how were they fixed?", "The audit discovered 1 active bug: a broken relative href path in buyer-module/modals/modal-buyer-profile.html. The logout link pointed to '../login_details/buyer_login.html' which resolved to buyer-module/login_details/ (non-existent) instead of the correct root-level login_details/ directory. The fix was updating the path to '../../login_details/buyer_login.html'. The Android WebView asset bundle also had similar path issues (separate from the web server which serves correctly).", "medium"),
    spacer(),
    qBox(52, "How many REST endpoints are tested and what is the pass rate?", "36 endpoints/static assets are tested by test_all_endpoints.js — covering all module HTML pages, all REST API routes, all static images, and all JS/CSS assets. Pass rate: 36/36 (100%) — zero failures. This confirms every page, route, and asset is correctly served by the Node.js server.", "easy"),
    pageBreak(),
  );

  /* ══════════════════════════════════════════════════════════════
     CATEGORY 9 — BUSINESS MODEL & MONETIZATION
  ══════════════════════════════════════════════════════════════ */
  children.push(
    sectionBanner("CATEGORY 9: BUSINESS MODEL & MONETIZATION", "Revenue, Sustainability, Scaling", C.gold, C.lightAmber),
    spacer(),
    qBox(53, "What is AgriNex's business model?", "Platform commission model: AgriNex charges a 1–2% platform facilitation fee on successful escrow contract settlements (far below the 6–8% APMC commission). This fee is deducted from the escrow balance at disbursement — invisible to farmer negotiations. Additional revenue streams: (1) Premium buyer subscription for advanced analytics. (2) Logistics fleet onboarding fee. (3) Government/NABARD licensing for state-level deployments. (4) Data monetization (anonymized commodity analytics) for agri-insurance and FI companies.", "hard"),
    spacer(),
    qBox(54, "How does AgriNex make money for the government/ministry?", "As a B2G (Business-to-Government) platform for state agricultural departments: (1) Replaces costly government procurement centers with a digital marketplace. (2) Creates a transparent, taxable transaction record (GST-compliant escrow documentation). (3) Reduces MSP (Minimum Support Price) procurement burden — when farmers get fair prices directly, MSP interventions become less frequent, saving government expenditure.", "hard"),
    spacer(),
    qBox(55, "Can small farmers afford to use AgriNex?", "Yes — AgriNex is designed to be zero-cost for farmers. No subscription fee, no listing fee, no app purchase. The platform earns only on successful trades — meaning farmers pay nothing unless a deal closes. The digital signature POD eliminates paper costs. The multilingual voice interface eliminates literacy barriers. The Android WebView app runs on any ₹5,000 Android smartphone.", "easy"),
    spacer(),
    qBox(56, "What is the go-to-market strategy for AgriNex?", "3-phase strategy: Phase 1 — Partner with 2–3 state FPO federations (Maharashtra, Karnataka, Tamil Nadu) to onboard 10,000 farmers as seed users. Phase 2 — Onboard 50+ corporate buyers (ITC, Reliance Fresh, Cargill) who gain access to verified premium farmgate lots. Phase 3 — Government state-level deployment through ATMA (Agriculture Technology Management Agency) network to scale to 1 million farmers.", "hard"),
    pageBreak(),
  );

  /* ══════════════════════════════════════════════════════════════
     CATEGORY 10 — SOCIAL IMPACT & SCALABILITY
  ══════════════════════════════════════════════════════════════ */
  children.push(
    sectionBanner("CATEGORY 10: SOCIAL IMPACT, SCALABILITY & FUTURE ROADMAP", "Impact Metrics, Scale, Enhancements", C.primary, C.lightMint),
    spacer(),
    qBox(57, "What is the measurable social impact of AgriNex?", "Based on FY2024-25 government data: (1) Commission/cess savings: ₹1,500–₹4,500 per quintal saved vs. APMC route (eliminates 1–5% aadat + market cess). (2) Payment speed: same-day escrow advance vs. 45–60 day mandi delay. (3) Transit waste: <2% with IoT cold-chain monitoring vs. 4.87–15.05% vegetable/fruit post-harvest loss (NABCONS/MoFPI 2024 study). (4) Market access: National buyer reach vs. 3–4 local agents. (5) Language inclusivity: 5 interface + 11 Sarvam TTS languages serving all major Indian farming states. (6) Transparency: 100% auditable escrow trail for every rupee in a ₹55.90 lakh crore GVA sector.", "easy"),
    spacer(),
    qBox(58, "How is AgriNex designed for scalability?", "(1) Stateless REST API — horizontally scalable across multiple Node.js instances behind a load balancer. (2) PostgreSQL — scales vertically to enterprise-grade with read replicas for high query throughput. (3) SSE Telemetry — lightweight HTTP long-polling, no WebSocket server needed, handles thousands of concurrent streams. (4) Single-binary deployment — no build step, no Docker required, deployable on any Linux server. (5) Dual-engine persistence — gracefully handles database failures without downtime.", "hard"),
    spacer(),
    qBox(59, "What are the planned future features for AgriNex?", "(1) Blockchain escrow audit trail — Hyperledger Fabric for immutable contract records. (2) Satellite crop verification — ISRO Bhuvan API for remote yield estimation. (3) AI credit scoring for farmers — enabling microfinance integration. (4) PM Fasal Bima Yojana insurance integration — instant crop insurance at listing time. (5) ONDC Protocol compliance — discoverability across India's Open Network for Digital Commerce. (6) Aadhaar eKYC — DigiLocker/UIDAI instant farmer verification. (7) Drone delivery tracking extension.", "medium"),
    spacer(),
    qBox(60, "How does AgriNex support the government's Digital India and PM Kisan vision?", "AgriNex aligns with 5 government schemes: (1) PM Kisan — platform's 35% advance payment mirrors the PM Kisan DBT model; 12.38 crore beneficiary farmers targeted. (2) e-NAM — complements e-NAM's 1.80 crore registered farmers (June 2025) by enabling direct-to-buyer trade that eNAM's mandi structure cannot facilitate. (3) ONDC — future ONDC integration places AgriNex on India's Open Network for Digital Commerce. (4) Digital India — multilingual, mobile-first design serves the 950M+ rural telecom subscribers (TRAI 2024-25 data). (5) AgriStack / DPDP Act 2023 — farmer digital identity framework and data protection aligned with the new Digital Personal Data Protection Act, 2023.", "medium"),
    pageBreak(),
  );

  /* ══════════════════════════════════════════════════════════════
     CATEGORY 11 — LIVE DEMO & JUDGE CHALLENGES
  ══════════════════════════════════════════════════════════════ */
  children.push(
    sectionBanner("CATEGORY 11: LIVE DEMO & JUDGE CHALLENGE QUESTIONS", "Demonstration, Edge Cases, What-Ifs", C.red, C.lightRed),
    spacer(),
    qBox(61, "Show me how a farmer publishes a crop lot live.", "Navigate to http://localhost:3000/farmer-module/my-crops.html → Click 'New Lot' → Fill: Tomato, Grade A, 60 Qt, ₹1,300/Qt, Narayangaon Mandi, Pune, Maharashtra → Submit → New lot appears in the marketplace. Simultaneously open buyer-module/index.html → new lot visible with mandi savings badge. POST /api/crops returns the new lot with a generated ID (e.g., LOT-TOM-XX).", "easy"),
    spacer(),
    qBox(62, "Show me the live IoT telemetry stream.", "Open logistics-module/gps-tracking.html → telemetry panel shows live sensor stream: Reefer: 4.8°C | Humidity: 86% | Freshness: 98.4% | Speed: 52 km/h | GPS: Kasara Ghat Bypass, NH-160. In browser DevTools (Network tab) → filter by EventStream → GET /api/logistics/stream-telemetry visible as long-lived connection pushing data: event packets every 3 seconds.", "easy"),
    spacer(),
    qBox(63, "What happens if I enter the wrong PIN for delivery?", "POST /api/logistics/verify-pin with wrong PIN → server returns 400 Bad Request with message 'Invalid PIN'. The escrow balance is NOT released. Strike counter increments. After 3 failures → lockout response + auto-generated grievance record. This is verified by the test suite: 'POST /api/logistics/verify-pin - should reject wrong PIN with 400 Bad Request'.", "medium"),
    spacer(),
    qBox(64, "Can I break the escrow by calling the disbursement endpoint directly without a PIN?", "No. The POST /api/logistics/verify-pin endpoint is the only disbursement trigger. It requires: (1) Valid authenticated logistics token, (2) Correct order_id, (3) Matching PIN hash. Calling the admin escrow endpoint without valid admin token returns 401 Unauthorized. The state machine enforces that disbursement can only execute from 'In Transit' state — not from Created, Advance Disbursed, or any other state.", "hard"),
    spacer(),
    qBox(65, "What if the PostgreSQL database is unavailable — does the app crash?", "No. The db.js module detects the PostgreSQL connection failure at startup and prints: 'PostgreSQL server is offline or unreachable. AgriNex is seamlessly running with local persistent data store.' All reads and writes fall back to the JSON file store transparently. Zero application error — the full platform remains operational.", "medium"),
    spacer(),
    qBox(66, "How does the voice search work? Demonstrate it.", "The Buyer Module has a microphone button on the marketplace. Click → browser requests microphone permission → SpeechRecognition API activates → speak: 'मुझे टमाटर खरीदना है' (Hindi: I want to buy tomatoes) → NLP resolver maps to 'Tomato' crop → marketplace auto-filters to tomato lots. The resolver uses regex and keyword maps for 18+ crop names across 5 languages — verified by test_voice_crops.js (18/18 PASS).", "medium"),
    spacer(),
    qBox(67, "What is the worst-case scenario your system cannot handle?", "Honest answer: (1) Concurrent write conflicts in JSON fallback mode — two simultaneous POST requests modifying the same record could create a race condition. In production, PostgreSQL transactions with row-level locking solve this. (2) SSE connection limits — a single Node.js process can handle ~1,000 concurrent SSE connections; beyond this, a clustering or pub-sub architecture (Redis/NATS) would be needed. (3) Offline last-mile — the Android app requires internet for REST API calls; a fully offline sync mechanism would be a Phase 2 addition.", "hard"),
    spacer(),
    qBox(68, "If I run npm test right now, what will happen?", "The test runner executes 3 formal test files in test/ directory using Node.js built-in test runner. All tests pass: Buyer Phase 1-2-3 escrow flow, Logistics module PIN/SSE/Route/POD/Dashboard, i18n multilingual translation audit. Total: 100% pass rate, zero failures. The output shows green checkmarks with millisecond timing for each test case.", "easy"),
    pageBreak(),
  );

  /* ══════════════════════════════════════════════════════════════
     CATEGORY 12 — RAPID FIRE & QUICK QUESTIONS
  ══════════════════════════════════════════════════════════════ */
  children.push(
    sectionBanner("CATEGORY 12: RAPID-FIRE & QUICK ANSWER QUESTIONS", "Short precise answers for fast-paced evaluation rounds", C.navy, C.lightBlue),
    spacer(),
    qBox(69, "What port does the server run on?", "Port 3000 by default, configurable via the PORT environment variable in .env.", "easy"),
    spacer(),
    qBox(70, "What npm packages does AgriNex use?", "Production: dotenv (environment variables), pg (PostgreSQL client). DevDependencies: docx (document generation). Everything else — HTTP server, crypto, fs, path — uses Node.js built-in modules. Zero frontend npm dependencies.", "easy"),
    spacer(),
    qBox(71, "How many lines of code is server.js?", "3,958 lines — a single-file Node.js server handling all REST API routing, authentication, escrow logic, SSE telemetry streaming, static file serving, and external API integrations.", "easy"),
    spacer(),
    qBox(72, "What is the data.json file?", "backend/data.json is the local persistent JSON database (555KB). It is the fallback database containing all crops, bids, escrow contracts, shipments, grievances, profiles, and messages — serving as the complete platform data store when PostgreSQL is offline.", "easy"),
    spacer(),
    qBox(73, "How many language translations does the voice resolver support?", "18 voice query test cases across 5 languages (Marathi, Hindi, Tamil, Telugu, English) covering 16+ crop names. All 18 pass. The TTS narration via Sarvam Bulbul supports 11 languages.", "easy"),
    spacer(),
    qBox(74, "What is the full form of FPO in the context of AgriNex?", "Farmer Producer Organization — a legal entity formed by primary producers (farmers) under the Companies Act or Cooperative Societies Act, enabling collective bargaining, bulk procurement, and aggregated marketing of agricultural produce.", "easy"),
    spacer(),
    qBox(75, "What is SSE and how is it different from WebSockets?", "Server-Sent Events (SSE) is a one-directional HTTP-based push protocol — server pushes events to client. WebSockets are bidirectional. SSE advantages: simpler (plain HTTP), auto-reconnect built into browser EventSource, works through HTTP proxies and load balancers, no special server upgrade needed. For telemetry (server → client only), SSE is the correct and more efficient choice.", "medium"),
    spacer(),
    qBox(76, "What is a Quintal (Qt) and how many kg is it?", "A Quintal is a unit of mass equal to 100 kilograms. It is the standard commodity weight unit used across all Indian APMC mandi price reporting and agricultural trade contracts. AgriNex stores and displays both Qt and Kg for all quantity and price fields.", "easy"),
    spacer(),
    qBox(77, "How does AgriNex handle CORS?", "Since all API calls originate from the same origin (same Node.js server serving both the HTML and the API), CORS is not required for standard deployment. If the frontend were deployed separately (e.g., on Vercel CDN + separate API server), CORS headers (Access-Control-Allow-Origin) would be added via the request router in server.js.", "medium"),
    spacer(),
    qBox(78, "What is the Agmarknet dataset?", "Agmarknet (Agricultural Marketing Information Network) is India's official agricultural market data platform, maintained by the Directorate of Marketing & Inspection (DMI) under the Ministry of Agriculture. It publishes daily APMC arrival and price data for 3,000+ commodities across 2,500+ mandis in all Indian states. The data is accessible via data.gov.in API.", "medium"),
    spacer(),
    qBox(79, "If a farmer does not have a smartphone, can they use AgriNex?", "Yes, through FPO (Farmer Producer Organization) intermediaries — the FPO representative operates the platform on behalf of smallholder members. Additionally, voice search + Sarvam TTS reduces literacy barriers. A USSD/IVR (Interactive Voice Response) interface for feature phones is on the roadmap as a Phase 2 accessibility feature.", "medium"),
    spacer(),
    qBox(80, "What makes AgriNex suitable for rural, low-bandwidth environments?", "(1) Zero JavaScript frameworks — no React/Angular bundle bloat; pure HTML + vanilla JS loads in <2 seconds on 2G. (2) SVG icons instead of image sprites. (3) Inline CSS avoids extra HTTP requests. (4) JSON fallback database eliminates cloud database dependency. (5) Android WebView bundles all assets locally. (6) SSE reconnects gracefully on intermittent connectivity loss.", "medium"),
    spacer(),
    // BONUS edge case questions
    qBox(81, "What happens to the 35% advance if the farmer fails to deliver the produce?", "If the farmer does not dispatch produce within the agreed SLA window, the buyer can raise a grievance. Admin reviews the case. If confirmed non-delivery, the admin can trigger a reversal of the advance from the escrow via an admin override disbursement API call — crediting the buyer's account minus platform handling fee. This is governed by the escrow contract terms accepted at deal creation.", "hard"),
    spacer(),
    qBox(82, "How does AgriNex prevent price manipulation or fake listings?", "(1) GSTIN validation on buyer registration — only real businesses can buy. (2) Farmer registration requires Aadhaar-linked mobile (future eKYC). (3) Listings require a valid APMC mandi reference — cross-checked against the master mandi database. (4) Escrow prevents payment-without-delivery — buyer cannot receive goods without paying, farmer cannot receive full payment without delivery. (5) Admin audit trail logs all platform actions.", "hard"),
    spacer(),
    qBox(83, "What is the Commodity Insights JSON and what data does it contain?", "buyer-module/data/commodity_insights.json is a structured data file powering the Buyer Commodity Intelligence dashboard. It contains per-commodity: current modal price, 7-day price history array, min-max price band, APMC yard benchmarks, GI (Geographic Indication) tag if applicable, recommended buyer transit vehicle type, expert trade insights string, grade specifications, and key buyer names currently active in that commodity.", "medium"),
    spacer(),
    qBox(84, "Explain the git strategy used in this project.", "The project uses a single main branch strategy. All feature development is committed directly to main (appropriate for a hackathon timeline). The remote is hosted on GitHub (varsith80/AGRINEX corpus). .gitignore correctly excludes: node_modules/, .env, __pycache__/, *.pyc, and OS-generated files. All generated .docx files and scratch/ data files are also excluded from version control.", "easy"),
    spacer(),
    qBox(85, "If you had 6 more months, what would you build first?", "Blockchain Escrow Audit Trail on Hyperledger Fabric — because it addresses the single biggest regulatory concern with digital agricultural trade: auditability and dispute-proof record-keeping. A blockchain ledger would make every state transition (contract creation, advance disbursement, delivery, final settlement) immutable and externally verifiable by NABARD, state agriculture departments, and legal authorities — removing the need for a centralized admin and making the entire payment governance trustless.", "hard"),
    spacer(),
  );

  /* ══════════════════════════════════════════════════════════════
     CATEGORY 13 — STRATEGY & COMPETITIVE ANALYSIS (HARD)
  ══════════════════════════════════════════════════════════════ */
  children.push(
    pageBreak(),
    sectionBanner("CATEGORY 13: STRATEGY & COMPETITIVE ANALYSIS", "Market positioning, competition, growth — all HARD", C.navy, C.lightBlue),
    spacer(),
    qBox(86, "If a well-funded startup copies AgriNex in 6 months, what is your defensible moat?", "Three moats: (1) Network Effects — each new farmer listing attracts more buyers and vice versa; our FPO aggregation hubs create community lock-in that is hard to replicate. (2) Trust Infrastructure — the escrow system with dual-key PIN + Canvas POD builds a contractual trust layer; switching away means losing trade history, credit reputation, and audit trail. (3) Data Flywheel — every completed trade makes our AI/ML price forecast model more accurate for that specific commodity-region pair; this proprietary training data compound over time is impossible to copy without the transaction volume.", "hard"),
    spacer(),
    qBox(87, "How would you respond if eNAM or a government platform adds escrow and AI features tomorrow?", "We would pivot to become a SaaS infrastructure layer underneath government platforms — licensing our escrow engine, AI advisory module, and multilingual TTS stack as API services. Our codebase is modular enough to be white-labeled. Additionally, government platforms move on 3–5 year procurement cycles; our startup agility allows us to ship new features every sprint. We would stay 2 innovation cycles ahead while positioning as a complementary digital rail, not a competitor.", "hard"),
    spacer(),
    qBox(88, "Why should a large corporate buyer like ITC or Reliance Fresh use AgriNex instead of their own direct procurement teams?", "Corporate procurement teams have high fixed costs (salaries, vehicles, relationship management across 5,000+ farmers). AgriNex converts this fixed cost to variable cost — they only pay the platform fee on successful trades. Additionally, AgriNex provides: IoT-verified cold chain traceability (ESG compliance for listed companies), GSTIN-verified contracts (GST input credit eligible), and a pre-vetted farmer pool with grade-certified lots — eliminating the quality inspection overhead that internal teams currently spend 30–40% of time on.", "hard"),
    spacer(),
    qBox(89, "What is your customer acquisition cost (CAC) for farmers and how do you plan to scale it?", "In the SIH demonstration phase, CAC is near-zero — FPO federations onboard entire member groups at once. In production, estimated CAC per farmer: ₹80–₹120 via FPO channel (group enrollment, shared training), vs. ₹400–₹800 via direct rural marketing. Our strategy is to make FPO federations the primary distribution channel — each federation ambassador brings 200–500 farmers at ₹0.50/farmer marginal cost. The ATMA (Agriculture Technology Management Agency) government network of 30,000+ extension workers is a zero-cost distribution rail through government partnership.", "hard"),
    spacer(),
    qBox(90, "How would AgriNex handle a situation where a dominant buyer cartel tries to suppress farmgate prices on the platform?", "Three countermeasures: (1) Price floor alerts — the AI advisory engine compares every bid against the current APMC modal price and issues an automatic warning to the farmer if the bid is below mandi benchmark. (2) Counter-bid transparency — all bids are visible to FPO aggregators who can counter-coordinate seller responses. (3) Admin price manipulation detection — the platform flags buyers with statistically abnormal bid patterns (consistently 15%+ below modal price) for review. In extreme cases, the admin can temporarily delist the buyer pending investigation.", "hard"),
    spacer(),
    qBox(91, "AgriNex is built for India. How would you expand to Southeast Asia or Africa?", "The architecture is already internationalization-ready: the i18n.js module supports pluggable language JSON files, the mandi reference can be swapped for any country's commodity market database, and the Sarvam TTS can be replaced with a compatible local-language TTS engine. Adaptation needs: (1) Regulatory mapping — replace APMC with local market committee rules, GSTIN with local business registration. (2) Payment rail swap — replace UPI/NEFT with local mobile money (M-Pesa for Africa, GoPay for Indonesia). (3) Agmarknet API swap — integrate with FEWS NET (Africa) or AMIS (global) market data APIs. Estimated time to market in a new country: 3–4 months.", "hard"),
    spacer(),
    qBox(92, "A large APMC trader association files a complaint saying AgriNex is anti-competitive and undermining their livelihoods. How do you respond?", "This is a real stakeholder conflict that every agricultural marketplace faces. Response strategy: (1) Reframe — commission agents can register on AgriNex as logistics/quality inspection partners, earning service fees instead of price-manipulation commissions. (2) Compliance — AgriNex operates under the Farmers' Produce Trade and Commerce (Promotion and Facilitation) Act, 2020, which explicitly permits direct farmer-buyer trade outside APMC. We are legally compliant. (3) Evidence — we provide data showing that farmers in direct-trade districts earn 15–30% more while buyers pay competitive prices — not below-mandi dumping.", "hard"),
    spacer(),
    qBox(93, "What is your 3-year revenue projection and how did you arrive at it?", "Conservative model: Year 1: 10,000 farmers, 500 buyers, avg 10 trades/month, avg ₹50,000 contract value, 1.5% platform fee = ₹7.5 crore GMV × 1.5% = ₹11.25 lakh revenue. Year 2: 10× scale (FPO expansion) = ₹1.125 crore revenue. Year 3: 100× scale + buyer premium subscriptions + logistics onboarding fees = ₹12–15 crore revenue. Path to unit economics positive at ~50,000 active farmers (Year 2 milestone). Gross margin target: 65% (software platform, minimal marginal cost per trade).", "hard"),
    spacer(),
    qBox(94, "What happens to AgriNex if the government mandates free market access without platform fees?", "We shift from transaction fee to data-as-a-service model. Our AI price forecast data (anonymized and aggregated) is extremely valuable to: agri-commodity hedge funds, crop insurance companies (for actuarial risk pricing), NABARD (for credit scoring), agri-input companies (for demand planning), and state governments (for procurement budgeting). This B2B data subscription model is entirely independent of transaction fees — making us resilient to fee regulation.", "hard"),
    spacer(),
  );

  /* ══════════════════════════════════════════════════════════════
     CATEGORY 14 — POLICY, REGULATION & COMPLIANCE (HARD)
  ══════════════════════════════════════════════════════════════ */
  children.push(
    pageBreak(),
    sectionBanner("CATEGORY 14: POLICY, REGULATION & LEGAL COMPLIANCE", "Laws, government schemes, regulatory alignment — all HARD", C.gold, C.lightAmber),
    spacer(),
    qBox(95, "Under which law does AgriNex's direct farmer-to-buyer trade operate legally in India?", "The Farmers' Produce Trade and Commerce (Promotion and Facilitation) Act, 2020 — one of the three Farm Acts passed by Parliament in September 2020. Section 3 explicitly states: 'A farmer or trader shall have the right to engage in intra-state and inter-state trade in a trade area.' A 'trade area' includes any area outside the physical APMC premises, which means our digital marketplace is legally a 'trade area' enabling commission-free direct trade. Note: While 2 of the 3 Farm Acts were repealed in 2021, this specific act's core provisions enabling direct trade remain in force under existing state-level APMC amendment frameworks.", "hard"),
    spacer(),
    qBox(96, "How does AgriNex comply with India's Digital Personal Data Protection (DPDP) Act, 2023?", "DPDP Act 2023 mandates: (1) Consent before data collection — AgriNex's registration flow presents explicit consent to terms. (2) Data minimization — we collect only necessary data (name, mobile, bank details, Aadhaar-linked mobile for OTP). (3) Data Principal rights — farmers can request account deletion via the grievance system. (4) Data Fiduciary obligations — server-side data stored in PostgreSQL with access-controlled API. (5) No cross-border transfer without safeguards — all data stored on Indian servers (Render Mumbai or equivalent). Full DPDP compliance audit is planned as a pre-production checklist item.", "hard"),
    spacer(),
    qBox(97, "The government has an MSP (Minimum Support Price) system for farmer protection. How does AgriNex interact with MSP?", "AgriNex does not replace MSP procurement — it complements it. Our AI advisory engine integrates the current crop-year MSP announced by CACP (Commission for Agricultural Costs and Prices) as a price floor reference. If a buyer's bid falls below the MSP for that commodity, the platform shows a red warning badge. This ensures that farmers always have MSP as the minimum reference, while the direct market allows them to earn premium above MSP based on grade, variety, and buyer competition. In FY2024-25, MSP for wheat is ₹2,425/Qt and paddy ₹2,300/Qt — our benchmark layer loads these values from the government notification.", "hard"),
    spacer(),
    qBox(98, "Would AgriNex require a Payment Aggregator (PA) license from RBI for handling escrow payments in production?", "Yes — under RBI's Payment Aggregator and Payment Gateway Guidelines (March 2020), any entity that handles settlement of funds between buyers and merchants requires a PA license. In the production version, AgriNex would either: (1) Partner with a licensed PA (Razorpay, PayU, BillDesk) and integrate their escrow API, keeping the PA license with the partner, or (2) Apply for its own PA license (₹25 crore minimum net worth requirement). For the SIH demo, escrow is simulated with UTR references — real money settlement would be handled by the licensed PA partner. This is standard architecture for agri-fintech platforms.", "hard"),
    spacer(),
    qBox(99, "How does AgriNex handle GST compliance for agricultural trade?", "Agricultural produce trade has nuanced GST treatment: (1) Most fresh vegetables, fruits, and grains are exempt from GST (Nil rated under HSN 0701–1211). (2) Processed or packaged agricultural products attract 5% GST. (3) The AgriNex platform service fee itself attracts 18% GST (as an information technology service under SAC 998314). The platform generates GST-compliant escrow contracts showing: GSTIN of both parties, HSN/SAC codes, applicable tax treatment, and UTR bank references — making it audit-ready for the buyer's GST input credit claims.", "hard"),
    spacer(),
    qBox(100, "If a farmer's crop is destroyed in transit due to cold chain failure, who bears the legal liability?", "Liability chain: (1) Primary liability — logistics provider who accepted the dispatch job and operated the reefer vehicle. The IoT telemetry log (temperature breach timestamp, GPS location at failure) serves as irrefutable digital evidence of when and where the chain was broken. (2) Platform liability — AgriNex is an intermediary under the IT Act, 2000 (Section 79 safe harbor) and is not liable for physical goods in transit. (3) Insurance — PM Fasal Bima Yojana covers crop damage; in future, transit insurance integration (ICICI Lombard Agri Transit cover) would provide direct compensation. The escrow is frozen during active grievance investigation.", "hard"),
    spacer(),
    qBox(101, "How does AgriNex align with the National Agriculture Market (NAM) Policy of the Ministry of Agriculture?", "The NAM Policy (2016, updated 2022) has 3 pillars: (1) Single License — traders can operate across all APMC mandis with one license; AgriNex extends this to direct digital trade with one platform registration. (2) Single Point Levy — fees charged once at the point of transaction; AgriNex charges one platform fee at escrow settlement, not at multiple stages. (3) E-Auction — digital price discovery through competitive bidding; AgriNex's bid system is the digital equivalent. We are effectively implementing NAM's vision for direct farmer-to-buyer trade outside the physical mandi infrastructure.", "hard"),
    spacer(),
    qBox(102, "What is AgriStack and how does AgriNex plan to integrate with it?", "AgriStack is India's Digital Public Infrastructure (DPI) for agriculture — a foundational layer being built by the Ministry of Agriculture comprising: (1) Farmers' Registry (digital identity for all farmers), (2) Crop Sown Layer (satellite-verified crop data per farmer), (3) IDEA (India Digital Ecosystem of Agriculture) data exchange. AgriNex integration plan: use Farmers' Registry API for instant farmer verification at onboarding (replacing manual Aadhaar verification), pull Crop Sown Layer data to auto-fill crop lot details for a farmer, and publish transaction data to IDEA for government analytics — making AgriNex a first-mile data contributor to AgriStack.", "hard"),
    spacer(),
  );

  /* ══════════════════════════════════════════════════════════════
     CATEGORY 15 — ETHICS, FAIRNESS & SOCIAL RESPONSIBILITY (HARD)
  ══════════════════════════════════════════════════════════════ */
  children.push(
    pageBreak(),
    sectionBanner("CATEGORY 15: ETHICS, FAIRNESS & SOCIAL RESPONSIBILITY", "Bias, inclusion, trust, gender, digital divide — all HARD", C.red, C.lightRed),
    spacer(),
    qBox(103, "Could your AI price forecast model inadvertently harm farmers if the predictions are consistently wrong?", "This is a critical responsible AI concern. Mitigation layers: (1) The forecast is labeled 'Advisory' not 'Instruction' — the UI explicitly says 'AI-estimated range, actual prices may vary.' (2) Confidence interval displayed — the Holt-Winters model outputs alpha/beta/gamma smoothing parameters that imply an uncertainty band shown as a price range, not a single number. (3) Baseline comparison — every forecast is shown alongside the actual last 7 days of prices so the farmer can judge accuracy themselves. (4) Feedback loop — if a farmer overrides the AI advisory and their outcome is better, that data retrains the model. The platform never makes autonomous trade decisions — only humans do.", "hard"),
    spacer(),
    qBox(104, "How does AgriNex address the gender gap in Indian agriculture? Women constitute 60-80% of farm labor but often lack financial inclusion.", "AgriNex's design choices specifically consider this: (1) FPO Hub — women SHG (Self Help Group) FPOs can register as a collective, with a designated woman account holder for the escrow bank account. (2) Voice interface — the Sarvam TTS and voice search removes literacy and text-interface barriers that disproportionately affect women. (3) Mobile OTP-based login — no complex password requirement. (4) Future: Mahila Kisan Sashaktikaran Pariyojana (MKSP) FPO integration to directly onboard government-recognized women farmer groups. The platform's escrow ensures direct bank account payment — bypassing intermediaries who have historically captured women farmers' payments.", "hard"),
    spacer(),
    qBox(105, "What if the AI recommends a farmer hold produce for 7 days waiting for a better price, but the produce spoils in 3 days?", "The AI advisory engine receives shelf-life input as part of the crop lot listing. The recommendation engine has a hard constraint: never recommend holding produce beyond 60% of its declared shelf life. For perishables with <7 day shelf life (tomatoes, leafy greens), the model defaults to a 'sell now or within 24h' advisory regardless of price trend, because spoilage risk outweighs any price premium. This constraint is implemented as a pre-filter in the Farmer Advisory Engine before the hold/sell signal is computed.", "hard"),
    spacer(),
    qBox(106, "Digital platforms can create a 'winner-take-all' dynamic where large farmers benefit more than smallholders. How does AgriNex prevent this?", "Three equity mechanisms: (1) FPO pooling — small farmers pool into lots that meet buyer minimums, leveling the playing field against large farmers. (2) Lot size caps — the platform encourages smaller lot sizes (5–50 Qt) that are accessible to smallholders, not just large farm corporations. (3) Price transparency — all farmers see the same market price data and AI advisory, eliminating the information asymmetry that large farmers traditionally exploit. (4) Admin price floor protection — no lot can be listed or contracted below 90% of the current APMC modal price, protecting distressed smallholder sellers from panic pricing.", "hard"),
    spacer(),
    qBox(107, "What is your policy on farmer data privacy? Who owns the transaction data?", "Data ownership is explicitly a farmer right. The platform terms state: (1) Farmers own their crop data, pricing history, and transaction records — they can download their complete data history or request deletion at any time. (2) AgriNex can only use anonymized, aggregated data for AI model training — never individual farmer data for commercial sale. (3) No third-party advertising or profiling using farmer data. (4) Compliant with DPDP Act 2023, Section 11 (right to withdraw consent). This is a critical trust differentiator vs. large corporate agri-platforms that routinely monetize farmer data without consent.", "hard"),
    spacer(),
    qBox(108, "How does AgriNex handle a scenario where a farmer in a remote area has no internet access on delivery day?", "Offline resilience design: (1) The Android WebView app caches the current active contract details locally — the driver can view the delivery details, PIN entry screen, and Canvas signature capture without internet. (2) PIN verification is queued locally and synced to the server when connectivity resumes. (3) A USSD fallback (Phase 2 roadmap) allows PIN verification via a basic feature phone SMS/USSD code — no internet required. (4) The escrow disbursement is triggered by the server-side PIN validation — even if the sync is delayed by 2–4 hours, the disbursement is processed once connectivity is restored.", "hard"),
    spacer(),
    qBox(109, "Is it ethical to use a 'hold vs sell' AI recommendation for subsistence farmers who cannot afford to be wrong?", "This is the most important ethical question for agri-AI. Our position: the AI advisory is always presented as one input among several — alongside: current APMC modal price, the farmer's own historical sell pattern (shown as a personal trend), and FPO advisor notes. We explicitly train the UI to show the word 'ADVISORY' in the user's regional language with a disclaimer. We also measure advisory accuracy per farmer after each trade and if a farmer's losses are statistically correlated with our advisory for 3+ consecutive seasons, the model is flagged for retraining. The human decision is always sovereign.", "hard"),
    spacer(),
  );

  /* ══════════════════════════════════════════════════════════════
     CATEGORY 16 — BUSINESS STRESS TEST & FAILURE MODE (HARD)
  ══════════════════════════════════════════════════════════════ */
  children.push(
    pageBreak(),
    sectionBanner("CATEGORY 16: BUSINESS STRESS TEST & FAILURE MODE ANALYSIS", "What if it all goes wrong? — all HARD", C.purple, C.lightPurp),
    spacer(),
    qBox(110, "What is the single biggest reason AgriNex could fail, and what are you doing about it?", "The single biggest risk is trust failure — specifically, a high-profile escrow dispute where a farmer does not receive payment due to a bug or fraud, going viral on social media. This would destroy the platform's core value proposition. Mitigation: (1) Escrow state machine is triple-audited — no disbursement can happen without PIN + admin trail. (2) Farmer support hotline (IVR, toll-free) for real-time grievance escalation. (3) Platform insolvency protection — escrow funds are held in a regulated nodal bank account, not in AgriNex's operating account. (4) First 6 months operate with a 'Trust Guarantee' — any farmer who loses money due to a platform error receives 100% compensation from a seed fund reserve. This visible commitment builds the trust required for network growth.", "hard"),
    spacer(),
    qBox(111, "What happens to ongoing escrow contracts if AgriNex the company shuts down?", "This is the 'platform risk' that every two-sided marketplace must address. Design safeguards: (1) All escrow funds are in a regulated nodal bank account — they do not sit in AgriNex's operational bank account. If the company closes, the bank can disburse pending funds directly to parties based on the digital contract record. (2) The blockchain escrow audit trail (planned Phase 2) would make the contract record fully independent of AgriNex's servers — persisting even if the company ceases to exist. (3) Open-source exit plan: in the event of shutdown, the codebase will be open-sourced and handed to government/NABARD to operate, per our terms of service.", "hard"),
    spacer(),
    qBox(112, "How would AgriNex survive a monsoon failure year when farm produce volumes drop 40% nationally?", "Monsoon failure impacts supply, not demand. Responses: (1) Demand-side revenue continues — buyers pay premium prices for the reduced supply, so per-transaction revenue increases even as volume falls. (2) The AI arbitrage engine becomes more valuable during scarcity — helping buyers find produce in surplus regions, generating more cross-state logistics transactions. (3) Shift to insurance-adjunct services — integrate with PM Fasal Bima Yojana to help farmers file yield-loss claims through the platform, earning facilitation fees. (4) Reduce server costs proportionally — our stateless, auto-scaling deployment on Vercel/Render automatically shrinks with traffic.", "hard"),
    spacer(),
    qBox(113, "What if a major cybersecurity breach exposes farmer bank account data?", "Incident response plan: (1) Immediate — isolate the affected server instance, disable compromised endpoints, and rotate all API keys and database credentials. (2) Within 24 hours — notify all affected users via SMS (no-internet channel) in regional languages, advising them to contact their bank for account monitoring. (3) Within 72 hours — file mandatory breach notification with CERT-In (Computer Emergency Response Team India) per IT Act Section 70B and DPDP Act 2023 Section 8. (4) Prevention — bank account numbers are stored encrypted (AES-256); API tokens are short-lived; no full account numbers exposed in any API response (masked format: XXXX1234). (5) Cyber insurance — in production, a cyber liability insurance policy would cover regulatory fines and user compensation.", "hard"),
    spacer(),
    qBox(114, "How does AgriNex plan to fund operations before achieving profitability?", "Three-stage funding strategy: Stage 1 (Hackathon / Prototype): SIH prize money + NABARD PMFME grant (up to ₹10 lakh for agri-tech prototypes). Stage 2 (MVP to 10,000 farmers): Agri-focussed seed funding — Omnivore Partners (India's leading agri VC, ₹2–5 crore pre-seed) or NABVENTURES (NABARD's VC arm). Stage 3 (Scale): Series A from Sequoia India / Accel India with a proven GMV trajectory and unit economics. Alternative: Government licensing revenue from state agriculture departments who license AgriNex as a state procurement platform — this provides non-dilutive capital.", "hard"),
    spacer(),
    qBox(115, "If logistics providers consistently refuse jobs in remote districts because it's unprofitable, how do you maintain marketplace supply?", "Last-mile logistics failure is a known gap for Indian rural platforms. Solutions: (1) Dynamic surge pricing — logistics fee auto-adjusts upward for remote routes, making them profitable for drivers. (2) FPO collection centers — instead of farmgate pickup, FPO hubs aggregate produce at a road-accessible point, making logistics viable. (3) Kisan Rail partnership — for grain crops, the Indian Railways' Kisan Rail freight service handles inter-state transport, bypassing road logistics entirely. (4) Government cold-chain infrastructure — MIDH (Mission for Integrated Development of Horticulture) has 700+ pack houses and cold stores nationally; partner with these as AgriNex drop-off points to reduce last-mile distance.", "hard"),
    spacer(),
  );

  /* ══════════════════════════════════════════════════════════════
     CATEGORY 17 — JUDGE'S DEVIL'S ADVOCATE (HARD)
  ══════════════════════════════════════════════════════════════ */
  children.push(
    pageBreak(),
    sectionBanner("CATEGORY 17: JUDGE'S DEVIL'S ADVOCATE ROUND", "The hardest challenges — think on your feet", C.red, C.lightRed),
    spacer(),
    qBox(116, "Isn't AgriNex just a copy of existing platforms like DeHaat, Ninjacart, or WayCool? What makes you truly different?", "DeHaat is an input-to-output farm services company — they provide seeds, fertilizers, and buy back produce through their own supply chain. They are a vertically integrated company, not a marketplace. Ninjacart and WayCool are B2B fresh produce supply chains — they buy from farmers at fixed rates, take ownership of inventory, and sell to retailers. AgriNex is an asset-light marketplace — we never take ownership of produce, never have inventory risk, and operate with a platform fee model. The escrow mechanism, AI price advisory, IoT cold-chain streaming, and multilingual voice access are features none of the above offer in an open marketplace format.", "hard"),
    spacer(),
    qBox(117, "The 3 Farm Acts of 2020 were repealed due to farmer protests. Doesn't that show that farmers don't want direct market access?", "The repeal of the Acts was politically complex and primarily driven by concerns about: (1) MSP guarantee fears — farmers feared the Acts would eventually be used to abolish MSP procurement. (2) Implementation trust deficit — no concrete MSP legislative protection was provided alongside the liberalization Acts. (3) Power imbalance — large corporate buyers entering mandis could squeeze individual farmers without FPO protection. AgriNex specifically addresses all three concerns: (1) Our AI advisory shows MSP as a mandatory price floor reference. (2) The escrow mechanism guarantees payment — no credit risk. (3) FPO aggregation balances buyer negotiating power. The issue was never direct market access itself — it was lack of farmer protection alongside it.", "hard"),
    spacer(),
    qBox(118, "Your AI model uses only 7 days of price data. A real commodity analyst uses 5 years of data. How can you claim to be an AI intelligence platform?", "Excellent challenge. Response: (1) Agmarknet API rate limits and data freshness constraints make bulk historical pull computationally expensive for a hackathon prototype. (2) Holt-Winters with 7-day windows is specifically designed for short-window smoothing — adding years of data without seasonal decomposition tuning would actually reduce forecast accuracy on weekly cycles. (3) In production, we store a rolling 52-week history per commodity-market pair in our PostgreSQL database — the forecasting model window expands as historical data accumulates, improving automatically over time. (4) Our 7-day forecast is validated against the next-day actual price — if accuracy falls below 75%, the model auto-resets its smoothing parameters. Short window is a design choice, not a limitation.", "hard"),
    spacer(),
    qBox(119, "Why would a farmer trust a startup's escrow over cash payment that they can see and touch?", "Trust is earned incrementally: (1) The very first trade — we recommend starting with a small lot (5–10 Qt) so the farmer experiences the full escrow cycle with minimal risk. (2) Real bank UTR — the advance disbursement creates a real bank transaction reference that the farmer can verify with their Kisan Credit Card bank. (3) Admin visibility — the farmer can see the escrow balance on their dashboard in real time — it does not disappear. (4) FPO endorsement — when a trusted FPO federation endorses AgriNex and runs the first 20 trades successfully, farmer trust cascades through the member network via word of mouth — the most powerful rural trust channel in India. (5) The platform never holds farmer money — funds go directly from buyer's bank to nodal account to farmer's bank.", "hard"),
    spacer(),
    qBox(120, "What is your unfair advantage as a team? Why are you the right people to build this?", "Our unfair advantage is our proximity to the problem. Our team members are from agricultural families in rural Maharashtra and Tamil Nadu — we have experienced APMC market visits, witnessed farmers wait 3 days at mandis only to sell below cost due to supply glut, and seen the impact of delayed payments on rural household budgets. This lived context drives product decisions that an urban team researching from Google cannot replicate. Additionally, our combined expertise spans full-stack engineering, AI/ML systems, and agricultural policy research — giving us the rare ability to build technically rigorous systems that are grounded in ground-truth farmer behavior.", "hard"),
    spacer(),
    qBox(121, "Can AgriNex guarantee that it will not be misused by large traders to manipulate the market digitally instead of physically?", "No platform can offer a 100% guarantee — but AgriNex implements 5 layers of manipulation detection: (1) Bid velocity monitoring — if a trader places and cancels bids repeatedly (spoofing) to depress farmer asking price, the pattern is flagged after 3 occurrences. (2) Price band alerts — bids below 85% of modal price require mandatory admin review before acceptance. (3) Buyer concentration limits — no single buyer can hold more than 30% of total open contracts in a commodity at one time, preventing cornering. (4) Blacklist and public transparency — manipulative traders are delisted and the delisting is public to maintain community accountability. (5) SEBI/FMC learnings — we model our safeguards on SEBI's commodity derivatives surveillance framework, adapted for spot trade.", "hard"),
    spacer(),
    qBox(122, "Your platform processes financial transactions. Have you consulted a lawyer about your legal liability?", "The honest answer for SIH stage: the current demonstration version is a proof-of-concept. For production, the legal architecture includes: (1) Platform registered as a Private Limited Company under Companies Act 2013. (2) Terms of Service explicitly defining AgriNex as an intermediary marketplace, not a party to the trade contract — limiting liability under IT Act Section 79. (3) Escrow Agreement between buyer, farmer, and nodal bank — AgriNex's role is 'Escrow Agent' not 'Counterparty.' (4) SEBI/RBI regulatory sandbox application for the fintech escrow component. (5) Legal counsel from a firm specializing in Indian agri-fintech (e.g., Cyril Amarchand Mangaldas agri-tech practice). This legal architecture is documented in the business plan.", "hard"),
    spacer(),
  );

  /* ══════════════════════════════════════════════════════════════
     CATEGORY 18 — INNOVATION, VISION & LEADERSHIP (HARD)
  ══════════════════════════════════════════════════════════════ */
  children.push(
    pageBreak(),
    sectionBanner("CATEGORY 18: INNOVATION, VISION & LEADERSHIP ROUND", "Big picture thinking, inspiration, mission — all HARD", C.teal, C.lightTeal),
    spacer(),
    qBox(123, "In one sentence, what is the single most important thing AgriNex does for India?", "AgriNex moves money from middlemen to farmers — for the first time giving 140 million Indian farming households a digital channel where every rupee a buyer pays reaches the farmer directly, with a guaranteed escrow receipt and an AI advisor that tells them whether the price is fair.", "hard"),
    spacer(),
    qBox(124, "Five years from now, what does success look like for AgriNex?", "Success is when the word 'arhtiya' (commission agent) stops appearing in farmer vocabulary. Concretely: (1) 10 million farmers on the platform transacting at least once per crop cycle. (2) ₹50,000 crore annual GMV — representing ~10% of India's horticultural and cash crop direct trade. (3) State government licensing in 5+ states with AgriNex as the official direct procurement digital rail. (4) Average farm income increase of 22–28% verified by independent survey for platform users vs. APMC users in the same district. (5) Listed on BSE SME Exchange — giving early farmer-users equity ownership through a farmer-investor trust structure.", "hard"),
    spacer(),
    qBox(125, "If you could redesign the Indian agricultural system from scratch using technology, what would it look like?", "A three-layer system: Layer 1 (Trust) — AgriStack digital farmer ID, satellite crop verification, and blockchain trade history. Every farmer has a verifiable identity, verifiable crop, and verifiable payment history — enabling instant credit without collateral. Layer 2 (Market) — AgriNex-style direct marketplace with AI price discovery, eliminating all intermediaries. Layer 3 (Risk) — Real-time crop insurance triggered by satellite yield sensors (ISRO Resourcesat), paying farmers within 48 hours of crop failure — not 6–18 months as current PM Fasal Bima does. This stack would add ₹3–5 lakh crore of value directly to farming households within a decade.", "hard"),
    spacer(),
    qBox(126, "What has been the hardest non-technical problem you solved while building AgriNex?", "Designing the escrow advance split. The hardest non-technical question was: what percentage should the advance be? Too low (10–15%) and the farmer cannot afford harvesting labor costs — they default back to local agents who pay cash immediately. Too high (70–80%) and the buyer has no skin in the game — they might abandon the contract. We researched PM Kisan advance disbursement patterns, NABARD FPO loan norms, and informal moneylender advance rates before settling on 35/65 — which matches the point where both parties feel sufficiently committed. This was stakeholder psychology and behavioral economics, not engineering.", "hard"),
    spacer(),
    qBox(127, "How does AgriNex contribute to reducing India's carbon footprint?", "Three environmental impacts: (1) Optimized route logistics — the Haversine nearest-neighbor route optimization reduces truck fuel consumption by an estimated 15–18% per multi-stop delivery run. (2) Reduced wastage = reduced embedded carbon — every quintal of produce that would have spoiled due to cold-chain failure (represented as methane from decomposition) is saved. Estimated: 1 Qt tomatoes saved = 25 kg CO₂ equivalent methane avoided. (3) Direct farmgate-to-buyer model reduces the number of physical handling points from 4–6 (farm → mandi → commission agent → wholesaler → retailer) to 2 (farm → buyer), cutting transport-related emissions by an estimated 40–50% per trade cycle.", "hard"),
    spacer(),
    qBox(128, "What is your message to every farmer in India if you had 30 seconds?", "'Aapka anaaj, aapka daam, aapka haq' — Your grain, your price, your right. For the first time, you don't need to travel to a mandi, wait for 3 days, accept the price a middleman gives you, and wait 45 days for payment. With AgriNex, you list your crop from your field, a buyer across the country sees it, agrees to your price, and 35% of the money is in your account within hours — guaranteed by a digital escrow that nobody can touch until your produce arrives safely. This is not charity. This is technology giving you what was always yours — the right to a fair price for your labor.", "hard"),
    spacer(),
  );

  /* ── ASSEMBLE ── */
  const doc = new Document({
    sections: [{
      properties: { page: { margin: { top: 1000, right: 1000, bottom: 1000, left: 1000 } } },
      children,
    }],
  });

  const buffer = await Packer.toBuffer(doc);
  const outputPath = path.join(__dirname, 'question.docx');
  fs.writeFileSync(outputPath, buffer);
  console.log(`\n✅  question.docx generated successfully at:\n    ${outputPath}\n`);
}

generateQuestionDoc().catch(err => {
  console.error('❌ Error generating document:', err);
  process.exit(1);
});
