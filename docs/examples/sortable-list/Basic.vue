<template>
  <div class="sortable-demo">
    <JtSortableList v-model="steps" label="Approval steps" @move="onMove">
      <template #item="{ item, index }">
        <div class="sortable-demo__row">
          <span class="sortable-demo__pos" aria-hidden="true">{{ index + 1 }}</span>
          <div class="sortable-demo__text">
            <strong>{{ item.title }}</strong>
            <span>{{ item.description }}</span>
          </div>
          <JtStatusChip color="secondary" size="sm">{{ item.sla }}</JtStatusChip>
        </div>
      </template>
    </JtSortableList>
    <p class="sortable-demo__log">{{ log }}</p>
  </div>
</template>

<script setup lang="ts">
import { ref } from 'vue';
import {
  JtSortableList,
  JtStatusChip,
  type JtSortableMoveEvent,
} from '@james-tanuwidjaja/vue3-components';

const steps = ref([
  {
    id: 'req',
    title: 'Requester confirms',
    description: 'The person who raised the order checks the lines.',
    sla: '4 h',
  },
  { id: 'mgr', title: 'Team manager', description: 'Approves orders up to $5,000.', sla: '1 day' },
  {
    id: 'fin',
    title: 'Finance review',
    description: 'Budget code and supplier terms.',
    sla: '2 days',
  },
  {
    id: 'dir',
    title: 'Director sign-off',
    description: 'Only for orders over $5,000.',
    sla: '2 days',
  },
  {
    id: 'buy',
    title: 'Purchasing sends the PO',
    description: 'The order goes to the supplier.',
    sla: '4 h',
  },
]);

const log = ref('Drag a grip, or Tab to one and press Space, then the arrow keys.');

function onMove({ item, from, to }: JtSortableMoveEvent): void {
  log.value = `${item.title} moved from step ${from + 1} to step ${to + 1}. Order: ${steps.value.map((s) => s.id).join(', ')}`;
}
</script>

<style scoped>
.sortable-demo {
  max-width: 40rem;
}
.sortable-demo__row {
  display: flex;
  align-items: center;
  gap: 0.75rem;
}
.sortable-demo__pos {
  display: inline-flex;
  flex: none;
  align-items: center;
  justify-content: center;
  width: 1.75rem;
  height: 1.75rem;
  border-radius: 50%;
  background: color-mix(in srgb, var(--color-jt-primary) 12%, transparent);
  color: var(--color-jt-primary);
  font-size: 0.8125rem;
  font-weight: 600;
}
.sortable-demo__text {
  display: flex;
  flex: 1 1 auto;
  flex-direction: column;
  min-width: 0;
  font-size: 0.875rem;
}
.sortable-demo__text span {
  color: var(--color-jt-muted);
  font-size: 0.8125rem;
}
.sortable-demo__log {
  margin: 0.75rem 0 0;
  font-size: 0.8125rem;
  color: var(--color-jt-muted);
}
</style>
