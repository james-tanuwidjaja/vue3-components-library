<template>
  <div class="doc-row">
    <JtButton @click="edit">Edit customer</JtButton>
    <span style="font-size: 0.875rem">{{ customer.name }} &middot; {{ customer.email }}</span>
  </div>

  <JtDrawer v-model:open="show" title="Edit customer" :before-close="beforeClose">
    <JtForm
      id="edit-customer"
      :initial-values="customer"
      @update:dirty="dirty = $event"
      @submit="save"
    >
      <div class="doc-stack">
        <JtTextField v-model="draft.name" name="name" label="Name" :rules="[required()]" />
        <JtTextField v-model="draft.email" name="email" label="Email" :rules="[email()]" />
      </div>
    </JtForm>

    <template #footer="{ close }">
      <JtButton variant="text" @click="close">Cancel</JtButton>
      <JtButton type="submit" form="edit-customer">Save</JtButton>
    </template>
  </JtDrawer>
</template>

<script setup lang="ts">
import { reactive, ref } from 'vue';

import {
  JtButton,
  JtDrawer,
  JtForm,
  JtTextField,
  confirm,
  email,
  required,
} from '@james-tanuwidjaja/vue3-components';

const customer = reactive({ name: 'Acme Ltd', email: 'billing@acme.example' });
const draft = reactive({ ...customer });
const show = ref(false);
const dirty = ref(false);

function edit(): void {
  Object.assign(draft, customer);
  show.value = true;
}

// Runs for x, Esc, the dimmed page and Cancel. Saving sets `show` directly, so it isn't asked.
async function beforeClose(): Promise<boolean> {
  if (!dirty.value) return true;
  return confirm('Your changes to this customer will be lost.', {
    title: 'Discard changes?',
    confirmText: 'Discard',
    color: 'warning',
  });
}

function save({ valid }: { valid: boolean }): void {
  if (!valid) return;
  Object.assign(customer, draft);
  show.value = false;
}
</script>
