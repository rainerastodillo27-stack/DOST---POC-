export const categories = [
  "Medical Supplies",
  "Relief Goods",
  "Rescue Equipment",
  "Personal Protective Equipment",
  "Communications",
] as const;
export type Category = (typeof categories)[number];

export type Item = {
  id: string;
  name: string;
  description: string;
  category: Category;
  location: string;
  unit: string;
  available: number;
  minimum: number;
  deployed: number;
  damaged: number;
};

export const movementTypes = ["Received", "Distributed", "Returned", "Damaged"] as const;
export type MovementType = (typeof movementTypes)[number];
export type Activity = {
  id: string;
  item: string;
  itemId: string;
  type:
    | MovementType
    | "Item added"
    | "Item updated"
    | "Item deleted"
    | "User added"
    | "User updated"
    | "User removed";
  quantity?: number;
  note: string;
  actor: string;
  date: number;
};

export const roles = ["Administrator", "Inventory Officer", "Viewer"] as const;
export type Staff = { id: string; name: string; email: string; role: (typeof roles)[number] };
export const demoActor = "Maria Santos";
export const demoStaff: Staff[] = [
  { id: "USR-01", name: demoActor, email: "maria.santos@example.org", role: "Administrator" },
  {
    id: "USR-02",
    name: "Carlo Reyes",
    email: "carlo.reyes@example.org",
    role: "Inventory Officer",
  },
  { id: "USR-03", name: "Ana Cruz", email: "ana.cruz@example.org", role: "Viewer" },
];

type Sample = [string, Category, string, string, number, number, number, number];
const samples: Sample[] = [
  ["Emergency First Aid Kit", "Medical Supplies", "Main Warehouse · A1", "kits", 8, 20, 12, 0],
  ["Bottled Drinking Water", "Relief Goods", "Relief Storage · R1", "bottles", 480, 100, 48, 0],
  ["LED Emergency Flashlight", "Rescue Equipment", "Equipment Bay · B2", "pcs", 36, 15, 8, 3],
  [
    "N95 Protective Mask",
    "Personal Protective Equipment",
    "Main Warehouse · A2",
    "pcs",
    240,
    50,
    36,
    0,
  ],
  ["Portable Two-Way Radio", "Communications", "Operations Center · C1", "units", 18, 8, 6, 2],
  ["Emergency Thermal Blanket", "Relief Goods", "Relief Storage · R2", "pcs", 12, 30, 15, 0],
  ["Life Jacket", "Rescue Equipment", "Equipment Bay · B1", "pcs", 45, 15, 10, 1],
  ["Water Purification Tablets", "Medical Supplies", "Main Warehouse · A3", "packs", 5, 15, 0, 0],
  ["Ready-to-Eat Meal Pack", "Relief Goods", "Relief Storage · R1", "packs", 320, 75, 60, 0],
  ["Rescue Helmet", "Personal Protective Equipment", "Equipment Bay · B1", "pcs", 32, 12, 6, 2],
  ["Folding Stretcher", "Rescue Equipment", "Equipment Bay · B3", "units", 12, 4, 2, 0],
  ["Handheld Megaphone", "Communications", "Operations Center · C1", "units", 9, 3, 2, 0],
  [
    "Protective Work Gloves",
    "Personal Protective Equipment",
    "Main Warehouse · A2",
    "pairs",
    95,
    30,
    20,
    0,
  ],
  ["Sterile Gauze Pad", "Medical Supplies", "Main Warehouse · A3", "packs", 110, 25, 10, 0],
  ["Family Hygiene Kit", "Relief Goods", "Relief Storage · R2", "kits", 78, 25, 15, 0],
  ["Throw Rope Bag", "Rescue Equipment", "Equipment Bay · B1", "pcs", 16, 6, 2, 0],
];

export const demoItems: Item[] = samples.map(
  ([name, category, location, unit, available, minimum, deployed, damaged], i) => ({
    id: `INV-${String(i + 1).padStart(3, "0")}`,
    name,
    description: `${name} for municipal emergency preparedness and response.`,
    category,
    location,
    unit,
    available,
    minimum,
    deployed,
    damaged,
  }),
);

export function dayOffset(days: number, hour = 0) {
  const day = new Date();
  day.setDate(day.getDate() + days);
  day.setHours(hour, 0, 0, 0);
  return day.getTime();
}

const incoming = [32, 56, 44, 73, 51, 84, 63];
const outgoing = [20, 34, 25, 45, 32, 47, 28];
type SampleMovement = [number, number, number, MovementType, number, string];
const sampleMovements: SampleMovement[] = [
  [0, 10, 1, "Received", 63, "Supply restock · Main Warehouse"],
  [0, 9, 8, "Distributed", 28, "Emergency relief allocation"],
  [0, 8, 4, "Returned", 6, "Returned from field operations"],
  [-1, 14, 2, "Damaged", 3, "Flagged during equipment inspection"],
  ...incoming.slice(0, 6).flatMap((amount, i): SampleMovement[] => [
    [i - 6, 10, [1, 3, 8, 1, 13, 3][i], "Received", amount, "Routine supply restock"],
    [i - 6, 11, [3, 1, 8, 13, 8, 1][i], "Distributed", outgoing[i], "Field operations allocation"],
  ]),
  ...[32, 25, 18, 14, 10, 8].flatMap((days, i): SampleMovement[] => [
    [-days, 10, 1, "Received", 100 + i * 20, "Scheduled replenishment"],
    [-days, 11, 8, "Distributed", 65 + i * 15, "Field operations allocation"],
  ]),
];

export const demoActivity: Activity[] = sampleMovements
  .map(([day, hour, item, type, quantity, note], i) => ({
    id: `MOV-${String(sampleMovements.length - i).padStart(3, "0")}`,
    item: demoItems[item].name,
    itemId: demoItems[item].id,
    type,
    quantity,
    note,
    actor: demoStaff[i % demoStaff.length].name,
    date: Math.min(dayOffset(day, hour), Date.now() - (i + 1) * 60_000),
  }))
  .sort((a, b) => b.date - a.date);

export const isLow = (item: Item) => item.available <= item.minimum;
export const isMovement = (activity: Activity) => activity.quantity !== undefined;
export const formatCount = (value: number) => value.toLocaleString("en-PH");
export const shortDate = (value: number) =>
  new Intl.DateTimeFormat("en-PH", { month: "short", day: "numeric", year: "numeric" }).format(
    value,
  );
export const initials = (name: string) =>
  name
    .trim()
    .split(/\s+/)
    .slice(0, 2)
    .map((word) => word[0])
    .join("")
    .toUpperCase();

export function applyMovement(item: Item, type: MovementType, quantity: number): Item | null {
  if (!Number.isSafeInteger(quantity) || quantity < 1) return null;
  const updated = { ...item };
  switch (type) {
    case "Received":
      updated.available += quantity;
      break;
    case "Distributed":
      updated.available -= quantity;
      updated.deployed += quantity;
      break;
    case "Returned":
      updated.deployed -= quantity;
      updated.available += quantity;
      break;
    case "Damaged":
      updated.available -= quantity;
      updated.damaged += quantity;
      break;
  }
  return [updated.available, updated.deployed, updated.damaged].every(
    (count) => Number.isSafeInteger(count) && count >= 0,
  )
    ? updated
    : null;
}

export function downloadCsv(filename: string, rows: (string | number)[][]) {
  const csv = rows
    .map((row) =>
      row
        .map((value) => {
          const text = String(value);
          const safe =
            typeof value === "string" && /^\s*[=+\-@\t\r]/.test(text) ? `'${text}` : text;
          return `"${safe.replace(/"/g, '""')}"`;
        })
        .join(","),
    )
    .join("\r\n");
  const url = URL.createObjectURL(new Blob(["\uFEFF", csv], { type: "text/csv;charset=utf-8" }));
  const link = document.createElement("a");
  link.href = url;
  link.download = filename;
  link.click();
  window.setTimeout(() => URL.revokeObjectURL(url), 1000);
}
