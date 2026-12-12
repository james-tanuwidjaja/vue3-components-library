<template>
  <div class="doc-row">
    <JtBadge :content="3" />
    <JtBadge :content="42" color="danger" />
    <JtBadge :content="250" color="danger" />
    <JtBadge :content="250" :max="999" color="secondary" />
    <JtBadge content="New" color="success" />
    <JtBadge :content="0" show-zero color="neutral" />
    <JtBadge :content="7" size="sm" color="info" />
  </div>
</template>

<script setup lang="ts">
import { JtBadge } from '@james-tanuwidjaja/vue3-components';
</script>
