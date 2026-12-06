<template>
  <div class="home-page">
    <!-- 轮播图 -->
    <el-carousel height="360px" class="banner-carousel" indicator-position="outside">
      <el-carousel-item v-for="item in banners" :key="item.id">
        <div class="banner-item" :style="{ backgroundImage: `url(${getImageUrl(item.image)})` }">
          <div class="banner-overlay">
            <h2>{{ item.title }}</h2>
          </div>
        </div>
      </el-carousel-item>
    </el-carousel>

    <!-- 分类快捷入口 -->
    <div class="section">
      <h3 class="section-title gradient-title">宠物分类</h3>
      <div class="category-grid">
        <div v-for="cat in categories" :key="cat.id" class="category-card" @click="goPetList(cat.id)">
          <div class="cat-icon">{{ cat.name.charAt(0) }}</div>
          <span>{{ cat.name }}</span>
          <small>{{ cat.petCount || 0 }} 只</small>
        </div>
      </div>
    </div>

    <!-- 推荐宠物 -->
    <div class="section">
      <div class="flex-between">
        <h3 class="section-title gradient-title">推荐宠物</h3>
        <el-button text type="primary" @click="$router.push('/portal/pets')">查看更多 →</el-button>
      </div>
      <div class="pet-grid">
        <div v-for="pet in pets" :key="pet.id" class="pet-card" @click="$router.push(`/portal/pet/${pet.id}`)">
          <div class="pet-img">
            <img :src="getImageUrl(pet.image)" :alt="pet.name" />
            <span class="status-tag" :class="'status-' + pet.adoptionStatus">
              {{ statusText(pet.adoptionStatus) }}
            </span>
          </div>
          <div class="pet-info">
            <h4>{{ pet.name }}</h4>
            <p>{{ pet.breed }} · {{ pet.gender }} · {{ pet.age }}</p>
          </div>
        </div>
      </div>
    </div>

    <!-- 最新资讯 -->
    <div class="section">
      <div class="flex-between">
        <h3 class="section-title gradient-title">最新资讯</h3>
        <el-button text type="primary" @click="$router.push('/portal/news')">查看更多 →</el-button>
      </div>
      <div class="news-list">
        <div v-for="item in newsList" :key="item.id" class="news-item" @click="$router.push(`/portal/news/${item.id}`)">
          <img :src="getImageUrl(item.cover)" class="news-cover" />
          <div class="news-content">
            <h4>{{ item.title }}</h4>
            <p>{{ formatDateTime(item.createTime) }}</p>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, onMounted } from 'vue'
import { useRouter } from 'vue-router'
import { bannerApi, categoryApi, petApi, newsApi } from '@/api'
import { formatDateTime, getImageUrl } from '@/utils/format'

const router = useRouter()
const banners = ref([])
const categories = ref([])
const pets = ref([])
const newsList = ref([])

const statusText = (s) => ['待领养', '已领养', '审核中'][s] || '未知'

const goPetList = (categoryId) => {
  router.push({ path: '/portal/pets', query: { categoryId } })
}

onMounted(async () => {
  const [bannerRes, catRes, petRes, newsRes] = await Promise.all([
    bannerApi.list(),
    categoryApi.list(),
    petApi.page({ page: 1, size: 8, adoptionStatus: 0 }),
    newsApi.page({ page: 1, size: 4 })
  ])
  banners.value = bannerRes.data
  categories.value = catRes.data
  pets.value = petRes.data.records
  newsList.value = newsRes.data.records
})
</script>

<style scoped>
.banner-carousel {
  border-radius: 16px;
  overflow: hidden;
  margin-bottom: 40px;
}

.banner-item {
  height: 360px;
  background-size: cover;
  background-position: center;
  background-color: #667eea;
}

.banner-overlay {
  height: 100%;
  display: flex;
  align-items: center;
  justify-content: center;
  background: rgba(0, 0, 0, 0.3);
}

.banner-overlay h2 {
  color: #fff;
  font-size: 32px;
  text-shadow: 0 2px 8px rgba(0, 0, 0, 0.3);
}

.section {
  margin-bottom: 40px;
}

.section-title {
  font-size: 22px;
  margin-bottom: 20px;
}

.category-grid {
  display: grid;
  grid-template-columns: repeat(4, minmax(0, 1fr));
  gap: 16px;
}

.category-card {
  background: #fff;
  border-radius: 12px;
  padding: 24px;
  text-align: center;
  cursor: pointer;
  transition: all 0.3s;
  box-shadow: 0 4px 12px rgba(0, 0, 0, 0.06);
}

.category-card:hover {
  transform: translateY(-4px);
  box-shadow: 0 8px 24px rgba(102, 126, 234, 0.2);
}

.cat-icon {
  width: 48px;
  height: 48px;
  line-height: 48px;
  margin: 0 auto 8px;
  border-radius: 50%;
  background: linear-gradient(135deg, #667eea, #764ba2);
  color: #fff;
  font-size: 20px;
  font-weight: 700;
}

.category-card small {
  display: block;
  color: #909399;
  margin-top: 4px;
}

.pet-grid {
  display: grid;
  grid-template-columns: repeat(4, minmax(0, 1fr));
  gap: 20px;
}

.pet-card {
  background: #fff;
  border-radius: 12px;
  overflow: hidden;
  cursor: pointer;
  transition: all 0.3s;
  box-shadow: 0 4px 12px rgba(0, 0, 0, 0.06);
}

.pet-card:hover {
  transform: translateY(-4px);
  box-shadow: 0 8px 24px rgba(0, 0, 0, 0.12);
}

.pet-img {
  position: relative;
  aspect-ratio: 3 / 4;
  overflow: hidden;
  background: #eee;
}

.pet-img img {
  width: 100%;
  height: 100%;
  object-fit: cover;
}

.status-tag {
  position: absolute;
  top: 10px;
  right: 10px;
  padding: 2px 10px;
  border-radius: 12px;
  font-size: 12px;
  color: #fff;
}

.status-0 { background: #67c23a; }
.status-1 { background: #909399; }
.status-2 { background: #e6a23c; }

.pet-info {
  padding: 12px 16px;
}

.pet-info h4 {
  font-size: 16px;
  margin-bottom: 4px;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.pet-info p {
  font-size: 13px;
  color: #909399;
  display: -webkit-box;
  -webkit-line-clamp: 2;
  -webkit-box-orient: vertical;
  overflow: hidden;
  word-break: break-all;
}

.news-list {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 16px;
}

.news-item {
  display: flex;
  background: #fff;
  border-radius: 12px;
  overflow: hidden;
  cursor: pointer;
  transition: all 0.3s;
  box-shadow: 0 4px 12px rgba(0, 0, 0, 0.06);
}

.news-item:hover {
  box-shadow: 0 8px 24px rgba(0, 0, 0, 0.1);
}

.news-cover {
  flex: 0 0 160px;
  width: 160px;
  height: 100px;
  object-fit: cover;
  background: #eee;
}

.news-content {
  padding: 12px 16px;
  flex: 1;
  min-width: 0;
}

.news-content h4 {
  font-size: 15px;
  margin-bottom: 8px;
  display: -webkit-box;
  -webkit-line-clamp: 2;
  -webkit-box-orient: vertical;
  overflow: hidden;
}

.news-content p {
  font-size: 13px;
  color: #909399;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}

/* ============ 移动端（手机）适配 ============ */
@media (max-width: 768px) {
  .banner-carousel {
    border-radius: 12px;
    margin-bottom: 24px;
  }

  .banner-carousel :deep(.el-carousel__container) {
    height: 180px !important;
  }

  .banner-item {
    height: 180px;
  }

  .banner-overlay h2 {
    font-size: 20px;
    padding: 0 12px;
    text-align: center;
  }

  .section {
    margin-bottom: 26px;
  }

  .section-title {
    font-size: 18px;
    margin-bottom: 12px;
  }

  /* 分类：保持一行 4 个，但压缩内边距，避免溢出被裁 */
  .category-grid {
    gap: 8px;
  }

  .category-card {
    padding: 12px 6px;
    border-radius: 10px;
  }

  .cat-icon {
    width: 38px;
    height: 38px;
    line-height: 38px;
    font-size: 16px;
    margin-bottom: 6px;
  }

  .category-card span {
    font-size: 13px;
  }

  .category-card small {
    font-size: 11px;
  }

  /* 宠物：两列，卡片内文字不再被逐字折断 */
  .pet-grid {
    grid-template-columns: repeat(2, minmax(0, 1fr));
    gap: 12px;
  }

  .pet-img {
    aspect-ratio: 1 / 1;
  }

  .pet-info {
    padding: 8px 10px 10px;
  }

  .pet-info h4 {
    font-size: 15px;
    margin-bottom: 2px;
  }

  .pet-info p {
    font-size: 12px;
    line-height: 1.5;
  }

  .status-tag {
    top: 6px;
    right: 6px;
    padding: 1px 8px;
    font-size: 11px;
  }

  /* 资讯：单列，图片不再挤掉文字 */
  .news-list {
    grid-template-columns: minmax(0, 1fr);
    gap: 12px;
  }

  .news-cover {
    flex: 0 0 104px;
    width: 104px;
    height: 78px;
  }

  .news-content {
    padding: 8px 12px;
  }

  .news-content h4 {
    font-size: 14px;
    margin-bottom: 6px;
  }

  .news-content p {
    font-size: 12px;
  }

  .flex-between :deep(.el-button) {
    font-size: 13px;
    padding: 4px 8px;
  }
}
</style>
