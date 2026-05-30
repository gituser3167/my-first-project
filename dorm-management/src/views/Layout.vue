
&lt;template&gt;
  &lt;el-container class="layout-container"&gt;
    &lt;el-aside :width="isCollapse ? '64px' : '200px'" class="aside"&gt;
      &lt;div class="logo"&gt;
        &lt;span v-if="!isCollapse"&gt;宿舍管理系统&lt;/span&gt;
        &lt;span v-else&gt;宿管&lt;/span&gt;
      &lt;/div&gt;
      &lt;el-menu
        :default-active="activeMenu"
        :collapse="isCollapse"
        router
        background-color="#001529"
        text-color="#fff"
        active-text-color="#1890ff"
      &gt;
        &lt;el-menu-item index="/home"&gt;
          &lt;el-icon&gt;&lt;House /&gt;&lt;/el-icon&gt;
          &lt;template #title&gt;首页&lt;/template&gt;
        &lt;/el-menu-item&gt;
        &lt;el-menu-item index="/student"&gt;
          &lt;el-icon&gt;&lt;User /&gt;&lt;/el-icon&gt;
          &lt;template #title&gt;学生管理&lt;/template&gt;
        &lt;/el-menu-item&gt;
        &lt;el-menu-item index="/dorm"&gt;
          &lt;el-icon&gt;&lt;OfficeBuilding /&gt;&lt;/el-icon&gt;
          &lt;template #title&gt;宿舍管理&lt;/template&gt;
        &lt;/el-menu-item&gt;
        &lt;el-menu-item index="/repair"&gt;
          &lt;el-icon&gt;&lt;Tools /&gt;&lt;/el-icon&gt;
          &lt;template #title&gt;报修管理&lt;/template&gt;
        &lt;/el-menu-item&gt;
        &lt;el-menu-item index="/notice"&gt;
          &lt;el-icon&gt;&lt;Bell /&gt;&lt;/el-icon&gt;
          &lt;template #title&gt;通知公告&lt;/template&gt;
        &lt;/el-menu-item&gt;
      &lt;/el-menu&gt;
    &lt;/el-aside&gt;

    &lt;el-container class="main-container"&gt;
      &lt;el-header class="header"&gt;
        &lt;div class="header-left"&gt;
          &lt;el-icon class="collapse-btn" @click="toggleCollapse"&gt;
            &lt;Fold v-if="!isCollapse" /&gt;
            &lt;Expand v-else /&gt;
          &lt;/el-icon&gt;
          &lt;el-breadcrumb separator="/"&gt;
            &lt;el-breadcrumb-item&gt;首页&lt;/el-breadcrumb-item&gt;
            &lt;el-breadcrumb-item v-if="currentRoute.meta.title"&gt;{{ currentRoute.meta.title }}&lt;/el-breadcrumb-item&gt;
          &lt;/el-breadcrumb&gt;
        &lt;/div&gt;
        &lt;div class="header-right"&gt;
          &lt;el-dropdown @command="handleCommand"&gt;
            &lt;span class="user-info"&gt;
              &lt;el-icon&gt;&lt;UserFilled /&gt;&lt;/el-icon&gt;
              {{ userStore.userInfo?.name || '管理员' }}
            &lt;/span&gt;
            &lt;template #dropdown&gt;
              &lt;el-dropdown-menu&gt;
                &lt;el-dropdown-item command="logout"&gt;退出登录&lt;/el-dropdown-item&gt;
              &lt;/el-dropdown-menu&gt;
            &lt;/template&gt;
          &lt;/el-dropdown&gt;
        &lt;/div&gt;
      &lt;/el-header&gt;

      &lt;el-main class="main"&gt;
        &lt;router-view /&gt;
      &lt;/el-main&gt;
    &lt;/el-container&gt;
  &lt;/el-container&gt;
&lt;/template&gt;

&lt;script setup&gt;
import { ref, computed } from 'vue'
import { useRouter, useRoute } from 'vue-router'
import { ElMessageBox, ElMessage } from 'element-plus'
import { useUserStore } from '../stores/user'

const router = useRouter()
const route = useRoute()
const userStore = useUserStore()

const isCollapse = ref(false)
const activeMenu = computed(() =&gt; route.path)
const currentRoute = computed(() =&gt; route)

const toggleCollapse = () =&gt; {
  isCollapse.value = !isCollapse.value
}

const handleCommand = async (command) =&gt; {
  if (command === 'logout') {
    try {
      await ElMessageBox.confirm('确定要退出登录吗？', '提示', {
        confirmButtonText: '确定',
        cancelButtonText: '取消',
        type: 'warning'
      })
      userStore.logout()
      ElMessage.success('退出成功')
      router.push('/login')
    } catch {
      // 取消
    }
  }
}
&lt;/script&gt;

&lt;style scoped&gt;
.layout-container {
  width: 100%;
  height: 100%;
}

.aside {
  background-color: #001529;
  transition: width 0.3s;
  overflow: hidden;
}

.logo {
  height: 60px;
  line-height: 60px;
  text-align: center;
  color: white;
  font-size: 16px;
  font-weight: bold;
  background: rgba(255, 255, 255, 0.1);
}

.main-container {
  display: flex;
  flex-direction: column;
}

.header {
  background: white;
  box-shadow: 0 1px 4px rgba(0, 21, 41, 0.08);
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 0 20px;
}

.header-left {
  display: flex;
  align-items: center;
  gap: 20px;
}

.collapse-btn {
  font-size: 20px;
  cursor: pointer;
  color: #666;
  transition: color 0.3s;
}

.collapse-btn:hover {
  color: #1890ff;
}

.header-right {
  display: flex;
  align-items: center;
}

.user-info {
  display: flex;
  align-items: center;
  gap: 5px;
  cursor: pointer;
  color: #333;
}

.main {
  background: #f0f2f5;
  padding: 20px;
  overflow-y: auto;
}
&lt;/style&gt;
