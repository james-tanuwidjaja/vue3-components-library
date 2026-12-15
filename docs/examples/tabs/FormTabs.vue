<template>
  <JtForm v-slot="{ reset }" @submit="onSubmit">
    <JtTabs v-model="tab" placement="left" label="Employee">
      <JtTabPanel value="personal" title="Personal" icon="mdi mdi-account-outline">
        <div class="doc-stack">
          <JtTextField
            v-model="model.name"
            name="name"
            label="Name"
            required
            :rules="[required()]"
          />
          <JtDatePicker v-model="model.birthDate" name="birthDate" label="Birth date" />
        </div>
      </JtTabPanel>

      <JtTabPanel value="job" title="Job" icon="mdi mdi-briefcase-outline">
        <div class="doc-stack">
          <JtTextField
            v-model="model.position"
            name="position"
            label="Position"
            required
            :rules="[required()]"
          />
          <JtMoneyField
            v-model="model.salary"
            name="salary"
            label="Salary"
            required
            :rules="[required()]"
          />
        </div>
      </JtTabPanel>

      <JtTabPanel value="contact" title="Contact" icon="mdi mdi-card-account-phone-outline">
        <div class="doc-stack">
          <JtTextField
            v-model="model.email"
            name="email"
            label="Work email"
            required
            :rules="[required(), emailRule()]"
          />
        </div>
      </JtTabPanel>
    </JtTabs>

    <div class="doc-row" style="margin-top: 1rem">
      <JtButton type="submit">Save</JtButton>
      <JtButton variant="tonal" color="secondary" @click="reset">Reset</JtButton>
      <span style="font-size: 0.8125rem; color: var(--color-jt-muted)">{{ status }}</span>
    </div>
  </JtForm>
</template>

<script setup lang="ts">
import { reactive, ref } from 'vue';

import {
  JtButton,
  JtDatePicker,
  JtForm,
  JtMoneyField,
  JtTabs,
  JtTabPanel,
  JtTextField,
  required,
  email as emailRule,
} from '@james-tanuwidjaja/vue3-components';

const model = reactive({
  name: '',
  birthDate: null as string | null,
  position: '',
  salary: null as number | null,
  email: '',
});
const tab = ref('personal');
const status = ref('not submitted');

function onSubmit({ valid }: { valid: boolean }): void {
  status.value = valid ? 'saved \u2705' : 'fix the tabs marked in red \u274c';
}
</script>
