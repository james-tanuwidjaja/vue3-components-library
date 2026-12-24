<template>
  <JtForm @submit="submit">
    <JtTransferList
      v-model="members"
      name="members"
      :items="people"
      item-value="id"
      item-label="name"
      label="Project team"
      required
      :rules="[required(), maxLength(3, 'Pick at most 3 people')]"
    >
      <template #item="{ item }">
        <span class="member">
          <JtAvatar :name="item.name" size="xs" />
          {{ item.name }}
          <small>{{ item.role }}</small>
        </span>
      </template>
    </JtTransferList>
    <JtButton type="submit" style="margin-top: 1rem">Save team</JtButton>
  </JtForm>
</template>

<script setup lang="ts">
import { ref } from 'vue';
import {
  JtAvatar,
  JtButton,
  JtForm,
  JtTransferList,
  maxLength,
  notify,
  required,
} from '@james-tanuwidjaja/vue3-components';

const people = [
  { id: 1, name: 'Ana Lima', role: 'Design' },
  { id: 2, name: 'Mei Kato', role: 'Frontend' },
  { id: 3, name: 'Ravi Shah', role: 'Backend' },
  { id: 4, name: 'Dana Novak', role: 'QA' },
  { id: 5, name: 'Owen Thale', role: 'Product' },
];

const members = ref<number[]>([]);

function submit({ valid }: { valid: boolean }): void {
  if (valid) notify.success(`Saved a team of ${members.value.length}.`);
}
</script>

<style scoped>
.member {
  display: flex;
  align-items: center;
  gap: 0.5rem;
}
.member small {
  margin-left: auto;
  color: var(--color-jt-muted);
}
</style>
