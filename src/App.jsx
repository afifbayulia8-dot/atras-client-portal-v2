import { useEffect, useRef, useState } from "react";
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
  down: "m6 9 6 6 6-6",
  pin: "M19 10c0 5-7 10-7 10S5 15 5 10a7 7 0 1 1 14 0zM12 10h.01",
  calendar: "M4 6h16v14H4zM8 3v6m8-6v6M4 11h16",
  check: "m5 12 4 4L19 6",
  clock: "M21 12a9 9 0 1 1-18 0 9 9 0 0 1 18 0zM12 7v5l3 2",
  download: "M12 3v12m-4-4 4 4 4-4M4 16v4h16v-4",
  close: "m6 6 12 12M6 18 18 6",
  menu: "M4 6h16M4 12h16M4 18h16",
  help: "M21 12a9 9 0 1 1-18 0 9 9 0 0 1 18 0zM9 9a3 3 0 1 1 4 3c-1 .4-1 1-1 2m0 3h.01",
  send: "m3 4 18 8-18 8 4-8zm4 8h14",
  search: "M16 10a6 6 0 1 1-12 0 6 6 0 0 1 12 0zm-1.5 4.5L21 21",
  trend: "m3 16 6-6 4 4 7-8m-6 0h6v6",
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
const company = "Northstack";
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
  {
    id: "IT-001",
    title: "Edge gateway appliances",
    detail: "Network hardware · Qty 2",
    status: "In production",
    day: 10,
  },
  {
    id: "IT-002",
    title: "Private connectivity circuit",
    detail: "Network services · Qty 1",
    status: "Ordered",
    day: 14,
  },
  {
    id: "IT-003",
    title: "Cloud compute reservations",
    detail: "Infrastructure · Qty 2",
    status: "Delivered",
    day: -3,
  },
  {
    id: "IT-004",
    title: "10 GbE transceivers",
    detail: "Network hardware · Qty 4",
    status: "Ordered",
    day: 8,
  },
  {
    id: "IT-005",
    title: "Monitoring licenses",
    detail: "Software · 6 seats",
    status: "Awaiting approval",
    day: 20,
  },
  {
    id: "IT-006",
    title: "Object storage subscription",
    detail: "Cloud services · Qty 1",
    status: "Delivered",
    day: -4,
  },
  {
    id: "IT-007",
    title: "Backup gateway appliance",
    detail: "Backup infrastructure · Qty 1",
    status: "In production",
    day: 16,
  },
  {
    id: "IT-008",
    title: "Test environment licenses",
    detail: "Software · 3 seats",
    status: "Ordered",
    day: 19,
  },
];
const documents = [
  {
    id: "DOC-006",
    title: "Updated migration runbook",
    detail: "Operations · Revision 02",
    status: "Current",
    day: -1,
  },
  {
    id: "DOC-005",
    title: "Acceptance test plan",
    detail: "Quality assurance · Revision 01",
    status: "Current",
    day: -4,
  },
  {
    id: "DOC-004",
    title: "Cloud architecture diagram",
    detail: "Architecture · Revision 01",
    status: "Current",
    day: -7,
  },
  {
    id: "DOC-003",
    title: "Solution design",
    detail: "Architecture · Revision 02",
    status: "Approved",
    day: -21,
  },
  {
    id: "DOC-002",
    title: "Infrastructure inventory",
    detail: "Discovery · Revision 01",
    status: "Current",
    day: -42,
  },
  {
    id: "DOC-001",
    title: "Project brief",
    detail: "Project scope · Revision 01",
    status: "Approved",
    day: -45,
  },
];
const invoices = [
  {
    id: "INV-003",
    title: "Infrastructure procurement",
    detail: "Cloud services and network hardware",
    status: "Due",
    day: 7,
    amount: 4200,
  },
  {
    id: "INV-002",
    title: "Solution architecture",
    detail: "Technical design services",
    status: "Paid",
    day: -12,
    amount: 2800,
  },
  {
    id: "INV-001",
    title: "Project retainer",
    detail: "Project initiation",
    status: "Paid",
    day: -41,
    amount: 1500,
  },
];
const activity = [
  {
    icon: "folder",
    tint: "bg-sage text-pine",
    title: "Updated migration runbook uploaded",
    detail: `Olivia from ${company}`,
    day: -1,
    page: "Documents",
  },
  {
    icon: "box",
    tint: "bg-sage text-pine",
    title: "Edge gateways in production",
    detail: "Indent item updated",
    day: -2,
    page: "Indent Items",
  },
  {
    icon: "receipt",
    tint: "bg-sage text-pine",
    title: "Infrastructure invoice issued",
    detail: "Invoice INV-003",
    day: -3,
    page: "Invoices",
  },
  {
    icon: "chat",
    tint: "bg-sage text-pine",
    title: "New comment from Olivia",
    detail: "Project discussion",
    day: -4,
    page: "Comments",
  },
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
const card = "rounded-xl border border-line bg-white shadow-[0_2px_6px_#0c173107]";
const button = "inline-flex min-h-11 items-center justify-center gap-2 rounded-lg px-4 font-bold";
const primary = `${button} bg-electric text-white hover:bg-pine`;
const secondary = `${button} border border-line bg-white text-pine hover:bg-sage`;
const textButton =
  "inline-flex min-h-11 items-center gap-2 rounded-md px-1 font-bold text-pine hover:underline";
const fields = "min-h-11 w-full rounded-lg border border-[#aebbd2] bg-white px-3 py-2.5 text-ink";
function Badge({ children }) {
  const tone = ["Completed", "Paid", "Approved", "Delivered", "Current"].includes(children)
    ? "bg-sage text-pine"
    : [
          "In Progress",
          "In progress",
          "In production",
          "Due",
          "Awaiting approval",
          "Requested",
        ].includes(children)
      ? "bg-[#dce7ff] text-[#1e3887]"
      : "bg-paper text-muted";
  return (
    <span
      className={`inline-flex rounded-full px-2.5 py-1 text-xs font-bold whitespace-nowrap ${tone}`}
    >
      {children}
    </span>
  );
}
function Mark() {
  return (
    <span className="grid size-10 shrink-0 place-items-center rounded-[10px] bg-electric text-white">
      <svg
        width="24"
        height="24"
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.7"
        strokeLinejoin="round"
        aria-hidden="true"
      >
        <path d="m3 9 9-5 9 5-9 5zM3 13l9 5 9-5M3 17l9 5 9-5" />
      </svg>
    </span>
  );
}
function CloudArtwork() {
  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 480 280"
      className="pointer-events-none absolute -right-16 top-[-42px] -z-10 h-[340px] w-[580px] opacity-45 sm:right-0 sm:opacity-85 lg:right-10"
    >
      <defs>
        <pattern id="cloud-grid" width="24" height="24" patternUnits="userSpaceOnUse">
          <path d="M24 0H0V24" fill="none" stroke="#6287f3" strokeOpacity=".23" />
        </pattern>
        <radialGradient id="cloud-halo">
          <stop stopColor="#2d61dc" stopOpacity=".55" />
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
function PanelHead({ title, detail, action }) {
  return (
    <div className="flex flex-wrap items-start justify-between gap-x-4 gap-y-1">
      <div>
        <h2 className="font-display text-lg font-extrabold tracking-[-.025em]">{title}</h2>
        <p className="mt-1 text-muted">{detail}</p>
      </div>
      {action}
    </div>
  );
}
function Timeline({ full = false, onView }) {
  return (
    <section className={`${card} p-5 sm:p-6`}>
      <PanelHead
        title="Project milestones"
        detail="Track progress across each project phase."
        action={
          !full && (
            <button className={textButton} onClick={onView}>
              View timeline <Icon name="arrow" size={16} />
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
              className={`relative flex gap-3 ${index < milestones.length - 1 ? "pb-4" : ""}`}
            >
              {index < milestones.length - 1 && (
                <span
                  className={`absolute bottom-0 left-[15px] top-8 w-px ${completed ? "bg-[#acc0ef]" : "bg-line"}`}
                />
              )}
              <span
                className={`relative z-10 grid size-8 shrink-0 place-items-center rounded-full border font-bold ${completed ? "border-sage bg-sage text-pine" : current ? "border-pine bg-pine text-white" : "border-line bg-paper text-muted"}`}
              >
                {completed ? (
                  <Icon name="check" size={16} />
                ) : (
                  <span className="text-xs">{String(index + 1).padStart(2, "0")}</span>
                )}
              </span>
              <div className="flex min-w-0 flex-1 flex-wrap items-start justify-between gap-x-2 gap-y-1">
                <div>
                  <h3 className="font-bold">{step.title}</h3>
                  <p className="mt-0.5 text-muted">
                    {full
                      ? step.text
                      : `${completed ? "Completed" : current ? "Target completion" : "Scheduled"} ${date(step.day)}`}
                  </p>
                  {full && (
                    <p className="mt-1 text-muted">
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
    <section className={`${card} p-5 sm:p-6`}>
      <PanelHead
        title="Recent activity"
        detail="The latest updates on your project."
        action={
          <button className={textButton} onClick={openAll}>
            View all <Icon name="arrow" size={16} />
          </button>
        }
      />
      <ul className="mt-3 divide-y divide-line">
        {entries.slice(0, 4).map((entry, index) => (
          <li key={`${entry.title}-${index}`}>
            <button
              onClick={() => onView(entry.page)}
              className="flex min-h-14 w-full items-center gap-3 rounded-md py-2 text-left hover:bg-paper"
            >
              <span className={`grid size-9 shrink-0 place-items-center rounded-lg ${entry.tint}`}>
                <Icon name={entry.icon} size={17} />
              </span>
              <span className="min-w-0 flex-1">
                <span className="block font-bold">{entry.title}</span>
                <span className="block text-muted">{entry.detail}</span>
              </span>
              <span className="shrink-0 text-muted">
                {entry.day === 0 ? "Today" : date(entry.day)}
              </span>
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
      `${entry.title} ${entry.id} ${entry.detail}`
        .toLowerCase()
        .includes(query.trim().toLowerCase()) &&
      (filter === "All statuses" || entry.status === filter),
  );
  return (
    <section className={`${card} overflow-hidden`}>
      <div className="flex flex-wrap gap-3 border-b border-line p-4 sm:p-5">
        <label className="relative min-w-0 flex-1 sm:max-w-80">
          <Icon name="search" size={17} className="absolute left-3 top-3.5 text-muted" />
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
      <div className="hidden grid-cols-[minmax(0,1fr)_minmax(110px,.29fr)_minmax(120px,.29fr)_44px] gap-4 border-b border-line bg-paper px-5 py-3 font-bold text-muted sm:grid">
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
        <ul className="divide-y divide-line">
          {visible.map((entry) => (
            <li key={entry.id}>
              <button
                className="grid min-h-16 w-full grid-cols-[minmax(0,1fr)_auto] items-center gap-x-3 gap-y-2 px-4 py-3 text-left hover:bg-paper sm:grid-cols-[minmax(0,1fr)_minmax(110px,.29fr)_minmax(120px,.29fr)_44px] sm:gap-4 sm:px-5"
                onClick={() => onOpen(entry)}
              >
                <span className="flex min-w-0 items-start gap-3">
                  <span className="hidden size-9 shrink-0 place-items-center rounded-lg bg-sage text-pine min-[380px]:grid">
                    <Icon name={pages.find(([name]) => name === page)?.[1] ?? "quote"} size={17} />
                  </span>
                  <span className="min-w-0 [overflow-wrap:anywhere]">
                    <strong className="block">{entry.title}</strong>
                    <span className="text-muted">
                      {entry.id} · {entry.detail}
                    </span>
                  </span>
                </span>
                <span>
                  <Badge>{entry.status}</Badge>
                </span>
                <span className="text-muted">
                  {entry.amount === undefined ? date(entry.day, true) : money(entry.amount)}
                </span>
                <Icon
                  name="chevron"
                  size={17}
                  className="justify-self-end text-muted sm:justify-self-center"
                />
              </button>
            </li>
          ))}
        </ul>
      ) : (
        <p className="p-8 text-center text-muted">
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
      className="fixed inset-0 m-auto w-[calc(100%-2rem)] max-w-lg overflow-auto rounded-2xl bg-white p-0 text-ink shadow-xl backdrop:bg-navy/60"
    >
      <div className="p-5 sm:p-6">
        <div className="mb-4 flex items-center justify-between gap-3">
          <h2 className="font-display text-xl font-extrabold">{title}</h2>
          <button
            aria-label="Close dialog"
            className="grid size-11 shrink-0 place-items-center rounded-lg hover:bg-paper"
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
  const go = (next) => {
    setPage(next);
    setNavOpen(false);
    setModal(null);
    setEntry(null);
    window.scrollTo({ top: 0 });
    requestAnimationFrame(() => heading.current?.focus({ preventScroll: true }));
  };
  const openActivity = () => {
    setUnread(false);
    setModal("activity");
  };
  const postComment = (event) => {
    event.preventDefault();
    if (!comment.trim()) return;
    setComments([
      ...comments,
      { author: "Alex Morgan", initials: "AM", text: comment.trim(), day: 0 },
    ]);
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
      {
        icon: "quote",
        tint: "bg-sage text-pine",
        title: "You requested a quotation",
        detail: title,
        day: 0,
        page: "Quotations",
      },
      ...recent,
    ]);
    go("Quotations");
    setNotice("Request added to this preview session. It was not sent to Northstack.");
  };
  const activeInvoices = invoices.filter((invoice) => invoice.status === "Due");
  const metrics = [
    {
      title: "Project progress",
      value: `${progress}%`,
      detail: "Overall completion",
      icon: "trend",
      page: "Project Timeline",
    },
    {
      title: "Indent items",
      value: String(items.length),
      detail: `${items.filter((item) => item.status === "Delivered").length} items delivered`,
      icon: "box",
      page: "Indent Items",
    },
    {
      title: "Documents",
      value: String(documents.length),
      detail: `Latest update ${date(documents[0].day)}`,
      icon: "folder",
      page: "Documents",
    },
    {
      title: "Outstanding invoices",
      value: money(activeInvoices.reduce((sum, invoice) => sum + (invoice.amount ?? 0), 0)),
      detail: `${activeInvoices.length} invoice${activeInvoices.length === 1 ? "" : "s"} due`,
      icon: "receipt",
      page: "Invoices",
    },
  ];
  return (
    <div className="min-h-screen">
      <a
        href="#main"
        className="sr-only z-50 rounded-md bg-white px-4 py-3 focus:not-sr-only focus:fixed focus:left-4 focus:top-4"
      >
        Skip to content
      </a>
      <aside
        id="portal-navigation"
        className={`${navOpen ? "flex" : "hidden"} z-30 flex-col bg-navy text-white md:fixed md:inset-y-0 md:flex md:w-[234px] md:overflow-y-auto`}
      >
        <div className="flex items-center gap-3 px-6 pb-8 pt-7">
          <Mark />
          <div>
            <p className="font-display text-xl font-bold leading-tight tracking-[-.04em]">
              {company}
            </p>
            <p className="mt-0.5 text-[#afbddb]">Client Portal</p>
          </div>
        </div>
        <nav aria-label="Portal navigation" className="px-4">
          <p className="mb-2 px-3 text-sm font-bold tracking-[.10em] text-[#afbddb] uppercase">
            Workspace
          </p>
          <ul className="space-y-1">
            {pages.map(([name, icon]) => (
              <li key={name}>
                <button
                  aria-current={page === name ? "page" : undefined}
                  onClick={() => go(name)}
                  className={`flex min-h-11 w-full items-center gap-3 rounded-lg border px-3 text-left ${page === name ? "border-[#415da1] bg-[#233b77] font-bold text-white" : "border-transparent font-medium text-[#c0cce5] hover:bg-white/10 hover:text-white"}`}
                >
                  <Icon name={icon} size={18} />
                  {name}
                </button>
              </li>
            ))}
          </ul>
        </nav>
        <div className="mt-auto px-4 pb-4 pt-5">
          <button
            className="flex min-h-11 w-full items-center gap-3 rounded-lg px-3 text-left font-medium text-[#c0cce5] hover:bg-white/10"
            onClick={() => setModal("help")}
          >
            <Icon name="help" size={18} /> Help &amp; support
          </button>
          <div className="mt-3 flex items-center gap-3 border-t border-white/20 px-2 pt-4">
            <span className="grid size-10 shrink-0 place-items-center rounded-full bg-[#2b447e] font-bold text-white">
              AM
            </span>
            <div>
              <p className="font-bold">Alex Morgan</p>
              <p className="text-[#afbddb]">Client</p>
            </div>
          </div>
        </div>
      </aside>
      <div className="md:ml-[234px]">
        <header className="border-b border-line bg-white">
          <div className="mx-auto flex min-h-16 max-w-[1490px] items-center justify-between gap-2 px-4 sm:px-7 lg:px-9">
            <div className="flex min-w-0 items-center gap-2.5 text-muted">
              <button
                aria-label={navOpen ? "Close navigation" : "Open navigation"}
                aria-expanded={navOpen}
                aria-controls="portal-navigation"
                onClick={() => setNavOpen(!navOpen)}
                className="grid size-11 shrink-0 place-items-center rounded-lg hover:bg-paper md:hidden"
              >
                <Icon name={navOpen ? "close" : "menu"} />
              </button>
              <span className="hidden sm:inline">Workspace</span>
              <Icon name="chevron" size={14} className="hidden shrink-0 sm:block" />
              <span className="truncate font-bold text-ink">{project}</span>
            </div>
            <div className="flex shrink-0 items-center gap-2.5">
              <button
                aria-label={unread ? "Notifications, new updates" : "Notifications"}
                onClick={openActivity}
                className="relative grid size-11 place-items-center rounded-lg border border-line text-muted hover:bg-paper"
              >
                <Icon name="bell" size={18} />
                {unread && (
                  <span className="absolute right-2.5 top-2.5 size-2 rounded-full border border-white bg-electric" />
                )}
              </button>
            </div>
          </div>
        </header>
        <main id="main" className="mx-auto max-w-[1490px] px-4 pb-7 pt-6 sm:px-7 lg:px-9 lg:pt-8">
          <div className="mb-6 flex flex-wrap items-end justify-between gap-4">
            <div>
              <p className="mb-2 flex items-center gap-2 text-sm font-bold uppercase tracking-[.12em] text-pine">
                <span className="size-2 rounded-sm bg-electric" /> Client workspace
              </p>
              <h1
                ref={heading}
                tabIndex={-1}
                className="font-display text-[clamp(1.8rem,4vw,2.55rem)] leading-[1.12] font-extrabold tracking-[-.055em]"
              >
                {page === "Overview" ? "Project overview" : page}
              </h1>
              <p className="mt-2 text-[15px] text-muted">
                {page === "Overview"
                  ? `Welcome back, Alex. ${descriptions[page]}`
                  : descriptions[page]}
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
              className="mb-5 flex items-center justify-between gap-2 rounded-lg border border-line bg-sage px-4 py-1 text-pine"
            >
              <span>{notice}</span>
              <button
                aria-label="Dismiss message"
                className="grid size-11 shrink-0 place-items-center rounded-lg hover:bg-white"
                onClick={() => setNotice("")}
              >
                <Icon name="close" size={17} />
              </button>
            </div>
          )}
          {page === "Overview" && (
            <>
              <section
                className="relative isolate flex min-h-[237px] flex-wrap items-end justify-between gap-5 overflow-hidden rounded-2xl bg-linear-to-br from-navy via-[#102453] to-[#1c3d87] px-5 py-6 text-white sm:px-7 sm:py-7 lg:px-8"
                aria-labelledby="project-name"
              >
                <CloudArtwork />
                <span className="absolute inset-0 -z-10 bg-linear-to-r from-navy via-navy/75 to-transparent" />
                <div className="sm:pb-0.5">
                  <div className="mb-3 inline-flex items-center gap-2 rounded-full border border-[#637fca] bg-[#20386d] px-3 py-1 text-xs font-bold text-white">
                    <span className="size-1.5 rounded-full bg-[#a6bfff]" /> In progress
                  </div>
                  <h2
                    id="project-name"
                    className="font-display text-[clamp(1.85rem,4vw,2.9rem)] leading-tight font-bold tracking-[-.05em]"
                  >
                    {project}
                  </h2>
                  <p className="mt-2 text-[15px] text-[#dbe5ff]">
                    Cloud infrastructure modernization &amp; rollout
                  </p>
                  <div className="mt-5 flex flex-wrap gap-x-5 gap-y-2 text-[#dbe5ff]">
                    <span className="inline-flex items-center gap-1.5">
                      <Icon name="box" size={16} /> Project NS-024
                    </span>
                    <span className="inline-flex items-center gap-1.5">
                      <Icon name="calendar" size={16} /> Go-live {date(milestones[3].day, true)}
                    </span>
                  </div>
                </div>
                <div className="w-full max-w-[248px] rounded-xl border border-[#6380bc] bg-navy/90 p-4">
                  <div className="flex items-center justify-between gap-3">
                    <span className="font-bold">Overall progress</span>
                    <strong className="font-display text-[21px]">{progress}%</strong>
                  </div>
                  <progress
                    aria-label="Overall project progress"
                    value={progress}
                    max={100}
                    className="mt-2 block h-1.5 w-full overflow-hidden rounded-full bg-white/25 [&::-moz-progress-bar]:bg-[#a8beff] [&::-webkit-progress-bar]:bg-transparent [&::-webkit-progress-value]:rounded-full [&::-webkit-progress-value]:bg-[#a8beff]"
                  />
                  <p className="mt-2.5 text-[#dbe5ff]">
                    Phase{" "}
                    {milestones.findIndex((step) => step.progress > 0 && step.progress < 100) + 1}{" "}
                    of {milestones.length}
                  </p>
                </div>
              </section>
              <div className="my-5 grid grid-cols-1 gap-3 min-[440px]:grid-cols-2 xl:grid-cols-4 xl:gap-4">
                {metrics.map((metric) => (
                  <button
                    key={metric.title}
                    onClick={() => go(metric.page)}
                    className={`${card} group flex min-h-[112px] items-start justify-between gap-2 p-4 text-left hover:border-[#95ace1]`}
                  >
                    <div>
                      <p className="font-bold text-muted">{metric.title}</p>
                      <p className="mt-1 font-display text-[29px] leading-tight font-bold tracking-[-.05em]">
                        {metric.value}
                      </p>
                      <p className="mt-1 text-muted">{metric.detail}</p>
                    </div>
                    <span className="grid size-9 shrink-0 place-items-center rounded-lg bg-sage text-pine group-hover:bg-[#dce7ff]">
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
            <section className={`${card} p-5 sm:p-6`}>
              <PanelHead
                title="Project discussion"
                detail="Comments added here are visible only in this preview session."
              />
              <ul className="mt-4 divide-y divide-line">
                {comments.map((message, index) => (
                  <li key={index} className="flex gap-3 py-4">
                    <span className="grid size-10 shrink-0 place-items-center rounded-full bg-sage font-bold text-pine">
                      {message.initials}
                    </span>
                    <div className="min-w-0">
                      <p>
                        <strong>{message.author}</strong>{" "}
                        <span className="ml-1 text-muted">
                          · {message.day === 0 ? "Today" : date(message.day)}
                        </span>
                      </p>
                      <p className="mt-1 whitespace-pre-wrap [overflow-wrap:anywhere]">
                        {message.text}
                      </p>
                    </div>
                  </li>
                ))}
              </ul>
              <form onSubmit={postComment} className="mt-4 border-t border-line pt-5">
                <label className="mb-2 block font-bold" htmlFor="comment">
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
                    className={`${primary} disabled:cursor-not-allowed disabled:bg-[#e4e8e2] disabled:text-muted`}
                    disabled={!comment.trim()}
                  >
                    <Icon name="send" size={17} /> Post comment
                  </button>
                </div>
              </form>
            </section>
          )}
          <footer className="mt-6 flex flex-wrap justify-between gap-2 text-muted">
            <span>
              {company} · {project}
            </span>
            <span>Preview · Sample data</span>
          </footer>
        </main>
      </div>
      {modal === "quotation" && (
        <Modal title="Request a quotation" onClose={() => setModal(null)}>
          <p className="mb-4 text-muted">
            Tell us what you’d like priced. This preview keeps requests in this session only.
          </p>
          <form onSubmit={createQuote} className="space-y-4">
            <label className="block font-bold">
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
            <label className="block font-bold">
              Category
              <select className={`${fields} mt-1.5 block font-normal`} name="category">
                <option>Cloud services</option>
                <option>Hardware &amp; networking</option>
                <option>Software &amp; licensing</option>
                <option>Implementation &amp; support</option>
                <option>Other</option>
              </select>
            </label>
            <label className="block font-bold">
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
          <ul className="divide-y divide-line">
            {recent.map((update, index) => (
              <li key={index}>
                <button
                  onClick={() => go(update.page)}
                  className="flex min-h-14 w-full items-center gap-3 rounded-md py-2 text-left hover:bg-paper"
                >
                  <span
                    className={`grid size-9 shrink-0 place-items-center rounded-lg ${update.tint}`}
                  >
                    <Icon name={update.icon} size={17} />
                  </span>
                  <span className="min-w-0 flex-1 [overflow-wrap:anywhere]">
                    <strong className="block">{update.title}</strong>
                    <span className="text-muted">
                      {update.detail} · {update.day === 0 ? "Today" : date(update.day)}
                    </span>
                  </span>
                  <Icon name="chevron" size={16} />
                </button>
              </li>
            ))}
          </ul>
        </Modal>
      )}
      {modal === "help" && (
        <Modal title="Help & support" onClose={() => setModal(null)}>
          <p className="mb-4 text-muted">
            Use Comments for project questions and Quotations for pricing requests. This preview
            does not send messages to {company}.
          </p>
          <button className={primary} onClick={() => go("Comments")}>
            Go to comments <Icon name="arrow" size={17} />
          </button>
        </Modal>
      )}
      {entry && (
        <Modal title={entry.title} onClose={() => setEntry(null)}>
          <div className="flex flex-wrap items-center gap-3">
            <span className="font-bold text-muted">{entry.id}</span>
            <Badge>{entry.status}</Badge>
          </div>
          <p className="mt-3 whitespace-pre-wrap [overflow-wrap:anywhere]">{entry.detail}</p>
          <p className="mt-2 text-muted">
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
            <p className="mt-4 font-display text-2xl font-extrabold">{money(entry.amount)}</p>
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
