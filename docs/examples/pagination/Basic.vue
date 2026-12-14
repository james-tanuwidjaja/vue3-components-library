<template>
  <div class="doc-stack">
    <JtPagination v-model:page="page" :total="250" />
    <JtPagination v-model:page="page" :total="250" :show-range="false" />
  </div>
</template>

<script setup lang="ts">
import { ref } from 'vue';

import { JtPagination } from '@james-tanuwidjaja/vue3-components';

const page = ref(4);
</script>
