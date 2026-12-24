import { describe, it, expect, afterEach } from 'vitest';
import { flushPromises, mount, type VueWrapper } from '@vue/test-utils';

import JtTransferList from '@/components/JtTransferList/JtTransferList.vue';
import { required } from '@/constants';

const items = [
  { value: 'mail', label: 'Email', disabled: true },
  { value: 'crm', label: 'CRM' },
  { value: 'pay', label: 'Payroll' },
  { value: 'vpn', label: 'VPN' },
];

let wrapper: VueWrapper<any>;
afterEach(() => wrapper?.unmount());
const make = (props: Record<string, unknown> = {}) =>
  (wrapper = mount(JtTransferList as any, {
    props: {
      items,
      modelValue: [],
      'onUpdate:modelValue': (modelValue: unknown) => wrapper.setProps({ modelValue }),
      ...props,
    },
    attachTo: document.body,
  }));
const panel = (i: number) => wrapper.findAll('.jt-transfer__panel')[i];
const labels = (i: number) =>
  panel(i)
    .findAll('.jt-transfer__label')
    .map((n) => n.text());
const tick = (i: number, label: string) =>
  panel(i)
    .findAll('.jt-transfer__item')
    .find((n) => n.text() === label)!
    .find('input')
    .trigger('change');
const moveButton = (i: number) => wrapper.findAll('.jt-transfer__buttons button')[i];

describe('JtTransferList', () => {
  it('splits the items over two lists, the right one in the order of the model', () => {
    make({ modelValue: ['vpn', 'mail'] });
    expect(labels(0)).toEqual(['CRM', 'Payroll']);
    expect(labels(1)).toEqual(['VPN', 'Email']);
  });

  it('moves the ticked items, announces it and moves the focus', async () => {
    make({ modelValue: ['mail'] });
    expect(moveButton(0).attributes('disabled')).toBeDefined();
    await tick(0, 'VPN');
    await tick(0, 'CRM');
    expect(moveButton(0).attributes('aria-label')).toBe('Move 2 to Selected');
    await moveButton(0).trigger('click');
    await flushPromises();
    expect(wrapper.props('modelValue')).toEqual(['mail', 'crm', 'vpn']);
    expect(wrapper.find('[aria-live]').text()).toBe('2 moved to Selected');
    expect(document.activeElement).toBe(panel(1).element);
    await tick(1, 'CRM');
    await moveButton(1).trigger('click');
    expect(wrapper.props('modelValue')).toEqual(['mail', 'vpn']);
  });

  it('ticks all shown items but never disabled ones', async () => {
    make({ searchable: true });
    await panel(0).find('.jt-transfer__search input').setValue('p');
    expect(labels(0)).toEqual(['Payroll', 'VPN']);
    await panel(0).find('.jt-transfer__header input').trigger('change');
    await panel(0).find('.jt-transfer__search input').setValue('');
    await moveButton(0).trigger('click');
    expect(wrapper.props('modelValue')).toEqual(['pay', 'vpn']);
    await panel(0).find('.jt-transfer__header input').trigger('change');
    await moveButton(0).trigger('click');
    expect(labels(0)).toEqual(['Email']);
  });

  it('moves one item on a double click, except a disabled one', async () => {
    make();
    const rows = panel(0).findAll('.jt-transfer__item');
    await rows[0].trigger('dblclick');
    expect(wrapper.emitted('update:modelValue')).toBeUndefined();
    await rows[1].trigger('dblclick');
    expect(wrapper.props('modelValue')).toEqual(['crm']);
  });

  it('keeps values that are not among the items', async () => {
    make({ modelValue: ['old'] });
    await panel(0).findAll('.jt-transfer__item')[1].trigger('dblclick');
    expect(wrapper.props('modelValue')).toEqual(['old', 'crm']);
  });

  it('validates like the other fields', async () => {
    make({ label: 'Access', rules: [required('Give at least one')] });
    const outside = document.createElement('button');
    document.body.append(outside);
    await panel(0).trigger('focusout', { relatedTarget: panel(1).element });
    expect(wrapper.text()).not.toContain('Give at least one');
    await panel(1).trigger('focusout', { relatedTarget: outside });
    expect(wrapper.text()).toContain('Give at least one');
    outside.remove();
  });
});
