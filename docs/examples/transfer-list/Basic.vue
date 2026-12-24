<template>
  <JtTransferList
    v-model="access"
    :items="systems"
    label="System access"
    hint="Email is part of every account."
    source-title="Not given"
    target-title="Given"
    searchable
  />
  <p>v-model: {{ access }}</p>
</template>

<script setup lang="ts">
import { ref } from 'vue';
import { JtTransferList } from '@james-tanuwidjaja/vue3-components';

const systems = [
  { value: 'email', label: 'Email', disabled: true },
  { value: 'crm', label: 'CRM' },
  { value: 'payroll', label: 'Payroll' },
  { value: 'vpn', label: 'VPN' },
  { value: 'wiki', label: 'Wiki' },
  { value: 'reports', label: 'Reports' },
];

const access = ref(['email', 'wiki']);
</script>
