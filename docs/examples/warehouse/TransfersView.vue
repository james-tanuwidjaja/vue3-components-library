<template>
  <div class="ex-view">
    <JtPageHeader title="Transfers" subtitle="Move stock between locations">
      <template #actions>
        <JtButton @click="openForm">
          <template #prepend><i class="mdi mdi-plus" aria-hidden="true"></i></template>
          New transfer
        </JtButton>
      </template>
    </JtPageHeader>

    <!-- Cancelling deletes at once and offers Undo in a toast, instead of asking first. -->
    <JtSmartTable
      v-model:items="transfers"
      :columns="columns"
      :editable="false"
      :addable="false"
      :remove="cancel"
      delete-mode="undo"
      delete-label="Cancel"
      deleted-text="{count} transfer cancelled"
      :pagination="false"
      :filterable="false"
    >
      <template #empty>
        <JtEmptyState size="sm" title="No transfers planned" />
      </template>
    </JtSmartTable>

    <JtDrawer v-model:open="formOpen" title="New transfer" :before-close="beforeClose">
      <JtForm id="transfer-form" @update:dirty="dirty = $event" @submit="save">
        <div class="ex-fields" style="grid-template-columns: 1fr">
          <JtSelect
            v-model="draft.from"
            name="from"
            label="From"
            :items="WAREHOUSES"
            required
            :rules="[required()]"
          />
          <JtSelect
            v-model="draft.to"
            name="to"
            label="To"
            :items="WAREHOUSES.filter((w) => w.value !== draft.from)"
            required
            :rules="[required()]"
          />
          <JtSelect
            v-model="draft.sku"
            name="sku"
            label="Item"
            :items="catalog"
            item-value="sku"
            :item-label="itemLabel"
            required
            :rules="[required()]"
          />
          <JtNumberField
            v-model="draft.qty"
            name="qty"
            label="Quantity"
            :min="1"
            required
            :rules="[required(), min(1)]"
          />
          <JtDateTimePicker
            v-model="draft.at"
            name="at"
            label="Pick up at"
            :min="TODAY"
            required
            :rules="[required()]"
          />
        </div>
      </JtForm>
      <template #footer="{ close }">
        <JtButton variant="text" color="secondary" @click="close">Cancel</JtButton>
        <JtButton type="submit" form="transfer-form" :loading="saving">Plan transfer</JtButton>
      </template>
    </JtDrawer>
  </div>
</template>

<script setup lang="ts">
import { reactive, ref } from 'vue';

import {
  JtButton,
  JtDateTimePicker,
  JtDrawer,
  JtEmptyState,
  JtForm,
  JtNumberField,
  JtPageHeader,
  JtSelect,
  JtSmartTable,
  confirm,
  min,
  notify,
  required,
} from '@james-tanuwidjaja/vue3-components';
import type { JtTableColumn } from '@james-tanuwidjaja/vue3-components';

import {
  TODAY,
  WAREHOUSES,
  catalog,
  createTransfers,
  delay,
  type CatalogItem,
  type LocationId,
  type Transfer,
} from './data';
import { useLocation } from './location';

const location = useLocation();

const transfers = ref(createTransfers());

const columns: JtTableColumn<Transfer>[] = [
  { key: 'id', label: 'Transfer', width: '6rem' },
  { key: 'from', label: 'From', type: 'select', items: WAREHOUSES },
  { key: 'to', label: 'To', type: 'select', items: WAREHOUSES },
  { key: 'sku', label: 'SKU' },
  { key: 'qty', label: 'Qty', type: 'number' },
  {
    key: 'at',
    label: 'Pick up',
    format: (value: Date) =>
      value.toLocaleString('en', { dateStyle: 'medium', timeStyle: 'short', hour12: false }),
  },
];

const itemLabel = (item: CatalogItem) => `${item.sku} \u2013 ${item.name}`;

const formOpen = ref(false);
const dirty = ref(false);
const saving = ref(false);
const draft = reactive({
  from: location.value as LocationId | null,
  to: null as LocationId | null,
  sku: null as string | null,
  qty: 1 as number | null,
  at: null as Date | null,
});

function openForm(): void {
  // Transfers usually leave the location you're signed in at.
  Object.assign(draft, { from: location.value, to: null, sku: null, qty: 1, at: null });
  formOpen.value = true;
}

// Asked for the x, Esc, the dimmed page and Cancel; saving closes it directly.
async function beforeClose(): Promise<boolean> {
  if (!dirty.value) return true;
  return confirm('Your transfer is not saved yet.', {
    title: 'Discard the transfer?',
    confirmText: 'Discard',
    color: 'danger',
  });
}

let nextId = 303;
async function save({ valid }: { valid: boolean }): Promise<void> {
  if (!valid) return;
  saving.value = true;
  await delay(600);
  saving.value = false;
  const transfer: Transfer = {
    id: `TR-${nextId++}`,
    from: draft.from!,
    to: draft.to!,
    sku: draft.sku!,
    qty: draft.qty!,
    at: draft.at!,
  };
  transfers.value = [...transfers.value, transfer];
  formOpen.value = false;
  notify.success(`${transfer.qty} x ${transfer.sku} planned.`, { title: `${transfer.id} created` });
}

async function cancel(): Promise<void> {
  await delay(300);
}
</script>
