<template>
  <div class="manage-page">
    <h2 class="page-header">用户管理</h2>
    <div class="search-bar card-box">
      <el-form :inline="true">
        <el-form-item label="用户名">
          <el-input v-model="query.username" placeholder="搜索用户名" clearable />
        </el-form-item>
        <el-form-item label="角色">
          <el-select v-model="query.role" placeholder="全部" clearable style="width: 120px">
            <el-option label="管理员" value="admin" />
            <el-option label="普通用户" value="user" />
          </el-select>
        </el-form-item>
        <el-form-item>
          <el-button type="primary" @click="loadData">搜索</el-button>
        </el-form-item>
      </el-form>
    </div>
    <div class="card-box">
      <el-table :data="tableData" stripe style="width: 100%">
        <el-table-column v-if="!isMobile" prop="id" label="ID" min-width="60" />
        <el-table-column prop="username" label="用户名" :min-width="isMobile ? 84 : 120" />
        <el-table-column v-if="!isMobile" prop="nickname" label="昵称" min-width="100" />
        <el-table-column v-if="!isMobile" prop="phone" label="手机号" min-width="120" />
        <el-table-column label="角色" :min-width="isMobile ? 90 : 100">
          <template #default="{ row }">
            <el-tag :type="row.role === 'admin' ? 'danger' : ''">{{ row.role === 'admin' ? '管理员' : '普通用户' }}</el-tag>
          </template>
        </el-table-column>
        <el-table-column label="状态" :min-width="isMobile ? 66 : 80">
          <template #default="{ row }">
            <el-switch
              :model-value="row.status === 1"
              @change="(val) => handleStatusChange(row.id, val ? 1 : 0)"
            />
          </template>
        </el-table-column>
        <el-table-column v-if="!isMobile" label="注册时间" min-width="170">
          <template #default="{ row }">{{ formatDateTime(row.createTime) }}</template>
        </el-table-column>
        <el-table-column label="操作" :width="isMobile ? 70 : 90" fixed="right">
          <template #default="{ row }">
            <el-button v-if="row.role !== 'admin'" type="danger" link @click="handleDelete(row.id)">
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
import { userApi } from '@/api'
import { formatDateTime } from '@/utils/format'
import { useIsMobile } from '@/composables/useIsMobile'

const { isMobile } = useIsMobile()
const tableData = ref([])
const total = ref(0)
const query = reactive({ page: 1, size: 10, username: '', role: '' })

const loadData = async () => {
  const res = await userApi.page(query)
  tableData.value = res.data.records
  total.value = res.data.total
}

const handleStatusChange = async (id, status) => {
  await userApi.updateStatus(id, status)
  ElMessage.success('状态更新成功')
  loadData()
}

const handleDelete = async (id) => {
  await ElMessageBox.confirm('确定删除该用户吗？', '提示', { type: 'warning' })
  await userApi.delete(id)
  ElMessage.success('删除成功')
  loadData()
}

onMounted(loadData)
</script>

<style scoped>
.page-header { margin-bottom: 16px; }
.search-bar { margin-bottom: 16px; }
</style>
