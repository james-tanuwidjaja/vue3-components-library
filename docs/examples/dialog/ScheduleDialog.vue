<template>
  <JtDialog title="Schedule a delivery">
    <div style="display: grid; gap: 1rem">
      <JtSelect v-model="timeSlot" label="Time slot" :items="SLOTS" />
      <JtDatePicker v-model="date" label="Day" :min="today" />
    </div>
    <template #footer>
      <JtButton variant="tonal" color="secondary" @click="close()">Cancel</JtButton>
      <JtButton :disabled="!date || !timeSlot" @click="close(`${date}, ${timeSlot}`)">
        Schedule
      </JtButton>
    </template>
  </JtDialog>
</template>

<script setup lang="ts">
import { ref } from 'vue';

import {
  JtButton,
  JtDatePicker,
  JtDialog,
  JtSelect,
  formatISODate,
  useDialog,
} from '@james-tanuwidjaja/vue3-components';

// The select's list and the calendar open above the dialog. Esc closes an open list or
// calendar first; the next Esc closes the dialog.
const SLOTS = ['Morning', 'Afternoon', 'Evening'];
const today = formatISODate(new Date());

const { close } = useDialog<string>();
const timeSlot = ref<string | null>(null);
const date = ref<string | null>(null);
</script>
