<script setup lang="ts">
import { ref, computed } from 'vue';

interface Work {
  id: string;
  title: string;
  platform?: string;
  play_count?: number;
  year?: number;
}

interface Item {
  id: string;
  title: string;
  value: number;
  display: string;
  platform?: string;
  works?: Work[];
}

const props = defineProps<{
  byPlay?: Item[];
  byRating?: Item[];
  byCv?: Item[];
  byAuthor?: Item[];
}>();

type Metric = 'play' | 'rating' | 'cv' | 'author';
const metric = ref<Metric>('play');

const tabs: { key: Metric; label: string }[] = [
  { key: 'play', label: '播放量榜' },
  { key: 'rating', label: '评分榜' },
  { key: 'cv', label: 'CV 参演榜' },
  { key: 'author', label: '作者改编榜' },
];

function safe(arr: Item[] | undefined): Item[] { return Array.isArray(arr) ? arr : []; }

const current = computed(() => {
  switch (metric.value) {
    case 'rating': return { items: safe(props.byRating), prefix: '/dramas/', kind: 'drama' as const };
    case 'cv': return { items: safe(props.byCv), prefix: '/cvs/', kind: 'cv' as const };
    case 'author': return { items: safe(props.byAuthor), prefix: '/dramas/', kind: 'author' as const };
    default: return { items: safe(props.byPlay), prefix: '/dramas/', kind: 'drama' as const };
  }
});

const maxValue = computed(() => {
  const items = current.value.items;
  if (!items.length) return 1;
  return items.reduce((m, it) => Math.max(m, it.value), 0);
});

// 作者作品弹窗
const modalAuthor = ref<Item | null>(null);
function openAuthorWorks(item: Item) { modalAuthor.value = item; }
function closeAuthorWorks() { modalAuthor.value = null; }

function fmtPlay(n?: number): string {
  if (!n) return '0';
  if (n >= 10000) return `${(n / 10000).toFixed(1)} 万`;
  return String(n);
}

function rowClass(idx: number): string {
  if (idx === 0) return 'r1';
  if (idx === 1) return 'r2';
  if (idx === 2) return 'r3';
  return '';
}

function unitLabel(): string {
  switch (metric.value) {
    case 'play': return '播放量';
    case 'rating': return '评分';
    case 'cv': return '参演数';
    case 'author': return '改编数';
    default: return '';
  }
}
</script>

<template>
  <div class="card">
    <!-- Segmented 切换 -->
    <div class="segmented" style="margin-bottom:22px">
      <button v-for="t in tabs" :key="t.key" @click="metric = t.key" :class="{ active: metric === t.key }">{{ t.label }}</button>
    </div>

    <div v-if="current.items.length" class="rank-list">
      <!-- 播放量榜 / 评分榜：广播剧卡片 -->
      <template v-if="current.kind === 'drama'">
        <a
          v-for="(item, idx) in current.items"
          :key="item.id"
          :href="`${current.prefix}${item.id}/`"
          class="rank-row"
          :class="rowClass(idx)"
        >
          <div class="rank-badge">{{ idx + 1 }}</div>
          <div class="rank-main">
            <div class="rank-title">{{ item.title }}</div>
            <div class="rank-meta">
              <span v-if="item.platform" class="pill" style="height:20px;font-size:10px">
                {{ item.platform }}
              </span>
              <span v-if="current.kind === 'drama'">剧集</span>
            </div>
          </div>
          <div class="rank-right">
            <div class="rank-num">{{ item.display }}</div>
            <div class="rank-unit">{{ unitLabel() }}</div>
            <div class="rank-meter">
              <i :style="{ width: (item.value / maxValue * 100) + '%' }"></i>
            </div>
          </div>
        </a>
      </template>

      <!-- CV 参演榜：CV 卡片 -->
      <template v-else-if="current.kind === 'cv'">
        <a
          v-for="(item, idx) in current.items"
          :key="item.id"
          :href="`${current.prefix}${item.id}/`"
          class="rank-row"
          :class="rowClass(idx)"
        >
          <div class="rank-badge">{{ idx + 1 }}</div>
          <div class="rank-main">
            <div class="rank-title">{{ item.title }}</div>
            <div class="rank-meta">
              <span>CV / 配音演员</span>
            </div>
          </div>
          <div class="rank-right">
            <div class="rank-num">{{ item.display }}</div>
            <div class="rank-unit">{{ unitLabel() }}</div>
            <div class="rank-meter">
              <i :style="{ width: (item.value / maxValue * 100) + '%' }"></i>
            </div>
          </div>
        </a>
      </template>

      <!-- 作者改编榜：作者卡片（点击弹窗） -->
      <template v-else-if="current.kind === 'author'">
        <button
          v-for="(item, idx) in current.items"
          :key="item.id"
          @click="openAuthorWorks(item)"
          class="rank-row"
          :class="rowClass(idx)"
          style="width:100%;text-align:left"
        >
          <div class="rank-badge">{{ idx + 1 }}</div>
          <div class="rank-main">
            <div class="rank-title">{{ item.title }}</div>
            <div class="rank-meta">
              <span>原作作者</span>
            </div>
          </div>
          <div class="rank-right">
            <div class="rank-num">{{ item.display }}</div>
            <div class="rank-unit">{{ unitLabel() }}</div>
            <div class="rank-meter">
              <i :style="{ width: (item.value / maxValue * 100) + '%' }"></i>
            </div>
          </div>
        </button>
      </template>
    </div>

    <p v-else class="text-sm text-text-muted mt-4">暂无数据。</p>

    <!-- 作者作品弹窗 -->
    <div v-if="modalAuthor" class="fixed inset-0 z-50 flex items-center justify-center p-4" @click.self="closeAuthorWorks">
      <div class="absolute inset-0 bg-black/60 backdrop-blur-sm" @click="closeAuthorWorks"></div>
      <div class="relative card" style="max-width:560px;width:100%;max-height:80vh;display:flex;flex-direction:column;padding:0">
        <div style="padding:22px 26px;border-bottom:1px solid rgba(120,100,80,.12);display:flex;align-items:center;justify-content:space-between;flex-shrink:0">
          <div style="min-width:0">
            <h3 style="margin:0;font-size:18px;font-weight:750;letter-spacing:-.02em;color:var(--color-text)">{{ modalAuthor.title }}</h3>
            <p style="margin:4px 0 0;font-size:12px;color:var(--color-text-muted)">原作作者 · 共 {{ modalAuthor.works?.length ?? 0 }} 部改编作品</p>
          </div>
          <button @click="closeAuthorWorks" style="padding:6px;border-radius:999px;background:var(--color-bg-darker);box-shadow:var(--shadow-inset);display:grid;place-items:center;color:var(--color-text-muted)">
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M6 18L18 6M6 6l12 12"/></svg>
          </button>
        </div>
        <div style="flex:1;overflow-y:auto;padding:18px 26px;display:flex;flex-direction:column;gap:8px">
          <a
            v-for="w in modalAuthor.works"
            :key="w.id"
            :href="`/dramas/${w.id}/`"
            class="rank-row"
            style="padding:10px 12px"
          >
            <div class="rank-badge" style="width:32px;height:32px;font-size:11px;background:var(--color-bg-darker);color:var(--color-text-muted)">🎙️</div>
            <div class="rank-main">
              <div class="rank-title" style="font-size:13px">{{ w.title }}</div>
              <div class="rank-meta">
                <span v-if="w.platform" class="pill" style="height:18px;font-size:10px;padding:0 8px">{{ w.platform }}</span>
                <span v-if="w.year">{{ w.year }}</span>
              </div>
            </div>
            <div class="rank-right">
              <div class="rank-num" style="font-size:13px;color:var(--color-text-muted)">{{ fmtPlay(w.play_count) }}</div>
            </div>
          </a>
        </div>
      </div>
    </div>
  </div>
</template>
