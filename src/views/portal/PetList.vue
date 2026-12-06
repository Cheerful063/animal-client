<template>
  <div class="pet-list-page">
    <div class="search-bar card-box">
      <el-form :inline="true" :model="query">
        <el-form-item label="名称">
          <el-input v-model="query.name" placeholder="搜索宠物名称" clearable />
        </el-form-item>
        <el-form-item label="分类">
          <el-select v-model="query.categoryId" placeholder="全部分类" clearable style="width: 140px">
            <el-option v-for="cat in categories" :key="cat.id" :label="cat.name" :value="cat.id" />
          </el-select>
        </el-form-item>
        <el-form-item label="状态">
          <el-select v-model="query.adoptionStatus" placeholder="全部状态" clearable style="width: 140px">
            <el-option label="待领养" :value="0" />
            <el-option label="已领养" :value="1" />
            <el-option label="审核中" :value="2" />
          </el-select>
        </el-form-item>
        <el-form-item>
          <el-button type="primary" @click="loadData">搜索</el-button>
          <el-button @click="resetQuery">重置</el-button>
        </el-form-item>
      </el-form>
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
          <p class="meta">{{ pet.categoryName }} · {{ pet.breed }}</p>
          <p class="meta">{{ pet.gender }} · {{ pet.age }}</p>
          <div class="pet-footer">
            <span><el-icon><View /></el-icon> {{ pet.viewCount }}</span>
          </div>
        </div>
      </div>
    </div>

    <el-empty v-if="pets.length === 0" description="暂无宠物" />

    <div class="pagination-wrap">
      <el-pagination
        v-model:current-page="query.page"
        v-model:page-size="query.size"
        :total="total"
        :page-sizes="[8, 12, 24]"
        layout="total, sizes, prev, pager, next"
        background
        @change="loadData"
      />
    </div>
  </div>
</template>

<script setup>
import { ref, reactive, onMounted } from 'vue'
import { useRoute } from 'vue-router'
import { petApi, categoryApi } from '@/api'
import { getImageUrl } from '@/utils/format'

const route = useRoute()
const categories = ref([])
const pets = ref([])
const total = ref(0)

const query = reactive({
  page: 1,
  size: 12,
  name: '',
  categoryId: route.query.categoryId ? Number(route.query.categoryId) : null,
  adoptionStatus: null
})

const statusText = (s) => ['待领养', '已领养', '审核中'][s] || '未知'

const loadData = async () => {
  const res = await petApi.page(query)
  pets.value = res.data.records
  total.value = res.data.total
}

const resetQuery = () => {
  query.name = ''
  query.categoryId = null
  query.adoptionStatus = null
  query.page = 1
  loadData()
}

onMounted(async () => {
  const catRes = await categoryApi.list()
  categories.value = catRes.data
  loadData()
})
</script>

<style scoped>
.search-bar {
  margin-bottom: 24px;
}

.pet-grid {
  display: grid;
  grid-template-columns: repeat(4, minmax(0, 1fr));
  gap: 20px;
  margin-bottom: 24px;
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
  padding: 14px 16px;
}

.pet-info h4 {
  font-size: 16px;
  margin-bottom: 6px;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.meta {
  font-size: 13px;
  color: #909399;
  margin-bottom: 2px;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.pet-footer {
  margin-top: 8px;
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
  .search-bar {
    padding: 12px;
    margin-bottom: 14px;
  }

  .search-bar :deep(.el-form-item) {
    display: flex;
    width: 100%;
    margin: 0 0 10px;
  }

  .search-bar :deep(.el-form-item__content) {
    flex: 1;
    min-width: 0;
  }

  .search-bar :deep(.el-input),
  .search-bar :deep(.el-select) {
    width: 100% !important;
  }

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
    margin-bottom: 4px;
  }

  .meta {
    font-size: 12px;
  }

  .status-tag {
    top: 6px;
    right: 6px;
    padding: 1px 8px;
    font-size: 11px;
  }

  .pagination-wrap {
    padding: 10px 0;
  }

  .pagination-wrap :deep(.el-pagination__total),
  .pagination-wrap :deep(.el-pagination__sizes) {
    display: none;
  }

  .pagination-wrap :deep(.el-pagination .el-select) {
    display: none;
  }

  .pagination-wrap :deep(.el-pager li) {
    min-width: 26px;
    padding: 0 4px;
    font-size: 13px;
  }
}
</style>
