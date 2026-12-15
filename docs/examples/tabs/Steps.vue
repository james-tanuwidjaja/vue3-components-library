<template>
  <JtForm @submit="onSubmit">
    <JtTabs v-model="step" placement="left" linear :before-next="checkStep" label="New account">
      <JtTabPanel value="account" title="Account">
        <div class="doc-stack">
          <JtTextField
            v-model="model.username"
            name="username"
            label="Username"
            hint="Try &ldquo;admin&rdquo; to see the server check fail."
            required
            :rules="[required()]"
            :error-messages="usernameError"
          />
          <JtTextField
            v-model="model.email"
            name="email"
            label="Email"
            required
            :rules="[required(), emailRule()]"
          />
        </div>
      </JtTabPanel>

      <JtTabPanel value="profile" title="Profile">
        <div class="doc-stack">
          <p>
            Signing up as
            <strong>{{ model.username }}</strong>
          </p>
          <JtTextField
            v-model="model.fullName"
            name="fullName"
            label="Full name"
            required
            :rules="[required()]"
          />
          <JtSelect
            v-model="model.department"
            name="department"
            label="Department"
            :items="departments"
            required
            :rules="[required()]"
          />
        </div>
      </JtTabPanel>

      <JtTabPanel value="review" title="Review">
        <dl class="doc-stack" style="margin: 0">
          <div v-for="(value, key) in model" :key="key">
            <dt style="font-size: 0.75rem; color: var(--color-jt-muted)">{{ key }}</dt>
            <dd style="margin: 0">{{ value || '\u2014' }}</dd>
          </div>
        </dl>
      </JtTabPanel>

      <template #actions="{ next, prev, isFirst, isLast, busy }">
        <JtButton v-if="!isFirst" variant="tonal" color="secondary" @click="prev">Back</JtButton>
        <JtButton v-if="!isLast" :loading="busy" @click="next">Next</JtButton>
        <JtButton v-else type="submit">Create account</JtButton>
      </template>
    </JtTabs>
    <p style="margin-top: 0.75rem; font-size: 0.8125rem; color: var(--color-jt-muted)">
      {{ status }}
    </p>
  </JtForm>
</template>

<script setup lang="ts">
import { reactive, ref } from 'vue';

import {
  JtButton,
  JtForm,
  JtSelect,
  JtTabs,
  JtTabPanel,
  JtTextField,
  required,
  email as emailRule,
} from '@james-tanuwidjaja/vue3-components';
import type { JtTabsStepChange } from '@james-tanuwidjaja/vue3-components';

// One model shared by every step: later steps read what earlier steps filled in.
const model = reactive({ username: '', email: '', fullName: '', department: '' });
const departments = ['Finance', 'Operations', 'People', 'Sales'];
const step = ref('account');
const usernameError = ref('');
const status = ref('not submitted');

// Runs after the step's own rules pass; here it fakes a server check of the username.
async function checkStep({ from }: JtTabsStepChange): Promise<boolean> {
  if (from !== 'account') return true;
  await new Promise((resolve) => setTimeout(resolve, 600));
  usernameError.value = model.username === 'admin' ? 'This username is taken.' : '';
  return usernameError.value === '';
}

function onSubmit({ valid }: { valid: boolean }): void {
  status.value = valid ? 'account created \u2705' : 'has errors \u274c';
}
</script>
