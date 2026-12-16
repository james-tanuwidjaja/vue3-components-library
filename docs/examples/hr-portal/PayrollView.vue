<template>
  <div class="ex-view">
    <JtPageHeader title="Payroll">
      <template #subtitle>
        December run &middot;
        <JtStatusChip
          :label="approved ? 'Approved' : 'Draft'"
          :color="approved ? 'success' : 'warning'"
          size="sm"
        />
      </template>
    </JtPageHeader>

    <JtAlert color="info" title="Pays on 24 December">
      Edit overtime, bonuses and deductions, then Save all. Approve the run once every change is
      saved. Net pay = base + overtime &times; {{ usd(OVERTIME_RATE) }} + bonus &minus; deductions.
    </JtAlert>

    <!-- The action bar sticks to the bottom of the app's scroll area while the card is in view. -->
    <JtCard padding="none">
      <JtSmartTable
        ref="table"
        v-model:items="rows"
        :columns="columns"
        :save-all="saveAll"
        :addable="false"
        :deletable="false"
        :editable="!approved"
        :filterable="false"
        batch
        :page-size="10"
      />

      <JtActionBar align="between" label="Payroll run">
        <div>
          <div class="ex-muted">Total net pay, {{ rows.length }} people</div>
          <strong style="font-size: 1.125rem">{{ usd(total) }}</strong>
        </div>
        <JtTooltip :text="unsaved ? 'Save or discard your changes first' : ''" :disabled="!unsaved">
          <JtButton
            color="success"
            :disabled="unsaved || approved"
            :loading="approving"
            @click="approve"
          >
            {{ approved ? 'Approved' : 'Approve payroll run' }}
          </JtButton>
        </JtTooltip>
      </JtActionBar>
    </JtCard>
  </div>
</template>

<script setup lang="ts">
import { computed, ref, useTemplateRef } from 'vue';

import {
  JtActionBar,
  JtAlert,
  JtButton,
  JtCard,
  JtPageHeader,
  JtSmartTable,
  JtStatusChip,
  JtTooltip,
  confirm,
  min,
  notify,
} from '@james-tanuwidjaja/vue3-components';
import type { JtSmartTableChanges, JtTableColumn } from '@james-tanuwidjaja/vue3-components';

import { MONEY, OVERTIME_RATE, delay, netPay, usd, type PayrollRow } from './data';

const rows = defineModel<PayrollRow[]>('rows', { required: true });
const table = useTemplateRef<InstanceType<typeof JtSmartTable>>('table');

const notNegative = min(0, "Can't be negative");

const columns: JtTableColumn<PayrollRow>[] = [
  { key: 'name', label: 'Employee', editable: false },
  { key: 'base', label: 'Base', type: 'money', money: MONEY, editable: false },
  { key: 'overtime', label: 'Overtime (h)', type: 'number', rules: [notNegative] },
  { key: 'bonus', label: 'Bonus', type: 'money', money: MONEY, rules: [notNegative] },
  { key: 'deductions', label: 'Deductions', type: 'money', money: MONEY, rules: [notNegative] },
  {
    key: 'net',
    label: 'Net pay',
    editable: false,
    sortable: false,
    filterable: false,
    format: (_value, row) => usd(netPay(row)),
  },
];

const total = computed(() => rows.value.reduce((sum, row) => sum + netPay(row), 0));
const unsaved = computed(() => table.value?.hasUnsavedChanges ?? false);
const approved = ref(false);
const approving = ref(false);

async function saveAll(changes: JtSmartTableChanges<PayrollRow>) {
  await delay(600);
  notify.success(`${changes.updated.length} payslips updated.`);
}

async function approve(): Promise<void> {
  const ok = await confirm(
    `Pay ${usd(total.value)} to ${rows.value.length} people on 24 December?`,
    {
      title: 'Approve payroll run',
      confirmText: 'Approve',
      color: 'success',
    },
  );
  if (!ok) return;
  approving.value = true;
  await delay(900);
  approving.value = false;
  approved.value = true;
  notify.success('The bank file is on its way.', { title: 'Payroll approved' });
}
</script>
