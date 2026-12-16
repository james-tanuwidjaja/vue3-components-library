<template>
  <!-- The form wraps the whole dialog, so the Save button in the footer submits it.
       display: contents keeps the dialog's own sizing inside the overlay. -->
  <JtForm style="display: contents" @submit="save">
    <JtDialog title="New product" width="44rem">
      <div class="ex-fields">
        <JtTextField v-model="model.name" name="name" label="Name" required :rules="[required()]" />
        <JtTextField
          v-model="model.sku"
          name="sku"
          label="SKU"
          hint="Letters, digits and dashes"
          required
          :rules="[required(), pattern(/^[A-Z0-9-]+$/i, 'Use letters, digits and dashes')]"
        />
        <JtTextarea
          v-model="model.description"
          name="description"
          label="Description"
          :rows="3"
          class="ex-span"
        />
        <JtMoneyField
          v-model="model.price"
          name="price"
          label="Price"
          prefix="$"
          thousands=","
          decimal="."
          required
          :rules="[required(), atLeast(0.01, 'Must be more than 0')]"
        />
        <JtNumberField
          v-model="model.stock"
          name="stock"
          label="Opening stock"
          :min="0"
          :rules="[atLeast(0, `Stock can't be negative`)]"
        />
        <JtCheckboxGroup
          v-model="model.tags"
          name="tags"
          label="Tags"
          :items="PRODUCT_TAGS"
          class="ex-span"
        />
        <JtRadioGroup
          v-model="model.shipping"
          name="shipping"
          label="Shipping"
          :items="SHIPPING_OPTIONS"
          direction="vertical"
        />
        <div class="ex-fields" style="grid-template-columns: 1fr; gap: 0.5rem">
          <JtCheckbox
            v-model="model.trackStock"
            name="trackStock"
            label="Track stock"
            hint="Stop selling at 0"
          />
          <JtSwitch v-model="model.active" name="active" label="Active in the shop" />
        </div>
        <JtFileUpload
          v-model="model.images"
          name="images"
          label="Images"
          hint="JPG or PNG, up to 2 MB each, at most 4"
          accept="image/*"
          :max-size="2 * 1024 * 1024"
          :max-files="4"
          :upload="upload"
          multiple
          class="ex-span"
        />
        <JtDateTimePicker
          v-model="model.publishAt"
          name="publishAt"
          label="Publish at"
          hint="Leave empty to publish now"
          :min="TODAY"
          clearable
        />
      </div>

      <template #footer>
        <JtButton variant="text" color="secondary" :disabled="saving" @click="close()">
          Cancel
        </JtButton>
        <JtButton type="submit" :loading="saving" :disabled="uploading">
          {{ saving ? 'Saving\u2026' : 'Save product' }}
        </JtButton>
      </template>
    </JtDialog>
  </JtForm>
</template>

<script setup lang="ts">
import { computed, reactive, ref } from 'vue';

import {
  JtButton,
  JtCheckbox,
  JtCheckboxGroup,
  JtDateTimePicker,
  JtDialog,
  JtFileUpload,
  JtForm,
  JtMoneyField,
  JtNumberField,
  JtRadioGroup,
  JtSwitch,
  JtTextField,
  JtTextarea,
  pattern,
  required,
  useDialog,
} from '@james-tanuwidjaja/vue3-components';
import type { JtFileItem, JtFileUploadOptions } from '@james-tanuwidjaja/vue3-components';

import { atLeast, PRODUCT_TAGS, SHIPPING_OPTIONS, TODAY, delay, type Product } from './data';

// Resolves the openDialog() promise: the new product, or undefined on Cancel.
const { close } = useDialog<Omit<Product, 'id'>>();

const model = reactive({
  name: '',
  sku: '',
  description: '',
  price: null as number | null,
  stock: 0 as number | null,
  tags: [] as string[],
  shipping: 'standard',
  trackStock: true,
  active: true,
  images: [] as JtFileItem[],
  publishAt: null as Date | null,
});

const saving = ref(false);
const uploading = computed(() => model.images.some((f) => f.status === 'uploading'));

// Stands in for your upload endpoint; resolves with the stored file's id.
let fileId = 0;
async function upload(_file: File, { onProgress }: JtFileUploadOptions): Promise<string> {
  for (let percent = 0; percent <= 100; percent += 20) {
    onProgress(percent);
    await delay(120);
  }
  return `img_${++fileId}`;
}

async function save({ valid }: { valid: boolean }): Promise<void> {
  if (!valid || uploading.value) return;
  saving.value = true;
  await delay(800);
  saving.value = false;
  close({
    sku: model.sku.toUpperCase(),
    name: model.name,
    price: model.price ?? 0,
    stock: model.stock ?? 0,
    active: model.active,
  });
}
</script>
