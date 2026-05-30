
&lt;template&gt;
  &lt;div class="notice-container"&gt;
    &lt;el-card&gt;
      &lt;template #header&gt;
        &lt;div class="card-header"&gt;
          &lt;span&gt;通知公告&lt;/span&gt;
        &lt;/div&gt;
      &lt;/template&gt;

      &lt;div class="search-bar"&gt;
        &lt;el-button type="success" @click="handleAdd"&gt;新增通知&lt;/el-button&gt;
      &lt;/div&gt;

      &lt;el-table
        v-loading="loading"
        :data="tableData"
        stripe
        style="width: 100%; margin-top: 20px"
      &gt;
        &lt;el-table-column label="置顶" width="80" align="center"&gt;
          &lt;template #default="{ row }"&gt;
            &lt;el-tag v-if="row.isTop" type="danger" size="small"&gt;置顶&lt;/el-tag&gt;
            &lt;span v-else&gt;-&lt;/span&gt;
          &lt;/template&gt;
        &lt;/el-table-column&gt;
        &lt;el-table-column prop="title" label="标题" /&gt;
        &lt;el-table-column label="发布时间" width="180"&gt;
          &lt;template #default="{ row }"&gt;
            {{ formatDate(row.createTime) }}
          &lt;/template&gt;
        &lt;/el-table-column&gt;
        &lt;el-table-column label="操作" width="250" fixed="right"&gt;
          &lt;template #default="{ row }"&gt;
            &lt;el-button v-if="!row.isTop" type="primary" size="small" @click="handleTop(row)"&gt;置顶&lt;/el-button&gt;
            &lt;el-button v-else type="info" size="small" @click="handleCancelTop(row)"&gt;取消置顶&lt;/el-button&gt;
            &lt;el-button type="warning" size="small" @click="handleEdit(row)"&gt;编辑&lt;/el-button&gt;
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
      width="600px"
      @close="resetForm"
    &gt;
      &lt;el-form :model="form" :rules="rules" ref="formRef" label-width="80px"&gt;
        &lt;el-form-item label="标题" prop="title"&gt;
          &lt;el-input v-model="form.title" placeholder="请输入标题" /&gt;
        &lt;/el-form-item&gt;
        &lt;el-form-item label="内容" prop="content"&gt;
          &lt;el-input
            v-model="form.content"
            type="textarea"
            :rows="8"
            placeholder="请输入内容"
          /&gt;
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
const dialogTitle = computed(() =&gt; (form._id ? '编辑通知' : '新增通知'))
const formRef = ref(null)

const tableData = ref([])
const currentPage = ref(1)
const pageSize = ref(10)
const total = ref(0)

const form = reactive({
  _id: '',
  title: '',
  content: '',
  isTop: false
})

const rules = {
  title: [{ required: true, message: '请输入标题', trigger: 'blur' }],
  content: [{ required: true, message: '请输入内容', trigger: 'blur' }]
}

const formatDate = (dateStr) =&gt; {
  if (!dateStr) return '-'
  const date = new Date(dateStr)
  return date.toLocaleString('zh-CN')
}

const loadData = async () =&gt; {
  loading.value = true
  try {
    const result = await db.collection('notices').get()
    let data = result.data
    data.sort((a, b) =&gt; {
      if (a.isTop &amp;&amp; !b.isTop) return -1
      if (!a.isTop &amp;&amp; b.isTop) return 1
      return new Date(b.createTime) - new Date(a.createTime)
    })
    total.value = data.length
    const start = (currentPage.value - 1) * pageSize.value
    tableData.value = data.slice(start, start + pageSize.value)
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

const handleTop = async (row) =&gt; {
  try {
    await db.collection('notices').doc(row._id).update({
      isTop: true,
      updateTime: new Date().toISOString()
    })
    ElMessage.success('置顶成功')
    loadData()
  } catch (error) {
    ElMessage.error('操作失败')
  }
}

const handleCancelTop = async (row) =&gt; {
  try {
    await db.collection('notices').doc(row._id).update({
      isTop: false,
      updateTime: new Date().toISOString()
    })
    ElMessage.success('取消置顶成功')
    loadData()
  } catch (error) {
    ElMessage.error('操作失败')
  }
}

const handleDelete = async (row) =&gt; {
  try {
    await ElMessageBox.confirm(`确定要删除通知"${row.title}"吗？`, '提示', {
      confirmButtonText: '确定',
      cancelButtonText: '取消',
      type: 'warning'
    })
    await db.collection('notices').doc(row._id).remove()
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
          await db.collection('notices').doc(form._id).update({
          title: form.title,
          content: form.content,
          updateTime: new Date().toISOString()
        })
          ElMessage.success('编辑成功')
        } else {
          await db.collection('notices').add({
            title: form.title,
            content: form.content,
            isTop: false,
            createTime: new Date().toISOString()
          })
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
    title: '',
    content: '',
    isTop: false
  })
  formRef.value?.resetFields()
}

onMounted(() =&gt; {
  loadData()
})
&lt;/script&gt;

&lt;style scoped&gt;
.notice-container {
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
