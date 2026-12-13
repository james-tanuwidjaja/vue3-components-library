/* eslint-disable vue/one-component-per-file -- inline test harness components */
import { describe, it, expect } from 'vitest';
import { flushPromises, mount } from '@vue/test-utils';
import { defineComponent, reactive, ref } from 'vue';

import JtTabs from '@/components/JtTabs/JtTabs.vue';
import JtTabPanel from '@/components/JtTabPanel/JtTabPanel.vue';
import JtForm from '@/components/JtForm/JtForm.vue';
import JtTextField from '@/components/JtTextField/JtTextField.vue';
import { required } from '@/constants';
import type { JtTabsBeforeNext } from '@/types';

// Panels register while the tabs render, so the tab list fills in on the next tick.
async function mountTabs(component: Parameters<typeof mount>[0], options?: { attachTo?: Element }) {
  const wrapper = mount(component, options);
  await flushPromises();
  return wrapper;
}

function panelVisible(wrapper: ReturnType<typeof mount>, index: number): boolean {
  const panel = wrapper.findAll('[role="tabpanel"]')[index]!;
  return (panel.element as HTMLElement).style.display !== 'none';
}

const Basic = defineComponent({
  components: { JtTabs, JtTabPanel },
  setup() {
    const active = ref<string>();
    return { active };
  },
  template: `
    <JtTabs v-model="active" placement="left">
      <JtTabPanel value="a" title="First">A</JtTabPanel>
      <JtTabPanel value="b" title="Second">B</JtTabPanel>
      <JtTabPanel value="c" title="Third" disabled>C</JtTabPanel>
    </JtTabs>
  `,
});

/** Two-step wizard; `wrapped` puts it inside a JtForm with a submit button outside the tabs. */
function createWizard(options: { linear?: boolean; beforeNext?: JtTabsBeforeNext } = {}) {
  return defineComponent({
    components: { JtTabs, JtTabPanel, JtForm, JtTextField },
    setup() {
      const model = reactive({ name: '', role: '' });
      const submitted = ref<boolean>();
      return { model, submitted, required, options };
    },
    template: `
      <JtForm @submit="submitted = $event.valid">
        <JtTabs :linear="options.linear" :before-next="options.beforeNext">
          <JtTabPanel value="profile" title="Profile">
            <JtTextField v-model="model.name" name="name" :rules="[required()]" />
          </JtTabPanel>
          <JtTabPanel value="job" title="Job">
            <p class="summary">Hello {{ model.name }}</p>
            <JtTextField v-model="model.role" name="role" :rules="[required()]" />
          </JtTabPanel>
          <template #actions="{ next, prev, isLast }">
            <button type="button" class="prev" @click="prev">Back</button>
            <button v-if="!isLast" type="button" class="next" @click="next">Next</button>
          </template>
        </JtTabs>
        <button type="submit" class="submit">Save</button>
      </JtForm>
    `,
  });
}

describe('JtTabs', () => {
  it('renders a tab per panel and shows the first enabled panel', async () => {
    const wrapper = await mountTabs(Basic);
    const tabs = wrapper.findAll('[role="tab"]');

    expect(tabs.map((tab) => tab.text())).toEqual(['First', 'Second', 'Third']);
    expect(tabs[0]!.attributes('aria-selected')).toBe('true');
    expect(tabs[2]!.attributes('disabled')).toBeDefined();
    expect(panelVisible(wrapper, 0)).toBe(true);
    expect(panelVisible(wrapper, 1)).toBe(false);
    expect(wrapper.find('.jt-tabs').classes()).toContain('jt-tabs--left');
  });

  it('switches panels on click and updates v-model', async () => {
    const wrapper = await mountTabs(Basic);

    await wrapper.findAll('[role="tab"]')[1]!.trigger('click');
    await flushPromises();

    expect(wrapper.vm.active).toBe('b');
    expect(panelVisible(wrapper, 1)).toBe(true);
    expect(panelVisible(wrapper, 0)).toBe(false);
  });

  it('ignores clicks on a disabled tab', async () => {
    const wrapper = await mountTabs(Basic);

    await wrapper.findAll('[role="tab"]')[2]!.trigger('click');
    await flushPromises();

    expect(panelVisible(wrapper, 0)).toBe(true);
  });

  it('linear: Next stays on a step with errors and marks its tab', async () => {
    const wrapper = await mountTabs(createWizard({ linear: true }));

    await wrapper.find('.next').trigger('click');
    await flushPromises();

    const tabs = wrapper.findAll('[role="tab"]');
    expect(panelVisible(wrapper, 0)).toBe(true);
    expect(tabs[0]!.classes()).toContain('jt-tabs__tab--error');
    expect(tabs[0]!.find('.jt-tabs__badge').text()).toContain('1');
  });

  it('linear: Next moves on once the step is valid and shares the model with the next step', async () => {
    const wrapper = await mountTabs(createWizard({ linear: true }));

    await wrapper.find('input').setValue('Ada');
    await wrapper.find('.next').trigger('click');
    await flushPromises();

    const tabs = wrapper.findAll('[role="tab"]');
    expect(panelVisible(wrapper, 1)).toBe(true);
    expect(tabs[0]!.classes()).toContain('jt-tabs__tab--completed');
    expect(wrapper.find('.summary').text()).toBe('Hello Ada');
  });

  it('linear: a later step opens by click only after the steps before it are completed', async () => {
    const wrapper = await mountTabs(createWizard({ linear: true }));
    const tabs = () => wrapper.findAll('[role="tab"]');

    expect(tabs()[1]!.attributes('aria-disabled')).toBe('true');
    await tabs()[1]!.trigger('click');
    await flushPromises();
    expect(panelVisible(wrapper, 0)).toBe(true);

    await wrapper.find('input').setValue('Ada');
    await wrapper.find('.next').trigger('click');
    await flushPromises();

    // Back is always allowed; the completed step's successor can then be reopened by click.
    await tabs()[0]!.trigger('click');
    await flushPromises();
    expect(panelVisible(wrapper, 0)).toBe(true);

    await tabs()[1]!.trigger('click');
    await flushPromises();
    expect(panelVisible(wrapper, 1)).toBe(true);
  });

  it('linear: a before-next guard returning false keeps the current step', async () => {
    const calls: string[] = [];
    const wrapper = await mountTabs(
      createWizard({
        linear: true,
        beforeNext: async ({ from, to }) => {
          calls.push(`${from}->${to}`);
          return false;
        },
      }),
    );

    await wrapper.find('input').setValue('Ada');
    await wrapper.find('.next').trigger('click');
    await flushPromises();

    expect(calls).toEqual(['profile->job']);
    expect(panelVisible(wrapper, 0)).toBe(true);
    expect(wrapper.findAll('[role="tab"]')[0]!.classes()).not.toContain('jt-tabs__tab--completed');
  });

  it('submitting the outer form validates every tab, marks tabs with errors and stays put', async () => {
    const wrapper = await mountTabs(createWizard());

    await wrapper.find('input').setValue('Ada');
    await wrapper.find('form').trigger('submit');
    await flushPromises();

    const tabs = wrapper.findAll('[role="tab"]');
    expect(wrapper.vm.submitted).toBe(false);
    expect(panelVisible(wrapper, 0)).toBe(true);
    expect(tabs[0]!.classes()).not.toContain('jt-tabs__tab--error');
    expect(tabs[1]!.classes()).toContain('jt-tabs__tab--error');
  });

  it('clears the error mark once the field is fixed', async () => {
    const wrapper = await mountTabs(createWizard());

    await wrapper.find('form').trigger('submit');
    await flushPromises();
    expect(wrapper.findAll('[role="tab"]')[0]!.classes()).toContain('jt-tabs__tab--error');

    await wrapper.find('input').setValue('Ada');
    await flushPromises();
    expect(wrapper.findAll('[role="tab"]')[0]!.classes()).not.toContain('jt-tabs__tab--error');
  });

  it('arrow keys move focus between enabled tabs', async () => {
    const wrapper = await mountTabs(Basic, { attachTo: document.body });
    const tabs = wrapper.findAll('[role="tab"]');

    (tabs[0]!.element as HTMLElement).focus();
    await wrapper.find('[role="tablist"]').trigger('keydown', { key: 'ArrowDown' });
    expect(document.activeElement).toBe(tabs[1]!.element);

    // The disabled third tab is skipped, so focus wraps back to the first.
    await wrapper.find('[role="tablist"]').trigger('keydown', { key: 'ArrowDown' });
    expect(document.activeElement).toBe(tabs[0]!.element);

    wrapper.unmount();
  });

  it('keeps the tab list in place only with sticky', async () => {
    expect((await mountTabs(Basic)).find('.jt-tabs').classes()).not.toContain('jt-tabs--sticky');
    const Sticky = defineComponent({
      components: { JtTabs, JtTabPanel },
      template: `<JtTabs placement="left" sticky><JtTabPanel title="A">A</JtTabPanel></JtTabs>`,
    });
    expect((await mountTabs(Sticky)).find('.jt-tabs').classes()).toContain('jt-tabs--sticky');
  });

  it('puts the actions in a sticky action bar only with sticky-actions', async () => {
    const make = (stickyActions: boolean) =>
      defineComponent({
        components: { JtTabs, JtTabPanel },
        setup: () => ({ stickyActions }),
        template: `
          <JtTabs :sticky-actions="stickyActions">
            <JtTabPanel title="A">A</JtTabPanel>
            <template #actions="{ next }"><button @click="next">Next</button></template>
          </JtTabs>
        `,
      });

    const plain = await mountTabs(make(false));
    expect(plain.find('.jt-tabs__actions').classes()).not.toContain('jt-action-bar');

    const sticky = await mountTabs(make(true));
    const bar = sticky.find('.jt-tabs__actions');
    expect(bar.classes()).toEqual(
      expect.arrayContaining([
        'jt-action-bar',
        'jt-action-bar--sticky',
        'jt-tabs__actions--sticky',
      ]),
    );
    expect(bar.find('button').text()).toBe('Next');
  });
});
