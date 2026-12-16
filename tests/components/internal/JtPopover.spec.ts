/* eslint-disable vue/one-component-per-file -- inline test components */
import { describe, it, expect, afterEach } from 'vitest';
import { enableAutoUnmount, flushPromises, mount } from '@vue/test-utils';
import { defineComponent, h, ref, type Component } from 'vue';

import JtPopover from '@/components/internal/JtPopover.vue';
import JtDatePicker from '@/components/JtDatePicker/JtDatePicker.vue';
import JtDialogProvider from '@/components/JtDialogProvider/JtDialogProvider.vue';
import JtDrawer from '@/components/JtDrawer/JtDrawer.vue';
import JtSelect from '@/components/JtSelect/JtSelect.vue';
import { dialogStack, openDialog } from '@/composables';

enableAutoUnmount(afterEach);

const Nested = defineComponent({
  components: { JtPopover },
  setup: () => ({ outer: ref(true), inner: ref(true), hasInner: ref(true) }),
  template: `
    <JtPopover v-model:open="outer">
      <p id="outer">outer</p>
      <JtPopover v-if="hasInner" v-model:open="inner"><p id="inner">inner</p></JtPopover>
    </JtPopover>
  `,
});

async function press(element: Element) {
  element.dispatchEvent(new Event('pointerdown', { bubbles: true }));
  await flushPromises();
}

describe('JtPopover', () => {
  it('stays open for clicks in a popover nested in its panel', async () => {
    const { vm } = mount(Nested, { attachTo: document.body });
    await flushPromises();
    await press(document.querySelector('#inner')!);
    expect([vm.outer, vm.inner]).toEqual([true, true]);
  });

  it('closes only the nested popover for clicks in the outer panel', async () => {
    const { vm } = mount(Nested, { attachTo: document.body });
    await flushPromises();
    await press(document.querySelector('#outer')!);
    expect([vm.outer, vm.inner]).toEqual([true, false]);
  });

  it('closes both for clicks elsewhere, also after the nested one is gone', async () => {
    const { vm } = mount(Nested, { attachTo: document.body });
    await flushPromises();
    await press(document.body);
    expect([vm.outer, vm.inner]).toEqual([false, false]);

    vm.outer = true;
    vm.hasInner = false;
    await flushPromises();
    await press(document.body);
    expect(vm.outer).toBe(false);
  });
});

/* Layering: panels are teleported to the body, so they must sit above the dialog or drawer. */

const SelectField = defineComponent({
  render: () => h(JtSelect, { modelValue: null, items: ['a', 'b'], label: 'Pick' }),
});
const DateField = defineComponent({
  render: () => h(JtDatePicker, { modelValue: null, label: 'Day' }),
});

/** Opens the field's panel (the last one on the page) and returns the panel's z-index. */
async function openPanel(): Promise<string> {
  const triggers = document.querySelectorAll<HTMLElement>('.jt-field__control--clickable');
  triggers[triggers.length - 1]!.click();
  await flushPromises();
  const panels = document.querySelectorAll<HTMLElement>('.jt-popover__panel');
  return panels[panels.length - 1]!.style.zIndex;
}

const overlayZ = (index: number) =>
  Number(document.querySelectorAll<HTMLElement>('.jt-dialog__overlay')[index]!.style.zIndex);

describe('JtPopover layering', () => {
  // enableAutoUnmount() unmounts the provider; this empties the stack it renders.
  afterEach(() => {
    dialogStack.splice(0, dialogStack.length);
  });

  it.each([
    ['JtSelect', SelectField],
    ['JtDatePicker', DateField],
  ])('opens a %s panel above the dialog it is in', async (_name, field: Component) => {
    mount(JtDialogProvider, { attachTo: document.body });
    void openDialog(field);
    await flushPromises();
    expect(Number(await openPanel())).toBe(overlayZ(0) + 1);
  });

  it.each([
    ['JtSelect', SelectField],
    ['JtDatePicker', DateField],
  ])('opens a %s panel above a second, stacked dialog', async (_name, field: Component) => {
    mount(JtDialogProvider, { attachTo: document.body });
    void openDialog(field);
    void openDialog(field);
    await flushPromises();
    expect(overlayZ(1)).toBe(overlayZ(0) + 1);
    expect(Number(await openPanel())).toBe(overlayZ(1) + 1);
  });

  it('opens a panel above the drawer it is in, also in a drawer opened from another', async () => {
    const Host = defineComponent({
      render: () =>
        h(JtDrawer, { open: true, title: 'Outer' }, () =>
          h(JtDrawer, { open: true, title: 'Inner' }, () => h(SelectField)),
        ),
    });
    mount(Host, { attachTo: document.body });
    await flushPromises();
    const roots = document.querySelectorAll<HTMLElement>('.jt-drawer-root');
    const innerZ = Number(roots[roots.length - 1]!.style.zIndex);
    expect(innerZ).toBe(48);
    expect(Number(await openPanel())).toBe(innerZ + 1);
  });

  it('keeps the stylesheet z-index outside any dialog or drawer', async () => {
    mount(SelectField, { attachTo: document.body });
    expect(await openPanel()).toBe('');
  });
});
