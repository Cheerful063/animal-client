<template>
  <div class="manage-page">
    <h2 class="page-header">评论管理</h2>
    <div class="card-box">
      <el-table :data="tableData" stripe style="width: 100%">
        <el-table-column v-if="!isMobile" prop="id" label="ID" min-width="60" />
        <el-table-column prop="nickname" label="用户" :min-width="isMobile ? 70 : 100" />
        <el-table-column v-if="!isMobile" prop="petName" label="宠物" min-width="100" />
        <el-table-column prop="content" label="评论内容" :min-width="isMobile ? 170 : 300" show-overflow-tooltip />
        <el-table-column v-if="!isMobile" label="评论时间" min-width="170">
          <template #default="{ row }">{{ formatDateTime(row.createTime) }}</template>
        </el-table-column>
        <el-table-column label="操作" :width="isMobile ? 70 : 100" fixed="right">
          <template #default="{ row }">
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
  </div>
</template>

<script setup>
import { ref, reactive, onMounted } from 'vue'
import { ElMessage, ElMessageBox } from 'element-plus'
import { commentApi } from '@/api'
import { formatDateTime } from '@/utils/format'
import { useIsMobile } from '@/composables/useIsMobile'

const { isMobile } = useIsMobile()
const tableData = ref([])
const total = ref(0)
const query = reactive({ page: 1, size: 10 })

const loadData = async () => {
  const res = await commentApi.page(query)
  tableData.value = res.data.records
  total.value = res.data.total
}

const handleDelete = async (id) => {
  await ElMessageBox.confirm('确定删除该评论吗？', '提示', { type: 'warning' })
  await commentApi.delete(id)
  ElMessage.success('删除成功')
  loadData()
}

onMounted(loadData)
</script>

<style scoped>
.page-header { margin-bottom: 16px; }
</style>
