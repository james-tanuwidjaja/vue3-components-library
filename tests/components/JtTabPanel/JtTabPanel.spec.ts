import { describe, it, expect } from 'vitest';
import { mount } from '@vue/test-utils';
import { defineComponent, ref } from 'vue';

import JtTabPanel from '@/components/JtTabPanel/JtTabPanel.vue';
import JtForm from '@/components/JtForm/JtForm.vue';
import JtTextField from '@/components/JtTextField/JtTextField.vue';
import { required } from '@/constants';

const Harness = defineComponent({
  components: { JtTabPanel, JtForm, JtTextField },
  setup() {
    const formRef = ref();
    const panelRef = ref();
    const name = ref('');
    return { formRef, panelRef, name, required };
  },
  template: `
    <JtForm ref="formRef" :initial-values="{ name: 'Ada' }">
      <JtTabPanel ref="panelRef" title="Profile">
        <JtTextField v-model="name" name="name" :rules="[required()]" />
      </JtTabPanel>
    </JtForm>
  `,
});

describe('JtTabPanel', () => {
  it('renders its content without a tabpanel role outside JtTabs', () => {
    const wrapper = mount(Harness);

    expect(wrapper.find('.jt-tab-panel').exists()).toBe(true);
    expect(wrapper.find('[role="tabpanel"]').exists()).toBe(false);
  });

  it('passes its fields on to the enclosing JtForm', async () => {
    const wrapper = mount(Harness);

    expect(wrapper.vm.formRef.validate()).toBe(false);
    await wrapper.find('input').setValue('Grace');
    expect(wrapper.vm.formRef.validate()).toBe(true);
  });

  it('counts the errors of its own fields', async () => {
    const wrapper = mount(Harness);

    expect(wrapper.vm.panelRef.errorCount).toBe(0);
    expect(wrapper.vm.panelRef.validate()).toBe(false);
    await wrapper.vm.$nextTick();
    expect(wrapper.vm.panelRef.errorCount).toBe(1);

    wrapper.vm.panelRef.resetValidation();
    await wrapper.vm.$nextTick();
    expect(wrapper.vm.panelRef.errorCount).toBe(0);
  });

  it('reads initial values from the enclosing JtForm', async () => {
    const wrapper = mount(Harness);

    await wrapper.find('input').setValue('Grace');
    wrapper.vm.formRef.reset();
    await wrapper.vm.$nextTick();

    expect(wrapper.vm.name).toBe('Ada');
  });
});
