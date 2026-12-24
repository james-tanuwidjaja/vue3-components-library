// Mock data for the warehouse example. Everything is fictional and deterministic: dates are
// fixed offsets from TODAY, and "random" spreads come from index arithmetic, not Math.random().

export const TODAY = '2026-12-16';

const DAY_MS = 86_400_000;
const BASE = Date.parse(`${TODAY}T00:00:00Z`);

/** ISO date `offset` days from TODAY (negative is the past). */
export function day(offset: number): string {
  return new Date(BASE + offset * DAY_MS).toISOString().slice(0, 10);
}

/** Stands in for network latency, so loading states show. */
export function delay(ms = 400): Promise<void> {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

// ---- Catalog ----------------------------------------------------------------------------------

export interface CatalogItem {
  sku: string;
  name: string;
  unit: string;
  perishable: boolean;
}

export const catalog: CatalogItem[] = [
  { sku: 'WH-1001', name: 'Rice, 5 kg bag', unit: 'bag', perishable: true },
  { sku: 'WH-1002', name: 'Olive oil, 1 l', unit: 'bottle', perishable: true },
  { sku: 'WH-1003', name: 'Paper towels, 6 rolls', unit: 'pack', perishable: false },
  { sku: 'WH-1004', name: 'Dish soap, 750 ml', unit: 'bottle', perishable: false },
  { sku: 'WH-1005', name: 'Canned tomatoes, 400 g', unit: 'can', perishable: true },
  { sku: 'WH-1006', name: 'Coffee beans, 1 kg', unit: 'bag', perishable: true },
  { sku: 'WH-1007', name: 'Trash bags, 30 pcs', unit: 'roll', perishable: false },
  { sku: 'WH-1008', name: 'Oat flakes, 500 g', unit: 'box', perishable: true },
  { sku: 'WH-1009', name: 'Light bulbs, 4 pcs', unit: 'pack', perishable: false },
  { sku: 'WH-1010', name: 'Sparkling water, 6 x 1 l', unit: 'crate', perishable: true },
];

export const catalogItem = (sku: string): CatalogItem | undefined =>
  catalog.find((item) => item.sku === sku.trim().toUpperCase());

/** Stands in for a barcode lookup: a scanner sends the SKU (or EAN) as typed keys plus Enter. */
export async function lookupSku(code: string): Promise<CatalogItem | null> {
  await delay(350);
  return catalogItem(code) ?? null;
}

// ---- Suppliers --------------------------------------------------------------------------------

export interface Supplier {
  id: number;
  name: string;
  city: string;
}

export const suppliers: Supplier[] = [
  { id: 1, name: 'Greenfield Foods', city: 'Riverside' },
  { id: 2, name: 'Harbor Wholesale', city: 'Easton' },
  { id: 3, name: 'Summit Household Supply', city: 'Hillcrest' },
  { id: 4, name: 'Meadow Grocers Co-op', city: 'Lakeview' },
  { id: 5, name: 'Brightline Trading', city: 'Westbrook' },
];

export async function searchSuppliers(
  query: string,
  { signal }: { signal: AbortSignal },
): Promise<Supplier[]> {
  await delay(250);
  signal.throwIfAborted();
  const text = query.toLowerCase();
  return suppliers.filter((s) => s.name.toLowerCase().includes(text));
}

// ---- Locations --------------------------------------------------------------------------------

export type LocationId = 'main' | 'north' | 'store';

export const WAREHOUSES: { value: LocationId; label: string }[] = [
  { value: 'main', label: 'Main warehouse' },
  { value: 'north', label: 'North depot' },
  { value: 'store', label: 'Shop back room' },
];

export const locationLabel = (id: LocationId): string =>
  WAREHOUSES.find((w) => w.value === id)?.label ?? id;

/**
 * What makes each location's mock data differ: which catalog items it stocks, how its
 * quantities compare with the main warehouse's, and who it ships to.
 */
interface Site {
  /** Catalog indexes the location stocks. */
  items: number[];
  /** Multiplies the main warehouse's quantities. */
  scale: number;
  /** Shifts which item gets which quantity, so each site runs low on different things. */
  shift: number;
  orders: number;
  firstOrder: number;
  destinations: string[];
}

const SITES: Record<LocationId, Site> = {
  main: {
    items: [0, 1, 2, 3, 4, 5, 6, 7, 8, 9],
    scale: 1,
    shift: 0,
    orders: 14,
    firstOrder: 5210,
    destinations: ['Riverside store', 'Hillcrest store', 'Online orders', 'Lakeview store'],
  },
  north: {
    items: [0, 1, 2, 4, 5, 7, 9],
    scale: 0.5,
    shift: 3,
    orders: 8,
    firstOrder: 7310,
    destinations: ['Hillcrest store', 'Westbrook store', 'Online orders'],
  },
  store: {
    items: [1, 3, 5, 6, 8],
    scale: 0.1,
    shift: 5,
    orders: 4,
    firstOrder: 9120,
    destinations: ['Shop floor', 'Click and collect'],
  },
};

export const ZONES = ['A', 'B', 'C'];

// ---- Stock levels -----------------------------------------------------------------------------

export interface BinStock {
  bin: string;
  qty: number;
}

export interface StockRow {
  id: string;
  sku: string;
  name: string;
  zone: string;
  qty: number;
  reorderAt: number;
  bins: BinStock[];
}

export type StockStatus = 'ok' | 'low' | 'out';

export function stockStatus(row: { qty: number; reorderAt: number }): StockStatus {
  if (row.qty <= 0) return 'out';
  return row.qty <= row.reorderAt ? 'low' : 'ok';
}

export const STOCK_META: Record<StockStatus, { label: string; color: string }> = {
  ok: { label: 'In stock', color: 'success' },
  low: { label: 'Low', color: 'warning' },
  out: { label: 'Out of stock', color: 'danger' },
};

const QUANTITIES = [240, 18, 96, 0, 410, 12, 75, 160, 0, 54];

export function createStock(location: LocationId = 'main'): StockRow[] {
  const site = SITES[location];
  return site.items.map((index, i) => {
    const item = catalog[index];
    const zone = ZONES[i % ZONES.length];
    const qty = Math.round(QUANTITIES[(index + site.shift) % QUANTITIES.length] * site.scale);
    // Split the quantity over one to three bins in the item's zone.
    const binCount = qty === 0 ? 1 : 1 + (i % 3);
    const bins = Array.from({ length: binCount }, (_, b) => ({
      bin: `${zone}-${String(1 + ((i + b) % 6)).padStart(2, '0')}-${String(1 + b * 2).padStart(2, '0')}`,
      qty: b === binCount - 1 ? qty - Math.floor(qty / binCount) * b : Math.floor(qty / binCount),
    }));
    const reorderAt = Math.max(2, Math.round(20 * site.scale));
    return { id: item.sku, sku: item.sku, name: item.name, zone, qty, reorderAt, bins };
  });
}

/** The bins that hold stock as a tree: zones, their aisles (A-01) and their bins (A-01-03). */
export function binTree(rows: StockRow[]) {
  const bins = rows.flatMap((row) => row.bins);
  const names = [...new Set(bins.map((b) => b.bin))].sort();
  const node = (id: string, label: string) => ({
    id,
    label,
    qty: bins.filter((b) => b.bin.startsWith(id)).reduce((sum, b) => sum + b.qty, 0),
  });
  const zones = [...new Set(names.map((name) => name[0]))].map((zone) => ({
    ...node(zone, `Zone ${zone}`),
    children: [...new Set(names.filter((n) => n[0] === zone).map((n) => n.slice(0, 4)))].map(
      (aisle) => ({
        ...node(aisle, `Aisle ${aisle}`),
        children: names.filter((n) => n.startsWith(aisle)).map((bin) => node(bin, `Bin ${bin}`)),
      }),
    ),
  }));
  return [{ ...node('', 'All locations'), id: 'all', children: zones }];
}

export const WEEKS = Array.from({ length: 8 }, (_, i) => day((i - 7) * 7).slice(5));

/** Stock at the end of each of WEEKS, ending at today's quantity. */
export function stockHistory(row: StockRow): number[] {
  const size = Math.max(row.qty, row.reorderAt * 2);
  const seed = Number(row.sku.slice(-2));
  return WEEKS.map((_, i) =>
    i === WEEKS.length - 1 ? row.qty : Math.round(size * (0.55 + (((i + seed) * 3) % 7) / 8)),
  );
}

// ---- Stock count ------------------------------------------------------------------------------

export interface CountRow {
  id: string;
  sku: string;
  name: string;
  bin: string;
  expected: number;
  counted: number | null;
}

export function createCount(location: LocationId = 'main'): CountRow[] {
  return createStock(location)
    .filter((row) => row.zone !== 'C')
    .flatMap((row) => row.bins.map((b) => ({ sku: row.sku, name: row.name, ...b })))
    .map((row) => ({
      id: `${row.sku}@${row.bin}`,
      sku: row.sku,
      name: row.name,
      bin: row.bin,
      expected: row.qty,
      counted: null,
    }));
}

// ---- Pick and pack ----------------------------------------------------------------------------

export type PickStatus = 'open' | 'picking' | 'packed' | 'shipped';

export const PICK_META: Record<PickStatus, { label: string; color: string }> = {
  open: { label: 'Open', color: 'neutral' },
  picking: { label: 'Picking', color: 'info' },
  packed: { label: 'Packed', color: 'success' },
  shipped: { label: 'Shipped', color: 'primary' },
};

export interface PickOrder {
  id: string;
  destination: string;
  lines: number;
  picked: number;
  due: string;
  status: PickStatus;
}

export function createPickOrders(location: LocationId = 'main'): PickOrder[] {
  const site = SITES[location];
  return Array.from({ length: site.orders }, (_, i) => {
    const lines = 3 + ((i * 5) % 9);
    // About a fifth packed and a quarter being picked; the rest are open.
    const status: PickStatus =
      i < Math.round(site.orders * 0.2)
        ? 'packed'
        : i < Math.round(site.orders * 0.43)
          ? 'picking'
          : 'open';
    return {
      id: `PO-${site.firstOrder + i}`,
      destination: site.destinations[i % site.destinations.length],
      lines,
      picked: status === 'packed' ? lines : status === 'picking' ? Math.floor(lines / 2) : 0,
      due: day(i % 3),
      status,
    };
  });
}

// ---- Transfers --------------------------------------------------------------------------------

export interface Transfer {
  id: string;
  from: LocationId;
  to: LocationId;
  sku: string;
  qty: number;
  at: Date;
}

export function createTransfers(): Transfer[] {
  return [
    {
      id: 'TR-301',
      from: 'main',
      to: 'store',
      sku: 'WH-1003',
      qty: 24,
      at: new Date(`${day(1)}T08:00:00`),
    },
    {
      id: 'TR-302',
      from: 'north',
      to: 'main',
      sku: 'WH-1006',
      qty: 40,
      at: new Date(`${day(2)}T13:30:00`),
    },
  ];
}

// ---- Movement log -----------------------------------------------------------------------------

export type MovementType = 'receipt' | 'pick' | 'transfer' | 'adjustment';

export const MOVEMENT_TYPES = [
  { value: 'receipt', label: 'Receipts' },
  { value: 'pick', label: 'Picks' },
  { value: 'transfer', label: 'Transfers' },
  { value: 'adjustment', label: 'Adjustments' },
];

export const MOVEMENT_META: Record<MovementType, { icon: string; color: string; sign: string }> = {
  receipt: { icon: 'mdi mdi-truck-delivery-outline', color: 'success', sign: '+' },
  pick: { icon: 'mdi mdi-cart-arrow-right', color: 'info', sign: '\u2212' },
  transfer: { icon: 'mdi mdi-swap-horizontal', color: 'secondary', sign: '' },
  adjustment: { icon: 'mdi mdi-scale-balance', color: 'warning', sign: '\u00b1' },
};

export interface Movement {
  id: number;
  type: MovementType;
  sku: string;
  name: string;
  qty: number;
  bin: string;
  at: string;
  by: string;
}

const TYPE_CYCLE: MovementType[] = ['pick', 'pick', 'receipt', 'pick', 'transfer', 'pick'];
const STAFF = ['K. Ruel', 'M. Dace', 'S. Orrin', 'L. Veit'];
const TOTAL_MOVEMENTS = 60;

function movement(n: number): Movement {
  const item = catalog[(n * 3) % catalog.length];
  const type = n % 17 === 9 ? 'adjustment' : TYPE_CYCLE[n % TYPE_CYCLE.length];
  const minutes = n * 47;
  const date = day(-Math.floor(minutes / 600));
  const time = 17 * 60 - (minutes % 600);
  const hh = String(Math.floor(time / 60)).padStart(2, '0');
  const mm = String(time % 60).padStart(2, '0');
  return {
    id: n + 1,
    type,
    sku: item.sku,
    name: item.name,
    qty: type === 'receipt' ? 48 : 1 + ((n * 7) % 12),
    bin: `${ZONES[n % 3]}-${String(1 + (n % 6)).padStart(2, '0')}-0${1 + (n % 4)}`,
    at: `${date} ${hh}:${mm}`,
    by: STAFF[n % STAFF.length],
  };
}

/** Stands in for `GET /api/movements?type=...&offset=...`: newest first, `limit` at a time. */
export async function fetchMovements(
  type: MovementType | null,
  sku: string,
  offset: number,
  limit = 12,
): Promise<Movement[]> {
  await delay(600);
  const text = sku.trim().toUpperCase();
  const all = Array.from({ length: TOTAL_MOVEMENTS }, (_, n) => movement(n)).filter(
    (m) => (!type || m.type === type) && (!text || m.sku.includes(text)),
  );
  return all.slice(offset, offset + limit);
}
