<template>
  <DocPage
    eyebrow="Form inputs"
    title="Scan Field"
    since="0.18.0"
    lead="A field for barcode scanners that type like a keyboard: it hands over each code on Enter, clears itself and keeps focus for the next scan."
  >
    <p>
      Most USB and Bluetooth scanners type the code and press Enter.
      <code>JtScanField</code>
      emits
      <code>scan</code>
      with the trimmed code, clears the field and keeps focus, so the next scan lands in it. Enter
      never submits the form around it. A scanner that reads the same label twice sends it twice:
      the same code again within
      <code>repeat-delay</code>
      (1 second by default) emits
      <code>duplicate</code>
      instead. People can type a code and press Enter too.
    </p>

    <DocExample
      :component="Basic"
      :source="BasicSrc"
      title="Scanning items into a list"
      description="Count each code; a quick repeat is ignored. reset() forgets the last code and focus() puts the cursor back."
    />
    <DocExample
      :component="Lookup"
      :source="LookupSrc"
      title="Looking up each scan"
      description="error-messages shows your lookup's result under the field. min-length ignores short reads, and repeat-delay 0 lets every scan through."
    />

    <h2>API</h2>
    <DocApiTable title="Props" :rows="apiProps" />
    <DocApiTable title="Events, slots and methods" :rows="apiEvents" />
  </DocPage>
</template>

<script setup lang="ts">
import DocPage from '../../components/DocPage.vue';
import DocExample from '../../components/DocExample.vue';
import DocApiTable from '../../components/DocApiTable.vue';
import type { ApiRow } from '../../types';

import Basic from '../../examples/scan-field/Basic.vue';
import BasicSrc from '../../examples/scan-field/Basic.vue?raw';
import Lookup from '../../examples/scan-field/Lookup.vue';
import LookupSrc from '../../examples/scan-field/Lookup.vue?raw';

const apiProps: ApiRow[] = [
  { name: 'label', type: 'string', description: 'Field label.' },
  { name: 'placeholder', type: 'string', description: 'Placeholder text.' },
  { name: 'hint', type: 'string', description: 'Helper text under the field.' },
  { name: 'name', type: 'string', description: 'Field name.' },
  {
    name: 'repeatDelay',
    type: 'number',
    default: '1000',
    description:
      'Milliseconds in which the same code again is a repeat (emits duplicate). 0 lets every scan through.',
  },
  { name: 'minLength', type: 'number', default: '1', description: 'Shorter codes are ignored.' },
  {
    name: 'autofocus',
    type: 'boolean',
    default: 'false',
    description: 'Focus the field when it mounts.',
  },
  {
    name: 'errorMessages',
    type: 'string',
    description: 'Error under the field, e.g. from your lookup.',
  },
  {
    name: 'loading',
    type: 'boolean',
    default: 'false',
    description: 'Skeleton instead of the field.',
  },
  { name: 'disabled', type: 'boolean', default: 'false', description: 'Disable the field.' },
  {
    name: 'density',
    type: "'comfortable' | 'compact'",
    default: "'comfortable'",
    description: 'Vertical density.',
  },
];

const apiEvents: ApiRow[] = [
  {
    name: 'scan',
    type: '(code: string)',
    description: 'A code ended with Enter. The field is already empty.',
  },
  {
    name: 'duplicate',
    type: '(code: string)',
    description: 'The same code again within repeat-delay; ignored.',
  },
  { name: '#prepend', type: '', description: 'Replaces the barcode icon.' },
  { name: '#append', type: '', description: 'After the input, e.g. a camera button.' },
  { name: 'focus()', type: 'method', description: 'Puts the cursor in the field.' },
  {
    name: 'reset()',
    type: 'method',
    description: 'Forgets the last code, so the next scan of it counts.',
  },
];
</script>
