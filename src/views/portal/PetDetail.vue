<template>
  <div class="pet-detail-page" v-if="pet">
    <div class="detail-main card-box">
      <div class="detail-left">
        <img :src="getImageUrl(pet.image)" class="pet-image" />
      </div>
      <div class="detail-right">
        <div class="title-row">
          <h2>{{ pet.name }}</h2>
          <el-tag :type="statusType(pet.adoptionStatus)">{{ statusText(pet.adoptionStatus) }}</el-tag>
        </div>
        <div class="info-list">
          <p><label>分类：</label>{{ pet.categoryName }}</p>
          <p><label>品种：</label>{{ pet.breed }}</p>
          <p><label>性别：</label>{{ pet.gender }}</p>
          <p><label>年龄：</label>{{ pet.age }}</p>
          <p><label>健康：</label>{{ pet.healthStatus }}</p>
          <p><label>浏览：</label>{{ pet.viewCount }} 次</p>
        </div>
        <div class="desc">{{ pet.description }}</div>
        <div class="action-row">
          <el-button
            v-if="userStore.isLoggedIn()"
            :type="pet.favorited ? 'warning' : 'default'"
            :icon="pet.favorited ? 'StarFilled' : 'Star'"
            @click="handleFavorite"
          >
            {{ pet.favorited ? '已收藏' : '收藏' }}
          </el-button>
          <el-button
            v-if="pet.adoptionStatus === 0"
            type="primary"
            size="large"
            @click="showAdoptDialog = true"
          >
            申请领养
          </el-button>
        </div>
      </div>
    </div>

    <!-- 评论区 -->
    <div class="comment-section card-box">
      <h3>评论区 ({{ comments.length }})</h3>
      <div v-if="userStore.isLoggedIn()" class="comment-input">
        <el-input v-model="commentContent" type="textarea" :rows="3" placeholder="写下你的留言..." />
        <el-button type="primary" style="margin-top: 10px" @click="submitComment">发表评论</el-button>
      </div>
      <div v-else class="login-tip">
        <router-link to="/login">登录</router-link> 后参与评论
      </div>
      <div class="comment-list">
        <div v-for="c in comments" :key="c.id" class="comment-item">
          <el-avatar :size="40" :src="getImageUrl(c.avatar)">{{ c.nickname?.charAt(0) }}</el-avatar>
          <div class="comment-body">
            <div class="comment-header">
              <span class="nickname">{{ c.nickname }}</span>
              <span class="time">{{ formatDateTime(c.createTime) }}</span>
            </div>
            <p>{{ c.content }}</p>
          </div>
        </div>
        <el-empty v-if="comments.length === 0" description="暂无评论" />
      </div>
    </div>

    <!-- 领养申请弹窗 -->
    <el-dialog v-model="showAdoptDialog" title="申请领养" width="500px">
      <el-form :model="adoptForm" label-width="80px">
        <el-form-item label="申请理由">
          <el-input v-model="adoptForm.reason" type="textarea" :rows="4" placeholder="请描述您的领养理由和家庭情况" />
        </el-form-item>
        <el-form-item label="联系方式">
          <el-input v-model="adoptForm.contact" placeholder="手机号或其他联系方式" />
        </el-form-item>
      </el-form>
      <template #footer>
        <el-button @click="showAdoptDialog = false">取消</el-button>
        <el-button type="primary" @click="submitAdoption">提交申请</el-button>
      </template>
    </el-dialog>
  </div>
</template>

<script setup>
import { ref, reactive, onMounted } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { ElMessage } from 'element-plus'
import { petApi, commentApi, favoriteApi, adoptionApi } from '@/api'
import { useUserStore } from '@/stores/user'
import { formatDateTime, getImageUrl } from '@/utils/format'

const route = useRoute()
const router = useRouter()
const userStore = useUserStore()
const pet = ref(null)
const comments = ref([])
const commentContent = ref('')
const showAdoptDialog = ref(false)

const adoptForm = reactive({
  reason: '',
  contact: ''
})

const statusText = (s) => ['待领养', '已领养', '审核中'][s] || '未知'
const statusType = (s) => ['success', 'info', 'warning'][s] || 'info'

const loadPet = async () => {
  const res = await petApi.detail(route.params.id)
  pet.value = res.data
}

const loadComments = async () => {
  const res = await commentApi.list(route.params.id)
  comments.value = res.data
}

const handleFavorite = async () => {
  const res = await favoriteApi.toggle(route.params.id)
  pet.value.favorited = res.data.favorited
  ElMessage.success(res.data.favorited ? '收藏成功' : '已取消收藏')
}

const submitComment = async () => {
  if (!commentContent.value.trim()) {
    ElMessage.warning('请输入评论内容')
    return
  }
  await commentApi.add({ petId: Number(route.params.id), content: commentContent.value })
  commentContent.value = ''
  ElMessage.success('评论成功')
  loadComments()
}

const submitAdoption = async () => {
  if (!userStore.isLoggedIn()) {
    router.push('/login')
    return
  }
  if (!adoptForm.reason || !adoptForm.contact) {
    ElMessage.warning('请填写完整信息')
    return
  }
  await adoptionApi.submit({
    petId: Number(route.params.id),
    reason: adoptForm.reason,
    contact: adoptForm.contact
  })
  ElMessage.success('申请已提交，请等待审核')
  showAdoptDialog.value = false
  loadPet()
}

onMounted(() => {
  loadPet()
  loadComments()
})
</script>

<style scoped>
.detail-main {
  display: flex;
  gap: 32px;
  margin-bottom: 24px;
}

.detail-left {
  flex: 0 0 300px;
}

.pet-image {
  width: 100%;
  aspect-ratio: 3 / 4;
  object-fit: cover;
  border-radius: 12px;
  background: #eee;
  display: block;
}

.detail-right {
  flex: 1;
}

.title-row {
  display: flex;
  align-items: center;
  gap: 12px;
  margin-bottom: 20px;
}

.title-row h2 {
  font-size: 28px;
}

.info-list p {
  margin-bottom: 8px;
  font-size: 15px;
}

.info-list label {
  color: #909399;
  width: 60px;
  display: inline-block;
}

.desc {
  margin: 20px 0;
  padding: 16px;
  background: #f5f7fa;
  border-radius: 8px;
  line-height: 1.8;
  color: #606266;
}

.action-row {
  display: flex;
  gap: 12px;
}

.comment-section h3 {
  margin-bottom: 16px;
}

.comment-input {
  margin-bottom: 20px;
}

.login-tip {
  margin-bottom: 16px;
  color: #909399;
}

.login-tip a {
  color: #667eea;
}

.comment-item {
  display: flex;
  gap: 12px;
  padding: 16px 0;
  border-bottom: 1px solid #f0f0f0;
}

.comment-header {
  display: flex;
  justify-content: space-between;
  margin-bottom: 6px;
}

.nickname {
  font-weight: 600;
}

.time {
  font-size: 13px;
  color: #909399;
}

/* ============ 移动端（手机）适配 ============ */
@media (max-width: 768px) {
  .detail-main {
    flex-direction: column;
    gap: 16px;
  }

  .detail-left {
    flex: none;
    width: 100%;
    max-width: 280px;
    margin: 0 auto;
  }

  .pet-image {
    aspect-ratio: 1 / 1;
  }

  .title-row {
    gap: 8px;
    margin-bottom: 12px;
  }

  .title-row h2 {
    font-size: 20px;
  }

  .info-list p {
    font-size: 14px;
    margin-bottom: 6px;
  }

  .info-list label {
    width: 56px;
  }

  .desc {
    margin: 14px 0;
    padding: 12px;
    font-size: 14px;
    line-height: 1.7;
  }

  .action-row {
    gap: 8px;
  }

  .action-row :deep(.el-button) {
    flex: 1;
    margin-left: 0;
  }

  .comment-item {
    padding: 12px 0;
    gap: 8px;
  }
}
</style>
