
&lt;template&gt;
  &lt;div class="repair-container"&gt;
    &lt;el-card&gt;
      &lt;template #header&gt;
        &lt;div class="card-header"&gt;
          &lt;span&gt;报修管理&lt;/span&gt;
        &lt;/div&gt;
      &lt;/template&gt;

      &lt;div class="search-bar"&gt;
        &lt;el-select v-model="statusFilter" placeholder="请选择状态" clearable style="width: 150px" @change="loadData"&gt;
          &lt;el-option label="待处理" value="待处理" /&gt;
          &lt;el-option label="处理中" value="处理中" /&gt;
          &lt;el-option label="已完成" value="已完成" /&gt;
        &lt;/el-select&gt;
      &lt;/div&gt;

      &lt;el-table
        v-loading="loading"
        :data="tableData"
        stripe
        style="width: 100%; margin-top: 20px"
      &gt;
        &lt;el-table-column prop="orderNo" label="工单编号" width="180" /&gt;
        &lt;el-table-column label="报修人" width="120"&gt;
          &lt;template #default="{ row }"&gt;
            {{ getStudentName(row.studentId) }}
          &lt;/template&gt;
        &lt;/el-table-column&gt;
        &lt;el-table-column label="宿舍" width="120"&gt;
          &lt;template #default="{ row }"&gt;
            {{ getDormInfo(row.dormId) }}
          &lt;/template&gt;
        &lt;/el-table-column&gt;
        &lt;el-table-column prop="type" label="类型" width="100" /&gt;
        &lt;el-table-column label="状态" width="100"&gt;
          &lt;template #default="{ row }"&gt;
            &lt;el-tag :type="getStatusType(row.status)"&gt;
              {{ row.status }}
            &lt;/el-tag&gt;
          &lt;/template&gt;
        &lt;/el-table-column&gt;
        &lt;el-table-column label="时间" width="180"&gt;
          &lt;template #default="{ row }"&gt;
            {{ formatDate(row.createTime) }}
          &lt;/template&gt;
        &lt;/el-table-column&gt;
        &lt;el-table-column label="操作" width="250" fixed="right"&gt;
          &lt;template #default="{ row }"&gt;
            &lt;el-button type="primary" size="small" @click="handleView(row)"&gt;查看&lt;/el-button&gt;
            &lt;el-dropdown v-if="row.status !== '已完成'" trigger="click" @command="(cmd) =&gt; handleChangeStatus(row, cmd)"&gt;
              &lt;el-button type="success" size="small"&gt;
                变更状态&lt;el-icon class="el-icon--right"&gt;&lt;arrow-down /&gt;&lt;/el-icon&gt;
              &lt;/el-button&gt;
              &lt;template #dropdown&gt;
                &lt;el-dropdown-menu&gt;
                  &lt;el-dropdown-item v-if="row.status === '待处理'" command="处理中"&gt;处理中&lt;/el-dropdown-item&gt;
                  &lt;el-dropdown-item command="已完成"&gt;已完成&lt;/el-dropdown-item&gt;
                &lt;/el-dropdown-menu&gt;
              &lt;/template&gt;
            &lt;/el-dropdown&gt;
            &lt;el-button type="danger" size="small" @click="handleDelete(row)"&gt;删除&lt;/el-button&gt;
          &lt;/template&gt;
        &lt;/el-table-column&gt;
      &lt;/el-table&gt;

      &lt;el-pagination
        v-model:current-page="currentPage"
        v-model:page-size="pageSize"
        :total="total"
        :page-sizes="[10, 20, 50, 100]"
        layout="total, sizes, prev, pager, next, jumper"
        style="margin-top: 20px; justify-content: flex-end"
        @size-change="loadData"
        @current-change="loadData"
      /&gt;
    &lt;/el-card&gt;

    &lt;el-dialog v-model="viewDialogVisible" title="报修详情" width="600px"&gt;
      &lt;el-descriptions :column="2" border&gt;
        &lt;el-descriptions-item label="工单编号"&gt;{{ currentRepair.orderNo }}&lt;/el-descriptions-item&gt;
        &lt;el-descriptions-item label="状态"&gt;
          &lt;el-tag :type="getStatusType(currentRepair.status)"&gt;{{ currentRepair.status }}&lt;/el-tag&gt;
        &lt;/el-descriptions-item&gt;
        &lt;el-descriptions-item label="报修人"&gt;{{ getStudentName(currentRepair.studentId) }}&lt;/el-descriptions-item&gt;
        &lt;el-descriptions-item label="宿舍"&gt;{{ getDormInfo(currentRepair.dormId) }}&lt;/el-descriptions-item&gt;
        &lt;el-descriptions-item label="类型"&gt;{{ currentRepair.type }}&lt;/el-descriptions-item&gt;
        &lt;el-descriptions-item label="报修时间"&gt;{{ formatDate(currentRepair.createTime) }}&lt;/el-descriptions-item&gt;
        &lt;el-descriptions-item label="问题描述" :span="2"&gt;{{ currentRepair.description }}&lt;/el-descriptions-item&gt;
      &lt;/el-descriptions&gt;
      &lt;template #footer&gt;
        &lt;el-button @click="viewDialogVisible = false"&gt;关闭&lt;/el-button&gt;
      &lt;/template&gt;
    &lt;/el-dialog&gt;
  &lt;/div&gt;
&lt;/template&gt;

&lt;script setup&gt;
import { ref, reactive, onMounted } from 'vue'
import { ElMessage, ElMessageBox } from 'element-plus'
import { db } from '../../utils/cloudbase'

const loading = ref(false)
const viewDialogVisible = ref(false)
const statusFilter = ref('')

const tableData = ref([])
const studentList = ref([])
const dormList = ref([])
const currentPage = ref(1)
const pageSize = ref(10)
const total = ref(0)

const currentRepair = reactive({
  _id: '',
  orderNo: '',
  studentId: '',
  dormId: '',
  type: '',
  description: '',
  status: '',
  createTime: ''
})

const getStatusType = (status) =&gt; {
  const map = {
    '待处理': 'info',
    '处理中': 'primary',
    '已完成': 'success'
  }
  return map[status] || 'info'
}

const formatDate = (dateStr) =&gt; {
  if (!dateStr) return '-'
  const date = new Date(dateStr)
  return date.toLocaleString('zh-CN')
}

const loadData = async () =&gt; {
  loading.value = true
  try {
    const result = await db.collection('repairs').get()
    let data = result.data

    if (statusFilter.value) {
      data = data.filter(item =&gt; item.status === statusFilter.value)
    }

    data.sort((a, b) =&gt; new Date(b.createTime) - new Date(a.createTime))
    total.value = data.length
    const start = (currentPage.value - 1) * pageSize.value
    tableData.value = data.slice(start, start + pageSize.value)
  } catch (error) {
    ElMessage.error('加载数据失败')
  } finally {
    loading.value = false
  }
}

const loadStudents = async () =&gt; {
  const result = await db.collection('users').get()
  studentList.value = result.data
}

const loadDorms = async () =&gt; {
  const result = await db.collection('dorms').get()
  dormList.value = result.data
}

const getStudentName = (studentId) =&gt; {
  const student = studentList.value.find(s =&gt; s._id === studentId)
  return student ? student.name : '-'
}

const getDormInfo = (dormId) =&gt; {
  const dorm = dormList.value.find(d =&gt; d._id === dormId)
  return dorm ? `${dorm.building}${dorm.roomNo}` : '-'
}

const handleView = (row) =&gt; {
  Object.assign(currentRepair, row)
  viewDialogVisible.value = true
}

const handleChangeStatus = async (row, newStatus) =&gt; {
  try {
    await ElMessageBox.confirm(`确定要将状态变更为"${newStatus}"吗？`, '提示', {
      confirmButtonText: '确定',
      cancelButtonText: '取消',
      type: 'warning'
    })
    await db.collection('repairs').doc(row._id).update({
      status: newStatus,
      updateTime: new Date().toISOString()
    })
    ElMessage.success('状态变更成功')
    loadData()
  } catch (error) {
    if (error !== 'cancel') {
      ElMessage.error('操作失败')
    }
  }
}

const handleDelete = async (row) =&gt; {
  try {
    await ElMessageBox.confirm(`确定要删除此报修工单吗？`, '提示', {
      confirmButtonText: '确定',
      cancelButtonText: '取消',
      type: 'warning'
    })
    await db.collection('repairs').doc(row._id).remove()
    ElMessage.success('删除成功')
    loadData()
  } catch (error) {
    if (error !== 'cancel') {
      ElMessage.error('删除失败')
    }
  }
}

onMounted(() =&gt; {
  loadData()
  loadStudents()
  loadDorms()
})
&lt;/script&gt;

&lt;style scoped&gt;
.repair-container {
  width: 100%;
}

.card-header {
  font-weight: bold;
  font-size: 16px;
}

.search-bar {
  display: flex;
  gap: 10px;
}
&lt;/style&gt;
