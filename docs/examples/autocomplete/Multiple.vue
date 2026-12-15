<template>
  <div class="doc-stack">
    <JtAutocomplete
      v-model="reviewers"
      label="Reviewers"
      placeholder="Add people&hellip;"
      :items="people"
      item-value="id"
      item-label="name"
      multiple
      return-object
      clearable
    />
    <p style="font-size: 0.8125rem; color: var(--color-jt-muted)">
      Selected: {{ reviewers.map((person) => person.name).join(', ') || '\u2014' }}
    </p>
  </div>
</template>

<script setup lang="ts">
import { ref } from 'vue';

import { JtAutocomplete } from '@james-tanuwidjaja/vue3-components';

interface Person {
  id: number;
  name: string;
}

const people: Person[] = [
  { id: 1, name: 'Ada Lovelace' },
  { id: 2, name: 'Alan Turing' },
  { id: 3, name: 'Grace Hopper' },
  { id: 4, name: 'Margaret Hamilton' },
  { id: 5, name: 'Barbara Liskov' },
];

const reviewers = ref<Person[]>([people[0]]);
</script>
