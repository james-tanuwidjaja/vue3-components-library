<template>
  <JtCard title="Invoice INV-2026-0417">
    <JtDescriptionList :items="items" :data="invoice" />
  </JtCard>
</template>

<script setup lang="ts">
import { JtCard, JtDescriptionList, formatMoney } from '@james-tanuwidjaja/vue3-components';
import type { JtDescriptionItem } from '@james-tanuwidjaja/vue3-components';

const money = { thousands: '.', decimal: ',', precision: 2 };

// Usually the record you loaded from your API.
const invoice = {
  customer: 'Acme Ltd',
  status: 'sent',
  issued: '2026-12-01',
  due: '2026-12-31',
  amount: 1285,
  paid: false,
  reference: null,
  notes: 'Consulting for December.\nPayable by bank transfer.',
};

const items: JtDescriptionItem[] = [
  { key: 'customer', label: 'Customer' },
  {
    key: 'status',
    label: 'Status',
    type: 'select',
    items: [
      { value: 'draft', label: 'Draft' },
      { value: 'sent', label: 'Sent' },
      { value: 'paid', label: 'Paid' },
    ],
  },
  { key: 'issued', label: 'Issued', type: 'date' },
  { key: 'due', label: 'Due', type: 'date' },
  { key: 'amount', label: 'Amount', format: (value: number) => `Rp ${formatMoney(value, money)}` },
  { key: 'paid', label: 'Paid', type: 'boolean' },
  { key: 'reference', label: 'PO reference' },
  { key: 'notes', label: 'Notes', span: 2 },
];
</script>
