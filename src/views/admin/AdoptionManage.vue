<template>
  <div class="manage-page">
    <h2 class="page-header">领养审核</h2>
    <div class="search-bar card-box">
      <el-form :inline="true">
        <el-form-item label="状态">
          <el-select v-model="query.status" placeholder="全部" clearable style="width: 140px">
            <el-option label="待审核" :value="0" />
            <el-option label="已通过" :value="1" />
            <el-option label="已驳回" :value="2" />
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
        <el-table-column prop="nickname" label="申请人" :min-width="isMobile ? 76 : 100" />
        <el-table-column prop="petName" label="宠物" :min-width="isMobile ? 76 : 100" />
        <el-table-column v-if="!isMobile" label="宠物图片" min-width="80">
          <template #default="{ row }">
            <el-image :src="getImageUrl(row.petImage)" style="width: 50px; height: 50px" fit="cover" />
          </template>
        </el-table-column>
        <el-table-column prop="reason" label="申请理由" :min-width="isMobile ? 140 : 200" show-overflow-tooltip />
        <el-table-column prop="contact" label="联系方式" :min-width="isMobile ? 100 : 120" />
        <el-table-column label="状态" :min-width="isMobile ? 68 : 90">
          <template #default="{ row }">
            <el-tag :type="['warning', 'success', 'danger'][row.status]">
              {{ ['待审核', '已通过', '已驳回'][row.status] }}
            </el-tag>
          </template>
        </el-table-column>
        <el-table-column v-if="!isMobile" label="申请时间" min-width="170">
          <template #default="{ row }">{{ formatDateTime(row.createTime) }}</template>
        </el-table-column>
        <el-table-column label="操作" :width="isMobile ? 106 : 160" :fixed="isMobile ? false : 'right'">
          <template #default="{ row }">
            <template v-if="row.status === 0">
              <el-button type="success" link @click="handleAudit(row.id, 1)">
                <el-icon><Check /></el-icon><span v-if="!isMobile">通过</span>
              </el-button>
              <el-button type="danger" link @click="openReject(row)">
                <el-icon><Close /></el-icon><span v-if="!isMobile">驳回</span>
              </el-button>
            </template>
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

    <el-dialog v-model="rejectVisible" title="驳回申请" width="400px">
      <el-input v-model="rejectRemark" type="textarea" :rows="3" placeholder="请输入驳回原因" />
      <template #footer>
        <el-button @click="rejectVisible = false">取消</el-button>
        <el-button type="danger" @click="confirmReject">确认驳回</el-button>
      </template>
    </el-dialog>
  </div>
</template>

<script setup>
import { ref, reactive, onMounted } from 'vue'
import { ElMessage, ElMessageBox } from 'element-plus'
import { adoptionApi } from '@/api'
import { formatDateTime, getImageUrl } from '@/utils/format'
import { useIsMobile } from '@/composables/useIsMobile'

const { isMobile } = useIsMobile()
const tableData = ref([])
const total = ref(0)
const query = reactive({ page: 1, size: 10, status: null })
const rejectVisible = ref(false)
const rejectRemark = ref('')
const rejectId = ref(null)

const loadData = async () => {
  const res = await adoptionApi.page(query)
  tableData.value = res.data.records
  total.value = res.data.total
}

const handleAudit = async (id, status) => {
  await adoptionApi.audit(id, { status, auditRemark: status === 1 ? '审核通过' : '' })
  ElMessage.success('审核成功')
  loadData()
}

const openReject = (row) => {
  rejectId.value = row.id
  rejectRemark.value = ''
  rejectVisible.value = true
}

const confirmReject = async () => {
  await adoptionApi.audit(rejectId.value, { status: 2, auditRemark: rejectRemark.value })
  ElMessage.success('已驳回')
  rejectVisible.value = false
  loadData()
}

const handleDelete = async (id) => {
  await ElMessageBox.confirm('确定删除吗？', '提示', { type: 'warning' })
  await adoptionApi.delete(id)
  ElMessage.success('删除成功')
  loadData()
}

onMounted(loadData)
</script>

<style scoped>
.page-header { margin-bottom: 16px; }
.search-bar { margin-bottom: 16px; }
</style>
