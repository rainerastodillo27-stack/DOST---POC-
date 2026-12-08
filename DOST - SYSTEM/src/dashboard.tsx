import {
  ArrowRight,
  ArrowUpRight,
  CalendarDays,
  ChevronDown,
  Layers3,
  Package,
  TriangleAlert,
  Wrench,
} from "lucide-react";
import { useState } from "react";
import { Link } from "react-router";
import { dayOffset, formatCount, isLow, isMovement, type Activity } from "./inventory";
import { MovementTable } from "./views";
import { useWorkspace } from "./workspace";

const longDate = new Intl.DateTimeFormat("en-PH", {
  weekday: "long",
  month: "long",
  day: "numeric",
  year: "numeric",
});

function Blueprint() {
  return (
    <svg className="blueprint" viewBox="0 0 570 190" fill="none" aria-hidden="true">
      <defs>
        <pattern id="hero-grid" width="24" height="24" patternUnits="userSpaceOnUse">
          <path d="M24 0H0V24" stroke="#8eb3ff" strokeOpacity=".2" />
        </pattern>
        <linearGradient
          id="grid-fade"
          x1="0"
          y1="0"
          x2="1"
          y2="0"
          gradientUnits="objectBoundingBox"
        >
          <stop stopColor="#fff" stopOpacity="0" />
          <stop offset=".68" stopColor="#fff" />
        </linearGradient>
        <mask id="blueprint-mask">
          <rect width="570" height="190" fill="url(#grid-fade)" />
        </mask>
      </defs>
      <g mask="url(#blueprint-mask)">
        <rect width="570" height="190" fill="url(#hero-grid)" />
        <g stroke="#b9d0ff" strokeWidth="1.2" strokeOpacity=".31" strokeLinejoin="round">
          <path d="m305 83 72-42 73 42-73 42-72-42Zm0 0v83l72 42 73-42V83m-73 42v83M341 62l73 42v83m18-94-72-42" />
          <path d="m377 41 72-42 72 42-72 42-72-42Zm72 42v83l72-42V41m-108-21 72 42v82m18-93-72-42" />
          <path d="m450 166 72-42 72 42-72 42-72-42Zm72 42v82m-36-145 72 42v83" />
          <path d="m232 125 73-42 72 42-72 42-73-42Zm0 0v83l73 42 72-42m-72-41v83m-36-146 72 42v83" />
          <path d="m521 41 73-42m-72 125 72-42M160 166l72-41m-50 126-22-2v-83l72 42m-30-66 72 42" />
          <path strokeDasharray="3 6" d="m158 83 73-42 73 42m-73-42V0m-73 83v83m-71-41 71-42" />
        </g>
        <g fill="#d3e1ff" fillOpacity=".5">
          <circle cx="305" cy="83" r="2.6" />
          <circle cx="449" cy="83" r="2.6" />
          <circle cx="521" cy="41" r="2.6" />
          <circle cx="232" cy="125" r="2.6" />
          <circle cx="377" cy="125" r="2.6" />
        </g>
      </g>
    </svg>
  );
}

export function Dashboard() {
  const { items, activity } = useWorkspace();
  const lowItems = items.filter(isLow);
  const available = items.reduce((sum, item) => sum + item.available, 0);
  const damaged = items.reduce((sum, item) => sum + item.damaged, 0);
  const stats = [
    {
      label: "Total inventory items",
      count: items.length,
      detail: `Across ${new Set(items.map((item) => item.category)).size} categories`,
      icon: Package,
      tone: "blue",
      to: "/inventory",
    },
    {
      label: "Available units",
      count: available,
      detail: "Ready for deployment",
      icon: Layers3,
      tone: "green",
      to: "/inventory?stock=available",
    },
    {
      label: "Low-stock items",
      count: lowItems.length,
      detail: "At or below minimum stock",
      icon: TriangleAlert,
      tone: "amber",
      to: "/inventory?stock=low",
    },
    {
      label: "Damaged units",
      count: damaged,
      detail: "Flagged for inspection",
      icon: Wrench,
      tone: "red",
      to: "/inventory?stock=damaged",
    },
  ];
  const recent = activity.filter(isMovement).slice(0, 4);

  return (
    <div className="dashboard">
      <section className="hero" aria-labelledby="overview-heading">
        <Blueprint />
        <div className="hero-copy">
          <span className="hero-kicker">
            <i /> OPERATIONS DASHBOARD
          </span>
          <h1 id="overview-heading">Inventory Overview</h1>
          <p>Monitor emergency supplies, equipment, and resource movements.</p>
        </div>
        <span className="hero-date">
          <CalendarDays size={16} strokeWidth={1.8} />
          {longDate.format(new Date())}
        </span>
      </section>

      <section className="metrics" aria-label="Inventory summary">
        {stats.map(({ label, count, detail, icon: Icon, tone, to }) => (
          <Link className="metric panel" to={to} key={label}>
            <div className="metric-top">
              <span className={`tile ${tone}`}>
                <Icon size={20} strokeWidth={1.9} />
              </span>
              <ArrowUpRight className="metric-arrow" size={17} strokeWidth={1.8} />
            </div>
            <span className="metric-label">{label}</span>
            <strong className="metric-count">{formatCount(count)}</strong>
            <small>{detail}</small>
          </Link>
        ))}
      </section>

      <div className="dashboard-grid">
        <MovementChart activity={activity} />
        <section className="panel stock-panel" aria-labelledby="stock-heading">
          <div className="panel-heading stock-heading">
            <div className="stock-title">
              <span className="tile amber">
                <TriangleAlert size={17} strokeWidth={2} />
              </span>
              <div>
                <h2 id="stock-heading">Low-stock alerts</h2>
                <p>Items that need replenishment</p>
              </div>
            </div>
            <span className="count-tag">
              {lowItems.length} {lowItems.length === 1 ? "item" : "items"}
            </span>
          </div>
          <div className="stock-list">
            {lowItems.slice(0, 3).map((item) => (
              <Link
                className="stock-item"
                to={`/inventory?${new URLSearchParams({ q: item.id })}`}
                key={item.id}
              >
                <div className="stock-item-name">
                  <strong>{item.name}</strong>
                  <span>
                    <b>{formatCount(item.available)}</b> / {formatCount(item.minimum)}
                  </span>
                </div>
                <div className="stock-progress" aria-hidden="true">
                  <span
                    style={{
                      width: `${item.minimum ? Math.min(100, (item.available / item.minimum) * 100) : 0}%`,
                    }}
                  />
                </div>
                <small>{item.category}</small>
              </Link>
            ))}
            {!lowItems.length && (
              <p className="stock-clear">All items are above their minimum stock levels.</p>
            )}
          </div>
          <div className="stock-footer">
            <Link className="text-link" to="/inventory?stock=low">
              View low-stock items <ArrowRight size={15} />
            </Link>
          </div>
        </section>
      </div>

      <section className="panel recent-panel" aria-labelledby="recent-heading">
        <div className="panel-heading">
          <div>
            <h2 id="recent-heading">Recent resource movements</h2>
            <p>Latest stock activity across all storage locations</p>
          </div>
          <Link className="button secondary compact" to="/movements">
            View all <ArrowRight size={15} />
          </Link>
        </div>
        <MovementTable entries={recent} compact />
      </section>
    </div>
  );
}

function MovementChart({ activity }: { activity: Activity[] }) {
  const [range, setRange] = useState<"week" | "month">("week");
  const buckets = (range === "week" ? [-6, -5, -4, -3, -2, -1, 0] : [-27, -20, -13, -6]).map(
    (start) => {
      const from = dayOffset(start);
      const to = dayOffset(start + (range === "week" ? 1 : 7));
      const label = new Intl.DateTimeFormat(
        "en-PH",
        range === "week" ? { weekday: "short" } : { month: "short", day: "numeric" },
      ).format(from);
      const points = activity.filter((entry) => entry.date >= from && entry.date < to);
      const total = (type: Activity["type"]) =>
        points.reduce((sum, entry) => sum + (entry.type === type ? (entry.quantity ?? 0) : 0), 0);
      return { label, received: total("Received"), distributed: total("Distributed") };
    },
  );
  const peak = Math.max(
    ...buckets.flatMap(({ received, distributed }) => [received, distributed]),
    4,
  );
  const base = 10 ** Math.floor(Math.log10(peak / 4));
  const step = Math.ceil(peak / 4 / base) * base;
  const ceiling = step * 4;
  const yLabels = [ceiling, step * 3, step * 2, step, 0];
  const description = buckets
    .map(
      ({ label, received, distributed }) =>
        `${label}: ${received} received, ${distributed} distributed`,
    )
    .join("; ");

  return (
    <section className="panel chart-panel" aria-labelledby="chart-heading">
      <div className="panel-heading">
        <div>
          <h2 id="chart-heading">Resource movement</h2>
          <p>Incoming and outgoing inventory units over time</p>
        </div>
        <div className="chart-select">
          <select
            value={range}
            onChange={(event) => setRange(event.target.value as "week" | "month")}
            aria-label="Chart date range"
          >
            <option value="week">Last 7 days</option>
            <option value="month">Last 4 weeks</option>
          </select>
          <ChevronDown size={14} />
        </div>
      </div>
      <div className="chart-legend">
        <span>
          <i className="received" />
          Received
        </span>
        <span>
          <i className="distributed" />
          Distributed
        </span>
      </div>
      <div className="chart" role="img" aria-label={description}>
        <div className="chart-axis" aria-hidden="true">
          {yLabels.map((value) => (
            <span key={value}>
              {new Intl.NumberFormat("en-PH", { notation: "compact" }).format(value)}
            </span>
          ))}
        </div>
        <div className="chart-area" aria-hidden="true">
          <div className="chart-lines">
            {yLabels.map((value) => (
              <i key={value} />
            ))}
          </div>
          <div
            className="chart-bars"
            style={{ gridTemplateColumns: `repeat(${buckets.length}, minmax(0, 1fr))` }}
          >
            {buckets.map(({ label, received, distributed }) => (
              <div
                className="chart-group"
                key={label}
                title={`${label}: ${received} received, ${distributed} distributed`}
              >
                <div className="bar-pair">
                  <i className="received" style={{ height: `${(received / ceiling) * 100}%` }} />
                  <i
                    className="distributed"
                    style={{ height: `${(distributed / ceiling) * 100}%` }}
                  />
                </div>
                <span>{label}</span>
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
