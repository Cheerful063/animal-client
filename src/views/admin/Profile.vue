<template>
  <div class="admin-profile-page">
    <div class="profile-header card-box">
      <el-avatar :size="72" :src="getImageUrl(userStore.user?.avatar)">
        {{ userStore.user?.nickname?.charAt(0) }}
      </el-avatar>
      <div class="header-info">
        <h2>{{ userStore.user?.nickname }}</h2>
        <p>{{ userStore.user?.username }} · 管理员</p>
      </div>
    </div>

    <div class="card-box profile-content">
      <el-tabs v-model="activeTab">
        <el-tab-pane label="基本资料" name="profile">
          <el-form ref="profileFormRef" :model="profileForm" :rules="profileRules" label-width="100px" class="profile-form">
            <el-form-item label="用户名">
              <el-input v-model="profileForm.username" disabled />
            </el-form-item>
            <el-form-item label="昵称" prop="nickname">
              <el-input v-model="profileForm.nickname" placeholder="请输入昵称" />
            </el-form-item>
            <el-form-item label="手机号" prop="phone">
              <el-input v-model="profileForm.phone" placeholder="请输入手机号" />
            </el-form-item>
            <el-form-item label="邮箱" prop="email">
              <el-input v-model="profileForm.email" placeholder="请输入邮箱" />
            </el-form-item>
            <el-form-item label="头像">
              <div class="avatar-upload">
                <el-upload :show-file-list="false" :http-request="uploadAvatar" accept="image/*">
                  <el-avatar :size="80" :src="getImageUrl(profileForm.avatar)">
                    {{ profileForm.nickname?.charAt(0) }}
                  </el-avatar>
                </el-upload>
                <span class="upload-tip">点击头像上传</span>
              </div>
            </el-form-item>
            <el-form-item>
              <el-button type="primary" :loading="profileLoading" @click="saveProfile">保存资料</el-button>
            </el-form-item>
          </el-form>
        </el-tab-pane>

        <el-tab-pane label="修改密码" name="password">
          <el-form ref="passwordFormRef" :model="passwordForm" :rules="passwordRules" label-width="100px" class="profile-form">
            <el-form-item label="原密码" prop="oldPassword">
              <el-input v-model="passwordForm.oldPassword" type="password" show-password placeholder="请输入原密码" />
            </el-form-item>
            <el-form-item label="新密码" prop="newPassword">
              <el-input v-model="passwordForm.newPassword" type="password" show-password placeholder="请输入新密码" />
            </el-form-item>
            <el-form-item label="确认密码" prop="confirmPassword">
              <el-input v-model="passwordForm.confirmPassword" type="password" show-password placeholder="请再次输入新密码" />
            </el-form-item>
            <el-form-item>
              <el-button type="primary" :loading="passwordLoading" @click="savePassword">修改密码</el-button>
              <el-button @click="resetPasswordForm">重置</el-button>
            </el-form-item>
          </el-form>
        </el-tab-pane>
      </el-tabs>
    </div>
  </div>
</template>

<script setup>
import { ref, reactive, onMounted } from 'vue'
import { useRouter } from 'vue-router'
import { ElMessage } from 'element-plus'
import { authApi, fileApi } from '@/api'
import { useUserStore } from '@/stores/user'
import { getImageUrl } from '@/utils/format'

const userStore = useUserStore()
const router = useRouter()
const activeTab = ref('profile')
const profileFormRef = ref()
const passwordFormRef = ref()
const profileLoading = ref(false)
const passwordLoading = ref(false)

const profileForm = reactive({
  username: '',
  nickname: '',
  phone: '',
  email: '',
  avatar: ''
})

const passwordForm = reactive({
  oldPassword: '',
  newPassword: '',
  confirmPassword: ''
})

const profileRules = {
  nickname: [{ required: true, message: '请输入昵称', trigger: 'blur' }],
  phone: [{ required: true, message: '请输入手机号', trigger: 'blur' }]
}

/** 校验确认密码 */
const validateConfirmPassword = (rule, value, callback) => {
  if (!value) {
    callback(new Error('请再次输入新密码'))
  } else if (value !== passwordForm.newPassword) {
    callback(new Error('两次输入的新密码不一致'))
  } else {
    callback()
  }
}

const passwordRules = {
  oldPassword: [{ required: true, message: '请输入原密码', trigger: 'blur' }],
  newPassword: [{ required: true, message: '请输入新密码', trigger: 'blur' }],
  confirmPassword: [{ required: true, validator: validateConfirmPassword, trigger: 'blur' }]
}

/** 初始化表单数据 */
const initProfileForm = () => {
  profileForm.username = userStore.user?.username || ''
  profileForm.nickname = userStore.user?.nickname || ''
  profileForm.phone = userStore.user?.phone || ''
  profileForm.email = userStore.user?.email || ''
  profileForm.avatar = userStore.user?.avatar || ''
}

/** 上传头像 */
const uploadAvatar = async ({ file }) => {
  const res = await fileApi.upload(file, 'avatar')
  profileForm.avatar = res.data.url
}

/** 保存基本资料 */
const saveProfile = async () => {
  await profileFormRef.value.validate()
  profileLoading.value = true
  try {
    await authApi.updateProfile({
      nickname: profileForm.nickname,
      phone: profileForm.phone,
      email: profileForm.email,
      avatar: profileForm.avatar
    })
    await userStore.refreshUser()
    initProfileForm()
    ElMessage.success('资料保存成功')
  } finally {
    profileLoading.value = false
  }
}

/** 修改密码 */
const savePassword = async () => {
  await passwordFormRef.value.validate()
  passwordLoading.value = true
  try {
    await authApi.updatePassword(passwordForm)
    ElMessage.success('密码修改成功，请重新登录')
    resetPasswordForm()
    userStore.logout()
    router.push('/login')
  } finally {
    passwordLoading.value = false
  }
}

/** 重置密码表单 */
const resetPasswordForm = () => {
  passwordForm.oldPassword = ''
  passwordForm.newPassword = ''
  passwordForm.confirmPassword = ''
  passwordFormRef.value?.clearValidate()
}

onMounted(() => {
  initProfileForm()
})
</script>

<style scoped>
.admin-profile-page {
  max-width: 800px;
}

.profile-header {
  display: flex;
  align-items: center;
  gap: 20px;
  margin-bottom: 20px;
}

.header-info h2 {
  font-size: 22px;
  margin-bottom: 6px;
}

.header-info p {
  color: #909399;
  font-size: 14px;
}

.profile-content {
  min-height: 420px;
}

.profile-form {
  max-width: 520px;
  padding-top: 12px;
}

.avatar-upload {
  display: flex;
  align-items: center;
  gap: 16px;
}

.upload-tip {
  color: #909399;
  font-size: 13px;
}

/* ============ 移动端（手机）适配 ============ */
@media (max-width: 768px) {
  .admin-profile-page {
    max-width: 100%;
  }

  .profile-header {
    gap: 14px;
    padding: 16px;
    margin-bottom: 12px;
  }

  .header-info h2 {
    font-size: 18px;
    margin-bottom: 4px;
  }

  .header-info p {
    font-size: 13px;
  }

  .profile-content {
    min-height: auto;
  }

  .profile-form {
    max-width: 100%;
    padding-top: 8px;
  }

  .profile-form :deep(.el-form-item__label) {
    width: 76px !important;
    padding-right: 8px;
  }

  .avatar-upload {
    gap: 10px;
  }
}
</style>
