
&lt;template&gt;
  &lt;div class="login-container"&gt;
    &lt;div class="login-box"&gt;
      &lt;div class="login-header"&gt;
        &lt;h1&gt;校园宿舍管理系统&lt;/h1&gt;
        &lt;p&gt;Campus Dormitory Management System&lt;/p&gt;
      &lt;/div&gt;
      &lt;el-form :model="loginForm" :rules="rules" ref="loginFormRef" class="login-form"&gt;
        &lt;el-form-item prop="username"&gt;
          &lt;el-input
            v-model="loginForm.username"
            placeholder="请输入账号"
            prefix-icon="User"
            size="large"
          /&gt;
        &lt;/el-form-item&gt;
        &lt;el-form-item prop="password"&gt;
          &lt;el-input
            v-model="loginForm.password"
            type="password"
            placeholder="请输入密码"
            prefix-icon="Lock"
            size="large"
            show-password
            @keyup.enter="handleLogin"
          /&gt;
        &lt;/el-form-item&gt;
        &lt;el-form-item&gt;
          &lt;el-button
            type="primary"
            size="large"
            :loading="loading"
            @click="handleLogin"
            style="width: 100%"
          &gt;
            登录
          &lt;/el-button&gt;
        &lt;/el-form-item&gt;
      &lt;/el-form&gt;
      &lt;div class="login-tips"&gt;
        &lt;p&gt;测试账号：admin / 123456&lt;/p&gt;
      &lt;/div&gt;
    &lt;/div&gt;
  &lt;/div&gt;
&lt;/template&gt;

&lt;script setup&gt;
import { ref, reactive } from 'vue'
import { useRouter } from 'vue-router'
import { ElMessage } from 'element-plus'
import { useUserStore } from '../stores/user'

const router = useRouter()
const userStore = useUserStore()

const loginFormRef = ref(null)
const loading = ref(false)

const loginForm = reactive({
  username: '',
  password: ''
})

const rules = {
  username: [{ required: true, message: '请输入账号', trigger: 'blur' }],
  password: [{ required: true, message: '请输入密码', trigger: 'blur' }]
}

const handleLogin = async () =&gt; {
  if (!loginFormRef.value) return
  await loginFormRef.value.validate((valid) =&gt; {
    if (valid) {
      loading.value = true
      setTimeout(() =&gt; {
        const success = userStore.login(loginForm.username, loginForm.password)
        if (success) {
          ElMessage.success('登录成功')
          router.push('/')
        } else {
          ElMessage.error('账号或密码错误')
        }
        loading.value = false
      }, 500)
    }
  })
}
&lt;/script&gt;

&lt;style scoped&gt;
.login-container {
  width: 100%;
  height: 100%;
  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
  display: flex;
  justify-content: center;
  align-items: center;
}

.login-box {
  width: 420px;
  padding: 40px;
  background: white;
  border-radius: 12px;
  box-shadow: 0 10px 40px rgba(0, 0, 0, 0.2);
}

.login-header {
  text-align: center;
  margin-bottom: 40px;
}

.login-header h1 {
  color: #333;
  font-size: 28px;
  margin-bottom: 8px;
}

.login-header p {
  color: #999;
  font-size: 14px;
}

.login-form {
  margin-top: 30px;
}

.login-tips {
  margin-top: 20px;
  text-align: center;
  color: #999;
  font-size: 13px;
}
&lt;/style&gt;
