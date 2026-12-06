<template>
  <div class="login-page">
    <div class="login-card">
      <h2 class="login-title">用户登录</h2>
      <p class="login-subtitle">流浪动物救助网站</p>
      <el-form ref="formRef" :model="form" :rules="rules" label-width="0" size="large">
        <el-form-item prop="username">
          <el-input v-model="form.username" placeholder="请输入用户名" prefix-icon="User" />
        </el-form-item>
        <el-form-item prop="password">
          <el-input
            v-model="form.password"
            type="password"
            placeholder="请输入密码"
            prefix-icon="Lock"
            show-password
          />
        </el-form-item>
        <el-form-item>
          <el-button type="primary" class="login-btn" :loading="loading" @click="handleLogin"
            >登 录</el-button
          >
        </el-form-item>
      </el-form>

      <div class="login-footer">
        还没有账号？<router-link to="/register">立即注册</router-link>
        <span class="divider">|</span>
        <router-link to="/portal/home">返回首页</router-link>
      </div>

      <div class="demo-tip">
        <a href="https://cheerful063.github.io/portfolio/" target="_blank"
          ><font color="red">欢迎访问我的个人网站</font></a
        >
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, reactive } from 'vue'
import { useRouter } from 'vue-router'
import { ElMessage } from 'element-plus'
import { authApi } from '@/api'
import { useUserStore } from '@/stores/user'

const router = useRouter()
const userStore = useUserStore()
const formRef = ref()
const loading = ref(false)

const form = reactive({
  username: '',
  password: '',
})

const rules = {
  username: [{ required: true, message: '请输入用户名', trigger: 'blur' }],
  password: [{ required: true, message: '请输入密码', trigger: 'blur' }],
}

const handleLogin = async () => {
  await formRef.value.validate()
  loading.value = true
  try {
    const res = await authApi.login(form)
    userStore.setLogin(res.data)
    ElMessage.success('登录成功')
    if (res.data.user.role === 'admin') {
      router.push('/admin/home')
    } else {
      router.push('/portal/home')
    }
  } finally {
    loading.value = false
  }
}
</script>

<style scoped>
.login-page {
  min-height: 100vh;
  display: flex;
  align-items: center;
  justify-content: center;
  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
}

.login-card {
  width: 420px;
  max-width: 100%;
  background: #fff;
  border-radius: 16px;
  padding: 40px;
  box-shadow: 0 20px 60px rgba(0, 0, 0, 0.15);
}

/* 部分机型 background-clip:text 失效会让标题整行消失 */
@supports not ((-webkit-background-clip: text) or (background-clip: text)) {
  .login-title {
    background: none;
    -webkit-text-fill-color: #667eea;
    color: #667eea;
  }
}

.login-title {
  text-align: center;
  font-size: 26px;
  margin-bottom: 8px;
  background: linear-gradient(135deg, #667eea, #764ba2);
  -webkit-background-clip: text;
  -webkit-text-fill-color: transparent;
}

.login-subtitle {
  text-align: center;
  color: #909399;
  margin-bottom: 32px;
}

.login-btn {
  width: 100%;
  height: 44px;
  font-size: 16px;
  border-radius: 8px;
}

.login-footer {
  text-align: center;
  margin-top: 20px;
  color: #909399;
}

.login-footer a {
  color: #667eea;
}

.divider {
  margin: 0 8px;
}

.demo-tip {
  margin-top: 24px;
  padding: 12px;
  background: #f5f7fa;
  border-radius: 8px;
  font-size: 13px;
  color: #909399;
  text-align: center;
}

.demo-tip p {
  margin: 4px 0;
}

/* ============ 移动端（手机）适配 ============ */
@media (max-width: 768px) {
  .login-page {
    align-items: flex-start;
    padding: 32px 14px;
  }

  .login-card {
    width: 100%;
    padding: 22px 18px;
    border-radius: 14px;
  }

  .login-title {
    font-size: 21px;
  }

  .login-subtitle {
    font-size: 13px;
    margin-bottom: 22px;
  }
}
</style>
