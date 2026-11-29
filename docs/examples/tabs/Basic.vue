<template>
  <div style="display: flex; flex-direction: column; gap: 1rem">
    <div class="doc-row">
      <JtButton
        v-for="option in placements"
        :key="option"
        size="sm"
        :variant="placement === option ? 'filled' : 'tonal'"
        :color="placement === option ? 'primary' : 'secondary'"
        @click="placement = option"
      >
        {{ option }}
      </JtButton>
    </div>

    <JtTabs v-model="active" :placement="placement" label="Account settings">
      <JtTabPanel value="general" title="General" icon="mdi mdi-cog-outline">
        <p>Name, language and time zone.</p>
      </JtTabPanel>
      <JtTabPanel value="security" title="Security" icon="mdi mdi-shield-lock-outline">
        <p>Password and two-step sign-in.</p>
      </JtTabPanel>
      <JtTabPanel value="notifications" title="Notifications" icon="mdi mdi-bell-outline">
        <p>Email and in-app alerts.</p>
      </JtTabPanel>
      <JtTabPanel value="billing" title="Billing" icon="mdi mdi-credit-card-outline" disabled>
        <p>Not available on this plan.</p>
      </JtTabPanel>
    </JtTabs>

    <p style="font-size: 0.8125rem; color: var(--color-jt-muted)">active: {{ active }}</p>
  </div>
</template>

<script setup lang="ts">
import { ref } from 'vue';

import { JtButton, JtTabs, JtTabPanel } from '@james-tanuwidjaja/vue3-components';
import type { JtTabsPlacement } from '@james-tanuwidjaja/vue3-components';

const placements: JtTabsPlacement[] = ['left', 'right', 'top'];
const placement = ref<JtTabsPlacement>('left');
const active = ref('general');
</script>
