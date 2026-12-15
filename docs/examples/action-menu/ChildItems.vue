<template>
  <div class="doc-row">
    <JtButton type="button">Save</JtButton>
    <JtActionMenu label="More order actions" @select="last = String($event.value)">
      <template #trigger="{ attrs, open }">
        <JtButton variant="outlined" v-bind="attrs">
          More
          <template #append>
            <i :class="open ? 'mdi mdi-chevron-up' : 'mdi mdi-chevron-down'" aria-hidden="true"></i>
          </template>
        </JtButton>
      </template>

      <JtActionMenuItem value="print" label="Print" icon="mdi mdi-printer-outline" />
      <JtActionMenuItem value="email" icon="mdi mdi-email-outline">
        Email to
        <strong>customer</strong>
      </JtActionMenuItem>
      <JtActionMenuItem
        v-if="canArchive"
        value="archive"
        label="Archive"
        icon="mdi mdi-archive-outline"
      />
      <JtActionMenuItem divider />
      <JtActionMenuItem
        value="cancel"
        label="Cancel order"
        icon="mdi mdi-close-circle-outline"
        color="danger"
        @click="cancelled = true"
      />
    </JtActionMenu>
    <JtSwitch v-model="canArchive" label="Can archive" />
    <span style="font-size: 0.875rem">
      Last action: {{ last || '\u2014' }}{{ cancelled ? ' (order cancelled)' : '' }}
    </span>
  </div>
</template>

<script setup lang="ts">
import { ref } from 'vue';

import {
  JtActionMenu,
  JtActionMenuItem,
  JtButton,
  JtSwitch,
} from '@james-tanuwidjaja/vue3-components';

const canArchive = ref(true);
const last = ref('');
const cancelled = ref(false);
</script>
