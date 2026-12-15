<template>
  <div class="doc-stack">
    <JtDatePicker
      v-model="birthDate"
      label="Birth date"
      min="1900-01-01"
      :max="new Date()"
      hint="Click the month or the year in the calendar heading"
      clearable
    />
  </div>
</template>

<script setup lang="ts">
import { ref } from 'vue';

import { JtDatePicker } from '@james-tanuwidjaja/vue3-components';

const birthDate = ref<string | null>('1990-05-14');
</script>
