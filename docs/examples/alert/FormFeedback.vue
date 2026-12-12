<template>
  <JtForm :initial-values="initial" class="doc-stack" style="max-width: 26rem" @submit="onSubmit">
    <JtAlert v-if="result === 'invalid'" color="danger" title="Fix the highlighted fields">
      The supplier can't be saved until the name and email are filled in.
    </JtAlert>
    <JtAlert
      v-else-if="result === 'failed'"
      color="danger"
      title="Couldn't save the supplier"
      closable
      @close="result = 'idle'"
    >
      The server didn't answer in time. Your entries are still here.
      <template #actions>
        <JtButton size="sm" color="danger" variant="outlined" type="submit">Try again</JtButton>
      </template>
    </JtAlert>
    <JtAlert v-else-if="result === 'saved'" color="success" closable @close="result = 'idle'">
      Supplier
      <strong>{{ model.name }}</strong>
      was saved.
    </JtAlert>

    <JtTextField
      v-model="model.name"
      name="name"
      label="Supplier name"
      required
      :rules="[required()]"
    />
    <JtTextField
      v-model="model.email"
      name="email"
      label="Email"
      required
      :rules="[required(), emailRule()]"
    />
    <JtSwitch v-model="failNext" label="Make the next save fail" />

    <div class="doc-row">
      <JtButton type="submit" :loading="saving">Save supplier</JtButton>
    </div>
  </JtForm>
</template>

<script setup lang="ts">
import { reactive, ref } from 'vue';

import {
  JtAlert,
  JtButton,
  JtForm,
  JtSwitch,
  JtTextField,
  required,
  email as emailRule,
} from '@james-tanuwidjaja/vue3-components';

type Result = 'idle' | 'invalid' | 'failed' | 'saved';

const initial = { name: '', email: '' };
const model = reactive({ ...initial });
const result = ref<Result>('idle');
const saving = ref(false);
const failNext = ref(false);

// Stands in for your API call.
function saveSupplier(): Promise<void> {
  return new Promise((resolve, reject) => {
    setTimeout(() => (failNext.value ? reject(new Error('timeout')) : resolve()), 800);
  });
}

async function onSubmit({ valid }: { valid: boolean }): Promise<void> {
  if (!valid) {
    result.value = 'invalid';
    return;
  }
  saving.value = true;
  try {
    await saveSupplier();
    result.value = 'saved';
  } catch {
    result.value = 'failed';
  } finally {
    saving.value = false;
  }
}
</script>
