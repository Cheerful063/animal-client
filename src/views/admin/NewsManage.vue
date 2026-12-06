<template>
  <div class="manage-page">
    <div class="page-header flex-between">
      <h2>资讯管理</h2>
      <el-button type="primary" @click="openDialog()">新增资讯</el-button>
    </div>
    <div class="card-box">
      <el-table :data="tableData" stripe style="width: 100%">
        <el-table-column v-if="!isMobile" prop="id" label="ID" min-width="60" />
        <el-table-column prop="title" label="标题" :min-width="isMobile ? 150 : 200" show-overflow-tooltip />
        <el-table-column label="封面" :min-width="isMobile ? 64 : 80">
          <template #default="{ row }">
            <el-image :src="getImageUrl(row.cover)" style="width: 50px; height: 50px" fit="cover" />
          </template>
        </el-table-column>
        <el-table-column v-if="!isMobile" prop="viewCount" label="浏览量" min-width="80" />
        <el-table-column v-if="!isMobile" label="发布时间" min-width="170">
          <template #default="{ row }">{{ formatDateTime(row.createTime) }}</template>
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
      <el-pagination
        v-model:current-page="query.page"
        v-model:page-size="query.size"
        :total="total"
        layout="total, prev, pager, next"
        style="margin-top: 16px; justify-content: flex-end"
        @change="loadData"
      />
    </div>

    <el-dialog v-model="dialogVisible" :title="form.id ? '编辑资讯' : '新增资讯'" width="600px">
      <el-form :model="form" label-width="80px">
        <el-form-item label="标题"><el-input v-model="form.title" /></el-form-item>
        <el-form-item label="封面">
          <el-upload :show-file-list="false" :http-request="uploadCover" accept="image/*">
            <el-image v-if="form.cover" :src="getImageUrl(form.cover)" style="width: 100px; height: 60px" fit="cover" />
            <el-button v-else>上传封面</el-button>
          </el-upload>
        </el-form-item>
        <el-form-item label="内容"><el-input v-model="form.content" type="textarea" :rows="6" /></el-form-item>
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
import { newsApi, fileApi } from '@/api'
import { formatDateTime, getImageUrl } from '@/utils/format'
import { useIsMobile } from '@/composables/useIsMobile'

const { isMobile } = useIsMobile()
const tableData = ref([])
const total = ref(0)
const dialogVisible = ref(false)
const query = reactive({ page: 1, size: 10 })
const form = reactive({ id: null, title: '', cover: '', content: '' })

const loadData = async () => {
  const res = await newsApi.page(query)
  tableData.value = res.data.records
  total.value = res.data.total
}

const openDialog = (row) => {
  if (row) Object.assign(form, row)
  else Object.assign(form, { id: null, title: '', cover: '', content: '' })
  dialogVisible.value = true
}

const uploadCover = async ({ file }) => {
  const res = await fileApi.upload(file, 'news')
  form.cover = res.data.url
}

const handleSave = async () => {
  if (form.id) await newsApi.update(form)
  else await newsApi.add(form)
  ElMessage.success('保存成功')
  dialogVisible.value = false
  loadData()
}

const handleDelete = async (id) => {
  await ElMessageBox.confirm('确定删除吗？', '提示', { type: 'warning' })
  await newsApi.delete(id)
  ElMessage.success('删除成功')
  loadData()
}

onMounted(loadData)
</script>

<style scoped>
.page-header { margin-bottom: 16px; }
</style>
