<template>
  <div
    v-if="tabs"
    v-show="active"
    :id="id"
    ref="el"
    class="jt-tab-panel"
    role="tabpanel"
    :aria-labelledby="`${id}-tab`"
    tabindex="0"
  >
    <slot />
  </div>
  <div v-else ref="el" class="jt-tab-panel">
    <slot />
  </div>
</template>

<script setup lang="ts">
import { computed, inject, onBeforeUnmount, provide, ref, useId, type Component } from 'vue';

import { JT_FORM_KEY, JT_TABS_KEY } from '@/constants';
import type { JtFieldHandle, JtFormContext, JtTabPanelHandle, JtTabValue } from '@/types';

const props = withDefaults(
  defineProps<{
    /** Identifies the panel for `v-model` on `JtTabs`. Defaults to a generated id. */
    value?: JtTabValue;
    /** Text of the panel's tab. */
    title?: string;
    /** Tab icon: a CSS class string (icon fonts) or a Vue component. Not shown in linear mode. */
    icon?: string | Component;
    /** Disable the tab so it can't be selected. */
    disabled?: boolean;
  }>(),
  { title: '', disabled: false },
);

const id = useId();
const el = ref<HTMLElement | null>(null);
const tabs = inject(JT_TABS_KEY, null);
const parentForm = inject(JT_FORM_KEY, null);

const panelValue = computed<JtTabValue>(() => props.value ?? id);
const active = computed(() => tabs?.isActive(panelValue.value) ?? true);

// Fields inside this panel register here and are passed on to the enclosing JtForm, so the
// panel can validate only its own fields while the form still validates every field.
const fields = new Map<symbol, JtFieldHandle>();
const tick = ref(0);

const context: JtFormContext = {
  register(field) {
    fields.set(field.id, field);
    tick.value++;
    parentForm?.register(field);
  },
  unregister(fieldId) {
    fields.delete(fieldId);
    tick.value++;
    parentForm?.unregister(fieldId);
  },
  getInitialValue(name) {
    return parentForm?.getInitialValue(name);
  },
  notifyChange() {
    tick.value++;
    parentForm?.notifyChange();
  },
};

provide(JT_FORM_KEY, context);

const errorCount = computed(() => {
  void tick.value;
  let count = 0;
  for (const field of fields.values()) {
    if (field.hasError?.()) count++;
  }
  return count;
});

/** Validate the fields inside this panel. Returns `true` only if all pass. */
function validate(): boolean {
  let valid = true;
  for (const field of fields.values()) {
    if (!field.validate()) valid = false;
  }
  return valid;
}

/** Clear validation messages of the fields inside this panel. */
function resetValidation(): void {
  for (const field of fields.values()) field.resetValidation();
}

const handle: JtTabPanelHandle = {
  id,
  get value() {
    return panelValue.value;
  },
  get title() {
    return props.title;
  },
  get icon() {
    return props.icon;
  },
  get disabled() {
    return props.disabled;
  },
  get errorCount() {
    return errorCount.value;
  },
  get el() {
    return el.value;
  },
  validate,
  resetValidation,
};

tabs?.register(handle);
onBeforeUnmount(() => tabs?.unregister(id));

defineExpose({
  validate,
  resetValidation,
  get errorCount() {
    return errorCount.value;
  },
});
</script>
