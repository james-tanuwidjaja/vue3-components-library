<template>
  <JtForm class="doc-sections" @submit="onSubmit">
    <JtCard title="Customer" subtitle="Who the invoice is for">
      <div class="doc-stack">
        <JtTextField v-model="model.name" name="name" label="Name" required :rules="[required()]" />
        <JtTextField v-model="model.email" name="email" label="Email" :rules="[emailRule()]" />
      </div>
    </JtCard>

    <JtCard
      v-model:open="addressOpen"
      title="Billing address"
      subtitle="Folded by default; its fields are still validated"
      collapsible
    >
      <div class="doc-stack">
        <JtTextField
          v-model="model.street"
          name="street"
          label="Street"
          required
          :rules="[required()]"
        />
        <JtTextField v-model="model.city" name="city" label="City" />
      </div>
    </JtCard>

    <JtCard title="Lines" padding="none">
      <ul class="doc-lines">
        <li v-for="line in lines" :key="line.item">
          <span>{{ line.item }}</span>
          <span>{{ line.amount }}</span>
        </li>
      </ul>
    </JtCard>

    <div class="doc-row">
      <JtButton type="submit">Save</JtButton>
      <span class="doc-status">{{ status }}</span>
    </div>
  </JtForm>
</template>

<script setup lang="ts">
import { reactive, ref } from 'vue';

import {
  JtButton,
  JtCard,
  JtForm,
  JtTextField,
  required,
  email as emailRule,
} from '@james-tanuwidjaja/vue3-components';

const model = reactive({ name: '', email: '', street: '', city: '' });
const addressOpen = ref(false);
const status = ref('not submitted');
const lines = [
  { item: 'Consulting, 8 h', amount: '1.200,00' },
  { item: 'Travel', amount: '85,00' },
];

function onSubmit({ valid }: { valid: boolean }): void {
  // Open the folded section when its fields have errors, so they can be seen.
  if (!valid && !model.street) addressOpen.value = true;
  status.value = valid ? 'saved \u2705' : 'has errors \u274c';
}
</script>

<style scoped>
.doc-sections {
  display: flex;
  flex-direction: column;
  gap: 1rem;
}

.doc-lines {
  margin: 0;
  padding: 0;
  list-style: none;
}

.doc-lines li {
  display: flex;
  justify-content: space-between;
  padding: 0.625rem 1rem;
  font-size: 0.875rem;
}

.doc-lines li + li {
  border-top: 1px solid var(--color-jt-border);
}

.doc-status {
  font-size: 0.8125rem;
  color: var(--color-jt-muted);
}
</style>
