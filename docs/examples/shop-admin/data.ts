// Mock data for the shop admin example. Everything is fictional and deterministic: dates are
// fixed offsets from TODAY, and "random" spreads come from index arithmetic, not Math.random().
import { formatMoney } from '@james-tanuwidjaja/vue3-components';
import type { JtDateRange, JtTimelineItem } from '@james-tanuwidjaja/vue3-components';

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

export const MONEY = { symbol: '$', thousands: ',', decimal: '.', precision: 2 };

/** `1234.5` -> `'$1,234.50'`. */
export const usd = (value: number): string => `$${formatMoney(value, MONEY)}`;

// ---- Products ---------------------------------------------------------------------------------

export interface Product {
  id: number;
  sku: string;
  name: string;
  price: number;
  stock: number;
  active: boolean;
}

const PRODUCT_NAMES = [
  'Canvas tote bag',
  'Ceramic mug',
  'Linen napkins, set of 4',
  'Bamboo cutting board',
  'Wool throw blanket',
  'Glass water bottle',
  'Soy candle',
  'A5 dot-grid notebook',
  'Desk lamp',
  'Cotton apron',
  'Plant pot, medium',
  'Tea towel',
  'Hand coffee grinder',
  'Steel lunch box',
];

export function createProducts(): Product[] {
  return PRODUCT_NAMES.map((name, i) => ({
    id: i + 1,
    sku: `SKU-${1001 + i}`,
    name,
    price: 8 + ((i * 7) % 12) * 4.5,
    // A few items run low, two are sold out.
    stock: [42, 3, 18, 0, 7, 64, 25, 120, 2, 33, 0, 51, 9, 14][i],
    active: i !== 10,
  }));
}

export const PRODUCT_TAGS = ['New', 'Bestseller', 'Eco', 'Gift idea', 'Clearance'];

export const SHIPPING_OPTIONS = [
  { value: 'standard', label: 'Standard (3-5 days)' },
  { value: 'express', label: 'Express (1-2 days)' },
  { value: 'pickup', label: 'Store pickup only' },
];

// ---- Customers and orders ---------------------------------------------------------------------

export interface Customer {
  id: number;
  name: string;
  email: string;
  city: string;
}

const CUSTOMER_NAMES = [
  'Nora Vellis',
  'Ilan Brecht',
  'Sofia Marren',
  'Kenji Arlow',
  'Priya Daskal',
  'Owen Thale',
  'Lucia Ferrand',
  'Tomas Quill',
  'Ada Morrow',
  'Felix Hartwig',
  'Mina Corral',
  'Jonah Pell',
];

const CITIES = ['Riverside', 'Hillcrest', 'Lakeview', 'Westbrook', 'Maplewood', 'Easton'];

export const customers: Customer[] = CUSTOMER_NAMES.map((name, i) => ({
  id: i + 1,
  name,
  email: `${name.split(' ')[0].toLowerCase()}@example.com`,
  city: CITIES[i % CITIES.length],
}));

export type OrderStatus = 'pending' | 'shipped' | 'delivered' | 'refunded';
export type Channel = 'web' | 'marketplace' | 'store';

export interface OrderLine {
  product: string;
  qty: number;
  price: number;
}

export interface Order {
  id: string;
  customerId: number;
  customer: string;
  email: string;
  shipTo: string;
  placed: string;
  channel: Channel;
  status: OrderStatus;
  items: number;
  total: number;
  lines: OrderLine[];
  note: string | null;
}

export const STATUS_META: Record<OrderStatus, { label: string; color: string }> = {
  pending: { label: 'Pending', color: 'warning' },
  shipped: { label: 'Shipped', color: 'info' },
  delivered: { label: 'Delivered', color: 'success' },
  refunded: { label: 'Refunded', color: 'neutral' },
};

export const CHANNELS = [
  { value: 'web', label: 'Web shop' },
  { value: 'marketplace', label: 'Marketplace' },
  { value: 'store', label: 'In store' },
];

const STATUS_CYCLE: OrderStatus[] = ['pending', 'shipped', 'delivered', 'delivered', 'refunded'];
const CHANNEL_CYCLE: Channel[] = ['web', 'web', 'marketplace', 'store'];

export function createOrders(): Order[] {
  const products = createProducts();
  return Array.from({ length: 48 }, (_, i) => {
    const customer = customers[(i * 5) % customers.length];
    const lineCount = 1 + ((i * 7) % 3);
    const lines = Array.from({ length: lineCount }, (_, j) => {
      const product = products[(i * 3 + j * 5) % products.length];
      return { product: product.name, qty: 1 + ((i + j) % 3), price: product.price };
    });
    // The newest orders are still pending; older ones have moved on.
    const status = i < 6 ? 'pending' : STATUS_CYCLE[i % STATUS_CYCLE.length];
    return {
      id: `#${10480 - i}`,
      customerId: customer.id,
      customer: customer.name,
      email: customer.email,
      shipTo: customer.city,
      placed: day(-Math.floor(i * 0.7)),
      channel: CHANNEL_CYCLE[i % CHANNEL_CYCLE.length],
      status,
      items: lines.reduce((sum, line) => sum + line.qty, 0),
      total: lines.reduce((sum, line) => sum + line.qty * line.price, 0),
      lines,
      note: i % 4 === 1 ? 'Gift wrap, please.' : null,
    };
  });
}

/** What happened to an order, newest first. A real API would return this with the order. */
export function orderHistory(order: Order): JtTimelineItem[] {
  const placed = Date.parse(`${order.placed}T00:00:00`);
  const at = (days: number, hour: number) => new Date(placed + days * DAY_MS + hour * 3_600_000);
  const steps: JtTimelineItem[] = [
    { title: 'Order placed', date: at(0, 9.2), icon: 'mdi mdi-cart-outline' },
    {
      title: 'Payment received',
      description: usd(order.total),
      date: at(0, 9.25),
      icon: 'mdi mdi-credit-card-check-outline',
      color: 'success',
    },
  ];
  const shipped = {
    title: 'Shipped',
    description: `To ${order.shipTo}`,
    icon: 'mdi mdi-truck-outline',
  };
  const delivered = { title: 'Delivered', icon: 'mdi mdi-home-check-outline' };
  if (order.status === 'pending') {
    steps.push({ ...shipped, date: 'Waiting', pending: true });
  } else {
    steps.push({ ...shipped, date: at(1, 14), color: 'info' });
    if (order.status === 'shipped') steps.push({ ...delivered, date: 'On its way', pending: true });
    else steps.push({ ...delivered, date: at(3, 11.5), color: 'success' });
    if (order.status === 'refunded') {
      steps.push({
        title: 'Refunded',
        description: `${usd(order.total)} back to ${order.customer}`,
        date: at(5, 10),
        icon: 'mdi mdi-cash-refund',
        color: 'danger',
      });
    }
  }
  return steps.reverse();
}

export interface OrderFilters {
  range: JtDateRange | null;
  channel: Channel | null;
  customerId: number | null;
}

export interface OrderQuery extends OrderFilters {
  status: OrderStatus | 'all';
  sortKey: string | null;
  sortDir: 'asc' | 'desc' | null;
  page: number;
  pageSize: number;
}

/** Orders that pass the filters, before the status tab is applied. */
export function filterOrders(orders: Order[], filters: OrderFilters): Order[] {
  return orders.filter(
    (order) =>
      (!filters.range ||
        (order.placed >= filters.range.start && order.placed <= filters.range.end)) &&
      (!filters.channel || order.channel === filters.channel) &&
      (!filters.customerId || order.customerId === filters.customerId),
  );
}

/** Stands in for `GET /api/orders`: filters, sorts and pages on the "server". */
export async function fetchOrders(
  orders: Order[],
  query: OrderQuery,
): Promise<{ rows: Order[]; total: number }> {
  await delay(350);
  let rows = filterOrders(orders, query);
  if (query.status !== 'all') rows = rows.filter((order) => order.status === query.status);
  if (query.sortKey && query.sortDir) {
    const key = query.sortKey as keyof Order;
    const dir = query.sortDir === 'asc' ? 1 : -1;
    rows = [...rows].sort((a, b) => (a[key]! > b[key]! ? dir : a[key]! < b[key]! ? -dir : 0));
  }
  const start = (query.page - 1) * query.pageSize;
  return { rows: rows.slice(start, start + query.pageSize), total: rows.length };
}

/** Stands in for a customer search endpoint. */
export async function searchCustomers(
  query: string,
  { signal }: { signal: AbortSignal },
): Promise<Customer[]> {
  await delay(250);
  signal.throwIfAborted();
  const text = query.toLowerCase();
  return customers.filter((customer) => customer.name.toLowerCase().includes(text));
}

// ---- Dashboard --------------------------------------------------------------------------------

export const team = [
  { name: 'Hana Leclair' },
  { name: 'Marco Ruel' },
  { name: 'Dina Sorvik' },
  { name: 'Rafael Imre' },
  { name: 'Yuki Tamsin' },
  { name: 'Ben Adair' },
];

export async function fetchDashboard() {
  await delay(700);
  return {
    revenueToday: 1842.5,
    ordersToday: 23,
    averageOrder: 80.11,
    returnRate: 2.4,
    days: Array.from({ length: 14 }, (_, i) => day(i - 13).slice(5)),
    revenue: [1210, 1480, 1390, 1120, 1650, 1980, 2110, 1430, 1520, 1710, 1360, 1590, 1640, 1842],
    /** Orders this month, in the order of CHANNELS. */
    byChannel: [312, 148, 96],
    monthRevenue: 41_260,
    monthTarget: 60_000,
  };
}
