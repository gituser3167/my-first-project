
&lt;template&gt;
  &lt;div class="home-container"&gt;
    &lt;el-row :gutter="20" class="stat-cards"&gt;
      &lt;el-col :span="6"&gt;
        &lt;el-card class="stat-card"&gt;
          &lt;div class="stat-content"&gt;
            &lt;div class="stat-icon" style="background: #409eff"&gt;
              &lt;el-icon&gt;&lt;User /&gt;&lt;/el-icon&gt;
            &lt;/div&gt;
            &lt;div class="stat-info"&gt;
              &lt;div class="stat-value"&gt;{{ stats.totalStudents }}&lt;/div&gt;
              &lt;div class="stat-label"&gt;总学生数&lt;/div&gt;
            &lt;/div&gt;
          &lt;/div&gt;
        &lt;/el-card&gt;
      &lt;/el-col&gt;
      &lt;el-col :span="6"&gt;
        &lt;el-card class="stat-card"&gt;
          &lt;div class="stat-content"&gt;
            &lt;div class="stat-icon" style="background: #67c23a"&gt;
              &lt;el-icon&gt;&lt;OfficeBuilding /&gt;&lt;/el-icon&gt;
            &lt;/div&gt;
            &lt;div class="stat-info"&gt;
              &lt;div class="stat-value"&gt;{{ stats.totalDorms }}&lt;/div&gt;
              &lt;div class="stat-label"&gt;总宿舍数&lt;/div&gt;
            &lt;/div&gt;
          &lt;/div&gt;
        &lt;/el-card&gt;
      &lt;/el-col&gt;
      &lt;el-col :span="6"&gt;
        &lt;el-card class="stat-card"&gt;
          &lt;div class="stat-content"&gt;
            &lt;div class="stat-icon" style="background: #e6a23c"&gt;
              &lt;el-icon&gt;&lt;Tools /&gt;&lt;/el-icon&gt;
            &lt;/div&gt;
            &lt;div class="stat-info"&gt;
              &lt;div class="stat-value"&gt;{{ stats.pendingRepairs }}&lt;/div&gt;
              &lt;div class="stat-label"&gt;待处理报修&lt;/div&gt;
            &lt;/div&gt;
          &lt;/div&gt;
        &lt;/el-card&gt;
      &lt;/el-col&gt;
      &lt;el-col :span="6"&gt;
        &lt;el-card class="stat-card"&gt;
          &lt;div class="stat-content"&gt;
            &lt;div class="stat-icon" style="background: #f56c6c"&gt;
              &lt;el-icon&gt;&lt;Document /&gt;&lt;/el-icon&gt;
            &lt;/div&gt;
            &lt;div class="stat-info"&gt;
              &lt;div class="stat-value"&gt;{{ stats.monthRepairs }}&lt;/div&gt;
              &lt;div class="stat-label"&gt;本月报修&lt;/div&gt;
            &lt;/div&gt;
          &lt;/div&gt;
        &lt;/el-card&gt;
      &lt;/el-col&gt;
    &lt;/el-row&gt;

    &lt;el-row :gutter="20" class="chart-row"&gt;
      &lt;el-col :span="24"&gt;
        &lt;el-card&gt;
          &lt;template #header&gt;
            &lt;div class="card-header"&gt;
              &lt;span&gt;近7天报修数量&lt;/span&gt;
            &lt;/div&gt;
          &lt;/template&gt;
          &lt;div ref="chartRef" class="chart"&gt;&lt;/div&gt;
        &lt;/el-card&gt;
      &lt;/el-col&gt;
    &lt;/el-row&gt;
  &lt;/div&gt;
&lt;/template&gt;

&lt;script setup&gt;
import { ref, onMounted, nextTick } from 'vue'
import * as echarts from 'echarts'
import { db } from '../../utils/cloudbase'

const chartRef = ref(null)
let chartInstance = null

const stats = ref({
  totalStudents: 0,
  totalDorms: 0,
  pendingRepairs: 0,
  monthRepairs: 0
})

const loadStats = async () =&gt; {
  // 统计学生数
  const students = await db.collection('users').get()
  stats.value.totalStudents = students.data.length

  // 统计宿舍数
  const dorms = await db.collection('dorms').get()
  stats.value.totalDorms = dorms.data.length

  // 统计待处理报修
  const pending = await db.collection('repairs').where({ status: '待处理' }).get()
  stats.value.pendingRepairs = pending.data.length

  // 统计本月报修
  const now = new Date()
  const currentMonth = now.getMonth()
  const repairs = await db.collection('repairs').get()
  stats.value.monthRepairs = repairs.data.filter(r =&gt; {
    const d = new Date(r.createTime)
    return d.getMonth() === currentMonth &amp;&amp; d.getFullYear() === now.getFullYear()
  }).length
}

const initChart = () =&gt; {
  if (!chartRef.value) return
  
  chartInstance = echarts.init(chartRef.value)
  
  // 生成近7天的数据
  const dates = []
  const data = []
  for (let i = 6; i &gt;= 0; i--) {
    const date = new Date()
    date.setDate(date.getDate() - i)
    dates.push(`${date.getMonth() + 1}/${date.getDate()}`)
    data.push(Math.floor(Math.random() * 10) + 1)
  }

  const option = {
    tooltip: {
      trigger: 'axis'
    },
    grid: {
      left: '3%',
      right: '4%',
      bottom: '3%',
      containLabel: true
    },
    xAxis: {
      type: 'category',
      data: dates,
      boundaryGap: false
    },
    yAxis: {
      type: 'value'
    },
    series: [
      {
        name: '报修数量',
        type: 'line',
        smooth: true,
        data: data,
        areaStyle: {
          color: new echarts.graphic.LinearGradient(0, 0, 0, 1, [
            { offset: 0, color: 'rgba(64, 158, 255, 0.5)' },
            { offset: 1, color: 'rgba(64, 158, 255, 0.1)' }
          ])
        },
        lineStyle: {
          color: '#409eff',
          width: 2
        },
        itemStyle: {
          color: '#409eff'
        }
      }
    ]
  }

  chartInstance.setOption(option)
}

onMounted(async () =&gt; {
  await loadStats()
  await nextTick()
  initChart()

  window.addEventListener('resize', () =&gt; {
    chartInstance?.resize()
  })
})
&lt;/script&gt;

&lt;style scoped&gt;
.home-container {
  width: 100%;
}

.stat-cards {
  margin-bottom: 20px;
}

.stat-card {
  border: none;
}

.stat-content {
  display: flex;
  align-items: center;
  gap: 20px;
}

.stat-icon {
  width: 60px;
  height: 60px;
  border-radius: 12px;
  display: flex;
  align-items: center;
  justify-content: center;
  color: white;
  font-size: 28px;
}

.stat-info {
  flex: 1;
}

.stat-value {
  font-size: 32px;
  font-weight: bold;
  color: #333;
  margin-bottom: 5px;
}

.stat-label {
  font-size: 14px;
  color: #999;
}

.chart-row {
  margin-top: 20px;
}

.card-header {
  font-weight: bold;
  font-size: 16px;
}

.chart {
  width: 100%;
  height: 400px;
}
&lt;/style&gt;
