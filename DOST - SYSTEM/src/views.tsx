import {
  ArrowDownToLine,
  ArrowLeftRight,
  ArrowUpFromLine,
  Box,
  ClipboardList,
  Download,
  FileSpreadsheet,
  Filter,
  MapPin,
  Pencil,
  Plus,
  RotateCcw,
  Search,
  ShieldCheck,
  Trash2,
  TriangleAlert,
  Users,
  Wrench,
} from "lucide-react";
import { useState, type ReactNode } from "react";
import { Link, useSearchParams } from "react-router";
import {
  categories,
  downloadCsv,
  formatCount,
  initials,
  isLow,
  isMovement,
  movementTypes,
  shortDate,
  type Activity,
  type Item,
} from "./inventory";
import { useWorkspace } from "./workspace";

function PageHeading({
  title,
  description,
  children,
}: {
  title: string;
  description: string;
  children?: ReactNode;
}) {
  return (
    <div className="page-heading">
      <div>
        <h1>{title}</h1>
        <p>{description}</p>
      </div>
      {children}
    </div>
  );
}

function Empty({ title, description }: { title: string; description: string }) {
  return (
    <div className="empty">
      <span className="tile blue">
        <Box size={19} />
      </span>
      <strong>{title}</strong>
      <p>{description}</p>
    </div>
  );
}

const activityStyles: Record<Activity["type"], { tone: string; Icon: typeof Box }> = {
  Received: { tone: "green", Icon: ArrowDownToLine },
  Distributed: { tone: "blue", Icon: ArrowUpFromLine },
  Returned: { tone: "purple", Icon: RotateCcw },
  Damaged: { tone: "red", Icon: Wrench },
  "Item added": { tone: "green", Icon: Plus },
  "Item updated": { tone: "blue", Icon: Pencil },
  "Item deleted": { tone: "red", Icon: Trash2 },
  "User added": { tone: "green", Icon: Users },
  "User updated": { tone: "blue", Icon: ShieldCheck },
  "User removed": { tone: "red", Icon: Users },
};

function ActivityBadge({ type }: { type: Activity["type"] }) {
  const { tone, Icon } = activityStyles[type];
  return (
    <span className={`badge ${tone}`}>
      <Icon size={12} strokeWidth={2} />
      {type}
    </span>
  );
}

function StockBadge({ item }: { item: Item }) {
  return item.available === 0 ? (
    <span className="badge red">
      <i />
      Out of stock
    </span>
  ) : isLow(item) ? (
    <span className="badge amber">
      <i />
      Low stock
    </span>
  ) : (
    <span className="badge green">
      <i />
      In stock
    </span>
  );
}

const timeFormat = new Intl.DateTimeFormat("en-PH", { hour: "numeric", minute: "2-digit" });

export function MovementTable({
  entries,
  compact = false,
}: {
  entries: Activity[];
  compact?: boolean;
}) {
  if (!entries.length)
    return (
      <Empty
        title="No activity to display"
        description="New activity will appear here after an inventory change."
      />
    );
  return (
    <div className="table-scroll">
      <table className={compact ? "data-table compact-table" : "data-table"}>
        <thead>
          <tr>
            <th scope="col">{compact ? "Item" : "Item or user"}</th>
            <th scope="col">{compact ? "Movement" : "Activity"}</th>
            <th scope="col">Quantity</th>
            {!compact && <th scope="col">Note</th>}
            <th scope="col">Recorded by</th>
            <th scope="col">Date</th>
          </tr>
        </thead>
        <tbody>
          {entries.map((entry) => (
            <tr key={entry.id}>
              <td>
                <div className="table-item">
                  <span className="table-icon">
                    <Box size={16} strokeWidth={1.75} />
                  </span>
                  <div>
                    <strong>{entry.item}</strong>
                    <small>{entry.itemId}</small>
                  </div>
                </div>
              </td>
              <td>
                <ActivityBadge type={entry.type} />
              </td>
              <td className="quantity-cell">
                {entry.quantity === undefined
                  ? "—"
                  : `${entry.type === "Distributed" || entry.type === "Damaged" ? "−" : "+"}${formatCount(entry.quantity)}`}
              </td>
              {!compact && <td className="note-cell">{entry.note}</td>}
              <td>{entry.actor}</td>
              <td className="nowrap">
                {shortDate(entry.date)}
                {!compact && (
                  <small className="cell-subtitle">{timeFormat.format(entry.date)}</small>
                )}
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

const stockOptions = [
  ["all", "All stock levels"],
  ["available", "Available"],
  ["low", "Low stock"],
  ["distributed", "Distributed"],
  ["damaged", "Damaged"],
];

function matchesStock(item: Item, stock: string) {
  switch (stock) {
    case "available":
      return item.available > 0;
    case "low":
      return isLow(item);
    case "distributed":
      return item.deployed > 0;
    case "damaged":
      return item.damaged > 0;
    default:
      return true;
  }
}

export function InventoryView() {
  const { items, open } = useWorkspace();
  const [params, setParams] = useSearchParams();
  const query = params.get("q") ?? "";
  const stock = params.get("stock") ?? "all";
  const category = params.get("category") ?? "all";
  const filtered = items.filter(
    (item) =>
      `${item.id} ${item.name} ${item.category} ${item.location} ${item.description}`
        .toLowerCase()
        .includes(query.trim().toLowerCase()) &&
      (category === "all" || item.category === category) &&
      matchesStock(item, stock),
  );
  function filter(key: string, value: string) {
    setParams(
      (previous) => {
        const next = new URLSearchParams(previous);
        if (value && value !== "all") next.set(key, value);
        else next.delete(key);
        return next;
      },
      { replace: true },
    );
  }
  return (
    <div className="view-stack">
      <PageHeading
        title="Inventory"
        description="Manage emergency supplies, equipment, and their storage locations."
      >
        <button className="button primary" onClick={() => open({ kind: "item" })}>
          <Plus size={17} />
          Add item
        </button>
      </PageHeading>
      <section className="panel">
        <div className="filters">
          <label className="filter-search">
            <Search size={17} />
            <input
              type="search"
              aria-label="Search inventory"
              placeholder="Search name, ID, or location…"
              value={query}
              onChange={(event) => filter("q", event.target.value)}
            />
          </label>
          <label className="filter-select">
            <Filter size={15} />
            <select
              aria-label="Filter by category"
              value={category}
              onChange={(event) => filter("category", event.target.value)}
            >
              <option value="all">All categories</option>
              {categories.map((option) => (
                <option key={option}>{option}</option>
              ))}
            </select>
          </label>
          <label className="filter-select">
            <select
              aria-label="Filter by stock level"
              value={stock}
              onChange={(event) => filter("stock", event.target.value)}
            >
              {stockOptions.map(([value, label]) => (
                <option key={value} value={value}>
                  {label}
                </option>
              ))}
            </select>
          </label>
          {params.size > 0 && (
            <button className="text-link" onClick={() => setParams({}, { replace: true })}>
              Clear filters
            </button>
          )}
        </div>
        {filtered.length > 0 ? (
          <div className="table-scroll">
            <table className="data-table inventory-table">
              <thead>
                <tr>
                  <th scope="col">Item details</th>
                  <th scope="col">Category</th>
                  <th scope="col">Location</th>
                  <th scope="col">Available</th>
                  <th scope="col">Condition</th>
                  <th scope="col">Stock status</th>
                  <th scope="col">Actions</th>
                </tr>
              </thead>
              <tbody>
                {filtered.map((item) => (
                  <tr key={item.id}>
                    <td>
                      <div className="table-item">
                        <span className="table-icon">
                          <Box size={16} />
                        </span>
                        <div>
                          <strong>{item.name}</strong>
                          <small>{item.id}</small>
                        </div>
                      </div>
                    </td>
                    <td>{item.category}</td>
                    <td>
                      <span className="location-cell">
                        <MapPin size={13} />
                        {item.location}
                      </span>
                    </td>
                    <td>
                      <strong className="quantity-cell">{formatCount(item.available)}</strong>{" "}
                      <span className="muted">{item.unit}</span>
                    </td>
                    <td>
                      {item.damaged ? (
                        <span className="badge red">{formatCount(item.damaged)} damaged</span>
                      ) : (
                        <span className="muted">Serviceable</span>
                      )}
                    </td>
                    <td>
                      <StockBadge item={item} />
                    </td>
                    <td>
                      <div className="row-actions">
                        <button
                          className="icon-button"
                          aria-label={`Record movement for ${item.name}`}
                          title="Record movement"
                          onClick={() => open({ kind: "movement", item })}
                        >
                          <ArrowLeftRight size={15} />
                        </button>
                        <button
                          className="icon-button"
                          aria-label={`Edit ${item.name}`}
                          title="Edit item"
                          onClick={() => open({ kind: "item", item })}
                        >
                          <Pencil size={15} />
                        </button>
                        <button
                          className="icon-button remove-action"
                          aria-label={`Delete ${item.name}`}
                          title="Delete item"
                          onClick={() => open({ kind: "deleteItem", item })}
                        >
                          <Trash2 size={15} />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        ) : (
          <Empty
            title="No matching inventory items"
            description="Try changing or clearing the current filters."
          />
        )}
        <div className="table-footer">
          Showing {formatCount(filtered.length)} of {formatCount(items.length)} inventory items
        </div>
      </section>
    </div>
  );
}

export function MovementsView() {
  const { items, activity, open } = useWorkspace();
  const [params, setParams] = useSearchParams();
  const type = params.get("type") ?? "all";
  const [query, setQuery] = useState("");
  const filtered = activity.filter(
    (entry) =>
      isMovement(entry) &&
      (type === "all" || entry.type === type) &&
      `${entry.item} ${entry.itemId} ${entry.note}`
        .toLowerCase()
        .includes(query.trim().toLowerCase()),
  );
  return (
    <div className="view-stack">
      <PageHeading
        title="Resource Movements"
        description="Record and review receipts, distributions, returns, and damaged stock."
      >
        <button
          className="button primary"
          disabled={!items.length}
          onClick={() => open({ kind: "movement" })}
        >
          <Plus size={17} />
          Record movement
        </button>
      </PageHeading>
      <section className="panel">
        <div className="filters">
          <label className="filter-search">
            <Search size={17} />
            <input
              type="search"
              aria-label="Search movements"
              placeholder="Search item or note…"
              value={query}
              onChange={(event) => setQuery(event.target.value)}
            />
          </label>
          <label className="filter-select">
            <Filter size={15} />
            <select
              aria-label="Filter movement type"
              value={type}
              onChange={(event) =>
                setParams(event.target.value === "all" ? {} : { type: event.target.value }, {
                  replace: true,
                })
              }
            >
              <option value="all">All movements</option>
              {movementTypes.map((option) => (
                <option key={option}>{option}</option>
              ))}
            </select>
          </label>
        </div>
        <MovementTable entries={filtered} />
        <div className="table-footer">{formatCount(filtered.length)} movement records</div>
      </section>
    </div>
  );
}

export function ActivityView() {
  const { activity } = useWorkspace();
  const [filter, setFilter] = useState("all");
  const [query, setQuery] = useState("");
  const entries = activity.filter(
    (entry) =>
      (filter === "all" ||
        (filter === "movement" && isMovement(entry)) ||
        (filter === "inventory" && entry.type.startsWith("Item")) ||
        (filter === "user" && entry.type.startsWith("User"))) &&
      `${entry.item} ${entry.itemId} ${entry.actor} ${entry.note}`
        .toLowerCase()
        .includes(query.trim().toLowerCase()),
  );
  return (
    <div className="view-stack">
      <PageHeading
        title="Activity Log"
        description="Review inventory changes, stock movements, and demo staff updates."
      />
      <section className="panel">
        <div className="filters">
          <label className="filter-search">
            <Search size={17} />
            <input
              type="search"
              aria-label="Search activity"
              placeholder="Search item, user, or note…"
              value={query}
              onChange={(event) => setQuery(event.target.value)}
            />
          </label>
          <label className="filter-select">
            <ClipboardList size={15} />
            <select
              aria-label="Filter activity type"
              value={filter}
              onChange={(event) => setFilter(event.target.value)}
            >
              <option value="all">All activity</option>
              <option value="movement">Resource movements</option>
              <option value="inventory">Inventory changes</option>
              <option value="user">User changes</option>
            </select>
          </label>
        </div>
        <MovementTable entries={entries} />
        <div className="table-footer">{formatCount(entries.length)} activity records</div>
      </section>
    </div>
  );
}

const stockRows = (items: Item[]) => [
  [
    "Item ID",
    "Name",
    "Description",
    "Category",
    "Location",
    "Unit",
    "Available",
    "Minimum stock",
    "Distributed",
    "Damaged",
  ],
  ...items.map((item) => [
    item.id,
    item.name,
    item.description,
    item.category,
    item.location,
    item.unit,
    item.available,
    item.minimum,
    item.deployed,
    item.damaged,
  ]),
];

export function ReportsView() {
  const { items, activity } = useWorkspace();
  const reportCards = [
    {
      title: "Inventory summary",
      description: "Item details, locations, stock thresholds, and quantities by condition.",
      Icon: FileSpreadsheet,
      tone: "blue",
      records: items.length,
      rows: () => stockRows(items),
      filename: "inventory-summary.csv",
      to: "/inventory",
    },
    {
      title: "Available resources",
      description: "Emergency supplies and equipment currently ready for deployment.",
      Icon: Box,
      tone: "green",
      records: items.filter((item) => item.available > 0).length,
      rows: () => stockRows(items.filter((item) => item.available > 0)),
      filename: "available-resources.csv",
      to: "/inventory?stock=available",
    },
    {
      title: "Low-stock report",
      description: "Resources at or below their designated minimum stock levels.",
      Icon: TriangleAlert,
      tone: "amber",
      records: items.filter(isLow).length,
      rows: () => stockRows(items.filter(isLow)),
      filename: "low-stock-report.csv",
      to: "/inventory?stock=low",
    },
    {
      title: "Damaged resources",
      description: "Resources flagged as damaged and removed from available stock.",
      Icon: Wrench,
      tone: "red",
      records: items.filter((item) => item.damaged > 0).length,
      rows: () => stockRows(items.filter((item) => item.damaged > 0)),
      filename: "damaged-resources.csv",
      to: "/inventory?stock=damaged",
    },
    {
      title: "Distribution records",
      description: "Resource releases including quantities, destinations, and recording staff.",
      Icon: ArrowUpFromLine,
      tone: "purple",
      records: activity.filter((entry) => entry.type === "Distributed").length,
      rows: () => [
        ["Date", "Item ID", "Item", "Quantity", "Recorded by", "Destination or note"],
        ...activity
          .filter((entry) => entry.type === "Distributed")
          .map((entry) => [
            new Date(entry.date).toISOString(),
            entry.itemId,
            entry.item,
            entry.quantity ?? 0,
            entry.actor,
            entry.note,
          ]),
      ],
      filename: "distribution-records.csv",
      to: "/movements?type=Distributed",
    },
  ];
  return (
    <div className="view-stack">
      <PageHeading
        title="Reports"
        description="Review resource summaries and export the current demo data as CSV."
      />
      <div className="report-grid">
        {reportCards.map(({ title, description, Icon, tone, records, rows, filename, to }) => (
          <article className="panel report-card" key={title}>
            <span className={`tile ${tone}`}>
              <Icon size={21} />
            </span>
            <h2>{title}</h2>
            <p>{description}</p>
            <Link className="text-link" to={to}>
              {formatCount(records)} {records === 1 ? "record" : "records"}
            </Link>
            <button className="button secondary" onClick={() => downloadCsv(filename, rows())}>
              <Download size={16} />
              Download CSV
            </button>
          </article>
        ))}
      </div>
    </div>
  );
}

export function StaffView() {
  const { staff, open } = useWorkspace();
  return (
    <div className="view-stack">
      <PageHeading
        title="User Management"
        description="Demonstrate how MDRRMC staff records and role assignments could be managed."
      >
        <button className="button primary" onClick={() => open({ kind: "staff" })}>
          <Plus size={17} />
          Add demo user
        </button>
      </PageHeading>
      <div className="demo-notice">
        <ShieldCheck size={19} />
        <div>
          <strong>Demo access only</strong>
          <p>Roles shown here do not enforce permissions. There are no real accounts or sign-in.</p>
        </div>
      </div>
      <section className="panel">
        <div className="panel-heading">
          <div>
            <h2>Staff directory</h2>
            <p>Sample users assigned to this workspace</p>
          </div>
        </div>
        <div className="table-scroll">
          <table className="data-table">
            <thead>
              <tr>
                <th scope="col">Staff member</th>
                <th scope="col">Email</th>
                <th scope="col">Role</th>
                <th scope="col">Actions</th>
              </tr>
            </thead>
            <tbody>
              {staff.map((member, index) => (
                <tr key={member.id}>
                  <td>
                    <div className="table-item">
                      <span className="avatar">{initials(member.name)}</span>
                      <div>
                        <strong>{member.name}</strong>
                        <small>{index === 0 ? "Current demo profile" : member.id}</small>
                      </div>
                    </div>
                  </td>
                  <td>{member.email}</td>
                  <td>
                    <span
                      className={`badge ${member.role === "Administrator" ? "purple" : member.role === "Inventory Officer" ? "blue" : "green"}`}
                    >
                      <ShieldCheck size={12} />
                      {member.role}
                    </span>
                  </td>
                  <td>
                    <div className="row-actions">
                      <button
                        className="icon-button"
                        aria-label={`Edit ${member.name}`}
                        title="Edit demo user"
                        onClick={() => open({ kind: "staff", staff: member })}
                      >
                        <Pencil size={15} />
                      </button>
                      {index > 0 && (
                        <button
                          className="icon-button remove-action"
                          aria-label={`Remove ${member.name}`}
                          title="Remove demo user"
                          onClick={() => open({ kind: "deleteStaff", staff: member })}
                        >
                          <Trash2 size={15} />
                        </button>
                      )}
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <div className="table-footer">{staff.length} demo staff records</div>
      </section>
    </div>
  );
}
