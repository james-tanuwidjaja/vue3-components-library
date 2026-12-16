<template>
  <div class="ex-view">
    <JtPageHeader title="Timesheets" :subtitle="`This week: ${hoursText(weekMinutes)}`" />

    <div class="ex-grid ex-grid--wide">
      <JtCard title="Log hours" subtitle="Clock in and out, minus breaks">
        <JtForm ref="logForm" :initial-values="logInitial" @submit="addEntry">
          <div class="ex-fields">
            <JtDatePicker
              v-model="log.date"
              name="date"
              label="Day"
              :max="TODAY"
              required
              :rules="[required()]"
            />
            <JtNumberField
              v-model="log.breakMinutes"
              name="breakMinutes"
              label="Break (minutes)"
              :min="0"
              :step="15"
            />
            <JtTimePicker
              v-model="log.clockIn"
              name="clockIn"
              label="Clock in"
              :minute-step="5"
              required
              :rules="[required()]"
            />
            <JtTimePicker
              v-model="log.clockOut"
              name="clockOut"
              label="Clock out"
              :min="log.clockIn ?? undefined"
              :minute-step="5"
              required
              :rules="[required()]"
            />
          </div>
          <div class="ex-row" style="margin-top: 1rem">
            <JtButton type="submit">Add entry</JtButton>
            <span class="ex-muted">{{ preview }}</span>
          </div>
        </JtForm>
      </JtCard>

      <JtCard title="Schedule a shift" subtitle="Cover for the support desk">
        <JtForm ref="shiftForm" @submit="schedule">
          <div class="ex-fields" style="grid-template-columns: 1fr">
            <JtSelect
              v-model="shift.employeeId"
              name="employee"
              label="Employee"
              :items="employees"
              item-value="id"
              item-label="name"
              required
              :rules="[required()]"
            />
            <JtDateTimeRangePicker
              v-model="shift.range"
              name="range"
              label="Shift"
              :min="TODAY"
              :minute-step="15"
              required
              :rules="[required()]"
            />
          </div>
          <JtButton type="submit" variant="tonal" style="margin-top: 1rem">Schedule</JtButton>
        </JtForm>
      </JtCard>
    </div>

    <JtCard title="This week" padding="none">
      <JtDataTable
        :columns="columns"
        :items="entries"
        :pagination="false"
        :filterable="false"
        no-data-text="No hours logged yet"
      />
    </JtCard>
  </div>
</template>

<script setup lang="ts">
import { computed, reactive, ref, useTemplateRef } from 'vue';

import {
  JtButton,
  JtCard,
  JtDataTable,
  JtDatePicker,
  JtDateTimeRangePicker,
  JtForm,
  JtNumberField,
  JtPageHeader,
  JtSelect,
  JtTimePicker,
  formatDate,
  notify,
  required,
} from '@james-tanuwidjaja/vue3-components';
import type { JtDateTimeRange, JtTableColumn } from '@james-tanuwidjaja/vue3-components';

import { TODAY, createTimeEntries, minutesBetween, type Employee, type TimeEntry } from './data';

const props = defineProps<{ employees: Employee[] }>();

const hoursText = (minutes: number) => `${Math.floor(minutes / 60)}h ${minutes % 60}m`;
const worked = (e: TimeEntry) => minutesBetween(e.clockIn, e.clockOut) - e.breakMinutes;

// ---- Log hours -------------------------------------------------------------------------------

const entries = ref(createTimeEntries());
const weekMinutes = computed(() => entries.value.reduce((sum, e) => sum + worked(e), 0));

const logInitial = {
  date: TODAY as string | null,
  clockIn: '09:00' as string | null,
  clockOut: null as string | null,
  breakMinutes: 30 as number | null,
};
const log = reactive({ ...logInitial });
const logForm = useTemplateRef<InstanceType<typeof JtForm>>('logForm');

const preview = computed(() => {
  if (!log.clockIn || !log.clockOut) return '';
  const minutes = minutesBetween(log.clockIn, log.clockOut) - (log.breakMinutes ?? 0);
  return minutes > 0 ? `${hoursText(minutes)} worked` : '';
});

let nextId = 100;
function addEntry({ valid }: { valid: boolean }): void {
  if (!valid) return;
  entries.value = [
    ...entries.value,
    {
      id: nextId++,
      date: log.date!,
      clockIn: log.clockIn!,
      clockOut: log.clockOut!,
      breakMinutes: log.breakMinutes ?? 0,
    },
  ];
  notify.success(`${preview.value} logged.`);
  logForm.value?.reset();
}

const columns: JtTableColumn<TimeEntry>[] = [
  { key: 'date', label: 'Day', type: 'date' },
  { key: 'clockIn', label: 'In' },
  { key: 'clockOut', label: 'Out' },
  { key: 'breakMinutes', label: 'Break', type: 'number', format: (v: number) => `${v} min` },
  { key: 'worked', label: 'Worked', sortable: false, format: (_v, row) => hoursText(worked(row)) },
];

// ---- Schedule a shift ------------------------------------------------------------------------

const shift = reactive({
  employeeId: null as number | null,
  range: null as JtDateTimeRange | null,
});
const shiftForm = useTemplateRef<InstanceType<typeof JtForm>>('shiftForm');

function schedule({ valid }: { valid: boolean }): void {
  if (!valid || !shift.range) return;
  const person = props.employees.find((e) => e.id === shift.employeeId);
  const when = `${formatDate(shift.range.start, 'DD/MM HH:mm')} \u2013 ${formatDate(shift.range.end, 'HH:mm')}`;
  notify.success(`${person?.name} is scheduled for ${when}.`, { title: 'Shift scheduled' });
  shiftForm.value?.reset();
}
</script>
