<template>
  <div class="news-list-page">
    <h2 class="page-title gradient-title">资讯公告</h2>
    <div class="news-grid">
      <div v-for="item in newsList" :key="item.id" class="news-card" @click="$router.push(`/portal/news/${item.id}`)">
        <img :src="getImageUrl(item.cover)" class="news-cover" />
        <div class="news-body">
          <h3>{{ item.title }}</h3>
          <div class="news-meta">
            <span>{{ formatDateTime(item.createTime) }}</span>
            <span><el-icon><View /></el-icon> {{ item.viewCount }}</span>
          </div>
        </div>
      </div>
    </div>
    <el-empty v-if="newsList.length === 0" description="暂无资讯" />
    <div class="pagination-wrap">
      <el-pagination
        v-model:current-page="query.page"
        v-model:page-size="query.size"
        :total="total"
        layout="total, prev, pager, next"
        background
        @change="loadData"
      />
    </div>
  </div>
</template>

<script setup>
import { ref, reactive, onMounted } from 'vue'
import { newsApi } from '@/api'
import { formatDateTime, getImageUrl } from '@/utils/format'

const newsList = ref([])
const total = ref(0)
const query = reactive({ page: 1, size: 8 })

const loadData = async () => {
  const res = await newsApi.page(query)
  newsList.value = res.data.records
  total.value = res.data.total
}

onMounted(loadData)
</script>

<style scoped>
.page-title {
  font-size: 24px;
  margin-bottom: 24px;
}

.news-grid {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 20px;
  margin-bottom: 24px;
}

.news-card {
  background: #fff;
  border-radius: 12px;
  overflow: hidden;
  cursor: pointer;
  transition: all 0.3s;
  box-shadow: 0 4px 12px rgba(0, 0, 0, 0.06);
}

.news-card:hover {
  transform: translateY(-4px);
  box-shadow: 0 8px 24px rgba(0, 0, 0, 0.1);
}

.news-cover {
  width: 100%;
  height: 180px;
  object-fit: cover;
  background: #eee;
}

.news-body {
  padding: 16px;
}

.news-body h3 {
  font-size: 16px;
  margin-bottom: 10px;
}

.news-meta {
  display: flex;
  justify-content: space-between;
  font-size: 13px;
  color: #909399;
}

.pagination-wrap {
  display: flex;
  justify-content: center;
  padding: 20px 0;
}

/* ============ 移动端（手机）适配 ============ */
@media (max-width: 768px) {
  .page-title {
    font-size: 19px;
    margin-bottom: 14px;
  }

  .news-grid {
    grid-template-columns: minmax(0, 1fr);
    gap: 12px;
  }

  .news-cover {
    height: 150px;
  }

  .news-body {
    padding: 10px 12px;
  }

  .news-body h3 {
    font-size: 15px;
    margin-bottom: 8px;
    display: -webkit-box;
    -webkit-line-clamp: 2;
    -webkit-box-orient: vertical;
    overflow: hidden;
  }

  .pagination-wrap :deep(.el-pagination__total),
  .pagination-wrap :deep(.el-pagination__sizes) {
    display: none;
  }

  .pagination-wrap :deep(.el-pager li) {
    min-width: 26px;
    padding: 0 4px;
    font-size: 13px;
  }
}
</style>
