<template>
  <JtForm
    v-slot="{ isDirty, reset }"
    class="doc-stack"
    :initial-values="initialValues"
    @submit="onSubmit"
  >
    <JtTextField v-model="model.name" name="name" label="Project" :rules="[required()]" />
    <JtDateRangePicker
      v-model:start="model.startDate"
      v-model:end="model.endDate"
      start-name="startDate"
      end-name="endDate"
      label="Planned dates"
      :rules="[required('Pick the first and last day')]"
      required
      clearable
    />
    <div class="doc-row">
      <JtButton type="submit">Save</JtButton>
      <JtButton variant="outlined" :disabled="!isDirty" @click="reset">Discard</JtButton>
    </div>
    <p style="font-size: 0.8125rem; color: var(--color-jt-muted)">{{ model }}</p>
  </JtForm>
</template>

<script setup lang="ts">
import { reactive, ref } from 'vue';

import {
  JtButton,
  JtDateRangePicker,
  JtForm,
  JtTextField,
  required,
} from '@james-tanuwidjaja/vue3-components';

interface Project {
  id: number;
  name: string;
  startDate: string | null;
  endDate: string | null;
}

// The record as the API returns it, with the two dates in fields of their own.
const record: Project = {
  id: 7,
  name: 'Warehouse move',
  startDate: '2026-03-02',
  endDate: '2026-03-13',
};

const model = reactive({ ...record });
const initialValues = ref<Record<string, unknown>>({ ...record });

function onSubmit({ valid }: { valid: boolean }): void {
  // Save `model` as it is, then make it the new starting point.
  if (valid) initialValues.value = { ...model };
}
</script>
