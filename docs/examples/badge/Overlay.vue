<template>
  <div class="doc-row" style="gap: 1.5rem">
    <JtBadge :content="count" color="danger" :label="`${count} unread messages`">
      <JtButton variant="outlined" @click="count++">Inbox</JtButton>
    </JtBadge>

    <JtBadge dot color="success" label="Online">
      <span class="mdi mdi-account-circle" style="font-size: 2rem; line-height: 1"></span>
    </JtBadge>

    <JtBadge :content="count" :max="9" color="primary">
      <span class="mdi mdi-bell-outline" style="font-size: 1.75rem; line-height: 1"></span>
    </JtBadge>

    <JtButton variant="text" :disabled="count === 0" @click="count = 0">Mark all read</JtButton>
  </div>
</template>

<script setup lang="ts">
import { ref } from 'vue';

import { JtBadge, JtButton } from '@james-tanuwidjaja/vue3-components';

const count = ref(4);
</script>
