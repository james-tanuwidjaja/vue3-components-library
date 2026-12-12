// Your own status presets: one component wraps JtStatusChip with your app's statuses, labels and
// colors, so every table and header shows them the same way.
import { defineComponent, h, type PropType } from 'vue';

import { JtStatusChip } from '@james-tanuwidjaja/vue3-components';
import type { JtStatusChipColor } from '@james-tanuwidjaja/vue3-components';

export type OrderStatusValue = 'draft' | 'pending' | 'approved' | 'rejected' | 'on-hold';

export const orderStatuses: Record<OrderStatusValue, { label: string; color: JtStatusChipColor }> =
  {
    draft: { label: 'Draft', color: 'neutral' },
    pending: { label: 'Pending', color: 'warning' },
    approved: { label: 'Approved', color: 'success' },
    rejected: { label: 'Rejected', color: 'danger' },
    'on-hold': { label: 'On hold', color: '#7c3aed' },
  };

export const OrderStatus = defineComponent({
  name: 'OrderStatus',
  props: { status: { type: String as PropType<OrderStatusValue>, required: true } },
  setup(props) {
    return () => {
      const { label, color } = orderStatuses[props.status];
      return h(JtStatusChip, { label, color, dot: true });
    };
  },
});
