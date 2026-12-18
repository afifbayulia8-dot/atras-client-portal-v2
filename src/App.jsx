import { useEffect, useRef, useState } from "react";

/* ------------------------------------------------------------------ */
/*  Styles: glass, motion, ripple. Self-contained, so index.css stays  */
/*  exactly as you sent it.                                            */
/* ------------------------------------------------------------------ */
const css = `
@keyframes rise{from{opacity:0;transform:translateY(18px) scale(.985);filter:blur(6px)}to{opacity:1;transform:none;filter:blur(0)}}
@keyframes pageIn{from{opacity:0;transform:translateY(14px)}to{opacity:1;transform:none}}
@keyframes pop{from{opacity:0;transform:translateY(18px) scale(.93)}to{opacity:1;transform:none}}
@keyframes fade{from{opacity:0}to{opacity:1}}
@keyframes drop{from{opacity:0;transform:translateY(-12px) scale(.98)}to{opacity:1;transform:none}}
@keyframes drift{0%,100%{transform:translate3d(0,0,0) scale(1)}50%{transform:translate3d(50px,-36px,0) scale(1.18)}}
@keyframes float{0%,100%{transform:translateY(0)}50%{transform:translateY(-10px)}}
@keyframes ripple{to{transform:scale(1);opacity:0}}
@keyframes pulseRing{0%{box-shadow:0 0 0 0 rgba(96,165,250,.6)}100%{box-shadow:0 0 0 12px rgba(96,165,250,0)}}
@keyframes sheen{from{transform:translateX(-120%)}to{transform:translateX(220%)}}
@keyframes grow{from{transform:scaleY(0)}to{transform:scaleY(1)}}

.rise{animation:rise .75s cubic-bezier(.22,1,.36,1) backwards}
.page-in{animation:pageIn .55s cubic-bezier(.22,1,.36,1) backwards}
.pop{animation:pop .45s cubic-bezier(.22,1,.36,1) backwards}
.drop{animation:drop .45s cubic-bezier(.22,1,.36,1) backwards}
.floaty{animation:float 7s ease-in-out infinite}
.pulse-ring{animation:pulseRing 1.8s ease-out infinite}
.grow{transform-origin:top;animation:grow .9s cubic-bezier(.22,1,.36,1) backwards}
dialog::backdrop{animation:fade .35s both}
dialog{overscroll-behavior:contain}

.glass{
  position:relative;
  background:linear-gradient(140deg,rgba(255,255,255,.085),rgba(255,255,255,.025));
  border:1px solid rgba(255,255,255,.1);
  -webkit-backdrop-filter:blur(22px) saturate(160%);
  backdrop-filter:blur(22px) saturate(160%);
  box-shadow:0 14px 44px -14px rgba(0,0,0,.65),inset 0 1px 0 rgba(255,255,255,.13);
  transition:border-color .35s,transform .35s cubic-bezier(.22,1,.36,1),box-shadow .35s;
}
.glass::before{
  content:"";position:absolute;inset:0;border-radius:inherit;pointer-events:none;opacity:0;
  transition:opacity .35s;
  background:radial-gradient(360px circle at var(--mx,50%) var(--my,50%),rgba(96,165,250,.17),transparent 62%);
}
.glass:hover::before{opacity:1}
.lift:hover{transform:translateY(-4px);border-color:rgba(125,170,255,.45);box-shadow:0 22px 50px -16px rgba(37,99,235,.5),inset 0 1px 0 rgba(255,255,255,.18)}

button{position:relative;overflow:hidden}
button:active:not(:disabled){transform:scale(.97)}
.ripple{position:absolute;border-radius:9999px;background:rgba(255,255,255,.32);transform:scale(0);animation:ripple .7s ease-out forwards;pointer-events:none}

.sheen::after{content:"";position:absolute;inset:0;pointer-events:none;transform:translateX(-120%);
  background:linear-gradient(100deg,transparent 30%,rgba(255,255,255,.4) 50%,transparent 70%)}
.sheen:hover::after{animation:sheen .9s ease}

select option{background:#0b1226;color:#e2e8f0}
progress{accent-color:#60a5fa}

@media (prefers-reduced-motion:reduce){
  *,*::before,*::after{animation-duration:.01ms!important;animation-iteration-count:1!important;transition-duration:.01ms!important}
}
`;

/* ------------------------------------------------------------------ */
/*  Icons                                                              */
/* ------------------------------------------------------------------ */
const strokes = {
  grid: "M3 3h7v7H3zM14 3h7v7h-7zM3 14h7v7H3zM14 14h7v7h-7z",
  timeline: "M6 3v18M6 6h5l2 2h6v5h-7l-2-2H6",
  box: "m12 3 9 5v8l-9 5-9-5V8zM3 8l9 5 9-5m-9 5v8M7.5 5.5l9 5",
  folder: "M3 7a2 2 0 0 1 2-2h4l2 2h8a2 2 0 0 1 2 2v9H3z",
  receipt: "M6 3l2 1 2-1 2 1 2-1 2 1 2-1v18l-2-1-2 1-2-1-2 1-2-1-2 1zM9 9h6m-6 4h6",
  chat: "M20 11.5a7.5 7.5 0 0 1-7.5 7.5H4l1.6-3.4A7.5 7.5 0 1 1 20 11.5zM8 11h8m-8 4h5",
  quote: "M13 3H6v18h12V8zM13 3v5h5m-9 4h6m-6 4h6",
  bell: "M18 8a6 6 0 0 0-12 0c0 7-3 8-3 8h18s-3-1-3-8M10 20h4",
  plus: "M12 5v14M5 12h14",
  arrow: "M4 12h15m-6-6 6 6-6 6",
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
      strokeWidth="1.65"
      strokeLinecap="round"
      strokeLinejoin="round"
      className={className}
    >
      <path d={strokes[name]} />
    </svg>
  );
}

/* ------------------------------------------------------------------ */
/*  Data                                                               */
/* ------------------------------------------------------------------ */
const pages = [
  ["Overview", "grid"],
  ["Project Timeline", "timeline"],
  ["Indent Items", "box"],
  ["Documents", "folder"],
  ["Invoices", "receipt"],
  ["Comments", "chat"],
  ["Quotations", "quote"],
];
const date = (days, year = false) => {
  const value = new Date();
  value.setDate(value.getDate() + days);
  return value.toLocaleDateString("en-US", {
    month: "short",
    day: "numeric",
    ...(year ? { year: "numeric" } : {}),
  });
};
const money = (amount) =>
  new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: "USD",
    maximumFractionDigits: 0,
  }).format(amount);
const company = "Atras";
const project = "Atlas Cloud Migration";
const milestones = [
  {
    title: "Discovery & infrastructure audit",
    text: "Inventory workloads, map dependencies, and confirm migration scope.",
    day: -42,
    progress: 100,
    weight: 20,
  },
  {
    title: "Architecture & design approval",
    text: "Review the target environment and approve the rollout plan.",
    day: -21,
    progress: 100,
    weight: 30,
  },
  {
    title: "Implementation & migration",
    text: "Provision the new environment and migrate workloads in batches.",
    day: 12,
    progress: 45,
    weight: 40,
  },
  {
    title: "Validation & go-live",
    text: "Complete acceptance testing, switch traffic, and hand off to operations.",
    day: 35,
    progress: 0,
    weight: 10,
  },
];
const progress = milestones.reduce((total, step) => total + (step.weight * step.progress) / 100, 0);
const items = [
  { id: "IT-001", title: "Edge gateway appliances", detail: "Network hardware · Qty 2", status: "In production", day: 10 },
  { id: "IT-002", title: "Private connectivity circuit", detail: "Network services · Qty 1", status: "Ordered", day: 14 },
  { id: "IT-003", title: "Cloud compute reservations", detail: "Infrastructure · Qty 2", status: "Delivered", day: -3 },
  { id: "IT-004", title: "10 GbE transceivers", detail: "Network hardware · Qty 4", status: "Ordered", day: 8 },
  { id: "IT-005", title: "Monitoring licenses", detail: "Software · 6 seats", status: "Awaiting approval", day: 20 },
  { id: "IT-006", title: "Object storage subscription", detail: "Cloud services · Qty 1", status: "Delivered", day: -4 },
  { id: "IT-007", title: "Backup gateway appliance", detail: "Backup infrastructure · Qty 1", status: "In production", day: 16 },
  { id: "IT-008", title: "Test environment licenses", detail: "Software · 3 seats", status: "Ordered", day: 19 },
];
const documents = [
  { id: "DOC-006", title: "Updated migration runbook", detail: "Operations · Revision 02", status: "Current", day: -1 },
  { id: "DOC-005", title: "Acceptance test plan", detail: "Quality assurance · Revision 01", status: "Current", day: -4 },
  { id: "DOC-004", title: "Cloud architecture diagram", detail: "Architecture · Revision 01", status: "Current", day: -7 },
  { id: "DOC-003", title: "Solution design", detail: "Architecture · Revision 02", status: "Approved", day: -21 },
  { id: "DOC-002", title: "Infrastructure inventory", detail: "Discovery · Revision 01", status: "Current", day: -42 },
  { id: "DOC-001", title: "Project brief", detail: "Project scope · Revision 01", status: "Approved", day: -45 },
];
const invoices = [
  { id: "INV-003", title: "Infrastructure procurement", detail: "Cloud services and network hardware", status: "Due", day: 7, amount: 4200 },
  { id: "INV-002", title: "Solution architecture", detail: "Technical design services", status: "Paid", day: -12, amount: 2800 },
  { id: "INV-001", title: "Project retainer", detail: "Project initiation", status: "Paid", day: -41, amount: 1500 },
];
const tint = "bg-sky-400/15 text-sky-200 ring-1 ring-inset ring-sky-300/20";
const activity = [
  { icon: "folder", tint, title: "Updated migration runbook uploaded", detail: `Olivia from ${company}`, day: -1, page: "Documents" },
  { icon: "box", tint, title: "Edge gateways in production", detail: "Indent item updated", day: -2, page: "Indent Items" },
  { icon: "receipt", tint, title: "Infrastructure invoice issued", detail: "Invoice INV-003", day: -3, page: "Invoices" },
  { icon: "chat", tint, title: "New comment from Olivia", detail: "Project discussion", day: -4, page: "Comments" },
];
const descriptions = {
  Overview: "Here’s what’s happening with your project.",
  "Project Timeline": "Follow the key phases from initial discovery to final handover.",
  "Indent Items": "Track orders, production, and delivery for your project items.",
  Documents: "Find the latest runbooks, architecture diagrams, and project files.",
  Invoices: "Review project charges, due dates, and payment status.",
  Comments: "Keep project questions and updates in one conversation.",
  Quotations: "Review your quotation requests or start a new one.",
};

/* ------------------------------------------------------------------ */
/*  Style tokens                                                       */
/* ------------------------------------------------------------------ */
const muted = "text-slate-400";
const card = "glass rounded-2xl";
const button =
  "inline-flex min-h-11 items-center justify-center gap-2 rounded-xl px-4 font-semibold transition-all duration-300";
const primary = `${button} sheen bg-linear-to-r from-blue-600 to-sky-500 text-white shadow-[0_8px_28px_-8px_rgba(59,130,246,.9)] hover:-translate-y-0.5 hover:shadow-[0_12px_36px_-6px_rgba(56,189,248,.85)]`;
const secondary = `${button} border border-white/15 bg-white/5 text-slate-100 hover:border-sky-300/40 hover:bg-white/10`;
const textButton =
  "group inline-flex min-h-11 items-center gap-2 rounded-md px-1 font-semibold text-sky-300 transition hover:text-white";
const fields =
  "min-h-11 w-full rounded-xl border border-white/15 bg-white/5 px-3 py-2.5 text-slate-100 placeholder:text-slate-500 outline-none transition focus:border-sky-400/70 focus:bg-white/10 focus:shadow-[0_0_0_4px_rgba(56,189,248,.12)]";
const stagger = (i, step = 60) => ({ animationDelay: `${Math.min(i, 12) * step}ms` });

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
  const tone = ["Completed", "Paid", "Approved", "Delivered", "Current"].includes(children)
    ? "bg-sky-400/15 text-sky-200 ring-sky-300/25"
    : ["In Progress", "In progress", "In production", "Due", "Awaiting approval", "Requested"].includes(children)
      ? "bg-blue-500/20 text-blue-200 ring-blue-300/25"
      : "bg-white/5 text-slate-300 ring-white/10";
  return (
    <span
      className={`inline-flex rounded-full px-2.5 py-1 text-xs font-semibold whitespace-nowrap ring-1 ring-inset ${tone}`}
    >
      {children}
    </span>
  );
}

function AtrasLogo({ compact = false }) {
  return (
    <div className="group flex items-center gap-3">
      <span className="relative grid size-11 shrink-0 place-items-center rounded-xl border border-white/20 bg-linear-to-br from-blue-500/50 to-blue-950/60 shadow-[0_0_30px_-4px_rgba(59,130,246,.85)] backdrop-blur transition-transform duration-500 group-hover:-rotate-6 group-hover:scale-105">
        <svg
          viewBox="0 0 32 32"
          width="26"
          height="26"
          fill="none"
          stroke="white"
          strokeWidth="2.2"
          strokeLinecap="round"
          strokeLinejoin="round"
          aria-hidden="true"
        >
          <path d="M5 26 16 6l11 20" />
          <path d="M10.5 19.5h11" />
          <circle cx="16" cy="6" r="2.2" fill="#7dd3fc" stroke="none" />
        </svg>
      </span>
      {!compact && (
        <div>
          <p className="text-xl leading-none font-extrabold tracking-[.3em] text-white">ATRAS</p>
          <p className="mt-1.5 text-xs tracking-[.14em] text-sky-200/70 uppercase">Client Portal</p>
        </div>
      )}
    </div>
  );
}

function CloudArtwork() {
  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 480 280"
      className="floaty pointer-events-none absolute -right-16 top-[-42px] -z-10 h-[340px] w-[580px] opacity-40 sm:right-0 sm:opacity-80 lg:right-10"
    >
      <defs>
        <pattern id="cloud-grid" width="24" height="24" patternUnits="userSpaceOnUse">
          <path d="M24 0H0V24" fill="none" stroke="#6287f3" strokeOpacity=".25" />
        </pattern>
        <radialGradient id="cloud-halo">
          <stop stopColor="#2d61dc" stopOpacity=".6" />
          <stop offset="1" stopColor="#2d61dc" stopOpacity="0" />
        </radialGradient>
        <linearGradient id="cloud-plate" x2="1" y2="1">
          <stop stopColor="#527ff4" stopOpacity=".8" />
          <stop offset="1" stopColor="#132e72" stopOpacity=".8" />
        </linearGradient>
        <mask id="cloud-fade">
          <ellipse cx="264" cy="138" rx="241" ry="144" fill="url(#cloud-halo)" />
        </mask>
      </defs>
      <ellipse cx="269" cy="127" rx="218" ry="145" fill="url(#cloud-halo)" />
      <rect width="480" height="280" fill="url(#cloud-grid)" mask="url(#cloud-fade)" />
      <g fill="none" stroke="#7197ff">
        <ellipse cx="264" cy="149" rx="168" ry="69" opacity=".3" />
        <ellipse cx="264" cy="149" rx="200" ry="91" opacity=".32" strokeDasharray="3 7" />
        {[150, 128, 106].map((y, i) => (
          <path
            key={y}
            d={`m168 ${y} 96 -52 96 52 -96 52z`}
            fill="url(#cloud-plate)"
            strokeOpacity={0.4 + i * 0.25}
          />
        ))}
        <path d="m202 106 62-34 62 34-62 34zM264 72v68m-62-34h124" strokeOpacity=".6" />
        <path d="M100 150h32l27-15m202-28 31-17h34M264 54V30h37" />
      </g>
      <g fill="#a7c0ff">
        <circle cx="100" cy="150" r="3" />
        <circle cx="426" cy="90" r="3" />
        <circle cx="301" cy="30" r="3" />
        <circle cx="264" cy="106" r="4" />
        <circle cx="400" cy="190" r="3" />
        <circle cx="156" cy="84" r="2" />
      </g>
    </svg>
  );
}

function ProgressRing({ value }) {
  const on = useMounted();
  const r = 46;
  const c = 2 * Math.PI * r;
  return (
    <div className="relative grid size-[132px] place-items-center">
      <svg viewBox="0 0 110 110" className="absolute inset-0 -rotate-90" aria-hidden="true">
        <defs>
          <linearGradient id="ring" x1="0" y1="0" x2="1" y2="1">
            <stop stopColor="#e0f2fe" />
            <stop offset="1" stopColor="#3b82f6" />
          </linearGradient>
        </defs>
        <circle cx="55" cy="55" r={r} fill="none" stroke="rgba(255,255,255,.1)" strokeWidth="8" />
        <circle
          cx="55"
          cy="55"
          r={r}
          fill="none"
          stroke="url(#ring)"
          strokeWidth="8"
          strokeLinecap="round"
          strokeDasharray={c}
          strokeDashoffset={on ? c * (1 - value / 100) : c}
          style={{ transition: "stroke-dashoffset 1.8s cubic-bezier(.22,1,.36,1)", filter: "drop-shadow(0 0 6px rgba(96,165,250,.8))" }}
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
        <h2 className="text-lg font-bold tracking-tight text-white">{title}</h2>
        <p className={`mt-1 ${muted}`}>{detail}</p>
      </div>
      {action}
    </div>
  );
}

/* ------------------------------------------------------------------ */
/*  Sections                                                           */
/* ------------------------------------------------------------------ */
function Timeline({ full = false, onView }) {
  return (
    <section className={`${card} rise p-5 sm:p-6`} style={stagger(2)}>
      <PanelHead
        title="Project milestones"
        detail="Track progress across each project phase."
        action={
          !full && (
            <button className={textButton} onClick={onView}>
              View timeline{" "}
              <Icon name="arrow" size={16} className="transition-transform group-hover:translate-x-1" />
            </button>
          )
        }
      />
      <ol className="mt-5">
        {milestones.map((step, index) => {
          const completed = step.progress === 100;
          const current = step.progress > 0 && !completed;
          return (
            <li
              key={step.title}
              className={`rise relative flex gap-3 ${index < milestones.length - 1 ? "pb-5" : ""}`}
              style={stagger(index + 2, 90)}
            >
              {index < milestones.length - 1 && (
                <span
                  className={`grow absolute bottom-0 left-[15px] top-8 w-px ${completed ? "bg-linear-to-b from-sky-300 to-blue-500/60" : "bg-white/10"}`}
                  style={{ animationDelay: `${300 + index * 200}ms` }}
                />
              )}
              <span
                className={`relative z-10 grid size-8 shrink-0 place-items-center rounded-full border font-bold ${
                  completed
                    ? "border-sky-300/40 bg-sky-400/20 text-sky-100"
                    : current
                      ? "pulse-ring border-blue-300 bg-blue-500 text-white"
                      : "border-white/15 bg-white/5 text-slate-400"
                }`}
              >
                {completed ? (
                  <Icon name="check" size={16} />
                ) : (
                  <span className="text-xs">{String(index + 1).padStart(2, "0")}</span>
                )}
              </span>
              <div className="flex min-w-0 flex-1 flex-wrap items-start justify-between gap-x-2 gap-y-1">
                <div>
                  <h3 className="font-semibold text-white">{step.title}</h3>
                  <p className={`mt-0.5 ${muted}`}>
                    {full
                      ? step.text
                      : `${completed ? "Completed" : current ? "Target completion" : "Scheduled"} ${date(step.day)}`}
                  </p>
                  {full && (
                    <p className={`mt-1 ${muted}`}>
                      {date(step.day, true)} · {step.progress}% complete
                    </p>
                  )}
                </div>
                <Badge>{completed ? "Completed" : current ? "In progress" : "Upcoming"}</Badge>
              </div>
            </li>
          );
        })}
      </ol>
    </section>
  );
}

function Activity({ entries, onView, openAll }) {
  return (
    <section className={`${card} rise p-5 sm:p-6`} style={stagger(3)}>
      <PanelHead
        title="Recent activity"
        detail="The latest updates on your project."
        action={
          <button className={textButton} onClick={openAll}>
            View all <Icon name="arrow" size={16} className="transition-transform group-hover:translate-x-1" />
          </button>
        }
      />
      <ul className="mt-3 divide-y divide-white/10">
        {entries.slice(0, 4).map((entry, index) => (
          <li key={`${entry.title}-${index}`} className="rise" style={stagger(index + 4, 80)}>
            <button
              onClick={() => onView(entry.page)}
              className="group flex min-h-14 w-full items-center gap-3 rounded-lg px-1 py-2 text-left transition hover:bg-white/5"
            >
              <span className={`grid size-9 shrink-0 place-items-center rounded-lg transition-transform duration-300 group-hover:scale-110 ${entry.tint}`}>
                <Icon name={entry.icon} size={17} />
              </span>
              <span className="min-w-0 flex-1">
                <span className="block font-semibold text-white">{entry.title}</span>
                <span className={`block ${muted}`}>{entry.detail}</span>
              </span>
              <span className={`shrink-0 ${muted}`}>{entry.day === 0 ? "Today" : date(entry.day)}</span>
            </button>
          </li>
        ))}
      </ul>
    </section>
  );
}

function Records({ records, page, onOpen }) {
  const [query, setQuery] = useState("");
  const [filter, setFilter] = useState("All statuses");
  const visible = records.filter(
    (entry) =>
      `${entry.title} ${entry.id} ${entry.detail}`.toLowerCase().includes(query.trim().toLowerCase()) &&
      (filter === "All statuses" || entry.status === filter),
  );
  return (
    <section className={`${card} rise overflow-hidden`}>
      <div className="flex flex-wrap gap-3 border-b border-white/10 p-4 sm:p-5">
        <label className="relative min-w-0 flex-1 sm:max-w-80">
          <Icon name="search" size={17} className="pointer-events-none absolute left-3 top-3.5 text-slate-400" />
          <span className="sr-only">Search {page.toLowerCase()}</span>
          <input
            className={`${fields} pl-10`}
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search records…"
          />
        </label>
        <select
          aria-label="Filter by status"
          className={`${fields} w-auto max-w-full`}
          value={filter}
          onChange={(e) => setFilter(e.target.value)}
        >
          <option>All statuses</option>
          {[...new Set(records.map((entry) => entry.status))].map((status) => (
            <option key={status}>{status}</option>
          ))}
        </select>
      </div>
      <div className={`hidden grid-cols-[minmax(0,1fr)_minmax(110px,.29fr)_minmax(120px,.29fr)_44px] gap-4 border-b border-white/10 bg-white/[0.03] px-5 py-3 text-xs font-semibold tracking-wider uppercase sm:grid ${muted}`}>
        <span>Name</span>
        <span>Status</span>
        <span>
          {page === "Indent Items"
            ? "Delivery"
            : page === "Invoices"
              ? "Amount"
              : page === "Quotations"
                ? "Requested"
                : "Updated"}
        </span>
        <span className="sr-only">Open</span>
      </div>
      {visible.length ? (
        <ul className="divide-y divide-white/10">
          {visible.map((entry, index) => (
            <li key={entry.id} className="rise" style={stagger(index, 45)}>
              <button
                className="group grid min-h-16 w-full grid-cols-[minmax(0,1fr)_auto] items-center gap-x-3 gap-y-2 px-4 py-3 text-left transition hover:bg-white/[0.06] sm:grid-cols-[minmax(0,1fr)_minmax(110px,.29fr)_minmax(120px,.29fr)_44px] sm:gap-4 sm:px-5"
                onClick={() => onOpen(entry)}
              >
                <span className="flex min-w-0 items-start gap-3">
                  <span className={`hidden size-9 shrink-0 place-items-center rounded-lg transition-transform duration-300 group-hover:scale-110 group-hover:-rotate-6 min-[380px]:grid ${tint}`}>
                    <Icon name={pages.find(([name]) => name === page)?.[1] ?? "quote"} size={17} />
                  </span>
                  <span className="min-w-0 [overflow-wrap:anywhere]">
                    <strong className="block text-white">{entry.title}</strong>
                    <span className={muted}>
                      {entry.id} · {entry.detail}
                    </span>
                  </span>
                </span>
                <span>
                  <Badge>{entry.status}</Badge>
                </span>
                <span className={muted}>
                  {entry.amount === undefined ? date(entry.day, true) : money(entry.amount)}
                </span>
                <Icon
                  name="chevron"
                  size={17}
                  className="justify-self-end text-slate-400 transition-transform group-hover:translate-x-1 group-hover:text-white sm:justify-self-center"
                />
              </button>
            </li>
          ))}
        </ul>
      ) : (
        <p className={`p-8 text-center ${muted}`}>
          {records.length
            ? "No records match your search or filter."
            : "No quotation requests yet. Use Request quotation to create one."}
        </p>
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
      className="pop fixed inset-0 m-auto w-[calc(100%-2rem)] max-w-lg overflow-auto rounded-3xl border border-white/15 bg-[#0a1230]/80 p-0 text-slate-100 shadow-[0_30px_90px_-20px_rgba(37,99,235,.55)] backdrop-blur-2xl backdrop:bg-[#02040c]/70 backdrop:backdrop-blur-sm"
    >
      <div className="p-5 sm:p-6">
        <div className="mb-4 flex items-center justify-between gap-3">
          <h2 className="text-xl font-bold tracking-tight text-white">{title}</h2>
          <button
            aria-label="Close dialog"
            className="grid size-11 shrink-0 place-items-center rounded-xl text-slate-300 transition hover:rotate-90 hover:bg-white/10 hover:text-white"
            onClick={onClose}
          >
            <Icon name="close" />
          </button>
        </div>
        {children}
      </div>
    </dialog>
  );
}

function download(entry) {
  const body = [
    `${company} — ${project}`,
    "Sample portal record",
    `${entry.id}: ${entry.title}`,
    entry.detail,
    `Status: ${entry.status}`,
    entry.amount === undefined
      ? `Updated: ${date(entry.day, true)}`
      : `Amount: ${money(entry.amount)} · ${entry.status === "Paid" ? "Paid" : "Due"} ${date(entry.day, true)}`,
  ].join("\n");
  const url = URL.createObjectURL(new Blob([body], { type: "text/plain" }));
  const link = document.createElement("a");
  link.href = url;
  link.download = `${entry.id.toLowerCase()}-sample.txt`;
  link.click();
  window.setTimeout(() => URL.revokeObjectURL(url), 1000);
}

/* ------------------------------------------------------------------ */
/*  App                                                                */
/* ------------------------------------------------------------------ */
export default function App() {
  const [page, setPage] = useState("Overview");
  const [navOpen, setNavOpen] = useState(false);
  const [modal, setModal] = useState(null);
  const [entry, setEntry] = useState(null);
  const [notice, setNotice] = useState("");
  const [unread, setUnread] = useState(true);
  const [quotes, setQuotes] = useState([
    {
      id: "QT-001",
      title: "Extended monitoring coverage",
      detail: "Pricing for 30 days of post-launch monitoring.",
      status: "Requested",
      day: -5,
    },
  ]);
  const [comments, setComments] = useState([
    {
      author: "Olivia Chen",
      initials: "OC",
      text: "The staging environment is ready for review. Can your team confirm which workflows we should include in the first test pass?",
      day: -4,
    },
    {
      author: "Alex Morgan",
      initials: "AM",
      text: "Thanks, Olivia. Let’s start with customer sign-in and scheduled reporting. Those are our priorities for go-live.",
      day: -3,
    },
  ]);
  const [comment, setComment] = useState("");
  const heading = useRef(null);
  const [recent, setRecent] = useState(activity);

  /* click ripple on every button + cursor-follow glow on glass panels */
  useEffect(() => {
    const onDown = (e) => {
      const target = e.target instanceof Element ? e.target.closest("button:not(:disabled)") : null;
      if (!target) return;
      const rect = target.getBoundingClientRect();
      const size = Math.max(rect.width, rect.height) * 2;
      const dot = document.createElement("span");
      dot.className = "ripple";
      dot.style.width = dot.style.height = `${size}px`;
      dot.style.left = `${e.clientX - rect.left - size / 2}px`;
      dot.style.top = `${e.clientY - rect.top - size / 2}px`;
      target.appendChild(dot);
      dot.addEventListener("animationend", () => dot.remove());
    };
    const onMove = (e) => {
      const el = e.target instanceof Element ? e.target.closest(".glass") : null;
      if (!el) return;
      const rect = el.getBoundingClientRect();
      el.style.setProperty("--mx", `${e.clientX - rect.left}px`);
      el.style.setProperty("--my", `${e.clientY - rect.top}px`);
    };
    document.addEventListener("pointerdown", onDown);
    document.addEventListener("pointermove", onMove);
    return () => {
      document.removeEventListener("pointerdown", onDown);
      document.removeEventListener("pointermove", onMove);
    };
  }, []);

  const go = (next) => {
    setPage(next);
    setNavOpen(false);
    setModal(null);
    setEntry(null);
    window.scrollTo({ top: 0, behavior: "smooth" });
    requestAnimationFrame(() => heading.current?.focus({ preventScroll: true }));
  };
  const openActivity = () => {
    setUnread(false);
    setModal("activity");
  };
  const postComment = (event) => {
    event.preventDefault();
    if (!comment.trim()) return;
    setComments([...comments, { author: "Alex Morgan", initials: "AM", text: comment.trim(), day: 0 }]);
    setRecent([{ ...activity[3], title: "You added a comment", day: 0 }, ...recent]);
    setComment("");
    setNotice("Comment added to this preview session.");
  };
  const createQuote = (event) => {
    event.preventDefault();
    const form = new FormData(event.currentTarget);
    const title = String(form.get("title") ?? "").trim();
    const details = String(form.get("details") ?? "").trim();
    if (!title || !details) return;
    const newQuote = {
      id: `QT-${String(quotes.length + 1).padStart(3, "0")}`,
      title,
      detail: `${String(form.get("category"))} · ${details}`,
      status: "Requested",
      day: 0,
    };
    setQuotes([newQuote, ...quotes]);
    setRecent([
      { icon: "quote", tint, title: "You requested a quotation", detail: title, day: 0, page: "Quotations" },
      ...recent,
    ]);
    go("Quotations");
    setNotice(`Request added to this preview session. It was not sent to ${company}.`);
  };

  const activeInvoices = invoices.filter((invoice) => invoice.status === "Due");
  const metrics = [
    {
      title: "Project progress",
      value: progress,
      format: (n) => `${Math.round(n)}%`,
      detail: "Overall completion",
      icon: "trend",
      page: "Project Timeline",
    },
    {
      title: "Indent items",
      value: items.length,
      detail: `${items.filter((item) => item.status === "Delivered").length} items delivered`,
      icon: "box",
      page: "Indent Items",
    },
    {
      title: "Documents",
      value: documents.length,
      detail: `Latest update ${date(documents[0].day)}`,
      icon: "folder",
      page: "Documents",
    },
    {
      title: "Outstanding invoices",
      value: activeInvoices.reduce((sum, invoice) => sum + (invoice.amount ?? 0), 0),
      format: (n) => money(n),
      detail: `${activeInvoices.length} invoice${activeInvoices.length === 1 ? "" : "s"} due`,
      icon: "receipt",
      page: "Invoices",
    },
  ];
  const pageIndex = pages.findIndex(([name]) => name === page);

  return (
    <div className="relative isolate min-h-screen">
      <style>{css}</style>

      {/* ambient background */}
      <div aria-hidden="true" className="pointer-events-none fixed inset-0 -z-10 overflow-hidden">
        <div
          className="absolute -left-40 -top-40 size-[560px] rounded-full bg-blue-600/30 blur-[120px]"
          style={{ animation: "drift 18s ease-in-out infinite" }}
        />
        <div
          className="absolute -right-32 top-1/4 size-[480px] rounded-full bg-sky-500/20 blur-[120px]"
          style={{ animation: "drift 22s ease-in-out -6s infinite" }}
        />
        <div
          className="absolute -bottom-48 left-1/3 size-[520px] rounded-full bg-indigo-700/30 blur-[130px]"
          style={{ animation: "drift 26s ease-in-out -12s infinite" }}
        />
        <div
          className="absolute inset-0 opacity-[.5]"
          style={{
            backgroundImage:
              "linear-gradient(rgba(148,180,255,.05) 1px,transparent 1px),linear-gradient(90deg,rgba(148,180,255,.05) 1px,transparent 1px)",
            backgroundSize: "44px 44px",
            maskImage: "radial-gradient(ellipse at 50% 20%,#000 20%,transparent 75%)",
            WebkitMaskImage: "radial-gradient(ellipse at 50% 20%,#000 20%,transparent 75%)",
          }}
        />
      </div>

      <a
        href="#main"
        className="sr-only z-50 rounded-md bg-white px-4 py-3 text-slate-900 focus:not-sr-only focus:fixed focus:left-4 focus:top-4"
      >
        Skip to content
      </a>

      {/* mobile scrim */}
      <div
        onClick={() => setNavOpen(false)}
        className={`fixed inset-0 z-30 bg-[#02040c]/60 backdrop-blur-sm transition-opacity duration-500 md:hidden ${navOpen ? "opacity-100" : "pointer-events-none opacity-0"}`}
      />

      <aside
        id="portal-navigation"
        className={`fixed inset-y-0 left-0 z-40 flex w-[250px] flex-col overflow-y-auto border-r border-white/10 bg-[#070c20]/70 backdrop-blur-2xl transition-[transform,visibility] duration-500 ease-[cubic-bezier(.22,1,.36,1)] md:visible md:translate-x-0 ${navOpen ? "visible translate-x-0" : "invisible -translate-x-full"}`}
      >
        <div className="px-6 pb-8 pt-7">
          <AtrasLogo />
        </div>
        <nav aria-label="Portal navigation" className="px-4">
          <p className="mb-2 px-3 text-xs font-semibold tracking-[.16em] text-sky-200/60 uppercase">Workspace</p>
          <ul className="relative space-y-1">
            <span
              aria-hidden="true"
              className="absolute inset-x-0 top-0 h-11 rounded-xl border border-sky-300/30 bg-linear-to-r from-blue-500/35 to-sky-400/10 shadow-[0_0_28px_-6px_rgba(59,130,246,.8)]"
              style={{
                transform: `translateY(${pageIndex * 48}px)`,
                transition: "transform .6s cubic-bezier(.34,1.35,.64,1)",
              }}
            >
              <span className="absolute left-0 top-2.5 h-6 w-[3px] rounded-r-full bg-sky-300" />
            </span>
            {pages.map(([name, icon]) => (
              <li key={name}>
                <button
                  aria-current={page === name ? "page" : undefined}
                  onClick={() => go(name)}
                  className={`group flex min-h-11 w-full items-center gap-3 rounded-xl px-3 text-left transition-colors duration-300 ${page === name ? "font-semibold text-white" : "font-medium text-slate-400 hover:text-white"}`}
                >
                  <Icon name={icon} size={18} className="transition-transform duration-300 group-hover:scale-125" />
                  {name}
                </button>
              </li>
            ))}
          </ul>
        </nav>
        <div className="mt-auto px-4 pb-4 pt-5">
          <button
            className="group flex min-h-11 w-full items-center gap-3 rounded-xl px-3 text-left font-medium text-slate-400 transition hover:bg-white/5 hover:text-white"
            onClick={() => setModal("help")}
          >
            <Icon name="help" size={18} className="transition-transform duration-500 group-hover:rotate-[360deg]" />
            Help &amp; support
          </button>
          <div className="mt-3 flex items-center gap-3 border-t border-white/10 px-2 pt-4">
            <span className="grid size-10 shrink-0 place-items-center rounded-full bg-linear-to-br from-blue-500 to-blue-900 font-bold text-white ring-2 ring-white/20">
              AM
            </span>
            <div>
              <p className="font-semibold text-white">Alex Morgan</p>
              <p className="text-sky-200/60">Client</p>
            </div>
          </div>
        </div>
      </aside>

      <div className="md:ml-[250px]">
        <header className="sticky top-0 z-20 border-b border-white/10 bg-[#060913]/60 backdrop-blur-xl">
          <div className="mx-auto flex min-h-16 max-w-[1490px] items-center justify-between gap-2 px-4 sm:px-7 lg:px-9">
            <div className="flex min-w-0 items-center gap-2.5 text-slate-400">
              <button
                aria-label={navOpen ? "Close navigation" : "Open navigation"}
                aria-expanded={navOpen}
                aria-controls="portal-navigation"
                onClick={() => setNavOpen(!navOpen)}
                className="grid size-11 shrink-0 place-items-center rounded-xl border border-white/10 bg-white/5 text-white transition hover:bg-white/10 md:hidden"
              >
                <Icon name={navOpen ? "close" : "menu"} />
              </button>
              <span className="md:hidden">
                <AtrasLogo compact />
              </span>
              <span className="hidden sm:inline">Workspace</span>
              <Icon name="chevron" size={14} className="hidden shrink-0 sm:block" />
              <span className="truncate font-semibold text-white">{project}</span>
            </div>
            <div className="flex shrink-0 items-center gap-2.5">
              <button
                aria-label={unread ? "Notifications, new updates" : "Notifications"}
                onClick={openActivity}
                className="group grid size-11 place-items-center rounded-xl border border-white/10 bg-white/5 text-slate-300 transition hover:border-sky-300/40 hover:bg-white/10 hover:text-white"
              >
                <Icon name="bell" size={18} className="origin-top transition-transform duration-500 group-hover:rotate-[16deg]" />
                {unread && (
                  <span className="pulse-ring absolute right-2.5 top-2.5 size-2 rounded-full border border-[#060913] bg-sky-400" />
                )}
              </button>
            </div>
          </div>
        </header>

        <main id="main" className="mx-auto max-w-[1490px] px-4 pb-7 pt-6 sm:px-7 lg:px-9 lg:pt-8">
          <div key={`head-${page}`} className="page-in mb-6 flex flex-wrap items-end justify-between gap-4">
            <div>
              <p className="mb-2 flex items-center gap-2 text-sm font-semibold tracking-[.14em] text-sky-300 uppercase">
                <span className="relative flex size-2">
                  <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-sky-400 opacity-75" />
                  <span className="relative size-2 rounded-full bg-sky-400" />
                </span>
                Client workspace
              </p>
              <h1
                ref={heading}
                tabIndex={-1}
                className="bg-linear-to-r from-white via-white to-sky-300 bg-clip-text text-[clamp(1.8rem,4vw,2.6rem)] leading-[1.12] font-extrabold tracking-[-.04em] text-transparent outline-none"
              >
                {page === "Overview" ? "Project overview" : page}
              </h1>
              <p className={`mt-2 text-[15px] ${muted}`}>
                {page === "Overview" ? `Welcome back, Alex. ${descriptions[page]}` : descriptions[page]}
              </p>
            </div>
            <button
              className={primary}
              onClick={() => {
                setNotice("");
                setModal("quotation");
              }}
            >
              <Icon name="plus" size={18} /> Request quotation
            </button>
          </div>

          {notice && (
            <div
              role="status"
              className="drop glass mb-5 flex items-center justify-between gap-2 rounded-xl px-4 py-1 text-sky-100"
            >
              <span>{notice}</span>
              <button
                aria-label="Dismiss message"
                className="grid size-11 shrink-0 place-items-center rounded-lg transition hover:bg-white/10"
                onClick={() => setNotice("")}
              >
                <Icon name="close" size={17} />
              </button>
            </div>
          )}

          <div key={page} className="page-in">
            {page === "Overview" && (
              <>
                <section
                  className="rise relative isolate flex min-h-[250px] flex-wrap items-end justify-between gap-6 overflow-hidden rounded-3xl border border-white/15 bg-linear-to-br from-[#14307f]/70 via-[#0a1433]/70 to-[#1b3f9c]/40 px-5 py-6 text-white shadow-[0_30px_80px_-30px_rgba(37,99,235,.6),inset_0_1px_0_rgba(255,255,255,.15)] backdrop-blur-xl sm:px-7 sm:py-7 lg:px-8"
                  aria-labelledby="project-name"
                >
                  <CloudArtwork />
                  <span className="absolute inset-0 -z-10 bg-linear-to-r from-[#060913]/80 via-[#060913]/30 to-transparent" />
                  <div className="sm:pb-0.5">
                    <div className="mb-3 inline-flex items-center gap-2 rounded-full border border-sky-300/30 bg-sky-400/10 px-3 py-1 text-xs font-semibold text-sky-100 backdrop-blur">
                      <span className="size-1.5 animate-pulse rounded-full bg-sky-300" /> In progress
                    </div>
                    <h2
                      id="project-name"
                      className="text-[clamp(1.85rem,4vw,2.9rem)] leading-tight font-extrabold tracking-[-.04em]"
                    >
                      {project}
                    </h2>
                    <p className="mt-2 text-[15px] text-blue-100/80">
                      Cloud infrastructure modernization &amp; rollout
                    </p>
                    <div className="mt-5 flex flex-wrap gap-x-5 gap-y-2 text-blue-100/80">
                      <span className="inline-flex items-center gap-1.5">
                        <Icon name="box" size={16} /> Project NS-024
                      </span>
                      <span className="inline-flex items-center gap-1.5">
                        <Icon name="calendar" size={16} /> Go-live {date(milestones[3].day, true)}
                      </span>
                    </div>
                  </div>
                  <div className="glass flex w-full max-w-[290px] items-center gap-4 rounded-2xl p-4">
                    <ProgressRing value={progress} />
                    <div>
                      <p className="font-semibold text-white">Overall progress</p>
                      <p className="mt-1 text-blue-100/70">
                        Phase {milestones.findIndex((step) => step.progress > 0 && step.progress < 100) + 1} of{" "}
                        {milestones.length}
                      </p>
                    </div>
                  </div>
                </section>

                <div className="my-5 grid grid-cols-1 gap-3 min-[440px]:grid-cols-2 xl:grid-cols-4 xl:gap-4">
                  {metrics.map((metric, i) => (
                    <button
                      key={metric.title}
                      onClick={() => go(metric.page)}
                      style={stagger(i + 1, 80)}
                      className={`${card} lift rise group flex min-h-[116px] items-start justify-between gap-2 p-4 text-left`}
                    >
                      <div>
                        <p className="font-semibold text-slate-400">{metric.title}</p>
                        <p className="mt-1 text-[30px] leading-tight font-bold tracking-tight text-white">
                          <Count value={metric.value} format={metric.format} />
                        </p>
                        <p className={`mt-1 ${muted}`}>{metric.detail}</p>
                      </div>
                      <span
                        className={`grid size-10 shrink-0 place-items-center rounded-xl transition-all duration-300 group-hover:scale-110 group-hover:-rotate-6 group-hover:bg-sky-400/30 ${tint}`}
                      >
                        <Icon name={metric.icon} size={18} />
                      </span>
                    </button>
                  ))}
                </div>

                <div className="grid gap-4 xl:grid-cols-[1.12fr_1fr]">
                  <Timeline onView={() => go("Project Timeline")} />
                  <Activity entries={recent} onView={go} openAll={openActivity} />
                </div>
              </>
            )}

            {page === "Project Timeline" && <Timeline full onView={() => {}} />}

            {(page === "Indent Items" ||
              page === "Documents" ||
              page === "Invoices" ||
              page === "Quotations") && (
              <Records
                key={page}
                page={page}
                records={
                  page === "Indent Items"
                    ? items
                    : page === "Documents"
                      ? documents
                      : page === "Invoices"
                        ? invoices
                        : quotes
                }
                onOpen={setEntry}
              />
            )}

            {page === "Comments" && (
              <section className={`${card} rise p-5 sm:p-6`}>
                <PanelHead
                  title="Project discussion"
                  detail="Comments added here are visible only in this preview session."
                />
                <ul className="mt-4 divide-y divide-white/10">
                  {comments.map((message, index) => (
                    <li key={index} className="pop flex gap-3 py-4" style={stagger(index, 90)}>
                      <span
                        className={`grid size-10 shrink-0 place-items-center rounded-full font-bold ${tint}`}
                      >
                        {message.initials}
                      </span>
                      <div className="min-w-0">
                        <p>
                          <strong className="text-white">{message.author}</strong>{" "}
                          <span className={`ml-1 ${muted}`}>
                            · {message.day === 0 ? "Today" : date(message.day)}
                          </span>
                        </p>
                        <p className="mt-1 whitespace-pre-wrap text-slate-300 [overflow-wrap:anywhere]">
                          {message.text}
                        </p>
                      </div>
                    </li>
                  ))}
                </ul>
                <form onSubmit={postComment} className="mt-4 border-t border-white/10 pt-5">
                  <label className="mb-2 block font-semibold text-white" htmlFor="comment">
                    Add a comment
                  </label>
                  <textarea
                    id="comment"
                    className={`${fields} min-h-24`}
                    value={comment}
                    maxLength={1500}
                    onChange={(e) => setComment(e.target.value)}
                    required
                    placeholder="Share a question or project update…"
                  />
                  <div className="mt-3 flex justify-end">
                    <button
                      className={`${primary} disabled:cursor-not-allowed disabled:opacity-40 disabled:shadow-none`}
                      disabled={!comment.trim()}
                    >
                      <Icon name="send" size={17} /> Post comment
                    </button>
                  </div>
                </form>
              </section>
            )}
          </div>

          <footer className={`mt-6 flex flex-wrap justify-between gap-2 ${muted}`}>
            <span>
              {company} · {project}
            </span>
            <span>Preview · Sample data</span>
          </footer>
        </main>
      </div>

      {modal === "quotation" && (
        <Modal title="Request a quotation" onClose={() => setModal(null)}>
          <p className={`mb-4 ${muted}`}>
            Tell us what you’d like priced. This preview keeps requests in this session only.
          </p>
          <form onSubmit={createQuote} className="space-y-4">
            <label className="block font-semibold text-white">
              Item or service
              <input
                className={`${fields} mt-1.5 block font-normal`}
                name="title"
                required
                maxLength={80}
                pattern=".*\S.*"
                placeholder="e.g. Additional staging environment"
              />
            </label>
            <label className="block font-semibold text-white">
              Category
              <select className={`${fields} mt-1.5 block font-normal`} name="category">
                <option>Cloud services</option>
                <option>Hardware &amp; networking</option>
                <option>Software &amp; licensing</option>
                <option>Implementation &amp; support</option>
                <option>Other</option>
              </select>
            </label>
            <label className="block font-semibold text-white">
              Request details
              <textarea
                className={`${fields} mt-1.5 block min-h-24 font-normal`}
                name="details"
                required
                maxLength={600}
                placeholder="Include quantities, timing, or technical requirements."
              />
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
        <Modal title="Project activity" onClose={() => setModal(null)}>
          <ul className="divide-y divide-white/10">
            {recent.map((update, index) => (
              <li key={index} className="rise" style={stagger(index, 60)}>
                <button
                  onClick={() => go(update.page)}
                  className="group flex min-h-14 w-full items-center gap-3 rounded-lg px-1 py-2 text-left transition hover:bg-white/5"
                >
                  <span className={`grid size-9 shrink-0 place-items-center rounded-lg ${update.tint}`}>
                    <Icon name={update.icon} size={17} />
                  </span>
                  <span className="min-w-0 flex-1 [overflow-wrap:anywhere]">
                    <strong className="block text-white">{update.title}</strong>
                    <span className={muted}>
                      {update.detail} · {update.day === 0 ? "Today" : date(update.day)}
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
          <p className={`mb-4 ${muted}`}>
            Use Comments for project questions and Quotations for pricing requests. This preview does not send
            messages to {company}.
          </p>
          <button className={primary} onClick={() => go("Comments")}>
            Go to comments <Icon name="arrow" size={17} />
          </button>
        </Modal>
      )}

      {entry && (
        <Modal title={entry.title} onClose={() => setEntry(null)}>
          <div className="flex flex-wrap items-center gap-3">
            <span className="font-semibold text-slate-400">{entry.id}</span>
            <Badge>{entry.status}</Badge>
          </div>
          <p className="mt-3 whitespace-pre-wrap text-slate-200 [overflow-wrap:anywhere]">{entry.detail}</p>
          <p className={`mt-2 ${muted}`}>
            {page === "Indent Items"
              ? entry.status === "Delivered"
                ? "Delivered"
                : "Estimated delivery"
              : page === "Invoices"
                ? entry.status === "Paid"
                  ? "Paid"
                  : "Due"
                : page === "Quotations"
                  ? "Requested"
                  : "Updated"}{" "}
            {date(entry.day, true)}
          </p>
          {entry.amount !== undefined && (
            <p className="mt-4 text-3xl font-extrabold tracking-tight text-white">{money(entry.amount)}</p>
          )}
          {(page === "Documents" || page === "Invoices") && (
            <button className={`${secondary} mt-5`} onClick={() => download(entry)}>
              <Icon name="download" size={17} /> Download sample
            </button>
          )}
        </Modal>
      )}
    </div>
  );
}
