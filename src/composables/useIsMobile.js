import { ref } from 'vue'

/**
 * 全局共享的窄屏判断（<= 768px）
 * 模块级只创建一次，所有调用方共用同一个响应式状态
 */
const mql = typeof window !== 'undefined' ? window.matchMedia('(max-width: 768px)') : null
const isMobile = ref(mql ? mql.matches : false)

if (mql) {
  const handler = (e) => {
    isMobile.value = e.matches
  }
  if (mql.addEventListener) {
    mql.addEventListener('change', handler)
  } else if (mql.addListener) {
    mql.addListener(handler)
  }
}

export function useIsMobile() {
  return { isMobile }
}
