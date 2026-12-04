<script setup lang="ts">
import { ref, computed, onMounted, onBeforeUnmount } from 'vue';

interface DramaSummary {
  id: string;
  title: string;
  platform: string;
  year: number;
  play_count: number;
  rating_avg: number;
  rating_count: number;
  tags?: string[];
  cover_url?: string;
  is_completed?: boolean;
}

const props = defineProps<{ dramas?: DramaSummary[] }>();

const q = ref('');
const selectedPlatforms = ref<string[]>([]);
const selectedYears = ref<string[]>([]);
const selectedTags = ref<string[]>([]);
const sort = ref<'play' | 'rating'>('play');

const platformDropdownOpen = ref(false);
const yearDropdownOpen = ref(false);
const sortDropdownOpen = ref(false);

const safe = computed(() => (Array.isArray(props.dramas) ? props.dramas : []));

const allPlatforms = computed(() => Array.from(new Set(safe.value.map((d) => d.platform))));
const allYears = computed(() => Array.from(new Set(safe.value.map((d) => String(d.year)))).sort((a, b) => Number(b) - Number(a)));
const allTags = computed(() => {
  const counts = new Map<string, number>();
  for (const d of safe.value) {
    if (d.tags) for (const t of d.tags) counts.set(t, (counts.get(t) ?? 0) + 1);
  }
  return Array.from(counts.entries())
    .filter(([, c]) => c >= 2)
    .sort((a, b) => b[1] - a[1])
    .slice(0, 25)
    .map(([t]) => t);
});

const filtered = computed(() => {
  const kw = q.value.trim().toLowerCase();
  let list = safe.value.filter((d) => {
    const matchKw = !kw || d.title.toLowerCase().includes(kw) || d.platform.toLowerCase().includes(kw);
    const matchP = selectedPlatforms.value.length === 0 || selectedPlatforms.value.includes(d.platform);
    const matchY = selectedYears.value.length === 0 || selectedYears.value.includes(String(d.year));
    const matchT = selectedTags.value.length === 0 || (d.tags && selectedTags.value.every((t) => d.tags!.includes(t)));
    return matchKw && matchP && matchY && matchT;
  });
  list = list.slice().sort((a, b) => sort.value === 'play' ? b.play_count - a.play_count : b.rating_avg - a.rating_avg);
  return list;
});

function fmt(n: number) {
  return n >= 10000 ? `${(n / 10000).toFixed(1)} 万` : String(n);
}

function togglePlatform(p: string) {
  const i = selectedPlatforms.value.indexOf(p);
  if (i >= 0) selectedPlatforms.value.splice(i, 1);
  else selectedPlatforms.value.push(p);
}
function toggleYear(y: string) {
  const i = selectedYears.value.indexOf(y);
  if (i >= 0) selectedYears.value.splice(i, 1);
  else selectedYears.value.push(y);
}
function toggleTag(t: string) {
  const i = selectedTags.value.indexOf(t);
  if (i >= 0) selectedTags.value.splice(i, 1);
  else selectedTags.value.push(t);
}
function clearAll() {
  selectedPlatforms.value = [];
  selectedYears.value = [];
  selectedTags.value = [];
  q.value = '';
}

function closeDropdowns(e: Event) {
  const target = e.target as HTMLElement;
  if (!target.closest('[data-dropdown]')) {
    platformDropdownOpen.value = false;
    yearDropdownOpen.value = false;
    sortDropdownOpen.value = false;
  }
}

onMounted(() => document.addEventListener('click', closeDropdowns));
onBeforeUnmount(() => document.removeEventListener('click', closeDropdowns));

const platformLabel = computed(() =>
  selectedPlatforms.value.length ? `${selectedPlatforms.value.length} 个平台` : '平台'
);
const yearLabel = computed(() =>
  selectedYears.value.length ? `${selectedYears.value.length} 个年份` : '年份'
);
</script>

<template>
  <!-- 搜索栏 -->
  <div class="search-pill">
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="11" cy="11" r="8"/><path d="m21 21-4.3-4.3"/></svg>
    <input v-model="q" placeholder="搜索剧名、平台或关键词…" />
    <button class="icon-btn accent" @click="clearAll" title="清除筛选" v-if="q || selectedPlatforms.length || selectedYears.length || selectedTags.length">
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M18 6 6 18M6 6l12 12"/></svg>
    </button>
    <button class="icon-btn accent" title="搜索" v-else>
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M21 11.5a8.38 8.38 0 0 1-.9 3.8 8.5 8.5 0 0 1-7.6 4.7 8.38 8.38 0 0 1-3.8-.9L3 21l1.9-5.7a8.38 8.38 0 0 1-.9-3.8 8.5 8.5 0 0 1 4.7-7.6 8.38 8.38 0 0 1 3.8-.9h.5a8.48 8.48 0 0 1 8 8v.5z"/></svg>
    </button>
  </div>

  <!-- 筛选按钮 -->
  <div class="filter-bar">
    <div class="relative" data-dropdown>
      <button class="filter-btn" :class="{ on: platformDropdownOpen || selectedPlatforms.length > 0 }" @click.stop="platformDropdownOpen = !platformDropdownOpen; yearDropdownOpen = false; sortDropdownOpen = false">
        <span>{{ platformLabel }}</span>
        <span class="dot" v-if="selectedPlatforms.length">{{ selectedPlatforms.length }}</span>
      </button>
      <div v-if="platformDropdownOpen" style="position:absolute;top:100%;left:0;margin-top:8px;width:192px;padding:8px;border-radius:20px;background:var(--color-bg-darker);box-shadow:var(--shadow-card);z-index:30">
        <button v-for="p in allPlatforms" :key="p" @click.stop="togglePlatform(p)" class="rank-row" style="padding:8px 12px;border-radius:12px;display:flex;align-items:center;justify-content:space-between;cursor:pointer;width:100%;background:transparent;border:0;font-size:13px;color:var(--color-text-soft)">
          <span>{{ p }}</span>
          <span v-if="selectedPlatforms.includes(p)" style="color:var(--color-brand);font-weight:700">✓</span>
        </button>
      </div>
    </div>

    <div class="relative" data-dropdown>
      <button class="filter-btn" :class="{ on: yearDropdownOpen || selectedYears.length > 0 }" @click.stop="yearDropdownOpen = !yearDropdownOpen; platformDropdownOpen = false; sortDropdownOpen = false">
        <span>{{ yearLabel }}</span>
        <span class="dot" v-if="selectedYears.length">{{ selectedYears.length }}</span>
      </button>
      <div v-if="yearDropdownOpen" style="position:absolute;top:100%;left:0;margin-top:8px;width:144px;padding:8px;border-radius:20px;background:var(--color-bg-darker);box-shadow:var(--shadow-card);z-index:30">
        <button v-for="y in allYears" :key="y" @click.stop="toggleYear(y)" class="rank-row" style="padding:8px 12px;border-radius:12px;display:flex;align-items:center;justify-content:space-between;cursor:pointer;width:100%;background:transparent;border:0;font-size:13px;color:var(--color-text-soft)">
          <span>{{ y }}</span>
          <span v-if="selectedYears.includes(y)" style="color:var(--color-brand);font-weight:700">✓</span>
        </button>
      </div>
    </div>

    <div class="relative" data-dropdown>
      <button class="filter-btn" :class="{ on: sortDropdownOpen }" @click.stop="sortDropdownOpen = !sortDropdownOpen; platformDropdownOpen = false; yearDropdownOpen = false">
        <span>{{ sort === 'play' ? '按播放量' : '按评分' }}</span>
        <span class="dot">↕</span>
      </button>
      <div v-if="sortDropdownOpen" style="position:absolute;top:100%;left:0;margin-top:8px;width:144px;padding:8px;border-radius:20px;background:var(--color-bg-darker);box-shadow:var(--shadow-card);z-index:30">
        <button v-for="opt in [{ key: 'play', label: '按播放量' }, { key: 'rating', label: '按评分' }]" :key="opt.key" @click.stop="sort = opt.key as any; sortDropdownOpen = false" class="rank-row" style="padding:8px 12px;border-radius:12px;display:flex;align-items:center;justify-content:space-between;cursor:pointer;width:100%;background:transparent;border:0;font-size:13px;color:var(--color-text-soft)">
          <span>{{ opt.label }}</span>
          <span v-if="sort === opt.key" style="color:var(--color-brand);font-weight:700">✓</span>
        </button>
      </div>
    </div>

    <div class="filter-count">
      共 <b>{{ filtered.length }}</b> 部
    </div>
  </div>

  <!-- 标签云 -->
  <div v-if="allTags.length > 0" class="tag-cloud">
    <button v-for="t in allTags" :key="t" @click="toggleTag(t)" class="tag" :class="{ on: selectedTags.includes(t) }"># {{ t }}</button>
  </div>

  <!-- 已选筛选条件摘要 -->
  <div v-if="selectedPlatforms.length || selectedYears.length || selectedTags.length" style="display:flex;flex-wrap:wrap;gap:8px;margin-bottom:16px">
    <span style="font-size:12px;color:var(--color-text-muted);align-self:center">已选：</span>
    <button v-for="p in selectedPlatforms" :key="'p-' + p" @click="togglePlatform(p)" class="pill accent" style="cursor:pointer">📻 {{ p }} ×</button>
    <button v-for="y in selectedYears" :key="'y-' + y" @click="toggleYear(y)" class="pill accent" style="cursor:pointer">📅 {{ y }} ×</button>
    <button v-for="t in selectedTags" :key="'t-' + t" @click="toggleTag(t)" class="pill accent" style="cursor:pointer"># {{ t }} ×</button>
  </div>

  <!-- 剧集卡片网格 -->
  <div v-if="filtered.length" class="drama-grid">
    <a v-for="d in filtered" :key="d.id" :href="`/dramas/${d.id}/`" class="drama-card card" style="padding:14px">
      <div class="cover" :style="{ backgroundImage: d.cover_url ? `url(${d.cover_url})` : undefined, '--c1': '#FCE6D6', '--c2': '#E9B394' }" :data-mark="d.is_completed ? '完结' : '连载'">
        <img v-if="d.cover_url" :src="d.cover_url" :alt="d.title" loading="lazy" referrerpolicy="no-referrer" class="art" style="object-fit:cover;width:100%;height:100%;border-radius:16px" />
        <div v-else class="art" style="display:grid;place-items:center;font-size:28px;opacity:.5">🎙️</div>
      </div>
      <div class="drama-body" style="flex:1;min-width:0;display:flex;flex-direction:column">
        <div class="drama-title" style="font-size:13.5px;font-weight:650;letter-spacing:-.01em;overflow:hidden;text-overflow:ellipsis;white-space:nowrap">{{ d.title }}</div>
        <div style="display:flex;flex-wrap:wrap;gap:6px;margin-top:8px">
          <span class="pill" style="height:20px;font-size:10px;padding:0 8px">{{ d.platform }}</span>
          <span style="font-size:10.5px;color:var(--color-text-muted);align-self:center">{{ d.year }}</span>
          <span v-if="d.is_completed" class="pill accent" style="height:20px;font-size:10px">已完结</span>
        </div>
        <div v-if="d.tags && d.tags.length" style="display:flex;flex-wrap:wrap;gap:5px;margin-top:8px">
          <span v-for="t in d.tags.slice(0, 3)" :key="t" style="font-size:10px;color:#9A6E84;background:rgba(244,230,239,.9);border-radius:6px;padding:2px 6px">{{ t }}</span>
        </div>
        <div style="margin-top:auto;display:flex;align-items:center;justify-content:space-between;padding-top:10px;border-top:1px solid rgba(120,100,80,.10)">
          <span class="score" style="display:inline-flex;align-items:center;gap:6px;font-size:12.5px;font-weight:700;color:#C4491F;font-variant-numeric:tabular-nums">
            <i style="width:6px;height:6px;border-radius:50%;background:var(--color-brand);box-shadow:0 0 8px rgba(245,116,60,.8)"></i>
            {{ d.rating_avg.toFixed(2) }}
          </span>
          <span style="font-size:11px;color:var(--color-text-muted);font-variant-numeric:tabular-nums">{{ fmt(d.play_count) }} 次</span>
        </div>
      </div>
    </a>
  </div>
  <div v-else style="text-align:center;padding:64px 16px;border-radius:26px;background:var(--color-bg-card);box-shadow:var(--shadow-card)">
    <div style="font-size:48px;opacity:.35;margin-bottom:12px">🔍</div>
    <div style="font-weight:600;color:var(--color-text-soft);margin-bottom:6px">暂无匹配的剧集</div>
    <div style="font-size:13px;color:var(--color-text-muted)">试试调整搜索关键词或筛选条件</div>
  </div>
</template>

<style scoped>
  .drama-grid { display: grid; grid-template-columns: repeat(3, 1fr); gap: 18px; }
  @media (max-width: 1180px) {
    .drama-grid { grid-template-columns: repeat(2, 1fr); }
  }
  @media (max-width: 600px) {
    .drama-grid { grid-template-columns: 1fr; }
  }
</style>
