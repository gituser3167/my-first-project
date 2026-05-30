
import { createRouter, createWebHistory } from 'vue-router'
import { useUserStore } from '../stores/user'
import Login from '../views/Login.vue'
import Layout from '../views/Layout.vue'
import Home from '../views/home/Index.vue'
import Student from '../views/student/Index.vue'
import Dorm from '../views/dorm/Index.vue'
import Repair from '../views/repair/Index.vue'
import Notice from '../views/notice/Index.vue'

const routes = [
  {
    path: '/login',
    name: 'Login',
    component: Login
  },
  {
    path: '/',
    name: 'Layout',
    component: Layout,
    redirect: '/home',
    children: [
      {
        path: 'home',
        name: 'Home',
        component: Home,
        meta: { title: '首页' }
      },
      {
        path: 'student',
        name: 'Student',
        component: Student,
        meta: { title: '学生管理' }
      },
      {
        path: 'dorm',
        name: 'Dorm',
        component: Dorm,
        meta: { title: '宿舍管理' }
      },
      {
        path: 'repair',
        name: 'Repair',
        component: Repair,
        meta: { title: '报修管理' }
      },
      {
        path: 'notice',
        name: 'Notice',
        component: Notice,
        meta: { title: '通知公告' }
      }
    ]
  }
]

const router = createRouter({
  history: createWebHistory(),
  routes
})

router.beforeEach((to, from, next) => {
  const userStore = useUserStore()
  userStore.checkAuth()
  
  if (to.path !== '/login' && !userStore.isLoggedIn) {
    next('/login')
  } else if (to.path === '/login' && userStore.isLoggedIn) {
    next('/')
  } else {
    next()
  }
})

export default router
