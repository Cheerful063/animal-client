<template>
  <el-container class="admin-layout">
    <!-- 手机端抽屉遮罩 -->
    <div v-if="navOpen" class="aside-mask" @click="navOpen = false"></div>

    <el-aside width="220px" class="admin-aside" :class="{ 'is-open': navOpen }">
      <div class="aside-logo">
        <el-icon :size="24" color="#fff"><Setting /></el-icon>
        <span>管理后台</span>
      </div>
      <el-menu
        :default-active="$route.path"
        router
        background-color="#304156"
        text-color="#bfcbd9"
        active-text-color="#409EFF"
        @select="navOpen = false"
      >
        <el-menu-item index="/admin/home">
          <el-icon><DataAnalysis /></el-icon>
          <span>数据统计</span>
        </el-menu-item>
        <el-menu-item index="/admin/pet">
          <el-icon><Chicken /></el-icon>
          <span>宠物管理</span>
        </el-menu-item>
        <el-menu-item index="/admin/category">
          <el-icon><Menu /></el-icon>
          <span>分类管理</span>
        </el-menu-item>
        <el-menu-item index="/admin/adoption">
          <el-icon><Document /></el-icon>
          <span>领养审核</span>
        </el-menu-item>
        <el-menu-item index="/admin/news">
          <el-icon><Notebook /></el-icon>
          <span>资讯管理</span>
        </el-menu-item>
        <el-menu-item index="/admin/comment">
          <el-icon><ChatDotRound /></el-icon>
          <span>评论管理</span>
        </el-menu-item>
        <el-menu-item index="/admin/user">
          <el-icon><User /></el-icon>
          <span>用户管理</span>
        </el-menu-item>
        <el-menu-item index="/admin/banner">
          <el-icon><Picture /></el-icon>
          <span>轮播图管理</span>
        </el-menu-item>
        <el-menu-item index="/admin/profile">
          <el-icon><UserFilled /></el-icon>
          <span>个人中心</span>
        </el-menu-item>
      </el-menu>
    </el-aside>
    <el-container class="admin-body">
      <el-header class="admin-header">
        <div class="header-left">
          <el-icon class="nav-toggle" :size="20" @click="navOpen = !navOpen">
            <Fold />
          </el-icon>
          <span class="system-title">流浪动物救助网站</span>
        </div>
        <div class="header-right">
          <el-button text class="back-portal" @click="$router.push('/portal/home')">
            <el-icon><HomeFilled /></el-icon>
            <span class="back-text">返回前台</span>
          </el-button>
          <el-dropdown>
            <span class="user-info">
              <el-avatar :size="32" :src="avatarUrl">
                {{ userStore.user?.nickname?.charAt(0) }}
              </el-avatar>
              <span class="user-name">{{ userStore.user?.nickname }}</span>
            </span>
            <template #dropdown>
              <el-dropdown-menu>
                <el-dropdown-item @click="$router.push('/admin/profile')"
                  >个人中心</el-dropdown-item
                >
                <el-dropdown-item divided @click="handleLogout">退出登录</el-dropdown-item>
              </el-dropdown-menu>
            </template>
          </el-dropdown>
        </div>
      </el-header>
      <el-main class="admin-main">
        <router-view />
      </el-main>
    </el-container>
  </el-container>
</template>

<script setup>
import { computed, onMounted, onUnmounted, ref, watch } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { useUserStore } from '@/stores/user'
import { getImageUrl } from '@/utils/format'

const userStore = useUserStore()
const route = useRoute()
const router = useRouter()

/** 手机端侧边栏是否展开 */
const navOpen = ref(false)

/** 管理员头像地址 */
const avatarUrl = computed(() => {
  const avatar = userStore.user?.avatar
  if (!avatar) return ''
  return getImageUrl(avatar)
})

/** 切换菜单后自动收起抽屉 */
watch(() => route.path, () => {
  navOpen.value = false
})

/** 窗口变宽时关闭抽屉，避免桌面端残留遮罩 */
const handleResize = () => {
  if (window.innerWidth > 768) navOpen.value = false
}

onMounted(async () => {
  window.addEventListener('resize', handleResize)
  if (userStore.isLoggedIn()) {
    await userStore.refreshUser()
  }
})

onUnmounted(() => {
  window.removeEventListener('resize', handleResize)
})

const handleLogout = () => {
  userStore.logout()
  router.push('/login')
}
</script>

<style scoped>
.admin-layout {
  min-height: 100vh;
}

.admin-body {
  min-width: 0;
}

.admin-aside {
  background: #304156;
  overflow: hidden;
}

.aside-mask {
  display: none;
}

.nav-toggle {
  display: none;
  cursor: pointer;
  color: #303133;
}

.aside-logo {
  height: 60px;
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 8px;
  color: #fff;
  font-size: 16px;
  font-weight: 600;
  background: rgba(0, 0, 0, 0.15);
}

.admin-header {
  background: #fff;
  box-shadow: 0 1px 4px rgba(0, 0, 0, 0.08);
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 12px;
  padding: 0 20px;
}

.header-left {
  display: flex;
  align-items: center;
  min-width: 0;
}

.system-title {
  font-size: 18px;
  font-weight: 600;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
  background: linear-gradient(135deg, #667eea, #764ba2);
  -webkit-background-clip: text;
  -webkit-text-fill-color: transparent;
}

/* 不支持文字渐变裁剪的 WebView 里会整行透明，回退为纯色 */
@supports not ((-webkit-background-clip: text) or (background-clip: text)) {
  .system-title {
    background: none;
    -webkit-text-fill-color: #667eea;
    color: #667eea;
  }
}

.header-right {
  display: flex;
  align-items: center;
  gap: 16px;
  flex-shrink: 0;
}

.user-info {
  display: flex;
  align-items: center;
  gap: 8px;
  cursor: pointer;
}

.admin-main {
  background: #f0f2f5;
  padding: 20px;
  min-width: 0;
}

/* ============ 移动端（手机）适配 ============ */
@media (max-width: 768px) {
  /* 侧边栏改为抽屉：默认移出屏幕，点左上角按钮滑出 */
  .admin-aside {
    position: fixed;
    top: 0;
    left: 0;
    bottom: 0;
    z-index: 2100;
    width: 220px !important;
    transform: translateX(-100%);
    transition: transform 0.25s ease;
    box-shadow: 2px 0 12px rgba(0, 0, 0, 0.25);
  }

  .admin-aside.is-open {
    transform: translateX(0);
  }

  .admin-aside :deep(.el-menu) {
    height: calc(100% - 60px);
    overflow-y: auto;
    border-right: none;
  }

  .aside-mask {
    display: block;
    position: fixed;
    inset: 0;
    background: rgba(0, 0, 0, 0.45);
    z-index: 2000;
  }

  .nav-toggle {
    display: inline-flex;
    margin-right: 8px;
    flex-shrink: 0;
  }

  .admin-header {
    height: 52px;
    padding: 0 12px;
    gap: 8px;
  }

  .system-title {
    font-size: 14px;
  }

  .header-right {
    gap: 6px;
  }

  /* 手机上收起文字，只留图标，避免顶栏挤爆 */
  .back-text,
  .user-name {
    display: none;
  }

  .back-portal {
    padding: 8px;
  }

  .admin-main {
    padding: 12px;
  }
}
</style>
