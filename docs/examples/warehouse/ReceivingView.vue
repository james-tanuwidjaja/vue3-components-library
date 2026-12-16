<template>
  <div class="ex-view">
    <JtPageHeader
      title="Receive a delivery"
      :subtitle="`Check the goods in at ${locationLabel(location)} against the delivery note`"
    />

    <JtForm ref="formRef" :initial-values="initial" @submit="submit">
      <JtTabs v-model="step" linear :before-next="beforeNext" label="Receiving steps">
        <JtTabPanel value="supplier" title="Supplier">
          <div class="ex-fields">
            <JtAutocomplete
              v-model="model.supplierId"
              name="supplierId"
              label="Supplier"
              placeholder="Search suppliers&hellip;"
              :search="searchSuppliers"
              item-value="id"
              item-label="name"
              required
              :rules="[required()]"
            />
            <JtTextField
              v-model="model.reference"
              name="reference"
              label="Delivery note number"
              required
              :rules="[required()]"
            />
          </div>
        </JtTabPanel>

        <JtTabPanel value="lines" title="Lines">
          <div style="display: flex; flex-direction: column; gap: 1rem">
            <!-- A USB scanner types the code and presses Enter, so a focused field is enough. -->
            <JtTextField
              ref="scanField"
              v-model="scan"
              label="Scan or type a SKU"
              placeholder="WH-1001"
              :hint="scanHint"
              :error-messages="scanError"
              @keydown.enter.prevent="addScanned"
            >
              <template #prepend>
                <i class="mdi mdi-barcode-scan" style="margin-left: 0.75rem" aria-hidden="true"></i>
              </template>
              <template #append>
                <JtSpinner
                  v-if="looking"
                  size="sm"
                  label="Looking up the SKU"
                  style="margin-right: 0.75rem"
                />
              </template>
            </JtTextField>
            <div class="ex-row">
              <span class="ex-muted">No scanner? Simulate one:</span>
              <JtButton
                v-for="code in ['WH-1001', 'WH-1006', 'WH-1009']"
                :key="code"
                size="sm"
                variant="outlined"
                color="secondary"
                @click="simulateScan(code)"
              >
                {{ code }}
              </JtButton>
            </div>
            <p class="ex-note">
              <i class="mdi mdi-information-outline" aria-hidden="true"></i>
              Camera scanning needs a third-party library; this demo simulates the scans.
            </p>

            <JtEmptyState
              v-if="!model.lines.length"
              size="sm"
              title="No lines yet"
              description="Scan the first item to add it."
            />
            <JtCard v-for="(line, index) in model.lines" :key="line.sku" padding="sm">
              <div class="ex-fields" style="align-items: end">
                <div>
                  <strong>{{ line.name }}</strong>
                  <div class="ex-muted">{{ line.sku }} &middot; per {{ line.unit }}</div>
                </div>
                <JtNumberField
                  v-model="line.qty"
                  :name="`qty-${line.sku}`"
                  label="Quantity"
                  :min="1"
                  required
                  :rules="[required(), min(1)]"
                  density="compact"
                />
                <JtDatePicker
                  v-if="line.perishable"
                  v-model="line.expiry"
                  :name="`expiry-${line.sku}`"
                  label="Best before"
                  :min="TODAY"
                  required
                  :rules="[required()]"
                  density="compact"
                />
                <span v-else class="ex-muted">No expiry date</span>
                <div>
                  <JtButton
                    size="sm"
                    variant="text"
                    color="danger"
                    @click="model.lines.splice(index, 1)"
                  >
                    Remove
                  </JtButton>
                </div>
              </div>
            </JtCard>
          </div>
        </JtTabPanel>

        <JtTabPanel value="document" title="Delivery note">
          <JtFileUpload
            v-model="model.files"
            name="files"
            label="Photo or scan of the signed delivery note"
            accept=".pdf,image/*"
            :max-files="3"
            :upload="upload"
            multiple
            required
            :rules="[required('Add the signed delivery note')]"
          />
        </JtTabPanel>

        <JtTabPanel value="confirm" title="Confirm">
          <div style="display: flex; flex-direction: column; gap: 1rem">
            <JtDescriptionList :items="summaryItems" :data="summary" :columns="3" />
            <ul class="ex-list">
              <li v-for="line in model.lines" :key="line.sku">
                <span>{{ line.qty }} &times; {{ line.name }}</span>
                <span class="ex-muted">{{ line.expiry ? `best before ${line.expiry}` : '' }}</span>
              </li>
            </ul>
            <JtCheckbox
              v-model="model.checked"
              name="checked"
              label="I counted the goods and they match the delivery note"
              :rules="[mustConfirm]"
            />
          </div>
        </JtTabPanel>

        <template #actions="{ next, prev, isFirst, isLast, busy }">
          <JtButton v-if="!isFirst" variant="tonal" color="secondary" @click="prev">Back</JtButton>
          <JtButton v-if="!isLast" :loading="busy" @click="next">Next</JtButton>
          <JtButton v-else type="submit" :loading="saving">Book into stock</JtButton>
        </template>
      </JtTabs>
    </JtForm>
  </div>
</template>

<script setup lang="ts">
import { computed, nextTick, reactive, ref, useTemplateRef } from 'vue';

import {
  JtAutocomplete,
  JtButton,
  JtCard,
  JtCheckbox,
  JtDatePicker,
  JtDescriptionList,
  JtEmptyState,
  JtFileUpload,
  JtForm,
  JtNumberField,
  JtPageHeader,
  JtSpinner,
  JtTabPanel,
  JtTabs,
  JtTextField,
  min,
  notify,
  required,
} from '@james-tanuwidjaja/vue3-components';
import type {
  JtDescriptionItem,
  JtFileItem,
  JtFileUploadOptions,
  JtTabsStepChange,
} from '@james-tanuwidjaja/vue3-components';

import { TODAY, delay, locationLabel, lookupSku, searchSuppliers, suppliers } from './data';
import { useLocation } from './location';

const location = useLocation();

interface Line {
  sku: string;
  name: string;
  unit: string;
  perishable: boolean;
  qty: number | null;
  expiry: string | null;
}

const initial = {
  supplierId: null as number | null,
  reference: '',
  lines: [] as Line[],
  files: [] as JtFileItem[],
  checked: false,
};

const model = reactive({ ...initial, lines: [] as Line[], files: [] as JtFileItem[] });
const step = ref('supplier');
const saving = ref(false);
const formRef = useTemplateRef<InstanceType<typeof JtForm>>('formRef');

// ---- Scanning --------------------------------------------------------------------------------

const scan = ref('');
const scanError = ref('');
const looking = ref(false);
const scanField = useTemplateRef<InstanceType<typeof JtTextField>>('scanField');
const scanHint = 'Scanning the same SKU again adds one to its quantity.';

async function addScanned(): Promise<void> {
  const code = scan.value.trim();
  if (!code || looking.value) return;
  looking.value = true;
  const item = await lookupSku(code);
  looking.value = false;
  if (!item) {
    scanError.value = `No item with the code ${code}.`;
    return;
  }
  scanError.value = '';
  scan.value = '';
  const existing = model.lines.find((line) => line.sku === item.sku);
  if (existing) existing.qty = (existing.qty ?? 0) + 1;
  else model.lines.push({ ...item, qty: 1, expiry: null });
  // Keep the focus in the field, ready for the next scan.
  await nextTick();
  (scanField.value?.$el as HTMLElement | undefined)?.querySelector('input')?.focus();
}

function simulateScan(code: string): void {
  scan.value = code;
  addScanned();
}

// ---- Steps and submit ------------------------------------------------------------------------

async function beforeNext({ from }: JtTabsStepChange): Promise<boolean> {
  if (from === 'lines' && model.lines.length === 0) {
    scanError.value = 'Scan at least one item.';
    return false;
  }
  if (from === 'document') return !model.files.some((f) => f.status === 'uploading');
  return true;
}

const mustConfirm = (value: boolean) => value || 'Confirm the count first';

let fileId = 0;
async function upload(_file: File, { onProgress }: JtFileUploadOptions): Promise<string> {
  for (let percent = 0; percent <= 100; percent += 25) {
    onProgress(percent);
    await delay(150);
  }
  return `note_${++fileId}`;
}

const summary = computed(() => ({
  supplier: suppliers.find((s) => s.id === model.supplierId)?.name,
  reference: model.reference,
  units: model.lines.reduce((sum, line) => sum + (line.qty ?? 0), 0),
}));

const summaryItems: JtDescriptionItem[] = [
  { key: 'supplier', label: 'Supplier' },
  { key: 'reference', label: 'Delivery note' },
  { key: 'units', label: 'Units', type: 'number' },
];

async function submit({ valid }: { valid: boolean }): Promise<void> {
  if (!valid) return;
  saving.value = true;
  await delay(800);
  saving.value = false;
  const where = locationLabel(location.value);
  notify.success(
    `${summary.value.units} units from ${summary.value.supplier} are in stock at ${where}.`,
    {
      title: `Delivery ${model.reference} received`,
    },
  );
  formRef.value?.reset();
  model.lines = [];
  step.value = 'supplier';
}
</script>
