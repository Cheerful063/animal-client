<template>
  <div class="portal-layout">
    <header class="portal-header">
      <div class="header-inner">
        <div class="logo" @click="$router.push('/portal/home')">
          <el-icon :size="28" color="#667eea">
            <Promotion />
          </el-icon>
          <span>流浪动物救助网站</span>
        </div>
        <nav class="nav-menu">
          <router-link to="/portal/home" class="nav-item" active-class="active">首页</router-link>
          <router-link to="/portal/pets" class="nav-item" active-class="active">宠物领养</router-link>
          <router-link to="/portal/news" class="nav-item" active-class="active">资讯公告</router-link>
        </nav>

        <div class="header-right">
          <template v-if="userStore.isLoggedIn()">
            <el-dropdown>
              <span class="user-info">
                <el-avatar :size="32" :src="getImageUrl(userStore.user?.avatar)" />
                <span>{{ userStore.user?.nickname }}</span>
              </span>
              <template #dropdown>
                <el-dropdown-menu>
                  <el-dropdown-item @click="$router.push('/portal/profile')">个人中心</el-dropdown-item>
                  <el-dropdown-item v-if="userStore.isAdmin()"
                    @click="$router.push('/admin/home')">管理后台</el-dropdown-item>
                  <el-dropdown-item divided @click="handleLogout">退出登录</el-dropdown-item>
                </el-dropdown-menu>
              </template>
            </el-dropdown>
          </template>
          <template v-else>
            <el-button type="primary" round @click="$router.push('/login')">登录</el-button>
            <el-button round @click="$router.push('/register')">注册</el-button>
          </template>
        </div>
      </div>
    </header>

    <main class="portal-main">
      <router-view />
    </main>
    <footer class="portal-footer">
      <p>流浪动物救助网站 &copy; 软件252 高怡扬</p>
      <p>给每一只流浪动物一个温暖的家</p>
    </footer>
  </div>
</template>

<script setup>
import { useUserStore } from '@/stores/user'
import { useRouter } from 'vue-router'
import { getImageUrl } from '@/utils/format'

const userStore = useUserStore()
const router = useRouter()

const handleLogout = () => {
  userStore.logout()
  router.push('/portal/home')
}
</script>

<style scoped>
.portal-layout {
  min-height: 100vh;
  display: flex;
  flex-direction: column;
}

.portal-header {
  background: rgba(255, 255, 255, 0.95);
  backdrop-filter: blur(10px);
  box-shadow: 0 2px 12px rgba(0, 0, 0, 0.08);
  position: sticky;
  top: 0;
  z-index: 100;
}

.header-inner {
  max-width: 1200px;
  margin: 0 auto;
  padding: 0 20px;
  height: 64px;
  display: flex;
  align-items: center;
  justify-content: space-between;
}

.logo {
  display: flex;
  align-items: center;
  gap: 8px;
  cursor: pointer;
  font-size: 20px;
  font-weight: 700;
  flex-shrink: 0;
  white-space: nowrap;
  background: linear-gradient(135deg, #667eea, #764ba2);
  -webkit-background-clip: text;
  -webkit-text-fill-color: transparent;
}

.logo span {
  white-space: nowrap;
}

/* 部分机型的 WebView 不支持 background-clip: text，会导致整段文字透明不可见 */
@supports not ((-webkit-background-clip: text) or (background-clip: text)) {
  .logo {
    background: none;
    -webkit-text-fill-color: #667eea;
    color: #667eea;
  }
}

.nav-menu {
  display: flex;
  gap: 32px;
}

.nav-item {
  font-size: 15px;
  color: #606266;
  padding: 8px 0;
  position: relative;
  transition: color 0.3s;
}

.nav-item:hover,
.nav-item.active {
  color: #667eea;
}

.nav-item.active::after {
  content: '';
  position: absolute;
  bottom: 0;
  left: 0;
  right: 0;
  height: 2px;
  background: linear-gradient(135deg, #667eea, #764ba2);
  border-radius: 1px;
}

.header-right {
  display: flex;
  align-items: center;
  gap: 12px;
}

.user-info {
  display: flex;
  align-items: center;
  gap: 8px;
  cursor: pointer;
}

.user-info span:last-child {
  max-width: 96px;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.portal-main {
  flex: 1;
  max-width: 1200px;
  width: 100%;
  margin: 0 auto;
  padding: 24px 20px;
}

.portal-footer {
  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
  color: #fff;
  text-align: center;
  padding: 24px;
  margin-top: 40px;
}

.portal-footer p {
  margin: 4px 0;
  opacity: 0.9;
}

/* ============ 移动端（手机）适配 ============ */
@media (max-width: 768px) {
  .header-inner {
    height: auto;
    flex-wrap: wrap;
    padding: 8px 12px 0;
    row-gap: 6px;
  }

  .logo {
    font-size: 16px;
    gap: 4px;
  }

  .logo :deep(.el-icon) {
    font-size: 22px;
  }

  .header-right {
    margin-left: auto;
    gap: 8px;
  }

  .header-right :deep(.el-button) {
    height: 30px;
    padding: 0 14px;
    font-size: 13px;
  }

  .user-info span:last-child {
    max-width: 68px;
    font-size: 13px;
  }

  /* 导航单独占一行，水平等分，不再挤压 logo */
  .nav-menu {
    order: 3;
    width: 100%;
    justify-content: space-around;
    gap: 0;
    border-top: 1px solid #f2f3f7;
    padding-top: 4px;
  }

  .nav-item {
    font-size: 14px;
    padding: 8px 2px;
    flex: 1;
    text-align: center;
  }

  .portal-main {
    padding: 14px 12px;
  }

  .portal-footer {
    padding: 18px 12px;
    margin-top: 24px;
    font-size: 13px;
  }
}
</style>
