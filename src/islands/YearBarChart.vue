<script setup lang="ts">
import { onMounted, onBeforeUnmount, ref, watch, computed, type Ref } from 'vue';
import * as echarts from 'echarts';

const props = defineProps<{
  data?: { name: string; value: number }[];
  title?: string;
  height?: number;
}>();

const el: Ref<HTMLDivElement | null> = ref(null);
let chart: echarts.ECharts | null = null;
const safeData = computed(() => (Array.isArray(props.data) ? props.data : []));

const gradients: [string, string][] = [
  ['#FBD9C8', '#F5743C'],
  ['#C9DDF0', '#7FA9D8'],
  ['#FBE3D6', '#F5A57B'],
  ['#DCEAF7', '#A9C8E8'],
];

function render() {
  if (!el.value || safeData.value.length === 0) return;
  if (!chart) chart = echarts.init(el.value);
  chart.setOption({
    tooltip: {
      trigger: 'axis',
      axisPointer: { type: 'shadow' },
      backgroundColor: '#F9F5F0',
      borderColor: '#E5DACD',
      textStyle: { color: '#3C342E' },
    },
    grid: { left: '3%', right: '4%', bottom: '3%', top: 30, containLabel: true },
    xAxis: {
      type: 'category',
      data: safeData.value.map((d) => d.name),
      axisLabel: { color: '#6A5F56', interval: 0 },
      axisLine: { lineStyle: { color: '#E5DACD' } },
      axisTick: { show: false },
    },
    yAxis: {
      type: 'value',
      axisLabel: { color: '#6A5F56' },
      splitLine: { lineStyle: { color: '#ECE4DA' } },
    },
    series: [
      {
        name: '数量',
        type: 'bar',
        barMaxWidth: 50,
        barWidth: '50%',
        itemStyle: {
          borderRadius: [10, 10, 0, 0],
          color: (p: any) => {
            const grad = gradients[p.dataIndex % gradients.length];
            return new echarts.graphic.LinearGradient(0, 0, 0, 1, [
              { offset: 0, color: grad[0] },
              { offset: 1, color: grad[1] },
            ]);
          },
        },
        data: safeData.value.map((d) => d.value),
        emphasis: {
          itemStyle: { shadowBlur: 15, shadowColor: 'rgba(245, 116, 60, 0.32)' },
        },
      },
    ],
  });
  chart.resize();
}

function handleResize() { chart?.resize(); }

onMounted(() => { render(); window.addEventListener('resize', handleResize); });
onBeforeUnmount(() => { window.removeEventListener('resize', handleResize); chart?.dispose(); chart = null; });
watch(() => safeData.value, render, { deep: true });
</script>

<template>
  <div ref="el" :style="{ width: '100%', height: (props.height ?? 340) + 'px' }"></div>
</template>
