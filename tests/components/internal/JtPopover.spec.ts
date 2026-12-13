import { describe, it, expect, afterEach } from 'vitest';
import { enableAutoUnmount, flushPromises, mount } from '@vue/test-utils';
import { defineComponent, ref } from 'vue';

import JtPopover from '@/components/internal/JtPopover.vue';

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
