import {
  ArrowLeftRight,
  Bell,
  Box,
  ChevronDown,
  ChevronRight,
  ClipboardList,
  FileChartColumn,
  FlaskConical,
  LayoutDashboard,
  Menu,
  Search,
  ShieldCheck,
  Users,
  X,
} from "lucide-react";
import { useEffect, useRef, useState, type FormEvent, type ReactNode } from "react";
import { Link, NavLink, Outlet, useLocation, useNavigate, useOutletContext } from "react-router";
import {
  applyMovement,
  categories,
  demoActivity,
  demoActor,
  demoItems,
  demoStaff,
  formatCount,
  initials,
  isLow,
  movementTypes,
  roles,
  type Activity,
  type Item,
  type MovementType,
  type Staff,
} from "./inventory";

const navigation = [
  {
    label: "WORKSPACE",
    links: [
      { to: "/", label: "Dashboard", Icon: LayoutDashboard },
      { to: "/inventory", label: "Inventory", Icon: Box },
      { to: "/movements", label: "Resource Movements", Icon: ArrowLeftRight },
      { to: "/reports", label: "Reports", Icon: FileChartColumn },
    ],
  },
  {
    label: "ADMINISTRATION",
    links: [
      { to: "/activity", label: "Activity Log", Icon: ClipboardList },
      { to: "/users", label: "User Management", Icon: Users },
    ],
  },
];

type Modal =
  | { kind: "item"; item?: Item }
  | { kind: "movement"; item?: Item }
  | { kind: "staff"; staff?: Staff }
  | { kind: "deleteItem"; item: Item }
  | { kind: "deleteStaff"; staff: Staff };

type WorkspaceData = {
  items: Item[];
  activity: Activity[];
  staff: Staff[];
  open: (modal: Modal) => void;
};

export function useWorkspace() {
  return useOutletContext<WorkspaceData>();
}

export function Workspace() {
  const [items, setItems] = useState(demoItems);
  const [activity, setActivity] = useState(demoActivity);
  const [staff, setStaff] = useState(demoStaff);
  const [modal, setModal] = useState<Modal | null>(null);
  const [toast, setToast] = useState<{ text: string } | null>(null);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [popover, setPopover] = useState<"notifications" | "profile" | null>(null);
  const [search, setSearch] = useState("");
  const searchRef = useRef<HTMLInputElement>(null);
  const navigate = useNavigate();
  const { pathname, search: queryString } = useLocation();
  const page =
    navigation.flatMap((group) => group.links).find((entry) => entry.to === pathname)?.label ??
    "Dashboard";
  const lowItems = items.filter(isLow);
  const currentUser = staff[0];

  useEffect(() => {
    function onKey(event: KeyboardEvent) {
      if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === "k" && !modal) {
        event.preventDefault();
        searchRef.current?.focus();
      }
      if (event.key === "Escape") {
        setPopover(null);
        setMobileOpen(false);
      }
    }
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [modal]);

  useEffect(() => {
    setMobileOpen(false);
    setPopover(null);
  }, [pathname, queryString]);

  useEffect(() => {
    if (!toast) return;
    const timeout = window.setTimeout(() => setToast(null), 3500);
    return () => window.clearTimeout(timeout);
  }, [toast]);

  function record(value: Omit<Activity, "id" | "actor" | "date">) {
    setActivity((previous) => [
      {
        ...value,
        id: `LOG-${crypto.randomUUID().slice(0, 8)}`,
        actor: currentUser?.name ?? demoActor,
        date: Date.now(),
      },
      ...previous,
    ]);
  }

  function finish(text: string) {
    setModal(null);
    setToast({ text });
  }

  function globalSearch(event: FormEvent) {
    event.preventDefault();
    const term = search.trim();
    navigate(term ? `/inventory?${new URLSearchParams({ q: term })}` : "/inventory");
    setSearch("");
    searchRef.current?.blur();
  }

  return (
    <div className="workspace">
      {mobileOpen && (
        <button
          className="mobile-overlay"
          aria-label="Close navigation"
          onClick={() => setMobileOpen(false)}
        />
      )}
      <aside className={`sidebar${mobileOpen ? " sidebar-open" : ""}`} aria-label="Main sidebar">
        <Link className="brand" to="/" onClick={() => setMobileOpen(false)}>
          <span className="brand-mark">
            <ShieldCheck size={25} strokeWidth={1.85} />
          </span>
          <span>
            <strong>MDRRMC</strong>
            <small>RESOURCE MANAGEMENT</small>
          </span>
        </Link>
        <nav className="side-nav" aria-label="Main navigation">
          {navigation.map((group) => (
            <div className="nav-group" key={group.label}>
              <div className="nav-label">{group.label}</div>
              {group.links.map(({ to, label, Icon }) => (
                <NavLink
                  className="nav-link"
                  end
                  to={to}
                  key={to}
                  onClick={() => setMobileOpen(false)}
                >
                  <Icon size={18} strokeWidth={1.8} />
                  <span>{label}</span>
                </NavLink>
              ))}
            </div>
          ))}
        </nav>
        <div className="sidebar-bottom">
          <div className="demo-card">
            <span className="demo-icon">
              <FlaskConical size={17} />
            </span>
            <div>
              <strong>Proof of concept</strong>
              <p>Sample data only</p>
            </div>
          </div>
          <span className="sidebar-caption">MDRRMC INVENTORY SYSTEM</span>
        </div>
      </aside>

      <div className="workspace-body">
        <header className="topbar">
          <div className="breadcrumbs">
            <button
              className="icon-button mobile-menu"
              type="button"
              aria-label="Open navigation"
              aria-expanded={mobileOpen}
              onClick={() => setMobileOpen(true)}
            >
              <Menu size={21} />
            </button>
            <span className="breadcrumb-root">Workspace</span>
            <ChevronRight className="breadcrumb-root" size={14} />
            <strong>{page}</strong>
          </div>
          <div className="topbar-actions">
            <form className="top-search" role="search" onSubmit={globalSearch}>
              <Search size={17} />
              <input
                ref={searchRef}
                type="search"
                aria-label="Search resources"
                placeholder="Search resources..."
                value={search}
                onChange={(event) => setSearch(event.target.value)}
              />
              <kbd title="Control or Command plus K">⌘ K</kbd>
            </form>
            <div className="top-popover-anchor">
              <button
                className="icon-button bell-button"
                aria-label="Stock notifications"
                aria-expanded={popover === "notifications"}
                onClick={() => setPopover(popover === "notifications" ? null : "notifications")}
              >
                <Bell size={20} strokeWidth={1.7} />
                {lowItems.length > 0 && <span className="notification-dot" />}
              </button>
              {popover === "notifications" && (
                <div className="top-popover">
                  <strong>Stock notifications</strong>
                  <p>
                    {lowItems.length
                      ? `${lowItems.length} ${lowItems.length === 1 ? "item is" : "items are"} at or below minimum stock.`
                      : "No low-stock items right now."}
                  </p>
                  {lowItems.length > 0 && (
                    <Link
                      className="text-link"
                      to="/inventory?stock=low"
                      onClick={() => setPopover(null)}
                    >
                      Review low stock <ChevronRight size={15} />
                    </Link>
                  )}
                </div>
              )}
            </div>
            <span className="top-divider" />
            <div className="top-popover-anchor">
              <button
                className="profile-button"
                aria-label="Demo profile"
                aria-expanded={popover === "profile"}
                onClick={() => setPopover(popover === "profile" ? null : "profile")}
              >
                <span className="avatar">{initials(currentUser?.name ?? demoActor)}</span>
                <span className="profile-text">
                  <strong>{currentUser?.name ?? demoActor}</strong>
                  <small>{currentUser?.role ?? "Administrator"}</small>
                </span>
                <ChevronDown className="profile-chevron" size={15} />
              </button>
              {popover === "profile" && (
                <div className="top-popover">
                  <strong>Demo workspace</strong>
                  <p>
                    This profile is for demonstration only. Changes are not saved after refresh.
                  </p>
                </div>
              )}
            </div>
          </div>
        </header>
        <main className="main-content" id="main-content">
          <Outlet context={{ items, activity, staff, open: setModal } satisfies WorkspaceData} />
        </main>
      </div>

      {modal?.kind === "item" && (
        <ItemForm
          item={modal.item}
          close={() => setModal(null)}
          save={(fields) => {
            if (modal.item) {
              const item = { ...modal.item, ...fields };
              setItems((previous) =>
                previous.map((entry) => (entry.id === item.id ? item : entry)),
              );
              record({
                item: item.name,
                itemId: item.id,
                type: "Item updated",
                note: "Inventory record updated",
              });
              finish("Inventory item updated.");
            } else {
              const item = {
                ...fields,
                id: `INV-${crypto.randomUUID().slice(0, 6).toUpperCase()}`,
                deployed: 0,
                damaged: 0,
              };
              setItems((previous) => [item, ...previous]);
              record({
                item: item.name,
                itemId: item.id,
                type: "Item added",
                note: "New inventory record created",
              });
              finish("Inventory item added.");
            }
          }}
        />
      )}

      {modal?.kind === "movement" && (
        <MovementForm
          items={items}
          item={modal.item}
          close={() => setModal(null)}
          save={(item, type, quantity, note) => {
            const next = applyMovement(item, type, quantity);
            if (!next) return false;
            setItems((previous) => previous.map((entry) => (entry.id === item.id ? next : entry)));
            record({ item: item.name, itemId: item.id, type, quantity, note });
            finish("Resource movement recorded.");
            return true;
          }}
        />
      )}

      {modal?.kind === "staff" && (
        <StaffForm
          member={modal.staff}
          close={() => setModal(null)}
          save={(fields) => {
            if (
              staff.some(
                (member) =>
                  member.id !== modal.staff?.id &&
                  member.email.toLowerCase() === fields.email.toLowerCase(),
              )
            )
              return false;
            const member = {
              ...fields,
              id: modal.staff?.id ?? `USR-${crypto.randomUUID().slice(0, 6).toUpperCase()}`,
            };
            setStaff((previous) =>
              modal.staff
                ? previous.map((entry) => (entry.id === member.id ? member : entry))
                : [...previous, member],
            );
            record({
              item: member.name,
              itemId: member.id,
              type: modal.staff ? "User updated" : "User added",
              note: `${member.role} · Demo staff record`,
            });
            finish(modal.staff ? "Demo user updated." : "Demo user added.");
            return true;
          }}
        />
      )}

      {modal?.kind === "deleteItem" && (
        <Dialog
          title="Delete inventory item?"
          description={
            modal.item.deployed
              ? `${modal.item.name} still has ${formatCount(modal.item.deployed)} distributed units. Record their return before deleting it.`
              : `${modal.item.name} will be removed from inventory. Its past activity will remain in the log.`
          }
          close={() => setModal(null)}
        >
          <div className="modal-actions">
            <button className="button secondary" onClick={() => setModal(null)}>
              {modal.item.deployed ? "Close" : "Cancel"}
            </button>
            {!modal.item.deployed && (
              <button
                className="button danger"
                onClick={() => {
                  setItems((previous) => previous.filter((item) => item.id !== modal.item.id));
                  record({
                    item: modal.item.name,
                    itemId: modal.item.id,
                    type: "Item deleted",
                    note: "Inventory record deleted",
                  });
                  finish("Inventory item deleted.");
                }}
              >
                Delete item
              </button>
            )}
          </div>
        </Dialog>
      )}
      {modal?.kind === "deleteStaff" && modal.staff.id !== currentUser?.id && (
        <Dialog
          title="Remove demo user?"
          description={`${modal.staff.name} will be removed from the demonstration staff list.`}
          close={() => setModal(null)}
        >
          <div className="modal-actions">
            <button className="button secondary" onClick={() => setModal(null)}>
              Cancel
            </button>
            <button
              className="button danger"
              onClick={() => {
                setStaff((previous) => previous.filter((member) => member.id !== modal.staff.id));
                record({
                  item: modal.staff.name,
                  itemId: modal.staff.id,
                  type: "User removed",
                  note: "Demo staff record removed",
                });
                finish("Demo user removed.");
              }}
            >
              Remove user
            </button>
          </div>
        </Dialog>
      )}
      {toast && (
        <div className="toast" role="status">
          <ShieldCheck size={18} />
          {toast.text}
          <button
            className="icon-button"
            aria-label="Dismiss message"
            onClick={() => setToast(null)}
          >
            <X size={16} />
          </button>
        </div>
      )}
    </div>
  );
}

function Dialog({
  title,
  description,
  close,
  children,
}: {
  title: string;
  description: string;
  close: () => void;
  children: ReactNode;
}) {
  const ref = useRef<HTMLDialogElement>(null);
  useEffect(() => {
    const dialog = ref.current;
    dialog?.showModal();
    return () => dialog?.close();
  }, []);
  return (
    <dialog
      ref={ref}
      className="dialog"
      aria-labelledby="dialog-title"
      onCancel={(event) => {
        event.preventDefault();
        close();
      }}
    >
      <div className="dialog-heading">
        <div>
          <h2 id="dialog-title">{title}</h2>
          <p>{description}</p>
        </div>
        <button className="icon-button" aria-label="Close dialog" onClick={close}>
          <X size={20} />
        </button>
      </div>
      {children}
    </dialog>
  );
}

type ItemFields = Omit<Item, "id" | "deployed" | "damaged">;
function ItemForm({
  item,
  close,
  save,
}: {
  item?: Item;
  close: () => void;
  save: (value: ItemFields) => void;
}) {
  const [error, setError] = useState("");
  function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const data = new FormData(event.currentTarget);
    const text = (key: string) => String(data.get(key) ?? "").trim();
    const name = text("name");
    const location = text("location");
    const unit = text("unit");
    if (!name || !location || !unit) {
      setError("Enter an item name, storage location, and unit.");
      return;
    }
    save({
      name,
      location,
      unit,
      description: text("description"),
      category: text("category") as Item["category"],
      available: Number(data.get("available")),
      minimum: Number(data.get("minimum")),
    });
  }
  return (
    <Dialog
      title={item ? "Edit inventory item" : "Add inventory item"}
      description="Manage the details and stock threshold for this resource."
      close={close}
    >
      <form className="dialog-form" onSubmit={submit}>
        <label>
          Item name
          <input
            name="name"
            defaultValue={item?.name}
            placeholder="e.g. Emergency First Aid Kit"
            required
            maxLength={100}
          />
        </label>
        <div className="form-grid">
          <label>
            Category
            <select name="category" defaultValue={item?.category}>
              {categories.map((category) => (
                <option key={category}>{category}</option>
              ))}
            </select>
          </label>
          <label>
            Storage location
            <input
              name="location"
              defaultValue={item?.location}
              placeholder="e.g. Main Warehouse"
              required
              maxLength={100}
            />
          </label>
          <label>
            Available quantity
            <input
              name="available"
              type="number"
              min="0"
              max="100000000"
              step="1"
              defaultValue={item?.available ?? 0}
              required
            />
          </label>
          <label>
            Minimum stock
            <input
              name="minimum"
              type="number"
              min="0"
              max="100000000"
              step="1"
              defaultValue={item?.minimum ?? 10}
              required
            />
          </label>
        </div>
        <label>
          Unit of measure
          <input name="unit" defaultValue={item?.unit ?? "pcs"} required maxLength={24} />
        </label>
        <label>
          Description <span className="optional">(optional)</span>
          <textarea
            name="description"
            rows={2}
            defaultValue={item?.description}
            placeholder="Notes about this resource"
            maxLength={240}
          />
        </label>
        {error && (
          <p className="form-error" role="alert">
            {error}
          </p>
        )}
        <div className="modal-actions">
          <button type="button" className="button secondary" onClick={close}>
            Cancel
          </button>
          <button className="button primary" type="submit">
            {item ? "Save changes" : "Add item"}
          </button>
        </div>
      </form>
    </Dialog>
  );
}

function MovementForm({
  items,
  item,
  close,
  save,
}: {
  items: Item[];
  item?: Item;
  close: () => void;
  save: (item: Item, type: MovementType, quantity: number, note: string) => boolean;
}) {
  const [itemId, setItemId] = useState(item?.id ?? items[0]?.id ?? "");
  const [type, setType] = useState<MovementType>("Received");
  const [error, setError] = useState("");
  const selected = items.find((entry) => entry.id === itemId);
  const maximum =
    type === "Received"
      ? 100000000
      : type === "Returned"
        ? selected?.deployed
        : selected?.available;
  function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const data = new FormData(event.currentTarget);
    if (
      !selected ||
      !save(
        selected,
        type,
        Number(data.get("quantity")),
        String(data.get("note") ?? "").trim() || "No note provided",
      )
    ) {
      setError("This quantity is not available for the selected movement.");
    }
  }
  return (
    <Dialog
      title="Record resource movement"
      description="Receive, distribute, return, or flag damaged stock."
      close={close}
    >
      <form className="dialog-form" onSubmit={submit}>
        <label>
          Inventory item
          <select
            value={itemId}
            onChange={(event) => {
              setItemId(event.target.value);
              setError("");
            }}
            required
          >
            {!items.length && <option value="">No inventory items</option>}
            {items.map((entry) => (
              <option key={entry.id} value={entry.id}>
                {entry.name} · {entry.id}
              </option>
            ))}
          </select>
        </label>
        <div className="form-grid">
          <label>
            Movement type
            <select
              value={type}
              onChange={(event) => {
                setType(event.target.value as MovementType);
                setError("");
              }}
            >
              {movementTypes.map((option) => (
                <option key={option}>{option}</option>
              ))}
            </select>
          </label>
          <label>
            Quantity
            <input
              name="quantity"
              type="number"
              min="1"
              max={maximum}
              step="1"
              defaultValue={1}
              required
            />
          </label>
        </div>
        {selected && (
          <p className="form-hint">
            {formatCount(selected.available)} available · {formatCount(selected.deployed)}{" "}
            distributed
          </p>
        )}
        <label>
          Destination or note <span className="optional">(optional)</span>
          <textarea
            name="note"
            rows={3}
            placeholder="e.g. Released to Barangay Response Team"
            maxLength={240}
          />
        </label>
        {error && (
          <p className="form-error" role="alert">
            {error}
          </p>
        )}
        <div className="modal-actions">
          <button type="button" className="button secondary" onClick={close}>
            Cancel
          </button>
          <button className="button primary" type="submit" disabled={!selected || maximum === 0}>
            Record movement
          </button>
        </div>
      </form>
    </Dialog>
  );
}

function StaffForm({
  member,
  close,
  save,
}: {
  member?: Staff;
  close: () => void;
  save: (value: Omit<Staff, "id">) => boolean;
}) {
  const [error, setError] = useState("");
  function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const data = new FormData(event.currentTarget);
    const name = String(data.get("name") ?? "").trim();
    const email = String(data.get("email") ?? "").trim();
    if (!name || !email) {
      setError("Enter a name and email address.");
      return;
    }
    if (!save({ name, email, role: String(data.get("role")) as Staff["role"] }))
      setError("A demo user with this email already exists.");
  }
  return (
    <Dialog
      title={member ? "Edit demo user" : "Add demo user"}
      description="Roles are for demonstration and do not grant or restrict access."
      close={close}
    >
      <form className="dialog-form" onSubmit={submit}>
        <label>
          Full name
          <input name="name" required defaultValue={member?.name} maxLength={100} />
        </label>
        <label>
          Email address
          <input name="email" type="email" required defaultValue={member?.email} maxLength={100} />
        </label>
        <label>
          Role
          <select name="role" defaultValue={member?.role ?? "Viewer"}>
            {roles.map((role) => (
              <option key={role}>{role}</option>
            ))}
          </select>
        </label>
        {error && (
          <p className="form-error" role="alert">
            {error}
          </p>
        )}
        <div className="modal-actions">
          <button type="button" className="button secondary" onClick={close}>
            Cancel
          </button>
          <button type="submit" className="button primary">
            {member ? "Save changes" : "Add user"}
          </button>
        </div>
      </form>
    </Dialog>
  );
}
