<template>
  <div class="manage-page">
    <div class="page-header flex-between">
      <h2>宠物管理</h2>
      <el-button type="primary" @click="openDialog()">新增宠物</el-button>
    </div>

    <div class="search-bar card-box">
      <el-form :inline="true" :model="query">
        <el-form-item label="名称">
          <el-input v-model="query.name" placeholder="宠物名称" clearable />
        </el-form-item>
        <el-form-item label="分类">
          <el-select v-model="query.categoryId" placeholder="全部分类" clearable style="width: 140px">
            <el-option v-for="cat in categories" :key="cat.id" :label="cat.name" :value="cat.id" />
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
        <el-table-column label="图片" :min-width="isMobile ? 58 : 80">
          <template #default="{ row }">
            <el-image :src="getImageUrl(row.image)" style="width: 50px; height: 50px" fit="cover" />
          </template>
        </el-table-column>
        <el-table-column prop="name" label="名称" :min-width="isMobile ? 76 : 100" />
        <el-table-column prop="categoryName" label="分类" :min-width="isMobile ? 60 : 80" />
        <el-table-column v-if="!isMobile" prop="breed" label="品种" min-width="100" />
        <el-table-column v-if="!isMobile" prop="gender" label="性别" min-width="60" />
        <el-table-column v-if="!isMobile" prop="age" label="年龄" min-width="80" />
        <el-table-column label="状态" :min-width="isMobile ? 70 : 90">
          <template #default="{ row }">
            <el-tag :type="['success', 'info', 'warning'][row.adoptionStatus]">
              {{ ['待领养', '已领养', '审核中'][row.adoptionStatus] }}
            </el-tag>
          </template>
        </el-table-column>
        <el-table-column v-if="!isMobile" label="创建时间" min-width="170">
          <template #default="{ row }">{{ formatDateTime(row.createTime) }}</template>
        </el-table-column>
        <el-table-column label="操作" :width="isMobile ? 72 : 152" fixed="right">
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

    <el-dialog v-model="dialogVisible" :title="form.id ? '编辑宠物' : '新增宠物'" width="600px">
      <el-form :model="form" label-width="80px">
        <el-form-item label="名称"><el-input v-model="form.name" /></el-form-item>
        <el-form-item label="分类">
          <el-select v-model="form.categoryId" style="width: 100%">
            <el-option v-for="cat in categories" :key="cat.id" :label="cat.name" :value="cat.id" />
          </el-select>
        </el-form-item>
        <el-form-item label="品种"><el-input v-model="form.breed" /></el-form-item>
        <el-form-item label="性别">
          <el-radio-group v-model="form.gender">
            <el-radio value="公">公</el-radio>
            <el-radio value="母">母</el-radio>
          </el-radio-group>
        </el-form-item>
        <el-form-item label="年龄"><el-input v-model="form.age" /></el-form-item>
        <el-form-item label="健康"><el-input v-model="form.healthStatus" /></el-form-item>
        <el-form-item label="状态">
          <el-select v-model="form.adoptionStatus">
            <el-option label="待领养" :value="0" />
            <el-option label="已领养" :value="1" />
            <el-option label="审核中" :value="2" />
          </el-select>
        </el-form-item>
        <el-form-item label="图片">
          <el-upload :show-file-list="false" :http-request="uploadImage" accept="image/*">
            <el-image v-if="form.image" :src="getImageUrl(form.image)" style="width: 100px; height: 100px" fit="cover" />
            <el-button v-else>上传图片</el-button>
          </el-upload>
        </el-form-item>
        <el-form-item label="描述"><el-input v-model="form.description" type="textarea" :rows="3" /></el-form-item>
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
import { petApi, categoryApi, fileApi } from '@/api'
import { formatDateTime, getImageUrl } from '@/utils/format'
import { useIsMobile } from '@/composables/useIsMobile'

const { isMobile } = useIsMobile()
const categories = ref([])
const tableData = ref([])
const total = ref(0)
const dialogVisible = ref(false)
const query = reactive({ page: 1, size: 10, name: '', categoryId: null })
const form = reactive({
  id: null, name: '', categoryId: null, breed: '', gender: '公',
  age: '', healthStatus: '健康', description: '', image: '', adoptionStatus: 0
})

const loadData = async () => {
  const res = await petApi.page(query)
  tableData.value = res.data.records
  total.value = res.data.total
}

const openDialog = (row) => {
  if (row) {
    Object.assign(form, row)
  } else {
    Object.assign(form, {
      id: null, name: '', categoryId: categories.value[0]?.id, breed: '', gender: '公',
      age: '', healthStatus: '健康', description: '', image: '', adoptionStatus: 0
    })
  }
  dialogVisible.value = true
}

const uploadImage = async ({ file }) => {
  const res = await fileApi.upload(file, 'pet')
  form.image = res.data.url
}

const handleSave = async () => {
  if (form.id) {
    await petApi.update(form)
  } else {
    await petApi.add(form)
  }
  ElMessage.success('保存成功')
  dialogVisible.value = false
  loadData()
}

const handleDelete = async (id) => {
  await ElMessageBox.confirm('确定删除该宠物吗？', '提示', { type: 'warning' })
  await petApi.delete(id)
  ElMessage.success('删除成功')
  loadData()
}

onMounted(async () => {
  const catRes = await categoryApi.list()
  categories.value = catRes.data
  loadData()
})
</script>

<style scoped>
.page-header {
  margin-bottom: 16px;
}

.search-bar {
  margin-bottom: 16px;
}
</style>
