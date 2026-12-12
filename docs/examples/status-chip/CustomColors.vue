<template>
  <div style="display: grid; gap: 0.75rem">
    <div class="doc-row">
      <JtStatusChip color="#7c3aed" label="On hold" dot />
      <JtStatusChip color="#0d9488" label="Shipped" variant="outlined" />
      <JtStatusChip color="rgb(219 39 119)" label="Escalated" variant="filled" />
    </div>
    <div class="doc-row">
      <OrderStatus v-for="status in statuses" :key="status" :status="status" />
    </div>
  </div>
</template>

<script setup lang="ts">
import { OrderStatus, type OrderStatusValue } from './OrderStatus';

const statuses: OrderStatusValue[] = ['draft', 'pending', 'approved', 'rejected', 'on-hold'];
</script>
