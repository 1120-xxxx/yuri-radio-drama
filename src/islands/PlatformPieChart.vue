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

const paletteMap: Record<string, [string, string]> = {
  '猫耳FM': ['#FBD9C8', '#F5743C'],
  '漫播': ['#C9DDF0', '#7FA9D8'],
  '喜马拉雅': ['#FBE3D6', '#F5A57B'],
  'B站': ['#DCEAF7', '#A9C8E8'],
};

function render() {
  if (!el.value || safeData.value.length === 0) return;
  if (!chart) chart = echarts.init(el.value);
  const colors = safeData.value.map((d) => {
    const grad = paletteMap[d.name];
    if (grad) return new echarts.graphic.LinearGradient(0, 0, 1, 1, [
      { offset: 0, color: grad[0] },
      { offset: 1, color: grad[1] },
    ]);
    return '#F5743C';
  });
  chart.setOption({
    tooltip: {
      trigger: 'item',
      backgroundColor: '#F9F5F0',
      borderColor: '#E5DACD',
      textStyle: { color: '#3C342E' },
      formatter: '{b}: {c} ({d}%)',
    },
    legend: {
      bottom: 0,
      icon: 'circle',
      textStyle: { color: '#6A5F56' },
      itemWidth: 10,
      itemHeight: 10,
    },
    color: colors,
    series: [
      {
        name: '平台分布',
        type: 'pie',
        radius: ['50%', '72%'],
        avoidLabelOverlap: true,
        itemStyle: {
          borderRadius: 8,
          borderColor: '#F9F5F0',
          borderWidth: 4,
        },
        label: {
          show: true,
          color: '#3C342E',
          fontSize: 13,
          formatter: '{b}\n{d}%',
        },
        labelLine: {
          lineStyle: { color: '#BFB4A8' },
        },
        emphasis: {
          scale: true,
          scaleSize: 6,
          itemStyle: {
            shadowBlur: 20,
            shadowColor: 'rgba(245, 116, 60, 0.28)',
          },
        },
        data: safeData.value,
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
