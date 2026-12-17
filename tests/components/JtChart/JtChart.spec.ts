import { describe, it, expect, vi } from 'vitest';
import { mount } from '@vue/test-utils';
import { nextTick } from 'vue';

import JtChart from '@/components/JtChart/JtChart.vue';
import { createJt } from '@/plugin';
import type { JtChartLibrary } from '@/types';

interface FakeConfig {
  type: string;
  data: { labels: unknown[]; datasets: Record<string, any>[] };
  options: Record<string, any>;
}

/** Stands in for Chart.js: records what JtChart passes and what it calls. */
function fakeLibrary() {
  const instances: FakeChart[] = [];
  class FakeChart {
    data: FakeConfig['data'];
    options: FakeConfig['options'];
    update = vi.fn();
    destroy = vi.fn();
    getElementsAtEventForMode = vi.fn(() => [{ datasetIndex: 0, index: 1 }]);
    constructor(
      public canvas: HTMLCanvasElement,
      public config: FakeConfig,
    ) {
      this.data = config.data;
      this.options = config.options;
      instances.push(this);
    }
  }
  return { Chart: FakeChart as unknown as JtChartLibrary, instances };
}

const sales = {
  labels: ['Jan', 'Feb', 'Mar'],
  datasets: [{ label: 'Sales', data: [10, 20, 15] }],
};

describe('JtChart', () => {
  it('says Chart.js is missing when no library is given', () => {
    const wrapper = mount(JtChart, { props: sales });
    expect(wrapper.find('.jt-chart__missing').text()).toContain('needs Chart.js');
  });

  it('draws with the Chart class from createJt', () => {
    const { Chart, instances } = fakeLibrary();
    const wrapper = mount(JtChart, {
      props: { ...sales, type: 'bar', label: 'Sales by month' },
      global: { plugins: [createJt({ chart: Chart })] },
    });
    expect(instances).toHaveLength(1);
    const { config } = instances[0];
    expect(config.type).toBe('bar');
    expect(config.data.labels).toEqual(['Jan', 'Feb', 'Mar']);
    expect(config.data.datasets[0]).toMatchObject({
      label: 'Sales',
      data: [10, 20, 15],
      borderRadius: 4,
    });
    expect(config.options.plugins.legend.display).toBe(false);
    expect(instances[0].canvas).toBe(wrapper.find('canvas').element);
    expect(wrapper.find('canvas').attributes('aria-label')).toBe('Sales by month');
    expect(wrapper.find('.jt-chart__missing').exists()).toBe(false);
  });

  it('turns area into a filled line chart and stacks series', () => {
    const { Chart, instances } = fakeLibrary();
    mount(JtChart, {
      props: {
        type: 'area',
        stacked: true,
        labels: ['a', 'b'],
        datasets: [
          { label: 'One', data: [1, 2], color: '#ff0000' },
          { label: 'Two', data: [2, 3] },
        ],
        library: Chart,
      },
    });
    const { config } = instances[0];
    expect(config.type).toBe('line');
    expect(config.data.datasets[0]).toMatchObject({
      fill: 'origin',
      borderColor: '#ff0000',
      backgroundColor: 'rgba(255, 0, 0, 0.15)',
    });
    expect(config.data.datasets[1].fill).toBe('-1');
    expect(config.options.scales.y.stacked).toBe(true);
    expect(config.options.plugins.legend.display).toBe(true);
  });

  it('merges options and per-series options over its own', () => {
    const { Chart, instances } = fakeLibrary();
    mount(JtChart, {
      props: {
        labels: ['a'],
        datasets: [{ label: 'One', data: [1], options: { borderDash: [4, 4] } }],
        options: { plugins: { legend: { position: 'top' } }, animation: false },
        library: Chart,
      },
    });
    const { config } = instances[0];
    expect(config.data.datasets[0].borderDash).toEqual([4, 4]);
    expect(config.options.plugins.legend).toMatchObject({ position: 'top', display: false });
    expect(config.options.animation).toBe(false);
  });

  it('horizontal bars put the values on the x axis', () => {
    const { Chart, instances } = fakeLibrary();
    mount(JtChart, { props: { ...sales, type: 'bar', horizontal: true, library: Chart } });
    const { options } = instances[0].config;
    expect(options.indexAxis).toBe('y');
    expect(options.scales.x.beginAtZero).toBe(true);
  });

  it('pie charts color each slice and show the legend', () => {
    const { Chart, instances } = fakeLibrary();
    mount(JtChart, { props: { ...sales, type: 'doughnut', library: Chart } });
    const { config } = instances[0];
    expect(config.data.datasets[0].backgroundColor).toHaveLength(3);
    expect(config.options.scales).toBeUndefined();
    expect(config.options.plugins.legend.display).toBe(true);
  });

  it('updates in place when the data changes and recreates for a new type', async () => {
    const { Chart, instances } = fakeLibrary();
    const wrapper = mount(JtChart, { props: { ...sales, library: Chart } });
    await wrapper.setProps({ datasets: [{ label: 'Sales', data: [1, 2, 3] }] });
    expect(instances[0].update).toHaveBeenCalled();
    expect((instances[0].data as FakeConfig['data']).datasets[0].data).toEqual([1, 2, 3]);
    await wrapper.setProps({ type: 'bar' });
    expect(instances[0].destroy).toHaveBeenCalled();
    expect(instances).toHaveLength(2);
    wrapper.unmount();
    expect(instances[1].destroy).toHaveBeenCalled();
  });

  it('reads the colors again when the theme class changes', async () => {
    const { Chart, instances } = fakeLibrary();
    const wrapper = mount(JtChart, { props: { ...sales, library: Chart } });
    document.documentElement.classList.add('jt-theme-dark');
    await new Promise((r) => setTimeout(r));
    await nextTick();
    expect(instances[0].update).toHaveBeenCalled();
    document.documentElement.classList.remove('jt-theme-dark');
    wrapper.unmount();
  });

  it('stops watching the theme when unmounted', () => {
    const disconnect = vi.spyOn(MutationObserver.prototype, 'disconnect');
    const { Chart } = fakeLibrary();
    mount(JtChart, { props: { ...sales, library: Chart } }).unmount();
    expect(disconnect).toHaveBeenCalled();
    disconnect.mockRestore();
  });

  it('emits point-click with the point under the pointer', () => {
    const { Chart, instances } = fakeLibrary();
    const wrapper = mount(JtChart, { props: { ...sales, library: Chart } });
    instances[0].config.options.onClick({ native: new MouseEvent('click') });
    expect(wrapper.emitted('point-click')).toEqual([
      [{ datasetIndex: 0, index: 1, label: 'Feb', value: 20 }],
    ]);
  });

  it('lists the values in a table for screen readers', () => {
    const wrapper = mount(JtChart, { props: { ...sales, label: 'Sales' } });
    expect(wrapper.find('caption').text()).toBe('Sales');
    expect(wrapper.findAll('thead th').map((th) => th.text())).toEqual(['', 'Sales']);
    expect(wrapper.findAll('tbody tr')[1].text()).toBe('Feb20');
  });
});
