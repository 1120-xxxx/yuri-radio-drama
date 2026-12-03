<script setup lang="ts">
import { ref, onMounted, onUnmounted } from 'vue';
import {
  getRatingForDrama,
  submitRating,
  hasLocallyRated,
  getDeviceFingerprint,
  type RatingComment,
  type RatingSummary,
} from '../lib/ratings';
import { getBrowserClient } from '../lib/supabase';

const props = defineProps<{
  dramaId: string;
  dramaTitle?: string;
  fallbackAvg?: number;
  fallbackCount?: number;
}>();

const score = ref<number>(5);
const comment = ref('');
const submitting = ref(false);
const message = ref('');
const summary = ref<RatingSummary>({ avg: 0, count: 0 });
const comments = ref<RatingComment[]>([]);
const alreadyRated = ref(false);
const backendConnected = ref(true);

function setScore(v: number) { if (!alreadyRated.value) score.value = v; }

async function refresh() {
  const data = await getRatingForDrama(props.dramaId, {
    fallbackAvg: props.fallbackAvg,
    fallbackCount: props.fallbackCount,
  });
  summary.value = data.summary;
  comments.value = data.comments;
  backendConnected.value = data.backendConnected;
  alreadyRated.value = hasLocallyRated(props.dramaId);
}

function optimisticUpdate(submittedScore: number, submittedComment: string) {
  const newComment: RatingComment = {
    id: 'local_' + Date.now(),
    score: submittedScore,
    comment: submittedComment,
    created_at: new Date().toISOString(),
  };
  comments.value = [newComment, ...comments.value];
  const totalCount = summary.value.count + 1;
  const totalScore = summary.value.avg * summary.value.count + submittedScore;
  summary.value = {
    avg: totalScore / totalCount,
    count: totalCount,
  };
}

async function handleSubmit() {
  if (submitting.value) return;
  if (alreadyRated.value) { message.value = '您已评分过该剧集'; return; }
  submitting.value = true;
  message.value = '';
  try {
    const res = await submitRating({
      dramaId: props.dramaId,
      score: score.value,
      comment: comment.value.trim(),
      deviceFingerprint: getDeviceFingerprint(),
    });
    message.value = res.message;
    if (res.ok) {
      optimisticUpdate(score.value, comment.value.trim());
      comment.value = '';
      alreadyRated.value = true;
      setTimeout(refresh, 800);
    }
  } finally {
    submitting.value = false;
  }
}

let channel: any = null;
function subscribeRealtime() {
  const sb = getBrowserClient();
  if (!sb) return;
  channel = sb
    .channel(`drama_${props.dramaId}_ratings`)
    .on(
      'postgres_changes',
      {
        event: 'INSERT',
        schema: 'public',
        table: 'ratings',
        filter: `drama_id=eq.${props.dramaId}`,
      },
      () => {
        setTimeout(refresh, 500);
      }
    )
    .subscribe();
}

onMounted(() => {
  refresh();
  subscribeRealtime();
});

onUnmounted(() => {
  if (channel) {
    const sb = getBrowserClient();
    sb?.removeChannel(channel);
  }
});
</script>

<template>
  <section class="card">
    <div class="card-head">
      <div>
        <h3 class="card-title">匿名评分与短评</h3>
        <p class="card-sub">您的评分将帮助更多同好发现好剧</p>
      </div>
      <span v-if="alreadyRated" class="pill accent">已评分 ✓</span>
    </div>

    <div v-if="!backendConnected" style="padding:12px 16px;border-radius:14px;background:rgba(230,162,60,.1);border:1px solid rgba(230,162,60,.3);font-size:13px;color:#9A6D24;margin-bottom:18px">
      评分服务未连接，评分将无法保存。请稍后再试。
    </div>

    <div class="rating-panel">
      <!-- 左侧：评分展示 -->
      <div>
        <div class="rating-big" style="display:flex;align-items:baseline;gap:10px">
          <b style="font-size:52px;font-weight:800;letter-spacing:-.05em;line-height:1;font-variant-numeric:tabular-nums;color:#C4491F">{{ summary.avg ? summary.avg.toFixed(2) : '--' }}</b>
          <span style="color:var(--color-text-muted);font-size:12px">分 / 5.00</span>
        </div>
        <div style="font-size:11.5px;color:var(--color-text-muted);margin-top:8px">共 {{ summary.count }} 条评分</div>

        <div class="stars" style="display:flex;gap:4px;margin:16px 0 10px">
          <button v-for="i in 5" :key="i" type="button" @click="setScore(i)" :disabled="alreadyRated || submitting" style="border:0;background:none;padding:0;cursor:pointer" :aria-label="`打 ${i} 星`">
            <svg width="24" height="24" viewBox="0 0 24 24" :style="i <= score ? 'color:var(--color-brand);filter:drop-shadow(0 3px 6px rgba(245,116,60,.45))' : 'color:var(--color-bg-darker);filter:none'">
              <path d="M12 2l3.09 6.26L22 9.27l-5 4.87L18.18 22 12 18.56 5.82 22 7 14.14 2 9.27l6.91-1.01L12 2z" fill="currentColor"/>
            </svg>
          </button>
          <span style="font-size:13px;color:var(--color-text-muted);margin-left:8px;align-self:center">{{ score }} 星</span>
        </div>
      </div>

      <!-- 右侧：评分表单 -->
      <div class="rating-form">
        <textarea
          v-model="comment"
          :disabled="alreadyRated || submitting"
          rows="3"
          maxlength="200"
          placeholder="写下你的感受（可选，最多 200 字）"
          style="width:100%;border-radius:18px;border:0;background:var(--color-bg-darker);box-shadow:var(--shadow-inset);padding:14px 18px;outline:none;font-size:13px;color:var(--color-text);font-family:inherit;resize:vertical;transition:box-shadow .2s"
        />
        <div style="display:flex;align-items:center;justify-content:space-between;gap:10px">
          <div style="font-size:11px;color:var(--color-text-faint)">{{ comment.length }} / 200</div>
          <button
            type="button"
            @click="handleSubmit"
            :disabled="alreadyRated || submitting"
            class="btn-primary"
            style="height:44px;padding:0 28px;border-radius:999px;border:0;font-size:13px;font-weight:600;cursor:pointer"
            :class="{ 'btn-primary': !alreadyRated, '': alreadyRated }"
          >
            {{ submitting ? '提交中…' : alreadyRated ? '已评分' : '提交评分' }}
          </button>
        </div>
        <div v-if="message" style="font-size:13px;margin-top:8px;color:var(--color-brand)">{{ message }}</div>
      </div>
    </div>

    <!-- 评论列表 -->
    <div v-if="comments.length" style="margin-top:28px;padding-top:20px;border-top:1px solid rgba(120,100,80,.10)">
      <h4 style="margin:0 0 14px;font-size:13px;font-weight:600;color:var(--color-text-soft)">最新评论</h4>
      <div style="display:flex;flex-direction:column;gap:6px">
        <div v-for="c in comments.slice(0, 20)" :key="c.id" class="rank-row" style="padding:14px 16px;display:flex;flex-direction:column;gap:6px">
          <div style="display:flex;align-items:center;gap:8px">
            <span style="color:var(--color-brand);font-size:13px;font-weight:500">
              {{ '★'.repeat(c.score) }}<span style="color:var(--color-text-faint)">{{ '★'.repeat(5 - c.score) }}</span>
            </span>
            <span style="font-size:11px;color:var(--color-text-faint);margin-left:auto">{{ new Date(c.created_at).toLocaleString() }}</span>
          </div>
          <div v-if="c.comment" style="font-size:13px;color:var(--color-text-soft);line-height:1.7">{{ c.comment }}</div>
          <div v-else style="font-size:13px;color:var(--color-text-faint);font-style:italic">（未留评论）</div>
        </div>
      </div>
    </div>
    <div v-else style="text-align:center;padding:40px;border-radius:20px;border:1px dashed var(--color-border-soft);margin-top:24px;font-size:13px;color:var(--color-text-muted)">
      暂无评分，快来留下第一条吧 ✨
    </div>
  </section>
</template>

<style scoped>
  .rating-panel {
    display: grid;
    grid-template-columns: 1fr 1fr;
    gap: 28px;
    align-items: center;
  }
  .btn-primary {
    background: linear-gradient(120deg, var(--color-brand-soft) 0%, var(--color-brand) 45%, #E85A28 100%);
    color: #fff;
    box-shadow: 0 14px 30px -12px rgba(245,116,60,.85), 0 0 22px rgba(245,116,60,.22);
    transition: transform .22s, box-shadow .22s;
  }
  .btn-primary:hover:not(:disabled) {
    transform: translateY(-1px);
    box-shadow: 0 20px 36px -14px rgba(245,116,60,.95), 0 0 26px rgba(245,116,60,.3);
  }
  .btn-primary:disabled {
    background: var(--color-bg-darker);
    color: var(--color-text-muted);
    box-shadow: var(--shadow-inset);
    cursor: not-allowed;
  }
  @media (max-width: 760px) {
    .rating-panel { grid-template-columns: 1fr; gap: 20px; }
  }
</style>
