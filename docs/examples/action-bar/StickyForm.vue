<template>
  <!-- The box stands in for your page's scroll area (JtLayout's main area, or the window). -->
  <div class="doc-scroll">
    <JtForm v-slot="{ reset }" @submit="onSubmit">
      <div class="doc-stack">
        <JtTextField
          v-for="field in fields"
          :key="field.name"
          v-model="model[field.name]"
          :name="field.name"
          :label="field.label"
          required
          :rules="[required()]"
        />
      </div>
      <JtActionBar label="Form actions" align="between" style="margin-top: 1.5rem">
        <span class="doc-status">{{ status }}</span>
        <div class="doc-row">
          <JtButton variant="tonal" color="secondary" @click="reset">Cancel</JtButton>
          <JtButton type="submit">Save</JtButton>
        </div>
      </JtActionBar>
    </JtForm>
    <p class="doc-after">Content after the form: the bar stops at the end of its form.</p>
  </div>
</template>

<script setup lang="ts">
import { reactive, ref } from 'vue';

import {
  JtActionBar,
  JtButton,
  JtForm,
  JtTextField,
  required,
} from '@james-tanuwidjaja/vue3-components';

const fields = [
  { name: 'company', label: 'Company' },
  { name: 'contact', label: 'Contact person' },
  { name: 'phone', label: 'Phone' },
  { name: 'street', label: 'Street' },
  { name: 'city', label: 'City' },
  { name: 'country', label: 'Country' },
  { name: 'taxId', label: 'Tax ID' },
] as const;

const model = reactive<Record<string, string>>({});
const status = ref('Scroll: Save stays in view');

function onSubmit({ valid }: { valid: boolean }): void {
  status.value = valid ? 'Saved \u2705' : 'Has errors \u274c';
}
</script>

<style scoped>
.doc-scroll {
  max-height: 22rem;
  overflow: auto;
  padding: 0 1rem;
  border: 1px dashed var(--color-jt-border);
  border-radius: var(--radius-jt);
}

.doc-scroll form {
  padding-top: 1rem;
}

.doc-status {
  font-size: 0.8125rem;
  color: var(--color-jt-muted);
}

.doc-after {
  margin: 1rem 0 2rem;
  font-size: 0.875rem;
  color: var(--color-jt-muted);
}
</style>
