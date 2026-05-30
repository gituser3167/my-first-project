
&lt;template&gt;
  &lt;div class="student-container"&gt;
    &lt;el-card&gt;
      &lt;template #header&gt;
        &lt;div class="card-header"&gt;
          &lt;span&gt;学生管理&lt;/span&gt;
        &lt;/div&gt;
      &lt;/template&gt;

      &lt;div class="search-bar"&gt;
        &lt;el-input
          v-model="searchQuery"
          placeholder="请输入学号或姓名搜索"
          clearable
          style="width: 300px"
          @keyup.enter="loadData"
        &gt;
          &lt;template #prefix&gt;
            &lt;el-icon&gt;&lt;Search /&gt;&lt;/el-icon&gt;
          &lt;/template&gt;
        &lt;/el-input&gt;
        &lt;el-button type="primary" @click="loadData"&gt;搜索&lt;/el-button&gt;
        &lt;el-button type="success" @click="handleAdd"&gt;新增学生&lt;/el-button&gt;
      &lt;/div&gt;

      &lt;el-table
        v-loading="loading"
        :data="tableData"
        stripe
        style="width: 100%; margin-top: 20px"
      &gt;
        &lt;el-table-column prop="studentId" label="学号" width="140" /&gt;
        &lt;el-table-column prop="name" label="姓名" width="120" /&gt;
        &lt;el-table-column prop="gender" label="性别" width="80" /&gt;
        &lt;el-table-column prop="dormId" label="宿舍号" width="120"&gt;
          &lt;template #default="{ row }"&gt;
            {{ getDormInfo(row.dormId) }}
          &lt;/template&gt;
        &lt;/el-table-column&gt;
        &lt;el-table-column prop="phone" label="手机号" width="150" /&gt;
        &lt;el-table-column label="操作" width="200" fixed="right"&gt;
          &lt;template #default="{ row }"&gt;
            &lt;el-button type="primary" size="small" @click="handleEdit(row)"&gt;编辑&lt;/el-button&gt;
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

    &lt;el-dialog
      v-model="dialogVisible"
      :title="dialogTitle"
      width="500px"
      @close="resetForm"
    &gt;
      &lt;el-form :model="form" :rules="rules" ref="formRef" label-width="80px"&gt;
        &lt;el-form-item label="学号" prop="studentId"&gt;
          &lt;el-input v-model="form.studentId" placeholder="请输入学号" /&gt;
        &lt;/el-form-item&gt;
        &lt;el-form-item label="姓名" prop="name"&gt;
          &lt;el-input v-model="form.name" placeholder="请输入姓名" /&gt;
        &lt;/el-form-item&gt;
        &lt;el-form-item label="性别" prop="gender"&gt;
          &lt;el-radio-group v-model="form.gender"&gt;
            &lt;el-radio label="男"&gt;男&lt;/el-radio&gt;
            &lt;el-radio label="女"&gt;女&lt;/el-radio&gt;
          &lt;/el-radio-group&gt;
        &lt;/el-form-item&gt;
        &lt;el-form-item label="宿舍" prop="dormId"&gt;
          &lt;el-select v-model="form.dormId" placeholder="请选择宿舍" style="width: 100%"&gt;
            &lt;el-option
              v-for="dorm in dormList"
              :key="dorm._id"
              :label="dorm.building + dorm.roomNo"
              :value="dorm._id"
            /&gt;
          &lt;/el-select&gt;
        &lt;/el-form-item&gt;
        &lt;el-form-item label="手机号" prop="phone"&gt;
          &lt;el-input v-model="form.phone" placeholder="请输入手机号" /&gt;
        &lt;/el-form-item&gt;
      &lt;/el-form&gt;
      &lt;template #footer&gt;
        &lt;el-button @click="dialogVisible = false"&gt;取消&lt;/el-button&gt;
        &lt;el-button type="primary" :loading="submitLoading" @click="handleSubmit"&gt;确定&lt;/el-button&gt;
      &lt;/template&gt;
    &lt;/el-dialog&gt;
  &lt;/div&gt;
&lt;/template&gt;

&lt;script setup&gt;
import { ref, reactive, onMounted, computed } from 'vue'
import { ElMessage, ElMessageBox } from 'element-plus'
import { db } from '../../utils/cloudbase'

const loading = ref(false)
const submitLoading = ref(false)
const dialogVisible = ref(false)
const dialogTitle = computed(() =&gt; (form._id ? '编辑学生' : '新增学生'))
const formRef = ref(null)

const tableData = ref([])
const dormList = ref([])
const searchQuery = ref('')
const currentPage = ref(1)
const pageSize = ref(10)
const total = ref(0)

const form = reactive({
  _id: '',
  studentId: '',
  name: '',
  gender: '男',
  dormId: '',
  phone: ''
})

const rules = {
  studentId: [{ required: true, message: '请输入学号', trigger: 'blur' }],
  name: [{ required: true, message: '请输入姓名', trigger: 'blur' }],
  gender: [{ required: true, message: '请选择性别', trigger: 'change' }],
  phone: [{ required: true, message: '请输入手机号', trigger: 'blur' }]
}

const loadData = async () =&gt; {
  loading.value = true
  try {
    const result = await db.collection('users').get()
    let data = result.data

    if (searchQuery.value) {
      data = data.filter(
        item =&gt;
          item.studentId.includes(searchQuery.value) ||
          item.name.includes(searchQuery.value)
      )
    }

    total.value = data.length
    const start = (currentPage.value - 1) * pageSize.value
    tableData.value = data.slice(start, start + pageSize.value)
  } catch (error) {
    ElMessage.error('加载数据失败')
  } finally {
    loading.value = false
  }
}

const loadDorms = async () =&gt; {
  const result = await db.collection('dorms').get()
  dormList.value = result.data
}

const getDormInfo = (dormId) =&gt; {
  const dorm = dormList.value.find(d =&gt; d._id === dormId)
  return dorm ? `${dorm.building}${dorm.roomNo}` : '-'
}

const handleAdd = () =&gt; {
  resetForm()
  dialogVisible.value = true
}

const handleEdit = (row) =&gt; {
  Object.assign(form, row)
  dialogVisible.value = true
}

const handleDelete = async (row) =&gt; {
  try {
    await ElMessageBox.confirm(`确定要删除学生"${row.name}"吗？`, '提示', {
      confirmButtonText: '确定',
      cancelButtonText: '取消',
      type: 'warning'
    })
    await db.collection('users').doc(row._id).remove()
    ElMessage.success('删除成功')
    loadData()
  } catch (error) {
    if (error !== 'cancel') {
      ElMessage.error('删除失败')
    }
  }
}

const handleSubmit = async () =&gt; {
  if (!formRef.value) return
  await formRef.value.validate(async (valid) =&gt; {
    if (valid) {
      submitLoading.value = true
      try {
        if (form._id) {
          await db.collection('users').doc(form._id).update({ ...form })
          ElMessage.success('编辑成功')
        } else {
          await db.collection('users').add({ ...form })
          ElMessage.success('新增成功')
        }
        dialogVisible.value = false
        loadData()
      } catch (error) {
        ElMessage.error('操作失败')
      } finally {
        submitLoading.value = false
      }
    }
  })
}

const resetForm = () =&gt; {
  Object.assign(form, {
    _id: '',
    studentId: '',
    name: '',
    gender: '男',
    dormId: '',
    phone: ''
  })
  formRef.value?.resetFields()
}

onMounted(() =&gt; {
  loadData()
  loadDorms()
})
&lt;/script&gt;

&lt;style scoped&gt;
.student-container {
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
