
&lt;template&gt;
  &lt;div class="dorm-container"&gt;
    &lt;el-card&gt;
      &lt;template #header&gt;
        &lt;div class="card-header"&gt;
          &lt;span&gt;宿舍管理&lt;/span&gt;
        &lt;/div&gt;
      &lt;/template&gt;

      &lt;div class="search-bar"&gt;
        &lt;el-button type="success" @click="handleAdd"&gt;新增宿舍&lt;/el-button&gt;
      &lt;/div&gt;

      &lt;el-table
        v-loading="loading"
        :data="tableData"
        stripe
        style="width: 100%; margin-top: 20px"
      &gt;
        &lt;el-table-column prop="building" label="楼栋" width="120" /&gt;
        &lt;el-table-column prop="roomNo" label="房间号" width="120" /&gt;
        &lt;el-table-column prop="capacity" label="可住人数" width="100" /&gt;
        &lt;el-table-column prop="occupied" label="已住人数" width="100" /&gt;
        &lt;el-table-column label="状态" width="100"&gt;
          &lt;template #default="{ row }"&gt;
            &lt;el-tag :type="row.status === '正常' ? 'success' : 'danger'"&gt;
              {{ row.status }}
            &lt;/el-tag&gt;
          &lt;/template&gt;
        &lt;/el-table-column&gt;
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
      &lt;el-form :model="form" :rules="rules" ref="formRef" label-width="100px"&gt;
        &lt;el-form-item label="楼栋" prop="building"&gt;
          &lt;el-select v-model="form.building" placeholder="请选择楼栋" style="width: 100%"&gt;
            &lt;el-option label="A栋" value="A栋" /&gt;
            &lt;el-option label="B栋" value="B栋" /&gt;
            &lt;el-option label="C栋" value="C栋" /&gt;
            &lt;el-option label="D栋" value="D栋" /&gt;
          &lt;/el-select&gt;
        &lt;/el-form-item&gt;
        &lt;el-form-item label="房间号" prop="roomNo"&gt;
          &lt;el-input v-model="form.roomNo" placeholder="请输入房间号" /&gt;
        &lt;/el-form-item&gt;
        &lt;el-form-item label="可住人数" prop="capacity"&gt;
          &lt;el-input-number v-model="form.capacity" :min="1" :max="10" style="width: 100%" /&gt;
        &lt;/el-form-item&gt;
        &lt;el-form-item label="已住人数" prop="occupied"&gt;
          &lt;el-input-number v-model="form.occupied" :min="0" :max="form.capacity" style="width: 100%" /&gt;
        &lt;/el-form-item&gt;
        &lt;el-form-item label="状态" prop="status"&gt;
          &lt;el-radio-group v-model="form.status"&gt;
            &lt;el-radio label="正常"&gt;正常&lt;/el-radio&gt;
            &lt;el-radio label="维修中"&gt;维修中&lt;/el-radio&gt;
          &lt;/el-radio-group&gt;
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
const dialogTitle = computed(() =&gt; (form._id ? '编辑宿舍' : '新增宿舍'))
const formRef = ref(null)

const tableData = ref([])
const currentPage = ref(1)
const pageSize = ref(10)
const total = ref(0)

const form = reactive({
  _id: '',
  building: '',
  roomNo: '',
  capacity: 4,
  occupied: 0,
  status: '正常'
})

const rules = {
  building: [{ required: true, message: '请选择楼栋', trigger: 'change' }],
  roomNo: [{ required: true, message: '请输入房间号', trigger: 'blur' }],
  capacity: [{ required: true, message: '请输入可住人数', trigger: 'blur' }],
  status: [{ required: true, message: '请选择状态', trigger: 'change' }]
}

const loadData = async () =&gt; {
  loading.value = true
  try {
    const result = await db.collection('dorms').get()
    total.value = result.data.length
    const start = (currentPage.value - 1) * pageSize.value
    tableData.value = result.data.slice(start, start + pageSize.value)
  } catch (error) {
    ElMessage.error('加载数据失败')
  } finally {
    loading.value = false
  }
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
    await ElMessageBox.confirm(`确定要删除宿舍"${row.building}${row.roomNo}"吗？`, '提示', {
      confirmButtonText: '确定',
      cancelButtonText: '取消',
      type: 'warning'
    })
    await db.collection('dorms').doc(row._id).remove()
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
          await db.collection('dorms').doc(form._id).update({ ...form })
          ElMessage.success('编辑成功')
        } else {
          await db.collection('dorms').add({ ...form })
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
    building: '',
    roomNo: '',
    capacity: 4,
    occupied: 0,
    status: '正常'
  })
  formRef.value?.resetFields()
}

onMounted(() =&gt; {
  loadData()
})
&lt;/script&gt;

&lt;style scoped&gt;
.dorm-container {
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
