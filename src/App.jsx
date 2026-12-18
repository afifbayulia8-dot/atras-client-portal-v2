import { useEffect, useLayoutEffect, useRef, useState } from "react";

/* ------------------------------------------------------------------ */
/*  Styles (self-contained). Overrides the dark body from index.css so */
/*  the portal is bright; index.css itself needs no changes.           */
/* ------------------------------------------------------------------ */
const css = `
body{background:#f2f6ff;color:#0a1f5c}
::-webkit-scrollbar-track{background:#eaf0ff}
::-webkit-scrollbar-thumb{background:#b9ccf5}
::-webkit-scrollbar-thumb:hover{background:#1d4ed8}

@keyframes rise{from{opacity:0;transform:translateY(18px) scale(.985);filter:blur(5px)}to{opacity:1;transform:none;filter:blur(0)}}
@keyframes pageIn{from{opacity:0;transform:translateY(14px)}to{opacity:1;transform:none}}
@keyframes pop{from{opacity:0;transform:translateY(18px) scale(.94)}to{opacity:1;transform:none}}
@keyframes fade{from{opacity:0}to{opacity:1}}
@keyframes drop{from{opacity:0;transform:translateY(-12px) scale(.98)}to{opacity:1;transform:none}}
@keyframes drift{0%,100%{transform:translate3d(0,0,0) scale(1)}50%{transform:translate3d(46px,-30px,0) scale(1.16)}}
@keyframes ripple{to{transform:scale(1);opacity:0}}
@keyframes pulseRing{0%{box-shadow:0 0 0 0 rgba(37,99,235,.5)}100%{box-shadow:0 0 0 12px rgba(37,99,235,0)}}
@keyframes sheen{from{transform:translateX(-120%)}to{transform:translateX(220%)}}
@keyframes grow{from{transform:scaleY(0)}to{transform:scaleY(1)}}
@keyframes eq{0%,100%{transform:scaleY(.4)}50%{transform:scaleY(1)}}

.rise{animation:rise .7s cubic-bezier(.22,1,.36,1) backwards}
.page-in{animation:pageIn .5s cubic-bezier(.22,1,.36,1) backwards}
.pop{animation:pop .45s cubic-bezier(.22,1,.36,1) backwards}
.drop{animation:drop .45s cubic-bezier(.22,1,.36,1) backwards}
.pulse-ring{animation:pulseRing 1.8s ease-out infinite}
.grow{transform-origin:top;animation:grow .9s cubic-bezier(.22,1,.36,1) backwards}
.eq{transform-origin:bottom;animation:eq 1.6s ease-in-out infinite}
dialog::backdrop{animation:fade .35s both}
dialog{overscroll-behavior:contain}
.noscroll{scrollbar-width:none}
.noscroll::-webkit-scrollbar{display:none}

.glass{
  position:relative;
  background:linear-gradient(145deg,rgba(255,255,255,.88),rgba(255,255,255,.62));
  border:1px solid rgba(37,99,235,.12);
  -webkit-backdrop-filter:blur(18px) saturate(150%);
  backdrop-filter:blur(18px) saturate(150%);
  box-shadow:0 12px 36px -16px rgba(10,31,92,.28),inset 0 1px 0 #fff;
  transition:border-color .35s,transform .35s cubic-bezier(.22,1,.36,1),box-shadow .35s;
}
.glass::before{
  content:"";position:absolute;inset:0;border-radius:inherit;pointer-events:none;opacity:0;transition:opacity .35s;
  background:radial-gradient(340px circle at var(--mx,50%) var(--my,50%),rgba(59,130,246,.14),transparent 62%);
}
.glass:hover::before{opacity:1}
.lift:hover{transform:translateY(-4px);border-color:rgba(37,99,235,.35);box-shadow:0 24px 48px -18px rgba(29,78,216,.45),inset 0 1px 0 #fff}

button{position:relative;overflow:hidden}
button:active:not(:disabled){transform:scale(.97)}
.ripple{position:absolute;border-radius:9999px;background:currentColor;opacity:.25;transform:scale(0);animation:ripple .7s ease-out forwards;pointer-events:none}
.sheen::after{content:"";position:absolute;inset:0;pointer-events:none;transform:translateX(-120%);
  background:linear-gradient(100deg,transparent 30%,rgba(255,255,255,.45) 50%,transparent 70%)}
.sheen:hover::after{animation:sheen .9s ease}

@media (prefers-reduced-motion:reduce){
  *,*::before,*::after{animation-duration:.01ms!important;animation-iteration-count:1!important;transition-duration:.01ms!important}
}
`;

/* ------------------------------------------------------------------ */
/*  Icons                                                              */
/* ------------------------------------------------------------------ */
const strokes = {
  grid: "M3 3h7v7H3zM14 3h7v7h-7zM3 14h7v7H3zM14 14h7v7h-7z",
  building: "M4 21V5l8-2v18M12 9h8v12M7 9h2M7 13h2M7 17h2M15 13h2M15 17h2",
  layers: "m12 3 9 5-9 5-9-5zM3 13l9 5 9-5",
  flow: "M5 4h5v5H5zM14 15h5v5h-5zM7.5 9v6.5H14M14 7h5",
  flag: "M5 21V4m0 0h12l-2 4 2 4H5",
  box: "m12 3 9 5v8l-9 5-9-5V8zM3 8l9 5 9-5m-9 5v8",
  folder: "M3 7a2 2 0 0 1 2-2h4l2 2h8a2 2 0 0 1 2 2v9H3z",
  quote: "M13 3H6v18h12V8zM13 3v5h5m-9 4h6m-6 4h6",
  cart: "M3 4h2l2.4 11h10.2L20 7H6.2M9 20h.01M17 20h.01",
  receipt: "M6 3l2 1 2-1 2 1 2-1 2 1 2-1v18l-2-1-2 1-2-1-2 1-2-1-2 1zM9 9h6m-6 4h6",
  chat: "M20 11.5a7.5 7.5 0 0 1-7.5 7.5H4l1.6-3.4A7.5 7.5 0 1 1 20 11.5zM8 11h8m-8 4h5",
  bell: "M18 8a6 6 0 0 0-12 0c0 7-3 8-3 8h18s-3-1-3-8M10 20h4",
  plus: "M12 5v14M5 12h14",
  arrow: "M4 12h15m-6-6 6 6-6 6",
  back: "M20 12H5m6-6-6 6 6 6",
  chevron: "m9 6 6 6-6 6",
  check: "m5 12 4 4L19 6",
  download: "M12 3v12m-4-4 4 4 4-4M4 16v4h16v-4",
  close: "m6 6 12 12M6 18 18 6",
  menu: "M4 6h16M4 12h16M4 18h16",
  help: "M21 12a9 9 0 1 1-18 0 9 9 0 0 1 18 0zM9 9a3 3 0 1 1 4 3c-1 .4-1 1-1 2m0 3h.01",
  send: "m3 4 18 8-18 8 4-8zm4 8h14",
  search: "M16 10a6 6 0 1 1-12 0 6 6 0 0 1 12 0zm-1.5 4.5L21 21",
  trend: "m3 16 6-6 4 4 7-8m-6 0h6v6",
  calendar: "M4 6h16v14H4zM8 3v6m8-6v6M4 11h16",
  clock: "M21 12a9 9 0 1 1-18 0 9 9 0 0 1 18 0zM12 7v5l3 2",
  mail: "M3 6h18v12H3zM3 7l9 6 9-6",
  phone: "M5 4h4l2 5-2.5 1.5a11 11 0 0 0 5 5L15 13l5 2v4a2 2 0 0 1-2 2A16 16 0 0 1 3 6a2 2 0 0 1 2-2",
};
function Icon({ name, size = 19, className }) {
  return (
    <svg
      aria-hidden="true"
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.7"
      strokeLinecap="round"
      strokeLinejoin="round"
      className={className}
    >
      <path d={strokes[name]} />
    </svg>
  );
}

/* ------------------------------------------------------------------ */
/*  Helpers                                                            */
/* ------------------------------------------------------------------ */
const date = (days, opts = {}) => {
  const value = new Date();
  value.setDate(value.getDate() + days);
  return value.toLocaleDateString("en-US", { month: "short", day: "numeric", ...opts });
};
const dateFull = (days) => date(days, { year: "numeric" });
const dateWeekday = (days) => date(days, { weekday: "short" });
const rel = (days) => (days === 0 ? "Today" : days > 0 ? `in ${days} day${days === 1 ? "" : "s"}` : `${-days} day${days === -1 ? "" : "s"} ago`);
const idr = new Intl.NumberFormat("id-ID", { style: "currency", currency: "IDR", maximumFractionDigits: 0 });
const money = (n) => (n == null ? "To be quoted" : idr.format(n).replace(/\u00a0/g, " "));

const stagger = (i, step = 60) => ({ animationDelay: `${Math.min(i, 12) * step}ms` });
const ink = "text-[#0a1f5c]";
const muted = "text-slate-500";
const tint = "bg-blue-50 text-[#0a2a80] ring-1 ring-inset ring-blue-200/70";
const card = "glass rounded-2xl";
const button = "inline-flex min-h-11 items-center justify-center gap-2 rounded-xl px-4 font-semibold transition-all duration-300";
const primary = `${button} sheen bg-linear-to-r from-[#0a1f5c] to-[#1d4ed8] text-white shadow-[0_10px_26px_-10px_rgba(10,31,92,.8)] hover:-translate-y-0.5 hover:shadow-[0_16px_32px_-10px_rgba(29,78,216,.75)]`;
const secondary = `${button} border border-blue-200 bg-white text-[#0a1f5c] hover:border-blue-400 hover:bg-blue-50`;
const textButton = "group inline-flex min-h-11 items-center gap-2 rounded-md px-1 font-semibold text-[#1d4ed8] transition hover:text-[#0a1f5c]";
const fields =
  "min-h-11 w-full rounded-xl border border-blue-200 bg-white px-3 py-2.5 text-[#0a1f5c] placeholder:text-slate-400 outline-none transition focus:border-[#1d4ed8] focus:shadow-[0_0_0_4px_rgba(37,99,235,.14)]";

/* ------------------------------------------------------------------ */
/*  Data (sample)                                                      */
/* ------------------------------------------------------------------ */
const provider = "PT. Atras Teknologi Inovatif";
const client = {
  name: "Believe Music Indonesia",
  industry: "Music distribution & digital services",
  address: "Jakarta Selatan, DKI Jakarta, Indonesia",
  since: "2025",
  website: "believe-music.example",
  contract: "Master services agreement · 24 months",
  billingEmail: "finance@believe-music.example",
  terms: "Net 14 days",
  currency: "Indonesian Rupiah (IDR)",
  contacts: [
    { name: "Rina Wijaya", initials: "RW", role: "IT Manager · Primary contact", email: "rina.wijaya@believe-music.example", phone: "+62 812 0000 1101" },
    { name: "Dimas Aryo", initials: "DA", role: "Finance Manager", email: "dimas.aryo@believe-music.example", phone: "+62 812 0000 1102" },
  ],
};
const team = {
  olivia: { name: "Olivia Chen", initials: "OC", role: "Project Manager", email: "olivia@atras.example", phone: "+62 21 5000 1001" },
  rizky: { name: "Rizky Pratama", initials: "RP", role: "Technical Lead", email: "rizky@atras.example", phone: "+62 21 5000 1002" },
  bagas: { name: "Bagas Santoso", initials: "BS", role: "Solutions Engineer", email: "bagas@atras.example", phone: "+62 21 5000 1003" },
  maya: { name: "Maya Putri", initials: "MP", role: "Finance & Billing", email: "maya@atras.example", phone: "+62 21 5000 1004" },
};

const ITEM_STATUS = ["Awaiting approval", "Ordered", "In production", "Shipped", "Delivered"];
const ITEM_STEPS = ["Ordered", "In production", "Shipped", "Delivered"];
const item = (id, title, detail, stage, day, window) => ({ id, title, detail, stage, status: ITEM_STATUS[stage], day, window });

const initialProjects = [
  {
    id: "PRJ-024",
    name: "Cloud Infrastructure Migration",
    summary: "Move the catalogue, ingestion and reporting workloads to a managed cloud environment.",
    status: "In progress",
    start: -60,
    end: 35,
    pic: team.olivia,
    crew: [team.rizky, team.maya],
    phases: [
      { title: "Discovery & infrastructure audit", text: "Inventory workloads, map dependencies, and confirm migration scope.", start: -60, end: -42, progress: 100, weight: 20, tasks: [["Workload inventory", 1], ["Dependency mapping", 1], ["Scope confirmation", 1]] },
      { title: "Architecture & design approval", text: "Review the target environment and approve the rollout plan.", start: -41, end: -21, progress: 100, weight: 30, tasks: [["Target architecture", 1], ["Security review", 1], ["Rollout plan sign-off", 1]] },
      { title: "Implementation & migration", text: "Provision the new environment and migrate workloads in batches.", start: -20, end: 12, progress: 45, weight: 40, tasks: [["Provision cloud environment", 1], ["Migrate catalogue storage", 1], ["Migrate ingestion pipeline", 0], ["Migrate reporting database", 0]] },
      { title: "Validation & go-live", text: "Complete acceptance testing, switch traffic, and hand off to operations.", start: 13, end: 35, progress: 0, weight: 10, tasks: [["User acceptance testing", 0], ["Traffic switch-over", 0], ["Handover to operations", 0]] },
    ],
    milestones: [
      { title: "Project kick-off meeting", day: -58 },
      { title: "Infrastructure inventory signed off", day: -42 },
      { title: "Solution design approved", day: -21 },
      { title: "Staging environment ready", day: -5 },
      { title: "First migration batch complete", day: 12 },
      { title: "User acceptance testing", day: 28 },
      { title: "Go-live", day: 35 },
    ],
    items: [
      item("IT-001", "Edge gateway appliances", "Network hardware · Qty 2", 2, 10, "09:00–12:00"),
      item("IT-002", "Private connectivity circuit", "Network services · Qty 1", 1, 14, "13:00–17:00"),
      item("IT-003", "Cloud compute reservations", "Infrastructure · Qty 2", 4, -3, "Delivered 10:30"),
      item("IT-004", "10 GbE transceivers", "Network hardware · Qty 4", 1, 8, "09:00–12:00"),
      item("IT-005", "Monitoring licenses", "Software · 6 seats", 0, 20, "Digital delivery"),
      item("IT-006", "Object storage subscription", "Cloud services · Qty 1", 4, -4, "Delivered 14:00"),
      item("IT-007", "Backup gateway appliance", "Backup infrastructure · Qty 1", 2, 16, "13:00–16:00"),
      item("IT-008", "Test environment licenses", "Software · 3 seats", 1, 19, "Digital delivery"),
    ],
    documents: [
      { id: "DOC-008", title: "Weekly progress report · Week 12", detail: "Report · Weekly", status: "Current", day: -1 },
      { id: "DOC-007", title: "Updated migration runbook", detail: "Operations · Revision 02", status: "Current", day: -1 },
      { id: "DOC-006", title: "Acceptance test plan", detail: "Quality assurance · Revision 01", status: "Current", day: -4 },
      { id: "DOC-005", title: "Cloud architecture diagram", detail: "Architecture · Revision 01", status: "Current", day: -7 },
      { id: "DOC-004", title: "Monthly status report · November", detail: "Report · Monthly", status: "Approved", day: -18 },
      { id: "DOC-003", title: "Solution design", detail: "Architecture · Revision 02", status: "Approved", day: -21 },
      { id: "DOC-002", title: "Infrastructure inventory", detail: "Discovery · Revision 01", status: "Current", day: -42 },
      { id: "DOC-001", title: "Project brief", detail: "Project scope · Revision 01", status: "Approved", day: -58 },
    ],
    quotations: [
      { id: "QT-024-03", title: "Extended monitoring coverage", detail: "30 days of post-launch monitoring · valid 30 days", status: "Sent", day: -5, amount: 24000000 },
      { id: "QT-024-02", title: "Infrastructure & licensing", detail: "Cloud services and network hardware · valid 30 days", status: "Approved", day: -44, amount: 96500000 },
      { id: "QT-024-01", title: "Migration professional services", detail: "Audit, design, migration and go-live support", status: "Approved", day: -62, amount: 185000000 },
    ],
    orders: [
      { id: "PO-BM-0121", title: "Infrastructure & licensing", detail: "Based on QT-024-02", status: "Confirmed", day: -40, amount: 96500000 },
      { id: "PO-BM-0117", title: "Migration professional services", detail: "Based on QT-024-01", status: "Confirmed", day: -59, amount: 185000000 },
    ],
    invoices: [
      { id: "INV-024-003", title: "Infrastructure procurement", detail: "Cloud services and network hardware", status: "Due", day: 7, amount: 96500000 },
      { id: "INV-024-002", title: "Solution architecture milestone", detail: "Technical design services", status: "Paid", day: -12, amount: 42000000 },
      { id: "INV-024-001", title: "Project retainer (30%)", detail: "Project initiation", status: "Paid", day: -41, amount: 55500000 },
    ],
    comments: [
      { author: "Rina Wijaya", initials: "RW", side: "client", text: "The staging environment is ready for review. Can your team confirm which workflows we should include in the first test pass?", day: -4 },
      { author: "Olivia Chen", initials: "OC", side: "atras", text: "Thanks, Rina. Let’s start with artist sign-in and scheduled royalty reporting. Those are the priorities for go-live.", day: -3 },
    ],
  },
  {
    id: "PRJ-031",
    name: "Artist Royalty Portal",
    summary: "A web portal where artists and labels can view streaming royalties and download statements.",
    status: "In progress",
    start: -30,
    end: 90,
    pic: team.bagas,
    crew: [team.olivia, team.maya],
    phases: [
      { title: "Requirements & scoping", text: "Workshops with finance and label teams to define reports.", start: -30, end: -15, progress: 100, weight: 15, tasks: [["Stakeholder workshops", 1], ["Requirements specification", 1]] },
      { title: "UX & interface design", text: "Wireframes and clickable prototype for artist and admin views.", start: -14, end: 12, progress: 60, weight: 25, tasks: [["Wireframes", 1], ["Prototype review", 0], ["Final UI design", 0]] },
      { title: "Development", text: "Build the portal, statement engine and data integrations.", start: 13, end: 65, progress: 0, weight: 45, tasks: [["Authentication & roles", 0], ["Statement engine", 0], ["Data integrations", 0]] },
      { title: "Testing & launch", text: "Security testing, user training and production launch.", start: 66, end: 90, progress: 0, weight: 15, tasks: [["Security testing", 0], ["User training", 0], ["Launch", 0]] },
    ],
    milestones: [
      { title: "Requirements signed off", day: -15 },
      { title: "Wireframes delivered", day: -3 },
      { title: "Design approval", day: 12 },
      { title: "Beta release", day: 60 },
      { title: "Public launch", day: 90 },
    ],
    items: [
      item("IT-101", "Design tool licenses", "Software · 5 seats", 4, -10, "Digital delivery"),
      item("IT-102", "Staging server", "Cloud services · Qty 1", 1, 18, "Digital delivery"),
      item("IT-103", "Penetration test voucher", "Security services · Qty 1", 0, 70, "Scheduled with vendor"),
    ],
    documents: [
      { id: "DOC-103", title: "Weekly progress report · Week 4", detail: "Report · Weekly", status: "Current", day: -2 },
      { id: "DOC-102", title: "UX wireframes v1", detail: "Design · Revision 01", status: "Current", day: -3 },
      { id: "DOC-101", title: "Requirements specification", detail: "Project scope · Revision 02", status: "Approved", day: -15 },
    ],
    quotations: [{ id: "QT-031-01", title: "Royalty portal design & build", detail: "Design, development and launch support", status: "Approved", day: -34, amount: 240000000 }],
    orders: [{ id: "PO-BM-0130", title: "Royalty portal design & build", detail: "Based on QT-031-01", status: "Confirmed", day: -31, amount: 240000000 }],
    invoices: [
      { id: "INV-031-002", title: "Design phase milestone", detail: "UX & interface design", status: "Due", day: 14, amount: 48000000 },
      { id: "INV-031-001", title: "Project retainer (30%)", detail: "Project initiation", status: "Paid", day: -29, amount: 72000000 },
    ],
    comments: [
      { author: "Bagas Santoso", initials: "BS", side: "atras", text: "Wireframes v1 are uploaded under Documents. Could you share feedback on the statement download flow by next week?", day: -3 },
    ],
  },
  {
    id: "PRJ-018",
    name: "Office Network & Security Upgrade",
    summary: "New office network, firewall and endpoint protection for the Jakarta office.",
    status: "Completed",
    start: -150,
    end: -45,
    pic: team.rizky,
    crew: [team.maya],
    phases: [
      { title: "Assessment", text: "Review the existing network and security posture.", start: -150, end: -130, progress: 100, weight: 20, tasks: [["Site survey", 1], ["Risk assessment", 1]] },
      { title: "Procurement & staging", text: "Order equipment and pre-configure devices.", start: -129, end: -95, progress: 100, weight: 30, tasks: [["Equipment ordered", 1], ["Pre-configuration", 1]] },
      { title: "Installation & cut-over", text: "Install on site and switch users to the new network.", start: -94, end: -60, progress: 100, weight: 40, tasks: [["On-site installation", 1], ["User cut-over", 1]] },
      { title: "Handover", text: "Documentation, training and sign-off.", start: -59, end: -45, progress: 100, weight: 10, tasks: [["Documentation", 1], ["Training & sign-off", 1]] },
    ],
    milestones: [
      { title: "Assessment complete", day: -130 },
      { title: "Equipment delivered", day: -96 },
      { title: "Network cut-over", day: -62 },
      { title: "Final handover", day: -45 },
    ],
    items: [
      item("IT-201", "Office firewall", "Network security · Qty 2", 4, -98, "Delivered 11:00"),
      item("IT-202", "Managed switches", "Network hardware · Qty 6", 4, -97, "Delivered 15:30"),
      item("IT-203", "Endpoint protection", "Software · 60 seats", 4, -90, "Digital delivery"),
    ],
    documents: [
      { id: "DOC-202", title: "Final handover report", detail: "Report · Final", status: "Approved", day: -45 },
      { id: "DOC-201", title: "Network design", detail: "Architecture · Revision 01", status: "Approved", day: -120 },
    ],
    quotations: [{ id: "QT-018-01", title: "Network & security upgrade", detail: "Equipment, installation and training", status: "Approved", day: -152, amount: 128000000 }],
    orders: [{ id: "PO-BM-0098", title: "Network & security upgrade", detail: "Based on QT-018-01", status: "Fulfilled", day: -148, amount: 128000000 }],
    invoices: [
      { id: "INV-018-002", title: "Final invoice", detail: "Installation and handover", status: "Paid", day: -40, amount: 89600000 },
      { id: "INV-018-001", title: "Equipment & retainer", detail: "Project initiation and equipment", status: "Paid", day: -140, amount: 38400000 },
    ],
    comments: [
      { author: "Rizky Pratama", initials: "RP", side: "atras", text: "Handover is complete. Thank you for the smooth cut-over. Reach out here anytime if you need support.", day: -44 },
    ],
  },
];

const initialActivity = [
  { icon: "folder", title: "Weekly progress report uploaded", detail: "Cloud Infrastructure Migration", day: -1, project: "PRJ-024", tab: "Documents" },
  { icon: "box", title: "Edge gateways in production", detail: "Cloud Infrastructure Migration", day: -2, project: "PRJ-024", tab: "Indent Items" },
  { icon: "receipt", title: "Invoice INV-024-003 issued", detail: "Cloud Infrastructure Migration", day: -3, project: "PRJ-024", tab: "Invoice" },
  { icon: "chat", title: "New comment from Bagas", detail: "Artist Royalty Portal", day: -3, project: "PRJ-031", tab: "Comments" },
  { icon: "quote", title: "Royalty portal quotation approved", detail: "Artist Royalty Portal", day: -34, project: "PRJ-031", tab: "Quotation" },
];

const TABS = [
  ["Summary", "grid"],
  ["Workflow", "flow"],
  ["Milestones", "flag"],
  ["Indent Items", "box"],
  ["Documents", "folder"],
  ["Quotation", "quote"],
  ["Purchase Order", "cart"],
  ["Invoice", "receipt"],
  ["Comments", "chat"],
];
const NAV = [
  ["overview", "Overview", "grid"],
  ["client", "Client Information", "building"],
  ["projects", "Projects", "layers"],
];
const viewText = {
  overview: ["Overview", "Here’s where your projects stand today."],
  client: ["Client information", `Your company details and the ${provider} team looking after you.`],
  projects: ["Projects", "Open a project to see its documents, orders, invoices and schedule."],
};

const progressOf = (p) => Math.round(p.phases.reduce((t, s) => t + (s.weight * s.progress) / 100, 0));
const dueTotal = (p) => p.invoices.filter((i) => i.status === "Due" || i.status === "Overdue").reduce((s, i) => s + (i.amount ?? 0), 0);

/* ------------------------------------------------------------------ */
/*  Small pieces                                                       */
/* ------------------------------------------------------------------ */
function useMounted() {
  const [on, setOn] = useState(false);
  useEffect(() => {
    const id = requestAnimationFrame(() => setOn(true));
    return () => cancelAnimationFrame(id);
  }, []);
  return on;
}

function Count({ value, format = (n) => String(Math.round(n)) }) {
  const [n, setN] = useState(0);
  useEffect(() => {
    let raf;
    const start = performance.now();
    const tick = (t) => {
      const p = Math.min((t - start) / 1000, 1);
      setN(value * (1 - Math.pow(1 - p, 3)));
      if (p < 1) raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [value]);
  return <>{format(n)}</>;
}

function Badge({ children }) {
  const tone = ["In progress", "In production", "Shipped", "Next"].includes(children)
    ? "bg-[#0a1f5c] text-white ring-[#0a1f5c]"
    : ["Due", "Overdue", "Awaiting approval"].includes(children)
      ? "bg-amber-50 text-amber-800 ring-amber-300/70"
      : ["Completed", "Paid", "Approved", "Delivered", "Current", "Confirmed", "Fulfilled", "Done"].includes(children)
        ? "bg-blue-50 text-blue-800 ring-blue-200"
        : ["Sent", "Requested", "Ordered", "Issued"].includes(children)
          ? "bg-sky-100 text-sky-900 ring-sky-300/70"
          : "bg-slate-100 text-slate-600 ring-slate-200";
  return <span className={`inline-flex rounded-full px-2.5 py-1 text-xs font-semibold whitespace-nowrap ring-1 ring-inset ${tone}`}>{children}</span>;
}

function Avatar({ initials, size = "size-10", side = "atras" }) {
  return (
    <span
      className={`grid ${size} shrink-0 place-items-center rounded-full text-sm font-bold ${
        side === "atras" ? "bg-linear-to-br from-[#0a1f5c] to-[#2563eb] text-white shadow-[0_6px_14px_-6px_rgba(10,31,92,.7)]" : "bg-blue-50 text-[#0a2a80] ring-1 ring-blue-200"
      }`}
    >
      {initials}
    </span>
  );
}

function Bar({ value, h = "h-2" }) {
  const on = useMounted();
  return (
    <div className={`${h} w-full overflow-hidden rounded-full bg-blue-100`}>
      <div
        className="h-full rounded-full bg-linear-to-r from-[#0a1f5c] to-[#3b82f6]"
        style={{ width: `${on ? value : 0}%`, transition: "width 1.3s cubic-bezier(.22,1,.36,1)" }}
      />
    </div>
  );
}

function Steps({ filled }) {
  const on = useMounted();
  return (
    <div className="flex gap-1.5" role="img" aria-label={`${filled} of 4 delivery steps complete`}>
      {ITEM_STEPS.map((s, i) => (
        <span
          key={s}
          className={`h-1.5 flex-1 rounded-full transition-colors duration-700 ${on && i < filled ? "bg-[#1d4ed8]" : "bg-blue-100"}`}
          style={{ transitionDelay: `${i * 120}ms` }}
        />
      ))}
    </div>
  );
}

function AtrasLogo() {
  return (
    <div className="group flex items-center gap-3">
      <span className="grid size-11 shrink-0 place-items-center rounded-xl bg-white shadow-[0_8px_22px_-6px_rgba(125,180,255,.7)] transition-transform duration-500 group-hover:-rotate-6 group-hover:scale-105">
        <svg viewBox="0 0 32 32" width="26" height="26" fill="none" stroke="#0a1f5c" strokeWidth="2.6" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
          <path d="M5 26 16 6l11 20" />
          <path d="M10.5 19.5h11" />
          <circle cx="16" cy="6" r="2.4" fill="#2563eb" stroke="none" />
        </svg>
      </span>
      <div>
        <p className="text-xl leading-none font-extrabold tracking-[.3em] text-white">ATRAS</p>
        <p className="mt-1.5 text-[11px] tracking-[.12em] text-sky-200/80 uppercase">Teknologi Inovatif</p>
      </div>
    </div>
  );
}

function Equalizer() {
  return (
    <div aria-hidden="true" className="pointer-events-none absolute right-4 bottom-0 -z-10 flex h-44 items-end gap-2 opacity-60 sm:right-8">
      {Array.from({ length: 20 }).map((_, i) => (
        <span
          key={i}
          className="eq w-2 rounded-t-full bg-linear-to-t from-sky-300/5 to-sky-200/80"
          style={{ height: `${35 + ((i * 37) % 60)}%`, animationDelay: `${i * -0.17}s`, animationDuration: `${1.3 + ((i * 13) % 9) / 10}s` }}
        />
      ))}
    </div>
  );
}

function ProgressRing({ value }) {
  const on = useMounted();
  const r = 46;
  const c = 2 * Math.PI * r;
  return (
    <div className="relative grid size-[120px] shrink-0 place-items-center">
      <svg viewBox="0 0 110 110" className="absolute inset-0 -rotate-90" aria-hidden="true">
        <defs>
          <linearGradient id="ring" x1="0" y1="0" x2="1" y2="1">
            <stop stopColor="#ffffff" />
            <stop offset="1" stopColor="#7dd3fc" />
          </linearGradient>
        </defs>
        <circle cx="55" cy="55" r={r} fill="none" stroke="rgba(255,255,255,.2)" strokeWidth="8" />
        <circle
          cx="55" cy="55" r={r} fill="none" stroke="url(#ring)" strokeWidth="8" strokeLinecap="round"
          strokeDasharray={c} strokeDashoffset={on ? c * (1 - value / 100) : c}
          style={{ transition: "stroke-dashoffset 1.8s cubic-bezier(.22,1,.36,1)" }}
        />
      </svg>
      <span className="text-3xl font-bold tracking-tight text-white">
        <Count value={value} format={(n) => `${Math.round(n)}%`} />
      </span>
    </div>
  );
}

function PanelHead({ title, detail, action }) {
  return (
    <div className="flex flex-wrap items-start justify-between gap-x-4 gap-y-1">
      <div>
        <h2 className={`text-lg font-bold tracking-tight ${ink}`}>{title}</h2>
        {detail && <p className={`mt-1 ${muted}`}>{detail}</p>}
      </div>
      {action}
    </div>
  );
}

function Field({ label, value }) {
  return (
    <div className="py-2.5">
      <dt className="text-xs font-semibold tracking-wider text-slate-400 uppercase">{label}</dt>
      <dd className={`mt-0.5 font-semibold ${ink} [overflow-wrap:anywhere]`}>{value}</dd>
    </div>
  );
}

function PersonCard({ person, side = "atras", note }) {
  return (
    <div className="flex items-start gap-3">
      <Avatar initials={person.initials} size="size-11" side={side} />
      <div className="min-w-0">
        <p className={`font-bold ${ink}`}>{person.name}</p>
        <p className={muted}>{note ?? person.role}</p>
        <p className="mt-1.5 flex flex-wrap gap-x-4 gap-y-1 text-sm text-[#1d4ed8]">
          <a className="inline-flex items-center gap-1.5 hover:underline [overflow-wrap:anywhere]" href={`mailto:${person.email}`}>
            <Icon name="mail" size={14} /> {person.email}
          </a>
          <span className="inline-flex items-center gap-1.5 text-slate-500">
            <Icon name="phone" size={14} /> {person.phone}
          </span>
        </p>
      </div>
    </div>
  );
}

/* ------------------------------------------------------------------ */
/*  Lists                                                              */
/* ------------------------------------------------------------------ */
const dateHead = { "Indent Items": "Arrival", Documents: "Updated", Quotation: "Issued", "Purchase Order": "Issued", Invoice: "Due date" };
const tabIcon = Object.fromEntries(TABS);
const dateLabel = (kind, e) =>
  kind === "Indent Items" ? (e.stage === 4 ? "Arrived" : "Estimated arrival") : kind === "Invoice" ? (e.status === "Paid" ? "Paid on" : "Due on") : kind === "Documents" ? "Updated" : "Issued";

function Records({ records, kind, onOpen, empty, action }) {
  const [query, setQuery] = useState("");
  const [filter, setFilter] = useState("All statuses");
  const amounts = records.some((r) => "amount" in r);
  const visible = records.filter(
    (r) => `${r.title} ${r.id} ${r.detail}`.toLowerCase().includes(query.trim().toLowerCase()) && (filter === "All statuses" || r.status === filter),
  );
  const cols = amounts
    ? "sm:grid-cols-[minmax(0,1fr)_130px_120px_140px_24px]"
    : "sm:grid-cols-[minmax(0,1fr)_130px_170px_24px]";
  return (
    <section className={`${card} overflow-hidden`}>
      <div className="flex flex-wrap items-center gap-3 border-b border-blue-100 p-4 sm:p-5">
        <label className="relative min-w-0 flex-1 sm:max-w-80">
          <Icon name="search" size={17} className="pointer-events-none absolute left-3 top-3.5 text-slate-400" />
          <span className="sr-only">Search {kind.toLowerCase()}</span>
          <input className={`${fields} pl-10`} value={query} onChange={(e) => setQuery(e.target.value)} placeholder="Search…" />
        </label>
        <select aria-label="Filter by status" className={`${fields} w-auto max-w-full`} value={filter} onChange={(e) => setFilter(e.target.value)}>
          <option>All statuses</option>
          {[...new Set(records.map((r) => r.status))].map((s) => (
            <option key={s}>{s}</option>
          ))}
        </select>
        {action && <div className="ml-auto">{action}</div>}
      </div>
      <div className={`hidden gap-4 border-b border-blue-100 bg-blue-50/60 px-5 py-3 text-xs font-semibold tracking-wider text-slate-500 uppercase sm:grid ${cols}`}>
        <span>Name</span>
        <span>Status</span>
        <span>{dateHead[kind]}</span>
        {amounts && <span>Amount</span>}
        <span className="sr-only">Open</span>
      </div>
      {visible.length ? (
        <ul className="divide-y divide-blue-100">
          {visible.map((r, i) => (
            <li key={r.id} className="rise" style={stagger(i, 45)}>
              <button
                className={`group grid min-h-16 w-full grid-cols-[minmax(0,1fr)_auto] items-center gap-x-3 gap-y-2 px-4 py-3 text-left transition hover:bg-blue-50/70 sm:gap-4 sm:px-5 ${cols}`}
                onClick={() => onOpen({ ...r, kind })}
              >
                <span className="flex min-w-0 items-start gap-3">
                  <span className={`hidden size-9 shrink-0 place-items-center rounded-lg transition-transform duration-300 group-hover:scale-110 group-hover:-rotate-6 min-[380px]:grid ${tint}`}>
                    <Icon name={tabIcon[kind]} size={17} />
                  </span>
                  <span className="min-w-0 flex-1 [overflow-wrap:anywhere]">
                    <strong className={`block ${ink}`}>{r.title}</strong>
                    <span className={muted}>
                      {r.id} · {r.detail}
                    </span>
                    {kind === "Indent Items" && (
                      <span className="mt-2 block max-w-56">
                        <Steps filled={r.stage} />
                      </span>
                    )}
                    <span className={`mt-1 block text-sm sm:hidden ${muted}`}>
                      {dateFull(r.day)}
                      {r.window ? ` · ${r.window}` : ""}
                      {"amount" in r ? ` · ${money(r.amount)}` : ""}
                    </span>
                  </span>
                </span>
                <span>
                  <Badge>{r.status}</Badge>
                </span>
                <span className="hidden sm:block">
                  <span className={`block font-semibold ${ink}`}>{dateFull(r.day)}</span>
                  <span className={`block text-sm ${muted}`}>{r.window ?? rel(r.day)}</span>
                </span>
                {amounts && <span className={`hidden font-semibold sm:block ${ink}`}>{money(r.amount)}</span>}
                <Icon name="chevron" size={17} className="hidden justify-self-end text-slate-400 transition-transform group-hover:translate-x-1 group-hover:text-[#0a1f5c] sm:block" />
              </button>
            </li>
          ))}
        </ul>
      ) : (
        <p className={`p-8 text-center ${muted}`}>{records.length ? "No records match your search or filter." : empty}</p>
      )}
    </section>
  );
}

function Modal({ title, children, onClose }) {
  const ref = useRef(null);
  useEffect(() => {
    const dialog = ref.current;
    const previous = document.activeElement;
    dialog?.showModal();
    return () => {
      dialog?.close();
      if (previous instanceof HTMLElement && previous.isConnected) previous.focus();
    };
  }, []);
  return (
    <dialog
      ref={ref}
      aria-label={title}
      onCancel={(e) => {
        e.preventDefault();
        onClose();
      }}
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
      className="pop fixed inset-0 m-auto w-[calc(100%-2rem)] max-w-lg overflow-auto rounded-3xl border border-blue-100 bg-white/95 p-0 text-[#0a1f5c] shadow-[0_30px_90px_-20px_rgba(10,31,92,.5)] backdrop-blur-2xl backdrop:bg-[#0a1f5c]/40 backdrop:backdrop-blur-sm"
    >
      <div className="p-5 sm:p-6">
        <div className="mb-4 flex items-center justify-between gap-3">
          <h2 className="text-xl font-bold tracking-tight">{title}</h2>
          <button aria-label="Close dialog" className="grid size-11 shrink-0 place-items-center rounded-xl text-slate-500 transition hover:rotate-90 hover:bg-blue-50 hover:text-[#0a1f5c]" onClick={onClose}>
            <Icon name="close" />
          </button>
        </div>
        {children}
      </div>
    </dialog>
  );
}

function download(e, projectName) {
  const lines = [
    `${provider} — ${client.name}`,
    "Sample portal record",
    `Project: ${projectName}`,
    `${e.id}: ${e.title}`,
    e.detail,
    `Status: ${e.status}`,
    `${dateLabel(e.kind, e)}: ${dateFull(e.day)}`,
    ...("amount" in e ? [`Amount: ${money(e.amount)}`] : []),
  ];
  const url = URL.createObjectURL(new Blob([lines.join("\n")], { type: "text/plain" }));
  const a = document.createElement("a");
  a.href = url;
  a.download = `${e.id.toLowerCase()}-sample.txt`;
  a.click();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}

function Tabs({ active, onChange }) {
  const ref = useRef(null);
  const [bar, setBar] = useState({ left: 0, width: 0 });
  useLayoutEffect(() => {
    const box = ref.current;
    const el = box?.querySelector('[aria-selected="true"]');
    if (!el) return;
    setBar({ left: el.offsetLeft, width: el.offsetWidth });
    box.scrollTo({ left: Math.max(0, el.offsetLeft - 48), behavior: "smooth" });
  }, [active]);
  return (
    <div ref={ref} role="tablist" aria-label="Project sections" className="glass noscroll relative mb-5 flex gap-1 overflow-x-auto rounded-2xl p-1.5">
      <span
        aria-hidden="true"
        className="absolute inset-y-1.5 rounded-xl bg-linear-to-r from-[#0a1f5c] to-[#1d4ed8] shadow-[0_8px_20px_-8px_rgba(10,31,92,.8)]"
        style={{ left: bar.left, width: bar.width, transition: "left .5s cubic-bezier(.34,1.3,.64,1),width .5s cubic-bezier(.34,1.3,.64,1)" }}
      />
      {TABS.map(([name, icon]) => (
        <button
          key={name}
          role="tab"
          aria-selected={active === name}
          onClick={() => onChange(name)}
          className={`group relative z-10 flex min-h-11 shrink-0 items-center gap-2 rounded-xl px-3.5 font-semibold whitespace-nowrap transition-colors duration-300 ${active === name ? "text-white" : "text-slate-600 hover:text-[#0a1f5c]"}`}
        >
          <Icon name={icon} size={16} className="transition-transform duration-300 group-hover:scale-125" />
          {name}
        </button>
      ))}
    </div>
  );
}

/* ------------------------------------------------------------------ */
/*  Project tabs                                                       */
/* ------------------------------------------------------------------ */
function Summary({ p, openTab }) {
  const next = p.items.filter((i) => i.stage < 4).sort((a, b) => a.day - b.day)[0];
  const stats = [
    { label: "Progress", value: progressOf(p), format: (n) => `${Math.round(n)}%`, detail: `Phase ${Math.max(1, p.phases.findIndex((s) => s.progress < 100) + 1 || p.phases.length)} of ${p.phases.length}`, icon: "trend", tab: "Workflow" },
    { label: "Items delivered", value: p.items.filter((i) => i.stage === 4).length, format: (n) => `${Math.round(n)}/${p.items.length}`, detail: next ? `Next arrival ${date(next.day)}` : "All items delivered", icon: "box", tab: "Indent Items" },
    { label: "Documents", value: p.documents.length, detail: `Latest ${date(p.documents[0].day)}`, icon: "folder", tab: "Documents" },
    { label: "Outstanding", value: dueTotal(p), format: (n) => money(Math.round(n)), detail: `${p.invoices.filter((i) => i.status === "Due").length} invoice(s) due`, icon: "receipt", tab: "Invoice" },
  ];
  return (
    <div className="space-y-4">
      <div className="grid grid-cols-1 gap-3 min-[440px]:grid-cols-2 xl:grid-cols-4 xl:gap-4">
        {stats.map((s, i) => (
          <button key={s.label} onClick={() => openTab(s.tab)} style={stagger(i, 70)} className={`${card} lift rise group flex min-h-[108px] items-start justify-between gap-2 p-4 text-left`}>
            <div className="min-w-0">
              <p className="font-semibold text-slate-500">{s.label}</p>
              <p className={`mt-1 text-[26px] leading-tight font-bold tracking-tight ${ink}`}>
                <Count value={s.value} format={s.format} />
              </p>
              <p className={`mt-1 ${muted}`}>{s.detail}</p>
            </div>
            <span className={`grid size-10 shrink-0 place-items-center rounded-xl transition-all duration-300 group-hover:scale-110 group-hover:-rotate-6 ${tint}`}>
              <Icon name={s.icon} size={18} />
            </span>
          </button>
        ))}
      </div>
      <div className="grid gap-4 xl:grid-cols-[1.2fr_1fr]">
        <section className={`${card} rise p-5 sm:p-6`} style={stagger(3)}>
          <PanelHead title="Project details" />
          <p className="mt-2 text-slate-600">{p.summary}</p>
          <dl className="mt-3 grid gap-x-6 sm:grid-cols-2">
            <Field label="Project ID" value={p.id} />
            <Field label="Status" value={p.status} />
            <Field label="Start date" value={dateFull(p.start)} />
            <Field label={p.status === "Completed" ? "Completed" : "Target go-live"} value={dateFull(p.end)} />
            <Field label="Client" value={client.name} />
            <Field label="Provider" value={provider} />
          </dl>
        </section>
        <section className={`${card} rise p-5 sm:p-6`} style={stagger(4)}>
          <PanelHead title="Your Atras team" detail="Person in charge for this project." />
          <div className="mt-4 rounded-xl border border-blue-100 bg-blue-50/60 p-4">
            <PersonCard person={p.pic} note={`${p.pic.role} · PIC`} />
            <button className={`${primary} mt-4 w-full`} onClick={() => openTab("Comments")}>
              <Icon name="chat" size={17} /> Message {p.pic.name.split(" ")[0]}
            </button>
          </div>
          <ul className="mt-4 space-y-3">
            {p.crew.map((m) => (
              <li key={m.name} className="flex items-center gap-3">
                <Avatar initials={m.initials} size="size-9" />
                <div>
                  <p className={`font-semibold ${ink}`}>{m.name}</p>
                  <p className={muted}>{m.role}</p>
                </div>
              </li>
            ))}
          </ul>
        </section>
      </div>
    </div>
  );
}

function Workflow({ p }) {
  return (
    <section className={`${card} rise p-5 sm:p-6`}>
      <PanelHead title="Work flow & phases" detail="How the work moves from start to handover." />
      <ol className="mt-5">
        {p.phases.map((s, i) => {
          const done = s.progress === 100;
          const current = s.progress > 0 && !done;
          const last = i === p.phases.length - 1;
          return (
            <li key={s.title} className={`rise relative flex gap-4 ${last ? "" : "pb-6"}`} style={stagger(i + 1, 90)}>
              {!last && <span className={`grow absolute bottom-0 left-[15px] top-9 w-0.5 ${done ? "bg-linear-to-b from-[#1d4ed8] to-blue-300" : "bg-blue-100"}`} style={{ animationDelay: `${300 + i * 200}ms` }} />}
              <span className={`relative z-10 grid size-8 shrink-0 place-items-center rounded-full border-2 text-xs font-bold ${done ? "border-[#1d4ed8] bg-[#1d4ed8] text-white" : current ? "pulse-ring border-[#0a1f5c] bg-[#0a1f5c] text-white" : "border-blue-200 bg-white text-slate-400"}`}>
                {done ? <Icon name="check" size={16} /> : i + 1}
              </span>
              <div className="min-w-0 flex-1">
                <div className="flex flex-wrap items-start justify-between gap-2">
                  <div>
                    <h3 className={`font-bold ${ink}`}>{s.title}</h3>
                    <p className={muted}>{s.text}</p>
                    <p className="mt-1 text-sm text-slate-400">
                      {date(s.start)} – {dateFull(s.end)}
                    </p>
                  </div>
                  <Badge>{done ? "Completed" : current ? "In progress" : "Upcoming"}</Badge>
                </div>
                <div className="mt-3 max-w-md">
                  <Bar value={s.progress} h="h-1.5" />
                </div>
                <ul className="mt-3 grid gap-x-6 gap-y-1.5 sm:grid-cols-2">
                  {s.tasks.map(([t, d]) => (
                    <li key={t} className={`flex items-center gap-2 ${d ? "text-slate-700" : "text-slate-400"}`}>
                      <span className={`grid size-4.5 shrink-0 place-items-center rounded-full ${d ? "bg-[#1d4ed8] text-white" : "border border-blue-200"}`}>{d ? <Icon name="check" size={12} /> : null}</span>
                      {t}
                    </li>
                  ))}
                </ul>
              </div>
            </li>
          );
        })}
      </ol>
    </section>
  );
}

function Milestones({ p }) {
  const nextIndex = p.milestones.findIndex((m) => m.day > 0);
  return (
    <section className={`${card} rise p-5 sm:p-6`}>
      <PanelHead title="Project milestones" detail="Key dates agreed for this project." />
      <ol className="mt-4 divide-y divide-blue-100">
        {p.milestones.map((m, i) => {
          const status = m.day <= 0 ? "Done" : i === nextIndex ? "Next" : "Upcoming";
          return (
            <li key={m.title} className="rise flex items-center gap-4 py-3.5" style={stagger(i, 70)}>
              <span className={`grid size-11 shrink-0 place-items-center rounded-xl text-center leading-none ${status === "Done" ? tint : status === "Next" ? "bg-[#0a1f5c] text-white" : "bg-slate-100 text-slate-500"}`}>
                <span>
                  <span className="block text-[10px] font-bold uppercase">{date(m.day, { month: "short" })}</span>
                  <span className="block text-base font-extrabold">{date(m.day, { day: "numeric", month: undefined })}</span>
                </span>
              </span>
              <div className="min-w-0 flex-1">
                <p className={`font-bold ${ink}`}>{m.title}</p>
                <p className={muted}>
                  {dateWeekday(m.day)}, {dateFull(m.day)} · {rel(m.day)}
                </p>
              </div>
              <Badge>{status}</Badge>
            </li>
          );
        })}
      </ol>
    </section>
  );
}

function Comments({ p, onPost }) {
  const [text, setText] = useState("");
  return (
    <section className={`${card} rise p-5 sm:p-6`}>
      <PanelHead title="Project discussion" detail={`Talk with ${p.pic.name}, your ${p.pic.role.toLowerCase()} at Atras.`} />
      <ul className="mt-4 divide-y divide-blue-100">
        {p.comments.map((c, i) => (
          <li key={i} className="pop flex gap-3 py-4" style={stagger(i, 80)}>
            <Avatar initials={c.initials} side={c.side} />
            <div className="min-w-0">
              <p>
                <strong className={ink}>{c.author}</strong>{" "}
                <span className="ml-1 rounded-full bg-blue-50 px-2 py-0.5 text-xs font-semibold text-blue-800">{c.side === "atras" ? "Atras" : "You"}</span>
                <span className={`ml-2 ${muted}`}>{c.day === 0 ? "Today" : date(c.day)}</span>
              </p>
              <p className="mt-1 whitespace-pre-wrap text-slate-700 [overflow-wrap:anywhere]">{c.text}</p>
            </div>
          </li>
        ))}
      </ul>
      <form
        className="mt-4 border-t border-blue-100 pt-5"
        onSubmit={(e) => {
          e.preventDefault();
          if (!text.trim()) return;
          onPost(text.trim());
          setText("");
        }}
      >
        <label className={`mb-2 block font-semibold ${ink}`} htmlFor="comment">
          Add a comment
        </label>
        <textarea id="comment" className={`${fields} min-h-24`} value={text} maxLength={1500} onChange={(e) => setText(e.target.value)} required placeholder={`Write to ${p.pic.name.split(" ")[0]}…`} />
        <div className="mt-3 flex justify-end">
          <button className={`${primary} disabled:cursor-not-allowed disabled:opacity-40 disabled:shadow-none`} disabled={!text.trim()}>
            <Icon name="send" size={17} /> Post comment
          </button>
        </div>
      </form>
    </section>
  );
}

/* ------------------------------------------------------------------ */
/*  Pages                                                              */
/* ------------------------------------------------------------------ */
function OverviewPage({ projects, openProject, goProjects }) {
  const active = projects.filter((p) => p.status !== "Completed");
  const avg = Math.round(active.reduce((s, p) => s + progressOf(p), 0) / Math.max(active.length, 1));
  const arrivals = projects
    .flatMap((p) => p.items.filter((i) => i.stage < 4).map((i) => ({ ...i, project: p })))
    .sort((a, b) => a.day - b.day);
  const due = projects.reduce((s, p) => s + dueTotal(p), 0);
  const dueCount = projects.reduce((s, p) => s + p.invoices.filter((i) => i.status === "Due").length, 0);
  const openQuotes = projects.reduce((s, p) => s + p.quotations.filter((q) => q.status === "Sent" || q.status === "Requested").length, 0);
  const kpis = [
    { title: "Active projects", value: active.length, detail: `${projects.length} projects in total`, icon: "layers" },
    { title: "Items on the way", value: arrivals.length, detail: arrivals[0] ? `Next arrival ${date(arrivals[0].day)}` : "Nothing pending", icon: "box" },
    { title: "Open quotations", value: openQuotes, detail: "Waiting for a decision", icon: "quote" },
    { title: "Outstanding invoices", value: due, format: (n) => money(Math.round(n)), detail: `${dueCount} invoice${dueCount === 1 ? "" : "s"} due`, icon: "receipt" },
  ];
  return (
    <>
      <section className="rise relative isolate flex min-h-[230px] flex-wrap items-end justify-between gap-6 overflow-hidden rounded-3xl bg-linear-to-br from-[#0a1f5c] via-[#0f2f8f] to-[#2563eb] px-5 py-6 text-white shadow-[0_30px_70px_-30px_rgba(10,31,92,.8)] sm:px-7 sm:py-7 lg:px-8">
        <Equalizer />
        <div>
          <p className="mb-3 inline-flex items-center gap-2 rounded-full border border-white/25 bg-white/10 px-3 py-1 text-xs font-semibold backdrop-blur">
            <span className="size-1.5 animate-pulse rounded-full bg-sky-300" /> Client workspace
          </p>
          <h2 className="text-[clamp(1.8rem,4vw,2.8rem)] leading-tight font-extrabold tracking-[-.03em]">{client.name}</h2>
          <p className="mt-2 max-w-md text-[15px] text-blue-100">
            {active.length} active project{active.length === 1 ? "" : "s"} with {provider}.
          </p>
        </div>
        <div className="flex items-center gap-4 rounded-2xl border border-white/20 bg-white/10 p-4 backdrop-blur-md">
          <ProgressRing value={avg} />
          <div>
            <p className="font-semibold">Average progress</p>
            <p className="mt-1 text-blue-100">Across active projects</p>
          </div>
        </div>
      </section>

      <div className="my-5 grid grid-cols-1 gap-3 min-[440px]:grid-cols-2 xl:grid-cols-4 xl:gap-4">
        {kpis.map((k, i) => (
          <button key={k.title} onClick={goProjects} style={stagger(i + 1, 80)} className={`${card} lift rise group flex min-h-[108px] items-start justify-between gap-2 p-4 text-left`}>
            <div className="min-w-0">
              <p className="font-semibold text-slate-500">{k.title}</p>
              <p className={`mt-1 text-[26px] leading-tight font-bold tracking-tight ${ink}`}>
                <Count value={k.value} format={k.format} />
              </p>
              <p className={`mt-1 ${muted}`}>{k.detail}</p>
            </div>
            <span className={`grid size-10 shrink-0 place-items-center rounded-xl transition-all duration-300 group-hover:scale-110 group-hover:-rotate-6 ${tint}`}>
              <Icon name={k.icon} size={18} />
            </span>
          </button>
        ))}
      </div>

      <div className="grid gap-4 xl:grid-cols-[1.1fr_1fr]">
        <section className={`${card} rise p-5 sm:p-6`} style={stagger(3)}>
          <PanelHead
            title="Your projects"
            detail="Tap a project to see everything inside it."
            action={
              <button className={textButton} onClick={goProjects}>
                All projects <Icon name="arrow" size={16} className="transition-transform group-hover:translate-x-1" />
              </button>
            }
          />
          <ul className="mt-3 divide-y divide-blue-100">
            {projects.map((p, i) => (
              <li key={p.id} className="rise" style={stagger(i + 4, 80)}>
                <button onClick={() => openProject(p.id)} className="group block w-full rounded-lg px-1 py-3 text-left transition hover:bg-blue-50/70">
                  <span className="flex items-center justify-between gap-3">
                    <span className="min-w-0">
                      <strong className={`block ${ink}`}>{p.name}</strong>
                      <span className={muted}>{p.id} · PIC {p.pic.name}</span>
                    </span>
                    <Badge>{p.status}</Badge>
                  </span>
                  <span className="mt-3 flex items-center gap-3">
                    <span className="flex-1">
                      <Bar value={progressOf(p)} h="h-1.5" />
                    </span>
                    <span className={`w-10 text-right font-bold ${ink}`}>{progressOf(p)}%</span>
                  </span>
                </button>
              </li>
            ))}
          </ul>
        </section>
        <section className={`${card} rise p-5 sm:p-6`} style={stagger(4)}>
          <PanelHead title="Upcoming arrivals" detail="Indent items on their way to you." />
          {arrivals.length ? (
            <ul className="mt-3 divide-y divide-blue-100">
              {arrivals.slice(0, 5).map((a, i) => (
                <li key={a.id + a.project.id} className="rise" style={stagger(i + 5, 70)}>
                  <button onClick={() => openProject(a.project.id, "Indent Items")} className="group flex min-h-16 w-full items-center gap-3 rounded-lg px-1 py-2.5 text-left transition hover:bg-blue-50/70">
                    <span className={`grid size-11 shrink-0 place-items-center rounded-xl text-center leading-none ${tint}`}>
                      <span>
                        <span className="block text-[10px] font-bold uppercase">{date(a.day, { month: "short" })}</span>
                        <span className="block text-base font-extrabold">{date(a.day, { day: "numeric", month: undefined })}</span>
                      </span>
                    </span>
                    <span className="min-w-0 flex-1">
                      <strong className={`block ${ink}`}>{a.title}</strong>
                      <span className={muted}>
                        {a.window} · {rel(a.day)}
                      </span>
                      <span className="mt-1.5 block max-w-40">
                        <Steps filled={a.stage} />
                      </span>
                    </span>
                    <Icon name="chevron" size={16} className="text-slate-400 transition-transform group-hover:translate-x-1" />
                  </button>
                </li>
              ))}
            </ul>
          ) : (
            <p className={`mt-6 text-center ${muted}`}>All items have been delivered.</p>
          )}
        </section>
      </div>
    </>
  );
}

function ClientPage() {
  return (
    <div className="grid gap-4 xl:grid-cols-2">
      <section className={`${card} rise p-5 sm:p-6`}>
        <div className="flex items-center gap-4">
          <span className="grid size-14 shrink-0 place-items-center rounded-2xl bg-linear-to-br from-[#0a1f5c] to-[#2563eb] text-xl font-extrabold text-white shadow-[0_10px_24px_-10px_rgba(10,31,92,.8)]">BM</span>
          <div>
            <h2 className={`text-xl font-extrabold tracking-tight ${ink}`}>{client.name}</h2>
            <p className={muted}>{client.industry}</p>
          </div>
        </div>
        <dl className="mt-3 grid gap-x-6 sm:grid-cols-2">
          <Field label="Address" value={client.address} />
          <Field label="Website" value={client.website} />
          <Field label="Client since" value={client.since} />
          <Field label="Agreement" value={client.contract} />
        </dl>
      </section>
      <section className={`${card} rise p-5 sm:p-6`} style={stagger(1)}>
        <PanelHead title="Billing" detail="Where invoices are sent." />
        <dl className="mt-3 grid gap-x-6 sm:grid-cols-2">
          <Field label="Billing email" value={client.billingEmail} />
          <Field label="Payment terms" value={client.terms} />
          <Field label="Currency" value={client.currency} />
          <Field label="Billed by" value={provider} />
        </dl>
      </section>
      <section className={`${card} rise p-5 sm:p-6`} style={stagger(2)}>
        <PanelHead title="Your contacts" detail={`People at ${client.name} on this portal.`} />
        <ul className="mt-4 space-y-5">
          {client.contacts.map((c) => (
            <li key={c.name}>
              <PersonCard person={c} side="client" note={c.role} />
            </li>
          ))}
        </ul>
      </section>
      <section className={`${card} rise p-5 sm:p-6`} style={stagger(3)}>
        <PanelHead title="Atras team" detail={provider} />
        <ul className="mt-4 space-y-5">
          {Object.values(team).map((m) => (
            <li key={m.name}>
              <PersonCard person={m} />
            </li>
          ))}
        </ul>
      </section>
    </div>
  );
}

function ProjectsPage({ projects, openProject }) {
  return (
    <div className="grid gap-4 md:grid-cols-2 2xl:grid-cols-3">
      {projects.map((p, i) => {
        const next = p.items.filter((x) => x.stage < 4).sort((a, b) => a.day - b.day)[0];
        return (
          <button key={p.id} onClick={() => openProject(p.id)} style={stagger(i, 90)} className={`${card} lift rise group flex flex-col p-5 text-left sm:p-6`}>
            <span className="flex items-start justify-between gap-3">
              <span className="text-sm font-semibold tracking-wider text-slate-400">{p.id}</span>
              <Badge>{p.status}</Badge>
            </span>
            <strong className={`mt-2 text-xl leading-tight font-extrabold tracking-tight ${ink}`}>{p.name}</strong>
            <span className={`mt-1.5 ${muted}`}>{p.summary}</span>
            <span className="mt-5 flex items-center gap-3">
              <span className="flex-1">
                <Bar value={progressOf(p)} />
              </span>
              <span className={`font-bold ${ink}`}>{progressOf(p)}%</span>
            </span>
            <span className="mt-4 grid grid-cols-3 gap-2 text-center">
              {[["Documents", p.documents.length], ["Items", p.items.length], ["Invoices", p.invoices.length]].map(([l, v]) => (
                <span key={l} className="rounded-xl bg-blue-50/70 py-2">
                  <span className={`block text-lg font-bold ${ink}`}>{v}</span>
                  <span className="block text-xs text-slate-500">{l}</span>
                </span>
              ))}
            </span>
            <span className="mt-4 flex items-center gap-3 border-t border-blue-100 pt-4">
              <Avatar initials={p.pic.initials} size="size-9" />
              <span className="min-w-0 flex-1">
                <span className={`block font-semibold ${ink}`}>{p.pic.name}</span>
                <span className={`block text-sm ${muted}`}>{next ? `Next arrival ${date(next.day)}` : p.status === "Completed" ? `Completed ${date(p.end)}` : "PIC"}</span>
              </span>
              <Icon name="arrow" size={18} className="text-[#1d4ed8] transition-transform group-hover:translate-x-1.5" />
            </span>
          </button>
        );
      })}
    </div>
  );
}

/* ------------------------------------------------------------------ */
/*  App                                                                */
/* ------------------------------------------------------------------ */
export default function App() {
  const [view, setView] = useState("overview");
  const [projectId, setProjectId] = useState(null);
  const [tab, setTab] = useState("Summary");
  const [projects, setProjects] = useState(initialProjects);
  const [activity, setActivity] = useState(initialActivity);
  const [navOpen, setNavOpen] = useState(false);
  const [modal, setModal] = useState(null);
  const [entry, setEntry] = useState(null);
  const [notice, setNotice] = useState("");
  const [unread, setUnread] = useState(true);
  const heading = useRef(null);

  const project = projects.find((p) => p.id === projectId) ?? null;
  const patch = (id, fn) => setProjects((ps) => ps.map((p) => (p.id === id ? fn(p) : p)));
  const reset = () => {
    setNavOpen(false);
    setModal(null);
    setEntry(null);
    window.scrollTo({ top: 0, behavior: "smooth" });
    requestAnimationFrame(() => heading.current?.focus({ preventScroll: true }));
  };
  const goView = (v) => {
    setView(v);
    setProjectId(null);
    reset();
  };
  const openProject = (id, t = "Summary") => {
    setView("projects");
    setProjectId(id);
    setTab(t);
    reset();
  };
  const openTab = (t) => {
    setTab(t);
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  /* ripple on every button + cursor glow on glass panels */
  useEffect(() => {
    const onDown = (e) => {
      const t = e.target instanceof Element ? e.target.closest("button:not(:disabled)") : null;
      if (!t) return;
      const r = t.getBoundingClientRect();
      const size = Math.max(r.width, r.height) * 2;
      const dot = document.createElement("span");
      dot.className = "ripple";
      dot.style.width = dot.style.height = `${size}px`;
      dot.style.left = `${e.clientX - r.left - size / 2}px`;
      dot.style.top = `${e.clientY - r.top - size / 2}px`;
      t.appendChild(dot);
      dot.addEventListener("animationend", () => dot.remove());
    };
    const onMove = (e) => {
      const el = e.target instanceof Element ? e.target.closest(".glass") : null;
      if (!el) return;
      const r = el.getBoundingClientRect();
      el.style.setProperty("--mx", `${e.clientX - r.left}px`);
      el.style.setProperty("--my", `${e.clientY - r.top}px`);
    };
    document.addEventListener("pointerdown", onDown);
    document.addEventListener("pointermove", onMove);
    return () => {
      document.removeEventListener("pointerdown", onDown);
      document.removeEventListener("pointermove", onMove);
    };
  }, []);

  const postComment = (text) => {
    patch(project.id, (p) => ({ ...p, comments: [...p.comments, { author: "Rina Wijaya", initials: "RW", side: "client", text, day: 0 }] }));
    setActivity((a) => [{ icon: "chat", title: "You added a comment", detail: project.name, day: 0, project: project.id, tab: "Comments" }, ...a]);
    setNotice("Comment added to this preview session.");
  };
  const createQuote = (e) => {
    e.preventDefault();
    const f = new FormData(e.currentTarget);
    const title = String(f.get("title") ?? "").trim();
    const details = String(f.get("details") ?? "").trim();
    if (!title || !details) return;
    const q = {
      id: `QT-${project.id.slice(4)}-${String(project.quotations.length + 1).padStart(2, "0")}`,
      title,
      detail: `${String(f.get("category"))} · ${details}`,
      status: "Requested",
      day: 0,
      amount: null,
    };
    patch(project.id, (p) => ({ ...p, quotations: [q, ...p.quotations] }));
    setActivity((a) => [{ icon: "quote", title: "You requested a quotation", detail: title, day: 0, project: project.id, tab: "Quotation" }, ...a]);
    setTab("Quotation");
    setModal(null);
    setNotice(`Request added to this preview session. It was not sent to ${provider}.`);
  };

  const openActivity = () => {
    setUnread(false);
    setModal("activity");
  };
  const [title, blurb] = viewText[view];
  const navIndex = NAV.findIndex(([k]) => k === view);
  const rows = project && {
    "Indent Items": [project.items, "No indent items yet."],
    Documents: [project.documents, "No documents yet."],
    Quotation: [project.quotations, "No quotations yet. Use Request quotation to create one."],
    "Purchase Order": [project.orders, "No purchase orders yet."],
    Invoice: [project.invoices, "No invoices yet."],
  }[tab];

  return (
    <div className="relative isolate min-h-screen text-[#0a1f5c]">
      <style>{css}</style>

      <div aria-hidden="true" className="pointer-events-none fixed inset-0 -z-10 overflow-hidden bg-linear-to-b from-white via-[#f2f6ff] to-[#e7efff]">
        <div className="absolute -left-32 -top-32 size-[520px] rounded-full bg-sky-300/40 blur-[110px]" style={{ animation: "drift 18s ease-in-out infinite" }} />
        <div className="absolute -right-24 top-1/4 size-[460px] rounded-full bg-blue-400/25 blur-[110px]" style={{ animation: "drift 22s ease-in-out -6s infinite" }} />
        <div className="absolute -bottom-40 left-1/3 size-[500px] rounded-full bg-indigo-300/30 blur-[120px]" style={{ animation: "drift 26s ease-in-out -12s infinite" }} />
        <div
          className="absolute inset-0 opacity-60"
          style={{
            backgroundImage: "linear-gradient(rgba(37,99,235,.06) 1px,transparent 1px),linear-gradient(90deg,rgba(37,99,235,.06) 1px,transparent 1px)",
            backgroundSize: "44px 44px",
            maskImage: "radial-gradient(ellipse at 50% 15%,#000 15%,transparent 70%)",
            WebkitMaskImage: "radial-gradient(ellipse at 50% 15%,#000 15%,transparent 70%)",
          }}
        />
      </div>

      <a href="#main" className="sr-only z-50 rounded-md bg-white px-4 py-3 text-[#0a1f5c] focus:not-sr-only focus:fixed focus:left-4 focus:top-4">
        Skip to content
      </a>

      <div onClick={() => setNavOpen(false)} className={`fixed inset-0 z-30 bg-[#0a1f5c]/40 backdrop-blur-sm transition-opacity duration-500 md:hidden ${navOpen ? "opacity-100" : "pointer-events-none opacity-0"}`} />

      <aside
        id="portal-navigation"
        className={`fixed inset-y-0 left-0 z-40 flex w-[260px] flex-col overflow-y-auto bg-linear-to-b from-[#0a1f5c] via-[#0c2670] to-[#071544] text-white shadow-[10px_0_40px_-20px_rgba(10,31,92,.7)] transition-[transform,visibility] duration-500 ease-[cubic-bezier(.22,1,.36,1)] md:visible md:translate-x-0 ${navOpen ? "visible translate-x-0" : "invisible -translate-x-full"}`}
      >
        <div className="px-6 pb-8 pt-7">
          <AtrasLogo />
        </div>
        <nav aria-label="Portal navigation" className="px-4">
          <ul className="relative space-y-1">
            <span
              aria-hidden="true"
              className="absolute inset-x-0 top-0 h-11 rounded-xl border border-white/25 bg-white/15 shadow-[0_8px_24px_-8px_rgba(125,180,255,.6)] backdrop-blur"
              style={{ transform: `translateY(${navIndex * 48}px)`, transition: "transform .6s cubic-bezier(.34,1.35,.64,1)" }}
            >
              <span className="absolute left-0 top-2.5 h-6 w-[3px] rounded-r-full bg-sky-300" />
            </span>
            {NAV.map(([key, label, icon]) => (
              <li key={key}>
                <button
                  aria-current={view === key ? "page" : undefined}
                  onClick={() => goView(key)}
                  className={`group flex min-h-11 w-full items-center gap-3 rounded-xl px-3 text-left transition-colors duration-300 ${view === key ? "font-semibold text-white" : "font-medium text-blue-100/75 hover:text-white"}`}
                >
                  <Icon name={icon} size={18} className="transition-transform duration-300 group-hover:scale-125" />
                  {label}
                </button>
              </li>
            ))}
          </ul>
        </nav>
        <div className="mt-auto px-4 pb-4 pt-5">
          <button className="group flex min-h-11 w-full items-center gap-3 rounded-xl px-3 text-left font-medium text-blue-100/80 transition hover:bg-white/10 hover:text-white" onClick={() => setModal("help")}>
            <Icon name="help" size={18} className="transition-transform duration-500 group-hover:rotate-[360deg]" />
            Help &amp; support
          </button>
          <div className="mt-3 flex items-center gap-3 border-t border-white/15 px-2 pt-4">
            <span className="grid size-10 shrink-0 place-items-center rounded-full bg-white font-bold text-[#0a1f5c]">RW</span>
            <div className="min-w-0">
              <p className="font-semibold">Rina Wijaya</p>
              <p className="truncate text-sm text-blue-100/70">{client.name}</p>
            </div>
          </div>
        </div>
      </aside>

      <div className="md:ml-[260px]">
        <header className="sticky top-0 z-20 border-b border-blue-100 bg-white/70 backdrop-blur-xl">
          <div className="mx-auto flex min-h-16 max-w-[1400px] items-center justify-between gap-2 px-4 sm:px-7 lg:px-9">
            <div className="flex min-w-0 items-center gap-2.5 text-slate-500">
              <button
                aria-label={navOpen ? "Close navigation" : "Open navigation"}
                aria-expanded={navOpen}
                aria-controls="portal-navigation"
                onClick={() => setNavOpen(!navOpen)}
                className="grid size-11 shrink-0 place-items-center rounded-xl border border-blue-100 bg-white text-[#0a1f5c] transition hover:bg-blue-50 md:hidden"
              >
                <Icon name={navOpen ? "close" : "menu"} />
              </button>
              <span className="hidden truncate sm:inline">{client.name}</span>
              <Icon name="chevron" size={14} className="hidden shrink-0 sm:block" />
              <span className={`truncate font-semibold ${ink}`}>{NAV[navIndex][1]}</span>
              {project && (
                <>
                  <Icon name="chevron" size={14} className="hidden shrink-0 lg:block" />
                  <span className={`hidden truncate font-semibold lg:inline ${ink}`}>{project.name}</span>
                </>
              )}
            </div>
            <button
              aria-label={unread ? "Notifications, new updates" : "Notifications"}
              onClick={openActivity}
              className="group relative grid size-11 shrink-0 place-items-center rounded-xl border border-blue-100 bg-white text-slate-600 transition hover:border-blue-300 hover:bg-blue-50 hover:text-[#0a1f5c]"
            >
              <Icon name="bell" size={18} className="origin-top transition-transform duration-500 group-hover:rotate-[16deg]" />
              {unread && <span className="pulse-ring absolute right-2.5 top-2.5 size-2 rounded-full border border-white bg-[#1d4ed8]" />}
            </button>
          </div>
        </header>

        <main id="main" className="mx-auto max-w-[1400px] px-4 pb-8 pt-6 sm:px-7 lg:px-9 lg:pt-8">
          {!project && (
            <div key={`head-${view}`} className="page-in mb-6">
              <p className="mb-2 flex items-center gap-2 text-sm font-semibold tracking-[.14em] text-[#1d4ed8] uppercase">
                <span className="relative flex size-2">
                  <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-[#2563eb] opacity-60" />
                  <span className="relative size-2 rounded-full bg-[#1d4ed8]" />
                </span>
                {provider}
              </p>
              <h1 ref={heading} tabIndex={-1} className="text-[clamp(1.8rem,4vw,2.6rem)] leading-[1.12] font-extrabold tracking-[-.04em] outline-none">
                {title}
              </h1>
              <p className={`mt-2 text-[15px] ${muted}`}>{view === "overview" ? `Welcome back, Rina. ${blurb}` : blurb}</p>
            </div>
          )}

          {notice && (
            <div role="status" className="drop glass mb-5 flex items-center justify-between gap-2 rounded-xl px-4 py-1 text-[#0a2a80]">
              <span>{notice}</span>
              <button aria-label="Dismiss message" className="grid size-11 shrink-0 place-items-center rounded-lg transition hover:bg-blue-50" onClick={() => setNotice("")}>
                <Icon name="close" size={17} />
              </button>
            </div>
          )}

          <div key={`${view}-${projectId}`} className="page-in">
            {view === "overview" && <OverviewPage projects={projects} openProject={openProject} goProjects={() => goView("projects")} />}
            {view === "client" && <ClientPage />}
            {view === "projects" && !project && <ProjectsPage projects={projects} openProject={openProject} />}

            {project && (
              <>
                <section className="rise mb-5 flex flex-wrap items-end justify-between gap-4 rounded-3xl bg-linear-to-br from-[#0a1f5c] via-[#0f2f8f] to-[#2563eb] p-5 text-white shadow-[0_26px_60px_-28px_rgba(10,31,92,.85)] sm:p-7">
                  <div className="min-w-0">
                    <button className="group mb-4 inline-flex min-h-9 items-center gap-2 rounded-lg px-1 font-semibold text-blue-100 transition hover:text-white" onClick={() => goView("projects")}>
                      <Icon name="back" size={16} className="transition-transform group-hover:-translate-x-1" /> All projects
                    </button>
                    <div className="flex flex-wrap items-center gap-3">
                      <span className="text-sm font-semibold tracking-wider text-blue-200">{project.id}</span>
                      <span className="rounded-full border border-white/30 bg-white/10 px-2.5 py-1 text-xs font-semibold">{project.status}</span>
                    </div>
                    <h1 ref={heading} tabIndex={-1} className="mt-1 text-[clamp(1.6rem,3.6vw,2.4rem)] leading-tight font-extrabold tracking-[-.03em] outline-none">
                      {project.name}
                    </h1>
                    <p className="mt-2 max-w-xl text-blue-100">{project.summary}</p>
                    <div className="mt-4 flex max-w-sm items-center gap-3">
                      <div className="h-2 flex-1 overflow-hidden rounded-full bg-white/20">
                        <div className="h-full rounded-full bg-linear-to-r from-white to-sky-300" style={{ width: `${progressOf(project)}%`, transition: "width 1.3s cubic-bezier(.22,1,.36,1)" }} />
                      </div>
                      <span className="font-bold">{progressOf(project)}%</span>
                    </div>
                  </div>
                  <div className="flex flex-wrap items-center gap-4">
                    <div className="flex items-center gap-3 rounded-2xl border border-white/20 bg-white/10 py-2.5 pl-2.5 pr-5 backdrop-blur">
                      <span className="grid size-10 place-items-center rounded-full bg-white font-bold text-[#0a1f5c]">{project.pic.initials}</span>
                      <div>
                        <p className="text-xs tracking-wider text-blue-200 uppercase">Atras PIC</p>
                        <p className="font-bold">{project.pic.name}</p>
                      </div>
                    </div>
                    <button
                      className={`${button} sheen bg-white text-[#0a1f5c] shadow-[0_10px_26px_-10px_rgba(0,0,0,.5)] hover:-translate-y-0.5`}
                      onClick={() => {
                        setNotice("");
                        setModal("quotation");
                      }}
                    >
                      <Icon name="plus" size={18} /> Request quotation
                    </button>
                  </div>
                </section>

                <Tabs active={tab} onChange={setTab} />

                <div key={`${project.id}-${tab}`} className="page-in">
                  {tab === "Summary" && <Summary p={project} openTab={openTab} />}
                  {tab === "Workflow" && <Workflow p={project} />}
                  {tab === "Milestones" && <Milestones p={project} />}
                  {rows && <Records records={rows[0]} kind={tab} onOpen={setEntry} empty={rows[1]} />}
                  {tab === "Comments" && <Comments p={project} onPost={postComment} />}
                </div>
              </>
            )}
          </div>

          <footer className={`mt-8 flex flex-wrap justify-between gap-2 text-sm ${muted}`}>
            <span>
              {provider} · Client portal for {client.name}
            </span>
            <span>Preview · Sample data</span>
          </footer>
        </main>
      </div>

      {modal === "quotation" && project && (
        <Modal title="Request a quotation" onClose={() => setModal(null)}>
          <p className={`mb-4 ${muted}`}>
            For <strong className={ink}>{project.name}</strong>. This preview keeps requests in this session only.
          </p>
          <form onSubmit={createQuote} className="space-y-4">
            <label className="block font-semibold">
              Item or service
              <input className={`${fields} mt-1.5 block font-normal`} name="title" required maxLength={80} pattern=".*\S.*" placeholder="e.g. Additional staging environment" />
            </label>
            <label className="block font-semibold">
              Category
              <select className={`${fields} mt-1.5 block font-normal`} name="category">
                <option>Cloud services</option>
                <option>Hardware &amp; networking</option>
                <option>Software &amp; licensing</option>
                <option>Implementation &amp; support</option>
                <option>Other</option>
              </select>
            </label>
            <label className="block font-semibold">
              Request details
              <textarea className={`${fields} mt-1.5 block min-h-24 font-normal`} name="details" required maxLength={600} placeholder="Include quantities, timing, or technical requirements." />
            </label>
            <div className="flex flex-wrap justify-end gap-2">
              <button type="button" className={secondary} onClick={() => setModal(null)}>
                Cancel
              </button>
              <button className={primary}>
                Add request <Icon name="arrow" size={16} />
              </button>
            </div>
          </form>
        </Modal>
      )}

      {modal === "activity" && (
        <Modal title="Recent activity" onClose={() => setModal(null)}>
          <ul className="divide-y divide-blue-100">
            {activity.map((a, i) => (
              <li key={i} className="rise" style={stagger(i, 60)}>
                <button onClick={() => openProject(a.project, a.tab)} className="group flex min-h-14 w-full items-center gap-3 rounded-lg px-1 py-2 text-left transition hover:bg-blue-50">
                  <span className={`grid size-9 shrink-0 place-items-center rounded-lg ${tint}`}>
                    <Icon name={a.icon} size={17} />
                  </span>
                  <span className="min-w-0 flex-1 [overflow-wrap:anywhere]">
                    <strong className="block">{a.title}</strong>
                    <span className={muted}>
                      {a.detail} · {a.day === 0 ? "Today" : date(a.day)}
                    </span>
                  </span>
                  <Icon name="chevron" size={16} className="transition-transform group-hover:translate-x-1" />
                </button>
              </li>
            ))}
          </ul>
        </Modal>
      )}

      {modal === "help" && (
        <Modal title="Help & support" onClose={() => setModal(null)}>
          <p className={`mb-4 ${muted}`}>Each project has a person in charge at Atras. Open a project and use Comments to reach them, or Quotation to ask for pricing. This preview does not send messages.</p>
          <button className={primary} onClick={() => goView("client")}>
            See the Atras team <Icon name="arrow" size={17} />
          </button>
        </Modal>
      )}

      {entry && (
        <Modal title={entry.title} onClose={() => setEntry(null)}>
          <div className="flex flex-wrap items-center gap-3">
            <span className="font-semibold text-slate-500">{entry.id}</span>
            <Badge>{entry.status}</Badge>
          </div>
          <p className="mt-3 text-slate-700 [overflow-wrap:anywhere]">{entry.detail}</p>
          <p className={`mt-2 ${muted}`}>
            {dateLabel(entry.kind, entry)} {dateFull(entry.day)}
            {entry.window ? ` · ${entry.window}` : ""}
          </p>
          {entry.kind === "Indent Items" && (
            <ol className="mt-5 grid grid-cols-4 gap-2">
              {ITEM_STEPS.map((s, i) => (
                <li key={s} className="text-center">
                  <span className={`mx-auto grid size-8 place-items-center rounded-full text-xs font-bold ${i < entry.stage ? "bg-[#1d4ed8] text-white" : "bg-blue-100 text-slate-500"}`}>
                    {i < entry.stage ? <Icon name="check" size={15} /> : i + 1}
                  </span>
                  <span className={`mt-1.5 block text-xs ${i < entry.stage ? "font-semibold text-[#0a1f5c]" : "text-slate-400"}`}>{s}</span>
                </li>
              ))}
            </ol>
          )}
          {"amount" in entry && <p className="mt-4 text-3xl font-extrabold tracking-tight">{money(entry.amount)}</p>}
          {entry.kind !== "Indent Items" && (
            <button className={`${secondary} mt-5`} onClick={() => download(entry, project?.name ?? "")}>
              <Icon name="download" size={17} /> Download sample
            </button>
          )}
        </Modal>
      )}
    </div>
  );
}
