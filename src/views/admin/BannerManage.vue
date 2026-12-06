<template>
  <div class="manage-page">
    <div class="page-header flex-between">
      <h2>轮播图管理</h2>
      <el-button type="primary" @click="openDialog()">新增轮播图</el-button>
    </div>
    <div class="card-box">
      <el-table :data="tableData" stripe style="width: 100%">
        <el-table-column v-if="!isMobile" prop="id" label="ID" min-width="60" />
        <el-table-column prop="title" label="标题" :min-width="isMobile ? 96 : 150" />
        <el-table-column label="图片" :min-width="isMobile ? 78 : 120">
          <template #default="{ row }">
            <el-image :src="getImageUrl(row.image)" style="width: 76px; height: 40px" fit="cover" />
          </template>
        </el-table-column>
        <el-table-column v-if="!isMobile" prop="linkUrl" label="链接" min-width="150" show-overflow-tooltip />
        <el-table-column v-if="!isMobile" prop="sort" label="排序" min-width="60" />
        <el-table-column label="状态" :min-width="isMobile ? 64 : 80">
          <template #default="{ row }">
            <el-tag :type="row.status === 1 ? 'success' : 'info'">{{ row.status === 1 ? '启用' : '禁用' }}</el-tag>
          </template>
        </el-table-column>
        <el-table-column label="操作" :width="isMobile ? 78 : 148" fixed="right">
          <template #default="{ row }">
            <el-button type="primary" link @click="openDialog(row)">
              <el-icon><Edit /></el-icon><span v-if="!isMobile">编辑</span>
            </el-button>
            <el-button type="danger" link @click="handleDelete(row.id)">
              <el-icon><Delete /></el-icon><span v-if="!isMobile">删除</span>
            </el-button>
          </template>
        </el-table-column>
      </el-table>
    </div>

    <el-dialog v-model="dialogVisible" :title="form.id ? '编辑轮播图' : '新增轮播图'" width="500px">
      <el-form :model="form" label-width="80px">
        <el-form-item label="标题"><el-input v-model="form.title" /></el-form-item>
        <el-form-item label="图片">
          <el-upload :show-file-list="false" :http-request="uploadImage" accept="image/*">
            <el-image v-if="form.image" :src="getImageUrl(form.image)" style="width: 200px; height: 100px" fit="cover" />
            <el-button v-else>上传图片</el-button>
          </el-upload>
        </el-form-item>
        <el-form-item label="链接"><el-input v-model="form.linkUrl" placeholder="/portal/pets" /></el-form-item>
        <el-form-item label="排序"><el-input-number v-model="form.sort" :min="0" /></el-form-item>
        <el-form-item label="状态">
          <el-radio-group v-model="form.status">
            <el-radio :value="1">启用</el-radio>
            <el-radio :value="0">禁用</el-radio>
          </el-radio-group>
        </el-form-item>
      </el-form>
      <template #footer>
        <el-button @click="dialogVisible = false">取消</el-button>
        <el-button type="primary" @click="handleSave">保存</el-button>
      </template>
    </el-dialog>
  </div>
</template>

<script setup>
import { ref, reactive, onMounted } from 'vue'
import { ElMessage, ElMessageBox } from 'element-plus'
import { bannerApi, fileApi } from '@/api'
import { getImageUrl } from '@/utils/format'
import { useIsMobile } from '@/composables/useIsMobile'

const { isMobile } = useIsMobile()
const tableData = ref([])
const dialogVisible = ref(false)
const form = reactive({ id: null, title: '', image: '', linkUrl: '', sort: 0, status: 1 })

const loadData = async () => {
  const res = await bannerApi.page({ page: 1, size: 100 })
  tableData.value = res.data.records
}

const openDialog = (row) => {
  if (row) Object.assign(form, row)
  else Object.assign(form, { id: null, title: '', image: '', linkUrl: '', sort: 0, status: 1 })
  dialogVisible.value = true
}

const uploadImage = async ({ file }) => {
  const res = await fileApi.upload(file, 'banner')
  form.image = res.data.url
}

const handleSave = async () => {
  if (form.id) await bannerApi.update(form)
  else await bannerApi.add(form)
  ElMessage.success('保存成功')
  dialogVisible.value = false
  loadData()
}

const handleDelete = async (id) => {
  await ElMessageBox.confirm('确定删除吗？', '提示', { type: 'warning' })
  await bannerApi.delete(id)
  ElMessage.success('删除成功')
  loadData()
}

onMounted(loadData)
</script>

<style scoped>
.page-header { margin-bottom: 16px; }
</style>
