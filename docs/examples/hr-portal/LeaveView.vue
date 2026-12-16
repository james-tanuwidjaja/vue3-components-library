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
  </div>
</template>

<script setup lang="ts">
import { reactive, ref, useTemplateRef } from 'vue';

import {
  JtAvatar,
  JtButton,
  JtCard,
  JtDateRangePicker,
  JtEmptyState,
  JtForm,
  JtPageHeader,
  JtRadioGroup,
  JtTextarea,
  JtTooltip,
  confirm,
  formatDate,
  notify,
  parseISODate,
  required,
} from '@james-tanuwidjaja/vue3-components';
import type { JtDateRange } from '@james-tanuwidjaja/vue3-components';

import {
  LEAVE_TYPES,
  TODAY,
  createLeaveRequests,
  daysIn,
  delay,
  leaveLabel,
  type LeaveRequest,
} from './data';

const balance = ref(18);
const requests = ref(createLeaveRequests());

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
  if (approve) notify.success(`Leave approved for ${request.name}.`);
  else notify(`Leave rejected for ${request.name}.`);
}
</script>
