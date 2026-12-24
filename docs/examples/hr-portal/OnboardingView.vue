<template>
  <div class="ex-view">
    <JtPageHeader
      title="Onboard a new hire"
      subtitle="Five steps and a review; each one is checked before you can go on"
    />

    <JtForm ref="formRef" :initial-values="initial" @submit="submit">
      <JtTabs v-model="step" linear :before-next="beforeNext" label="Onboarding steps">
        <JtTabPanel value="person" title="Person">
          <div class="ex-fields">
            <JtTextField
              v-model="model.firstName"
              name="firstName"
              label="First name"
              required
              :rules="[required()]"
            />
            <JtTextField
              v-model="model.lastName"
              name="lastName"
              label="Last name"
              required
              :rules="[required()]"
            />
            <JtTextField
              v-model="model.email"
              name="email"
              label="Work email"
              hint="Try taken@example.com to see the server check fail."
              required
              :rules="[required(), email()]"
              :error-messages="emailError"
              class="ex-span"
            />
          </div>
        </JtTabPanel>

        <JtTabPanel value="job" title="Job">
          <div class="ex-fields">
            <JtSelect
              v-model="model.department"
              name="department"
              label="Department"
              :items="DEPARTMENTS"
              required
              :rules="[required()]"
            />
            <JtTextField
              v-model="model.title"
              name="title"
              label="Job title"
              required
              :rules="[required()]"
            />
            <JtDatePicker
              v-model="model.startDate"
              name="startDate"
              label="Start date"
              :min="TODAY"
              :disabled-date="isWeekend"
              hint="Weekdays only"
              required
              :rules="[required()]"
            />
            <JtMoneyField
              v-model="model.salary"
              name="salary"
              label="Monthly salary"
              prefix="$"
              thousands=","
              decimal="."
              required
              :rules="[required(), min(1, 'Must be more than 0')]"
            />
          </div>
        </JtTabPanel>

        <JtTabPanel value="equipment" title="Equipment">
          <div class="ex-fields" style="grid-template-columns: 1fr">
            <JtCheckboxGroup
              v-model="model.equipment"
              name="equipment"
              label="Equipment to order"
              :items="EQUIPMENT"
              select-all
            />
            <JtSwitch
              v-model="model.remote"
              name="remote"
              label="Works remotely"
              hint="Equipment ships to their home instead of the office"
            />
            <JtSwitch v-model="model.mentor" name="mentor" label="Assign an onboarding buddy" />
          </div>
        </JtTabPanel>

        <JtTabPanel value="access" title="Access">
          <JtTransferList
            v-model="model.access"
            name="access"
            label="Systems they can sign in to"
            hint="Email is part of every account."
            source-title="Not given"
            target-title="Given"
            :items="SYSTEMS"
            searchable
          />
        </JtTabPanel>

        <JtTabPanel value="documents" title="Documents">
          <JtFileUpload
            v-model="model.documents"
            name="documents"
            label="Signed contract and ID"
            hint="PDF or images, up to 5 MB each"
            accept=".pdf,image/*"
            :max-size="5 * 1024 * 1024"
            :upload="upload"
            multiple
            required
            :rules="[required('Add at least the signed contract')]"
          />
        </JtTabPanel>

        <JtTabPanel value="review" title="Review">
          <JtDescriptionList :items="summaryItems" :data="summary" :columns="2" />
        </JtTabPanel>

        <template #actions="{ next, prev, isFirst, isLast, busy }">
          <JtButton v-if="!isFirst" variant="tonal" color="secondary" @click="prev">Back</JtButton>
          <JtButton v-if="!isLast" :loading="busy" @click="next">Next</JtButton>
          <JtButton v-else type="submit" :loading="saving" :disabled="uploading">
            Create employee
          </JtButton>
        </template>
      </JtTabs>
    </JtForm>
  </div>
</template>

<script setup lang="ts">
import { computed, reactive, ref, useTemplateRef } from 'vue';

import {
  JtButton,
  JtCheckboxGroup,
  JtDatePicker,
  JtDescriptionList,
  JtFileUpload,
  JtForm,
  JtMoneyField,
  JtPageHeader,
  JtSelect,
  JtSwitch,
  JtTabPanel,
  JtTabs,
  JtTextField,
  JtTransferList,
  email,
  min,
  notify,
  required,
} from '@james-tanuwidjaja/vue3-components';
import type {
  JtDescriptionItem,
  JtFileItem,
  JtFileUploadOptions,
  JtTabsStepChange,
} from '@james-tanuwidjaja/vue3-components';

import { DEPARTMENTS, EQUIPMENT, MONEY, SYSTEMS, TODAY, delay, type Employee } from './data';

const emit = defineEmits<{ hired: [employee: Omit<Employee, 'id'>] }>();

const initial = {
  firstName: '',
  lastName: '',
  email: '',
  department: null as string | null,
  title: '',
  startDate: null as string | null,
  salary: null as number | null,
  equipment: ['laptop', 'badge'] as string[],
  access: ['email', 'chat', 'wiki'] as string[],
  remote: false,
  mentor: true,
  documents: [] as JtFileItem[],
};

// One model for every step: the review step reads what the earlier steps filled in.
const model = reactive({
  ...initial,
  equipment: [...initial.equipment],
  access: [...initial.access],
});
const step = ref('person');
const emailError = ref('');
const saving = ref(false);
const formRef = useTemplateRef<InstanceType<typeof JtForm>>('formRef');

const isWeekend = (date: Date) => date.getDay() === 0 || date.getDay() === 6;
const uploading = computed(() => model.documents.some((f) => f.status === 'uploading'));

// Runs after the step's own rules pass: here a fake server check that the email is free.
async function beforeNext({ from }: JtTabsStepChange): Promise<boolean> {
  if (from === 'documents' && uploading.value) return false;
  if (from !== 'person') return true;
  await delay(500);
  emailError.value =
    model.email.toLowerCase() === 'taken@example.com' ? 'Someone already uses this email.' : '';
  return emailError.value === '';
}

let fileId = 0;
async function upload(_file: File, { onProgress }: JtFileUploadOptions): Promise<string> {
  for (let percent = 0; percent <= 100; percent += 25) {
    onProgress(percent);
    await delay(150);
  }
  return `doc_${++fileId}`;
}

const summary = computed(() => ({
  name: `${model.firstName} ${model.lastName}`.trim(),
  email: model.email,
  department: model.department,
  title: model.title,
  startDate: model.startDate,
  salary: model.salary,
  equipment: EQUIPMENT.filter((e) => model.equipment.includes(e.value))
    .map((e) => e.label)
    .join(', '),
  access: SYSTEMS.filter((s) => model.access.includes(s.value))
    .map((s) => s.label)
    .join(', '),
  remote: model.remote,
  documents: `${model.documents.length} files`,
}));

const summaryItems: JtDescriptionItem[] = [
  { key: 'name', label: 'Name' },
  { key: 'email', label: 'Work email' },
  { key: 'department', label: 'Department' },
  { key: 'title', label: 'Job title' },
  { key: 'startDate', label: 'Start date', type: 'date' },
  { key: 'salary', label: 'Monthly salary', type: 'money', money: MONEY },
  { key: 'equipment', label: 'Equipment', span: 2 },
  { key: 'access', label: 'Access', span: 2 },
  { key: 'remote', label: 'Remote', type: 'boolean' },
  { key: 'documents', label: 'Documents' },
];

async function submit({ valid }: { valid: boolean }): Promise<void> {
  if (!valid) return;
  saving.value = true;
  await delay(800);
  saving.value = false;
  const name = summary.value.name;
  emit('hired', {
    name,
    email: model.email,
    phone: '',
    department: model.department ?? '',
    title: model.title,
    manager: 'Alex Moreau',
    location: model.remote ? 'Remote' : 'Head office',
    type: 'Full time',
    startDate: model.startDate ?? '',
    status: 'onboarding',
    salary: model.salary ?? 0,
  });
  notify.success(`${name} starts on ${model.startDate}. Their accounts are being set up.`, {
    title: 'Employee created',
  });
  formRef.value?.reset();
  step.value = 'person';
}
</script>
