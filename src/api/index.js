import request from '@/utils/request'

/** 认证相关API */
export const authApi = {
  login: (data) => request.post('/api/auth/login', data),
  register: (data) => request.post('/api/auth/register', data),
  info: () => request.get('/api/auth/info'),
  updateProfile: (data) => request.put('/api/auth/profile', data),
  updatePassword: (data) => request.put('/api/auth/password', data),
}

/** 宠物相关API */
export const petApi = {
  page: (params) => request.get('/api/pet/page', { params }),
  detail: (id) => request.get(`/api/pet/detail/${id}`),
  add: (data) => request.post('/api/pet', data),
  update: (data) => request.put('/api/pet', data),
  delete: (id) => request.delete(`/api/pet/${id}`),
}

/** 分类相关API */
export const categoryApi = {
  list: () => request.get('/api/category/list'),
  page: (params) => request.get('/api/category/page', { params }),
  add: (data) => request.post('/api/category', data),
  update: (data) => request.put('/api/category', data),
  delete: (id) => request.delete(`/api/category/${id}`),
}

/** 领养申请API */
export const adoptionApi = {
  submit: (data) => request.post('/api/adoption', data),
  page: (params) => request.get('/api/adoption/page', { params }),
  audit: (id, data) => request.put(`/api/adoption/audit/${id}`, data),
  delete: (id) => request.delete(`/api/adoption/${id}`),
}

/** 资讯API */
export const newsApi = {
  page: (params) => request.get('/api/news/page', { params }),
  detail: (id) => request.get(`/api/news/detail/${id}`),
  add: (data) => request.post('/api/news', data),
  update: (data) => request.put('/api/news', data),
  delete: (id) => request.delete(`/api/news/${id}`),
}

/** 评论API */
export const commentApi = {
  list: (petId) => request.get(`/api/comment/list/${petId}`),
  page: (params) => request.get('/api/comment/page', { params }),
  add: (data) => request.post('/api/comment', data),
  delete: (id) => request.delete(`/api/comment/${id}`),
}

/** 收藏API */
export const favoriteApi = {
  toggle: (petId) => request.post(`/api/favorite/toggle/${petId}`),
  my: () => request.get('/api/favorite/my'),
}

/** 轮播图API */
export const bannerApi = {
  list: () => request.get('/api/banner/list'),
  page: (params) => request.get('/api/banner/page', { params }),
  add: (data) => request.post('/api/banner', data),
  update: (data) => request.put('/api/banner', data),
  delete: (id) => request.delete(`/api/banner/${id}`),
}

/** 用户管理API */
export const userApi = {
  page: (params) => request.get('/api/user/page', { params }),
  updateStatus: (id, status) => request.put(`/api/user/status/${id}`, null, { params: { status } }),
  delete: (id) => request.delete(`/api/user/${id}`),
}

/** 文件上传API */
export const fileApi = {
  upload: (file, subDir = 'common') => {
    const formData = new FormData()
    formData.append('file', file)
    formData.append('subDir', subDir)
    return request.post('/api/file/upload', formData, {
      headers: { 'Content-Type': 'multipart/form-data' },
    })
  },
}

/** 统计API */
export const statsApi = {
  admin: () => request.get('/api/admin/stats'),
}
