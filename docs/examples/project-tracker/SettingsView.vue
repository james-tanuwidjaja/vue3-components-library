<template>
  <div class="ex-view">
    <JtPageHeader title="Settings" subtitle="A long form, with links to its sections" />

    <JtForm :initial-values="initial" @submit="save">
      <div class="ex-split">
        <!-- In the docs page the address bar belongs to the page, so its hash is left alone. -->
        <JtTableOfContents
          class="settings-toc"
          :container="content"
          headings="h2"
          title="Sections"
          :update-hash="false"
        />

        <div ref="content" class="settings">
          <section>
            <h2>Project</h2>
            <div class="ex-fields">
              <JtTextField
                v-model="form.name"
                name="name"
                label="Name"
                required
                :rules="[required()]"
              />
              <JtDatePicker v-model="form.launch" name="launch" label="Launch date" />
              <JtTextarea v-model="form.goal" name="goal" label="Goal" :rows="3" class="ex-span" />
            </div>
          </section>

          <section>
            <h2>Team</h2>
            <JtTransferList
              v-model="form.members"
              name="members"
              :items="people"
              item-value="id"
              item-label="name"
              source-title="Everyone"
              target-title="In this project"
              searchable
              :rules="[required('Add at least one person')]"
            >
              <template #item="{ item }">
                <span class="ex-person">
                  <JtAvatar :name="item.name" size="xs" />
                  {{ item.name }}
                  <span class="ex-muted">{{ item.role }}</span>
                </span>
              </template>
            </JtTransferList>
          </section>

          <section>
            <h2>Notifications</h2>
            <div class="settings__switches">
              <JtSwitch v-model="form.notifyLate" name="notifyLate" label="A task is late" />
              <JtSwitch
                v-model="form.notifyReview"
                name="notifyReview"
                label="A task is ready for review"
              />
              <JtSwitch v-model="form.weekly" name="weekly" label="Weekly summary by email" />
            </div>
          </section>

          <section>
            <h2>Time tracking</h2>
            <div class="ex-fields">
              <JtNumberField v-model="form.hours" name="hours" label="Hours per point" :min="1" />
              <JtTimePicker v-model="form.reminder" name="reminder" label="Daily reminder at" />
            </div>
          </section>

          <JtActionBar sticky>
            <JtButton type="submit" :loading="saving">Save settings</JtButton>
          </JtActionBar>
        </div>
      </div>
    </JtForm>
  </div>
</template>

<script setup lang="ts">
import { reactive, ref, useTemplateRef } from 'vue';

import {
  JtActionBar,
  JtAvatar,
  JtButton,
  JtDatePicker,
  JtForm,
  JtNumberField,
  JtPageHeader,
  JtSwitch,
  JtTableOfContents,
  JtTextField,
  JtTextarea,
  JtTimePicker,
  JtTransferList,
  notify,
  required,
} from '@james-tanuwidjaja/vue3-components';

import { day, delay, people } from './data';

const name = defineModel<string>('name', { required: true });
const members = defineModel<number[]>('members', { required: true });

const content = useTemplateRef<HTMLElement>('content');

const initial = {
  name: name.value,
  launch: day(27) as string | null,
  goal: 'Pay in under a minute, on any device.',
  members: [...members.value],
  notifyLate: true,
  notifyReview: true,
  weekly: false,
  hours: 4 as number | null,
  reminder: '16:30' as string | null,
};
const form = reactive({ ...initial, members: [...initial.members] });
const saving = ref(false);

async function save({ valid }: { valid: boolean }): Promise<void> {
  if (!valid) return;
  saving.value = true;
  await delay(600);
  saving.value = false;
  name.value = form.name;
  members.value = [...form.members];
  notify.success('Project settings saved.');
}
</script>

<style scoped>
.settings-toc {
  position: sticky;
  top: 1rem;
}
.settings {
  display: flex;
  flex-direction: column;
  gap: 2rem;
  min-width: 0;
}
.settings h2 {
  margin: 0 0 0.75rem;
  font-size: 1.0625rem;
  font-weight: 600;
  scroll-margin-top: 1rem;
}
.settings h2:focus {
  outline: none;
}
.settings__switches {
  display: flex;
  flex-direction: column;
  gap: 0.75rem;
}
@media (max-width: 1100px) {
  .settings-toc {
    display: none;
  }
}
</style>
