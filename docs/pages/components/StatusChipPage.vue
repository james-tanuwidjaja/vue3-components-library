<template>
  <DocPage
    eyebrow="Data"
    title="Status Chip"
    lead="A colored label for a record's status, such as Draft, Pending, Approved or Rejected, in tables, headers and detail pages."
  >
    <DocExample
      :component="Colors"
      :source="ColorsSrc"
      title="Colors"
      description="neutral is the default. The names are JtButton's colors plus neutral."
    />
    <DocExample
      :component="Variants"
      :source="VariantsSrc"
      title="Variants, dot and size"
      description="tonal is the default; dot adds a colored dot before the label."
    />
    <DocExample
      :component="CustomColors"
      :source="CustomColorsSrc"
      title="Custom colors and your own presets"
      description="color also takes any CSS color. Wrap JtStatusChip in a component of your own that maps your statuses to labels and colors, so every screen shows them the same way."
    />
    <DocCode :code="presetSrc" lang="typescript" />
    <DocExample
      :component="InTable"
      :source="InTableSrc"
      title="In a table"
      description="Render the chip in the status column's cell slot."
    />

    <h2>API</h2>
    <DocApiTable title="Props" :rows="apiProps" />
    <DocApiTable title="Slots" :rows="apiSlots" />
    <DocApiTable title="CSS variables" :rows="apiCss" />
  </DocPage>
</template>

<script setup lang="ts">
import DocPage from '../../components/DocPage.vue';
import DocCode from '../../components/DocCode.vue';
import DocExample from '../../components/DocExample.vue';
import DocApiTable from '../../components/DocApiTable.vue';
import type { ApiRow } from '../../types';

import Colors from '../../examples/status-chip/Colors.vue';
import ColorsSrc from '../../examples/status-chip/Colors.vue?raw';
import Variants from '../../examples/status-chip/Variants.vue';
import VariantsSrc from '../../examples/status-chip/Variants.vue?raw';
import CustomColors from '../../examples/status-chip/CustomColors.vue';
import CustomColorsSrc from '../../examples/status-chip/CustomColors.vue?raw';
import presetSrc from '../../examples/status-chip/OrderStatus.ts?raw';
import InTable from '../../examples/status-chip/InTable.vue';
import InTableSrc from '../../examples/status-chip/InTable.vue?raw';

const apiProps: ApiRow[] = [
  { name: 'label', type: 'string | number', description: 'The text (or use the default slot).' },
  {
    name: 'color',
    type: "'neutral' | 'primary' | 'secondary' | 'success' | 'danger' | 'warning' | 'info' | string",
    default: "'neutral'",
    description: "A built-in name, or any CSS color such as '#7c3aed' or 'var(--brand)'.",
  },
  {
    name: 'variant',
    type: "'tonal' | 'outlined' | 'filled'",
    default: "'tonal'",
    description: 'Soft tinted fill, colored border, or solid color.',
  },
  { name: 'dot', type: 'boolean', default: 'false', description: 'Colored dot before the label.' },
  { name: 'size', type: "'sm' | 'md'", default: "'md'", description: 'Size.' },
];

const apiSlots: ApiRow[] = [
  { name: '#default', type: 'slot', description: 'Replaces the label.' },
  { name: '#prepend', type: 'slot', description: 'Before the label, e.g. an icon.' },
  { name: '#append', type: 'slot', description: 'After the label.' },
];

const apiCss: ApiRow[] = [
  {
    name: '--jt-status-chip-on-color',
    type: 'CSS color',
    default: '#ffffff',
    description: 'Text color of a filled chip with a custom color; set it for light colors.',
  },
];
</script>
