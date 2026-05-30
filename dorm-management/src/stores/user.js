
import { defineStore } from 'pinia'
import { ref } from 'vue'

export const useUserStore = defineStore('user', () =&gt; {
  const isLoggedIn = ref(false)
  const userInfo = ref(null)

  const login = (username, password) =&gt; {
    if (username === 'admin' &amp;&amp; password === '123456') {
      isLoggedIn.value = true
      userInfo.value = { username: 'admin', name: '管理员' }
      localStorage.setItem('dorm_user', JSON.stringify(userInfo.value))
      return true
    }
    return false
  }

  const logout = () =&gt; {
    isLoggedIn.value = false
    userInfo.value = null
    localStorage.removeItem('dorm_user')
  }

  const checkAuth = () =&gt; {
    const saved = localStorage.getItem('dorm_user')
    if (saved) {
      userInfo.value = JSON.parse(saved)
      isLoggedIn.value = true
    }
  }

  return { isLoggedIn, userInfo, login, logout, checkAuth }
})
