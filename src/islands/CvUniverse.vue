<script setup lang="ts">
import { ref, computed } from 'vue';

interface CollabDrama { id: string; title: string; platform?: string; }
interface Collaboration {
  cv1_id: string; cv1_name: string;
  cv2_id: string; cv2_name: string;
  count: number;
  dramas: CollabDrama[];
}

const props = defineProps<{
  collaborations: Collaboration[];
}>();

const selected = ref<Collaboration | null>(null);
const filterMin = ref(2);

const sorted = computed(() =>
  [...props.collaborations]
    .filter((c) => c.count >= filterMin.value)
    .sort((a, b) => b.count - a.count)
);

const topPairs = computed(() => sorted.value.slice(0, 30));

function tagClass(count: number): string {
  if (count >= 5) return 'on';
  if (count >= 3) return 'on';
  return '';
}

function tagStyle(count: number) {
  if (count >= 5) return 'font-size:15px;padding:0 16px;height:36px;font-weight:700';
  if (count >= 3) return 'font-size:13px;padding:0 14px;height:32px';
  return 'font-size:11.5px;padding:0 12px;height:30px';
}

function openDetail(collab: Collaboration) {
  selected.value = collab;
}

function closeDetail() {
  selected.value = null;
}
</script>

<template>
  <div>
    <!-- 高频CP标签云 -->
    <div class="card" style="margin-bottom:24px">
      <div class="card-head">
        <div>
          <h2 class="card-title">高频 CP</h2>
          <p class="card-sub">展示高频合作的 CV 组合，标签越大合作越多。点击查看详情。</p>
        </div>
        <span class="pill accent">TOP {{ topPairs.length }}</span>
      </div>
      <div class="tag-cloud">
        <button
          v-for="pair in topPairs"
          :key="`${pair.cv1_id}-${pair.cv2_id}`"
          @click="openDetail(pair)"
          class="tag"
          :class="tagClass(pair.count)"
          :style="tagStyle(pair.count)"
        >
          {{ pair.cv1_name }} × {{ pair.cv2_name }}
          <span style="margin-left:6px;opacity:.7;font-size:.9em">{{ pair.count }}</span>
        </button>
      </div>
      <p v-if="!topPairs.length" style="font-size:13px;color:var(--color-text-muted);margin-top:12px">暂无 CV 合作数据，需要更多 CV 关联信息。</p>
    </div>

    <!-- 高频合作CP榜单 -->
    <div class="card">
      <div class="card-head">
        <div>
          <h2 class="card-title">高频合作 CP 榜</h2>
          <p class="card-sub">按主役合作次数排序 TOP 20</p>
        </div>
        <div class="segmented" style="padding:3px">
          <button v-for="opt in [2, 3, 5]" :key="opt" @click="filterMin = opt" :class="{ active: filterMin === opt }" style="height:28px;padding:0 12px;font-size:11.5px">≥ {{ opt }} 部</button>
        </div>
      </div>

      <div class="rank-list">
        <button
          v-for="(pair, idx) in sorted.slice(0, 20)"
          :key="`${pair.cv1_id}-${pair.cv2_id}`"
          @click="openDetail(pair)"
          class="rank-row"
          :class="{ r1: idx === 0, r2: idx === 1, r3: idx === 2 }"
          style="width:100%;text-align:left"
        >
          <div class="rank-badge">{{ idx + 1 }}</div>
          <div class="rank-main">
            <div class="rank-title">
              <a :href="`/cvs/${pair.cv1_id}/`" style="color:inherit;text-decoration:none;font-weight:600">{{ pair.cv1_name }}</a>
              <span style="color:var(--color-brand);margin:0 8px;font-weight:700">×</span>
              <a :href="`/cvs/${pair.cv2_id}/`" style="color:inherit;text-decoration:none;font-weight:600">{{ pair.cv2_name }}</a>
            </div>
            <div class="rank-meta">
              <span>主役合作 · {{ pair.dramas.length }} 部作品</span>
            </div>
          </div>
          <div class="rank-right">
            <div class="rank-num">{{ pair.count }}</div>
            <div class="rank-unit">部合作</div>
            <div class="rank-meter">
              <i :style="{ width: Math.min(100, pair.count * 20) + '%' }"></i>
            </div>
          </div>
        </button>
      </div>
      <p v-if="!sorted.length" style="font-size:13px;color:var(--color-text-muted);margin-top:12px">暂无 CV 合作数据。</p>
    </div>

    <!-- 弹窗：合作详情 -->
    <div v-if="selected" class="fixed inset-0 z-50 flex items-center justify-center p-4" style="background:rgba(0,0,0,.55);backdrop-filter:blur(6px)" @click.self="closeDetail">
      <div class="card" style="max-width:560px;width:100%;max-height:80vh;display:flex;flex-direction:column;padding:0">
        <div style="padding:22px 26px;border-bottom:1px solid rgba(120,100,80,.12);display:flex;align-items:center;justify-content:space-between;flex-shrink:0">
          <div style="min-width:0">
            <h3 style="margin:0;font-size:18px;font-weight:750;letter-spacing:-.02em;color:var(--color-text)">
              <a :href="`/cvs/${selected.cv1_id}/`" style="color:inherit;text-decoration:none">{{ selected.cv1_name }}</a>
              <span style="color:var(--color-brand);margin:0 10px">×</span>
              <a :href="`/cvs/${selected.cv2_id}/`" style="color:inherit;text-decoration:none">{{ selected.cv2_name }}</a>
            </h3>
            <p style="margin:4px 0 0;font-size:12px;color:var(--color-text-muted)">合作 {{ selected.count }} 部作品</p>
          </div>
          <button @click="closeDetail" style="padding:6px;border-radius:999px;background:var(--color-bg-darker);box-shadow:var(--shadow-inset);display:grid;place-items:center;color:var(--color-text-muted);border:0">
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M6 18L18 6M6 6l12 12"/></svg>
          </button>
        </div>
        <div style="flex:1;overflow-y:auto;padding:18px 26px;display:flex;flex-direction:column;gap:6px">
          <a v-for="drama in selected.dramas" :key="drama.id" :href="`/dramas/${drama.id}/`" class="rank-row" style="padding:10px 12px">
            <div class="rank-badge" style="width:32px;height:32px;font-size:11px;background:var(--color-bg-darker);color:var(--color-text-muted)">🎙️</div>
            <div class="rank-main">
              <div class="rank-title" style="font-size:13px">{{ drama.title }}</div>
              <div class="rank-meta">
                <span v-if="drama.platform">{{ drama.platform }}</span>
              </div>
            </div>
          </a>
        </div>
      </div>
    </div>
  </div>
</template>
