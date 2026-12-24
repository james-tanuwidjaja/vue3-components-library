<template>
  <div class="ex-view">
    <JtPageHeader title="Leave" subtitle="Book time off and answer your team's requests" />

    <div class="ex-grid ex-grid--wide">
      <JtCard title="Request leave" :subtitle="`${balance} of 25 annual days left`">
        <JtForm ref="formRef" v-slot="{ reset }" :initial-values="initial" @submit="submit">
          <div class="ex-fields" style="grid-template-columns: 1fr">
            <JtRadioGroup
              v-model="form.type"
              name="type"
              label="Type"
              :items="LEAVE_TYPES"
              required
              :rules="[required()]"
            />
            <JtDateRangePicker
              v-model="form.range"
              name="range"
              label="Dates"
              :min="TODAY"
              :max-days="30"
              required
              :rules="[required('Pick the first and last day')]"
            />
            <JtTextarea v-model="form.note" name="note" label="Note for your manager" :rows="2" />
            <div class="ex-row">
              <JtButton type="submit">Send request</JtButton>
              <JtButton variant="text" color="secondary" @click="reset">Clear</JtButton>
              <span v-if="form.range" class="ex-muted">
                {{ daysIn(form.range.start, form.range.end) }} days
              </span>
            </div>
          </div>
        </JtForm>
      </JtCard>

      <JtCard title="Waiting for you" :subtitle="`${requests.length} requests from your team`">
        <ul v-if="requests.length" class="ex-list">
          <li v-for="request in requests" :key="request.id">
            <div class="ex-person">
              <JtAvatar :name="request.name" size="sm" />
              <div style="min-width: 0">
                <div>{{ request.name }}</div>
                <div class="ex-muted">
                  {{ leaveLabel(request.type) }} &middot; {{ short(request.start) }} &ndash;
                  {{ short(request.end) }} ({{ daysIn(request.start, request.end) }} days)
                </div>
              </div>
            </div>
            <div class="ex-row" style="gap: 0.25rem; flex-wrap: nowrap">
              <JtTooltip text="Reject">
                <JtButton
                  size="sm"
                  variant="text"
                  color="danger"
                  :aria-label="`Reject ${request.name}'s request`"
                  @click="decide(request, false)"
                >
                  <i class="mdi mdi-close" aria-hidden="true"></i>
                </JtButton>
              </JtTooltip>
              <JtTooltip text="Approve">
                <JtButton
                  size="sm"
                  variant="tonal"
                  color="success"
                  :aria-label="`Approve ${request.name}'s request`"
                  @click="decide(request, true)"
                >
                  <i class="mdi mdi-check" aria-hidden="true"></i>
                </JtButton>
              </JtTooltip>
            </div>
          </li>
        </ul>
        <JtEmptyState v-else size="sm" title="All caught up" description="No requests waiting." />
      </JtCard>
    </div>

    <JtCard title="Team calendar" subtitle="Click a leave to see who approved it">
      <JtCalendarView
        v-model:month="month"
        :events="events"
        :week-starts-on="1"
        label="Team leave"
        @event-click="open($event.request)"
      />
    </JtCard>

    <JtDrawer v-model:open="drawerOpen" title="Leave request">
      <template v-if="selected">
        <JtDescriptionList :items="details" :data="selected" :columns="2" />
        <h3 style="margin: 1.5rem 0 0.75rem; font-size: 0.9375rem">Approval</h3>
        <JtTimeline
          :items="leaveHistory(selected, approved.includes(selected))"
          label="Approval history"
        />
      </template>
    </JtDrawer>
  </div>
</template>

<script setup lang="ts">
import { computed, reactive, ref, useTemplateRef } from 'vue';

import {
  JtAvatar,
  JtButton,
  JtCalendarView,
  JtCard,
  JtDateRangePicker,
  JtDescriptionList,
  JtDrawer,
  JtEmptyState,
  JtForm,
  JtPageHeader,
  JtRadioGroup,
  JtTextarea,
  JtTimeline,
  JtTooltip,
  confirm,
  formatDate,
  notify,
  parseISODate,
  required,
} from '@james-tanuwidjaja/vue3-components';
import type {
  JtCalendarEvent,
  JtDateRange,
  JtDescriptionItem,
} from '@james-tanuwidjaja/vue3-components';

import {
  LEAVE_COLORS,
  LEAVE_TYPES,
  TODAY,
  createApprovedLeave,
  createLeaveRequests,
  daysIn,
  delay,
  leaveHistory,
  leaveLabel,
  type LeaveRequest,
} from './data';

const balance = ref(18);
const requests = ref(createLeaveRequests());
const approved = ref(createApprovedLeave());

// Approved leave and open requests share the calendar; the open ones say so.
const month = ref(TODAY.slice(0, 7));
const events = computed<JtCalendarEvent[]>(() => [
  ...approved.value.map((request) => toEvent(request, request.name)),
  ...requests.value.map((request) => toEvent(request, `${request.name} (requested)`)),
]);

function toEvent(request: LeaveRequest, title: string): JtCalendarEvent {
  const { id, start, end, type } = request;
  return { id, title, start, end, color: LEAVE_COLORS[type], request };
}

const drawerOpen = ref(false);
const selected = ref<LeaveRequest | null>(null);
const details: JtDescriptionItem<LeaveRequest>[] = [
  { key: 'name', label: 'Employee' },
  { key: 'type', label: 'Type', type: 'select', items: LEAVE_TYPES },
  { key: 'start', label: 'First day', type: 'date' },
  { key: 'end', label: 'Last day', type: 'date' },
];

function open(request: LeaveRequest): void {
  selected.value = request;
  drawerOpen.value = true;
}

const initial = { type: 'annual', range: null as JtDateRange | null, note: '' };
const form = reactive({ ...initial });
const formRef = useTemplateRef<InstanceType<typeof JtForm>>('formRef');

const short = (iso: string): string => formatDate(parseISODate(iso), 'DD MMM');

async function submit({ valid }: { valid: boolean }): Promise<void> {
  if (!valid || !form.range) return;
  const days = daysIn(form.range.start, form.range.end);
  await notify.promise(delay(600), {
    loading: 'Sending your request\u2026',
    success: `Request for ${days} days sent to your manager.`,
    error: 'Could not send the request.',
  });
  if (form.type === 'annual') balance.value -= days;
  formRef.value?.reset();
}

async function decide(request: LeaveRequest, approve: boolean): Promise<void> {
  const what = `${leaveLabel(request.type).toLowerCase()} for ${request.name}`;
  const ok = approve
    ? await confirm(`Approve ${what}?`, { title: 'Approve leave', confirmText: 'Approve' })
    : await confirm.danger(`Reject ${what}? They will get an email.`, {
        title: 'Reject leave',
        confirmText: 'Reject',
      });
  if (!ok) return;
  requests.value = requests.value.filter((r) => r.id !== request.id);
  if (approve) {
    approved.value = [...approved.value, request];
    notify.success(`Leave approved for ${request.name}.`);
  } else notify(`Leave rejected for ${request.name}.`);
}
</script>
