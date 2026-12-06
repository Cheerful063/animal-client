<template>
  <div class="manage-page">
    <div class="page-header flex-between">
      <h2>分类管理</h2>
      <el-button type="primary" @click="openDialog()">新增分类</el-button>
    </div>
    <div class="card-box">
      <el-table :data="tableData" stripe style="width: 100%">
        <el-table-column v-if="!isMobile" prop="id" label="ID" min-width="60" />
        <el-table-column prop="name" label="分类名称" :min-width="isMobile ? 92 : 120" />
        <el-table-column prop="description" label="描述" :min-width="isMobile ? 150 : 200" />
        <el-table-column v-if="!isMobile" prop="sort" label="排序" min-width="80" />
        <el-table-column v-if="!isMobile" label="创建时间" min-width="170">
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
    </div>

    <el-dialog v-model="dialogVisible" :title="form.id ? '编辑分类' : '新增分类'" width="500px">
      <el-form :model="form" label-width="80px">
        <el-form-item label="名称"><el-input v-model="form.name" /></el-form-item>
        <el-form-item label="描述"><el-input v-model="form.description" /></el-form-item>
        <el-form-item label="排序"><el-input-number v-model="form.sort" :min="0" /></el-form-item>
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
import { categoryApi } from '@/api'
import { formatDateTime } from '@/utils/format'
import { useIsMobile } from '@/composables/useIsMobile'

const { isMobile } = useIsMobile()
const tableData = ref([])
const dialogVisible = ref(false)
const form = reactive({ id: null, name: '', description: '', sort: 0 })

const loadData = async () => {
  const res = await categoryApi.page({ page: 1, size: 100 })
  tableData.value = res.data.records
}

const openDialog = (row) => {
  if (row) Object.assign(form, row)
  else Object.assign(form, { id: null, name: '', description: '', sort: 0 })
  dialogVisible.value = true
}

const handleSave = async () => {
  if (form.id) await categoryApi.update(form)
  else await categoryApi.add(form)
  ElMessage.success('保存成功')
  dialogVisible.value = false
  loadData()
}

const handleDelete = async (id) => {
  await ElMessageBox.confirm('确定删除该分类吗？', '提示', { type: 'warning' })
  await categoryApi.delete(id)
  ElMessage.success('删除成功')
  loadData()
}

onMounted(loadData)
</script>

<style scoped>
.page-header { margin-bottom: 16px; }
</style>
