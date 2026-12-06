/**
 * 日期格式化工具
 */

/**
 * 格式化日期 yyyy-MM-dd
 * @param {string|Date} date 日期
 * @returns {string}
 */
export function formatDate(date) {
  if (!date) return ''
  const d = new Date(date)
  const y = d.getFullYear()
  const m = String(d.getMonth() + 1).padStart(2, '0')
  const day = String(d.getDate()).padStart(2, '0')
  return `${y}-${m}-${day}`
}

/**
 * 格式化日期时间 yyyy-MM-dd HH:mm:ss
 * @param {string|Date} date 日期
 * @returns {string}
 */
export function formatDateTime(date) {
  if (!date) return ''
  const d = new Date(date)
  const y = d.getFullYear()
  const m = String(d.getMonth() + 1).padStart(2, '0')
  const day = String(d.getDate()).padStart(2, '0')
  const h = String(d.getHours()).padStart(2, '0')
  const min = String(d.getMinutes()).padStart(2, '0')
  const s = String(d.getSeconds()).padStart(2, '0')
  return `${y}-${m}-${day} ${h}:${min}:${s}`
}

/**
 * 获取图片完整URL
 * @param {string} url 图片路径
 * @returns {string}
 */
export function getImageUrl(url) {
  if (!url) return 'https://via.placeholder.com/300x200?text=Pet'
  if (url.startsWith('http')) return url
  return url
}
