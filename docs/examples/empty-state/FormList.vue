<template>
  <JtForm class="doc-stack" style="max-width: 28rem" @submit="saved = true">
    <JtTextField v-model="name" name="name" label="Customer name" />

    <div class="doc-stack" style="gap: 0.5rem">
      <div class="doc-row" style="justify-content: space-between">
        <strong style="font-size: 0.875rem">Contacts</strong>
        <JtButton v-if="contacts.length" size="sm" variant="text" @click="addContact">
          + Add contact
        </JtButton>
      </div>

      <JtEmptyState
        v-if="contacts.length === 0"
        size="sm"
        title="No contacts"
        description="Add the people who receive quotes and invoices for this customer."
        class="doc-empty-box"
      >
        <template #icon>
          <i class="mdi mdi-account-multiple-outline" aria-hidden="true"></i>
        </template>
        <template #actions>
          <JtButton size="sm" variant="tonal" @click="addContact">Add contact</JtButton>
        </template>
      </JtEmptyState>

      <div v-for="(contact, index) in contacts" :key="contact.id" class="doc-row">
        <JtTextField
          v-model="contact.email"
          :name="`contacts.${index}.email`"
          label="Email"
          style="flex: 1"
        />
        <JtActionMenu
          :items="[
            { value: 'remove', label: 'Remove', icon: 'mdi mdi-delete-outline', color: 'danger' },
          ]"
          :label="`Actions for contact ${index + 1}`"
          @select="contacts.splice(index, 1)"
        />
      </div>
    </div>

    <div class="doc-row">
      <JtButton type="submit">Save</JtButton>
      <span v-if="saved" style="font-size: 0.8125rem; color: var(--color-jt-muted)">Saved.</span>
    </div>
  </JtForm>
</template>

<script setup lang="ts">
import { ref } from 'vue';

import {
  JtActionMenu,
  JtButton,
  JtEmptyState,
  JtForm,
  JtTextField,
} from '@james-tanuwidjaja/vue3-components';

const name = ref('Acme Corp');
const contacts = ref<{ id: number; email: string }[]>([]);
const saved = ref(false);
let nextId = 1;

function addContact(): void {
  contacts.value.push({ id: nextId++, email: '' });
}
</script>

<style scoped>
.doc-empty-box {
  border: 1px dashed var(--color-jt-border);
  border-radius: var(--radius-jt-lg);
}
</style>
