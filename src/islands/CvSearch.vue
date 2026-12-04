<script setup lang="ts">
import { ref, computed } from 'vue';

interface Cv {
  id: string;
  name: string;
  avatar_url?: string;
  bio?: string;
}

const props = defineProps<{
  cvs: Cv[];
}>();

const query = ref('');

const results = computed(() => {
  const q = query.value.trim().toLowerCase();
  if (!q) return [];
  return props.cvs
    .filter((cv) => cv.name.toLowerCase().includes(q))
    .slice(0, 12);
});
</script>

<template>
  <div>
    <div class="search-pill">
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="11" cy="11" r="8"/><path d="m21 21-4.3-4.3"/></svg>
      <input v-model="query" type="text" placeholder="输入 CV 名字进行模糊搜索..." />
      <button v-if="query" class="icon-btn accent" @click="query = ''" title="清除">
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M18 6 6 18M6 6l12 12"/></svg>
      </button>
    </div>

    <!-- 搜索结果 -->
    <div v-if="results.length" class="cv-grid" style="margin-bottom:22px">
      <a v-for="cv in results" :key="cv.id" :href="`/cvs/${cv.id}/`" class="cv-card">
        <div class="cv-avatar">
          <img v-if="cv.avatar_url" :src="cv.avatar_url" :alt="cv.name" loading="lazy" referrerpolicy="no-referrer"
               @error="e => ((e.target as HTMLImageElement).style.display = 'none')"
               style="width:100%;height:100%;object-fit:cover;border-radius:999px" />
          <span v-else class="cv-avatar-fallback">{{ cv.name.slice(0, 1) }}</span>
        </div>
        <div class="cv-name">{{ cv.name }}</div>
        <div v-if="cv.bio" class="cv-sub">{{ cv.bio.slice(0, 24) }}{{ cv.bio.length > 24 ? '…' : '' }}</div>
      </a>
    </div>

    <p v-else-if="query.trim()" style="text-align:center;padding:32px;font-size:13px;color:var(--color-text-muted);border-radius:20px;background:var(--color-bg-card);box-shadow:var(--shadow-card)">
      未找到匹配的 CV，请尝试其他关键词。
    </p>
  </div>
</template>

<style scoped>
  .cv-grid {
    display: grid;
    grid-template-columns: repeat(4, 1fr);
    gap: 16px;
  }
  @media (max-width: 1180px) {
    .cv-grid { grid-template-columns: repeat(3, 1fr); }
  }
  @media (max-width: 860px) {
    .cv-grid { grid-template-columns: repeat(2, 1fr); }
  }
</style>
