<template>
  <div class="profile-page">
    <div class="profile-header card-box">
      <el-avatar :size="80" :src="getImageUrl(userStore.user?.avatar)">
        {{ userStore.user?.nickname?.charAt(0) }}
      </el-avatar>
      <div class="profile-info">
        <h2>{{ userStore.user?.nickname }}</h2>
        <p>{{ userStore.user?.username }} · {{ userStore.user?.phone || '未设置手机' }}</p>
      </div>
      <el-button type="primary" @click="showEdit = true">编辑资料</el-button>
    </div>

    <el-tabs v-model="activeTab" class="profile-tabs">
      <el-tab-pane label="我的领养" name="adoption">
        <div class="card-box">
          <el-table :data="adoptions" stripe style="width: 100%">
            <el-table-column prop="petName" label="宠物" min-width="120" />
            <el-table-column label="宠物图片" min-width="100">
              <template #default="{ row }">
                <el-image :src="getImageUrl(row.petImage)" style="width: 60px; height: 60px" fit="cover" />
              </template>
            </el-table-column>
            <el-table-column prop="reason" label="申请理由" min-width="200" show-overflow-tooltip />
            <el-table-column label="状态" min-width="100">
              <template #default="{ row }">
                <el-tag :type="['warning', 'success', 'danger'][row.status]">
                  {{ ['待审核', '已通过', '已驳回'][row.status] }}
                </el-tag>
              </template>
            </el-table-column>
            <el-table-column label="申请时间" min-width="170">
              <template #default="{ row }">{{ formatDateTime(row.createTime) }}</template>
            </el-table-column>
            <el-table-column prop="auditRemark" label="审核备注" min-width="150" show-overflow-tooltip />
          </el-table>
        </div>
      </el-tab-pane>

      <el-tab-pane label="我的收藏" name="favorite">
        <div class="fav-grid">
          <div v-for="fav in favorites" :key="fav.id" class="fav-card" @click="$router.push(`/portal/pet/${fav.petId}`)">
            <img :src="getImageUrl(fav.pet?.image)" />
            <div class="fav-info">
              <h4>{{ fav.pet?.name }}</h4>
              <p>{{ formatDateTime(fav.createTime) }}</p>
            </div>
          </div>
          <el-empty v-if="favorites.length === 0" description="暂无收藏" />
        </div>
      </el-tab-pane>
    </el-tabs>

    <!-- 编辑资料弹窗 -->
    <el-dialog v-model="showEdit" title="编辑资料" width="500px">
      <el-form :model="editForm" label-width="80px">
        <el-form-item label="昵称">
          <el-input v-model="editForm.nickname" />
        </el-form-item>
        <el-form-item label="手机号">
          <el-input v-model="editForm.phone" />
        </el-form-item>
        <el-form-item label="邮箱">
          <el-input v-model="editForm.email" />
        </el-form-item>
        <el-form-item label="头像">
          <el-upload :show-file-list="false" :http-request="uploadAvatar" accept="image/*">
            <el-avatar :size="60" :src="getImageUrl(editForm.avatar)" />
          </el-upload>
        </el-form-item>
      </el-form>
      <template #footer>
        <el-button @click="showEdit = false">取消</el-button>
        <el-button type="primary" @click="saveProfile">保存</el-button>
      </template>
    </el-dialog>
  </div>
</template>

<script setup>
import { ref, reactive, onMounted } from 'vue'
import { ElMessage } from 'element-plus'
import { authApi, adoptionApi, favoriteApi, fileApi } from '@/api'
import { useUserStore } from '@/stores/user'
import { formatDateTime, getImageUrl } from '@/utils/format'

const userStore = useUserStore()
const activeTab = ref('adoption')
const adoptions = ref([])
const favorites = ref([])
const showEdit = ref(false)

const editForm = reactive({
  nickname: '',
  phone: '',
  email: '',
  avatar: ''
})

const loadAdoptions = async () => {
  const res = await adoptionApi.page({ page: 1, size: 100 })
  adoptions.value = res.data.records
}

const loadFavorites = async () => {
  const res = await favoriteApi.my()
  favorites.value = res.data
}

const uploadAvatar = async ({ file }) => {
  const res = await fileApi.upload(file, 'avatar')
  editForm.avatar = res.data.url
}

const saveProfile = async () => {
  await authApi.updateProfile(editForm)
  await userStore.refreshUser()
  ElMessage.success('保存成功')
  showEdit.value = false
}

onMounted(() => {
  editForm.nickname = userStore.user?.nickname
  editForm.phone = userStore.user?.phone
  editForm.email = userStore.user?.email
  editForm.avatar = userStore.user?.avatar
  loadAdoptions()
  loadFavorites()
})
</script>

<style scoped>
.profile-header {
  display: flex;
  align-items: center;
  gap: 20px;
  margin-bottom: 24px;
}

.profile-info {
  flex: 1;
}

.profile-info h2 {
  font-size: 22px;
  margin-bottom: 4px;
}

.profile-info p {
  color: #909399;
}

.profile-tabs {
  margin-top: 16px;
}

.fav-grid {
  display: grid;
  grid-template-columns: repeat(4, minmax(0, 1fr));
  gap: 16px;
}

.fav-card {
  background: #fff;
  border-radius: 12px;
  overflow: hidden;
  cursor: pointer;
  box-shadow: 0 4px 12px rgba(0, 0, 0, 0.06);
  transition: all 0.3s;
}

.fav-card:hover {
  transform: translateY(-2px);
}

.fav-card img {
  width: 100%;
  aspect-ratio: 3 / 4;
  object-fit: cover;
  display: block;
  background: #eee;
}

.fav-info {
  padding: 10px 14px;
}

.fav-info h4 {
  font-size: 15px;
}

.fav-info p {
  font-size: 12px;
  color: #909399;
  margin-top: 4px;
}

/* ============ 移动端（手机）适配 ============ */
@media (max-width: 768px) {
  .profile-header {
    flex-wrap: wrap;
    gap: 12px;
    padding: 14px;
    margin-bottom: 14px;
  }

  .profile-header :deep(.el-avatar) {
    width: 56px !important;
    height: 56px !important;
    font-size: 20px !important;
  }

  .profile-info {
    min-width: 0;
  }

  .profile-info h2 {
    font-size: 17px;
  }

  .profile-info p {
    font-size: 12px;
    overflow: hidden;
    text-overflow: ellipsis;
    white-space: nowrap;
  }

  .profile-header :deep(.el-button) {
    width: 100%;
    margin-top: 4px;
  }

  .fav-grid {
    grid-template-columns: repeat(2, minmax(0, 1fr));
    gap: 10px;
  }

  .fav-info {
    padding: 8px 10px;
  }

  .fav-info h4 {
    font-size: 14px;
  }

  /* 弹窗默认 500px 宽，手机上是溢出屏外的 */
  :deep(.el-dialog) {
    width: 92vw !important;
    max-width: 92vw;
  }

  :deep(.el-dialog__body) {
    padding: 12px 14px;
  }

  /* 表格在窄屏允许横向滚动，不挤压列 */
  .profile-tabs :deep(.el-table) {
    font-size: 12px;
  }
}
</style>
