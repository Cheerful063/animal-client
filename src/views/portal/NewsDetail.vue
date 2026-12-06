<template>
  <div class="news-detail-page card-box" v-if="news">
    <h1>{{ news.title }}</h1>
    <div class="meta">
      <span>发布时间：{{ formatDateTime(news.createTime) }}</span>
      <span>浏览量：{{ news.viewCount }}</span>
    </div>
    <img v-if="news.cover" :src="getImageUrl(news.cover)" class="cover" />
    <div class="content" v-html="formatContent(news.content)"></div>
    <el-button style="margin-top: 20px" @click="$router.back()">返回列表</el-button>
  </div>
</template>

<script setup>
import { ref, onMounted } from 'vue'
import { useRoute } from 'vue-router'
import { newsApi } from '@/api'
import { formatDateTime, getImageUrl } from '@/utils/format'

const route = useRoute()
const news = ref(null)

const formatContent = (content) => {
  if (!content) return ''
  return content.replace(/\n/g, '<br/>')
}

onMounted(async () => {
  const res = await newsApi.detail(route.params.id)
  news.value = res.data
})
</script>

<style scoped>
.news-detail-page {
  max-width: 800px;
  margin: 0 auto;
}

h1 {
  font-size: 28px;
  margin-bottom: 12px;
}

.meta {
  display: flex;
  gap: 24px;
  color: #909399;
  font-size: 14px;
  margin-bottom: 24px;
  padding-bottom: 16px;
  border-bottom: 1px solid #eee;
}

.cover {
  width: 100%;
  max-height: 400px;
  object-fit: cover;
  border-radius: 8px;
  margin-bottom: 24px;
}

.content {
  line-height: 2;
  font-size: 16px;
  color: #303133;
  word-break: break-word;
}

/* ============ 移动端（手机）适配 ============ */
@media (max-width: 768px) {
  .news-detail-page {
    padding: 14px;
  }

  h1 {
    font-size: 20px;
    line-height: 1.5;
    margin-bottom: 10px;
  }

  .meta {
    flex-wrap: wrap;
    gap: 6px 16px;
    font-size: 12px;
    margin-bottom: 14px;
    padding-bottom: 12px;
  }

  .cover {
    max-height: 220px;
    margin-bottom: 16px;
  }

  .content {
    font-size: 15px;
    line-height: 1.9;
  }
}
</style>
