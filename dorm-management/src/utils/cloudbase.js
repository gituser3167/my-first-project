
// 微信云开发配置
// 注意：实际项目中需要引入微信云开发SDK，这里模拟云开发API
// 真实项目中需要在index.html中引入 &lt;script src="https://unpkg.com/@cloudbase/js-sdk@latest/dist/cloudbase.full.js"&gt;&lt;/script&gt;
const ENV_ID = 'cloudbase-d6gl24v6bf85dcf1a'

// 模拟云数据库（实际项目中使用微信云开发SDK）
class CloudDatabase {
  constructor() {
    this.collections = {
      users: [],
      dorms: [],
      repairs: [],
      notices: []
    }
    this.initDemoData()
  }

  // 初始化演示数据
  initDemoData() {
    // 生成学生数据
    const names = ['张三', '李四', '王五', '赵六', '钱七', '孙八', '周九', '吴十', '郑一', '王二']
    const genders = ['男', '女']
    for (let i = 1; i &lt;= 50; i++) {
      this.collections.users.push({
        _id: `user_${i}`,
        studentId: `2024${String(i).padStart(4, '0')}`,
        name: names[i % 10] + (i &gt; 10 ? i : ''),
        gender: genders[i % 2],
        dormId: `dorm_${Math.ceil(i / 4)}`,
        phone: `138${String(Math.floor(Math.random() * 100000000)).padStart(8, '0')}`,
        createTime: new Date().toISOString()
      })
    }

    // 生成宿舍数据
    const buildings = ['A栋', 'B栋', 'C栋', 'D栋']
    for (let i = 1; i &lt;= 20; i++) {
      const building = buildings[Math.floor((i - 1) / 5)]
      const roomNo = `${String(Math.floor((i - 1) % 5) + 1)}${String(Math.floor((i - 1) % 10) + 1).padStart(2, '0')}`
      this.collections.dorms.push({
        _id: `dorm_${i}`,
        building: building,
        roomNo: roomNo,
        capacity: 4,
        occupied: Math.min(4, (i % 4) + (i % 2)),
        status: i % 5 === 0 ? '维修中' : '正常',
        createTime: new Date().toISOString()
      })
    }

    // 生成报修数据
    const repairTypes = ['水电', '门窗', '家具', '网络', '其他']
    const statuses = ['待处理', '处理中', '已完成']
    for (let i = 1; i &lt;= 30; i++) {
      const date = new Date()
      date.setDate(date.getDate() - Math.floor(Math.random() * 30))
      this.collections.repairs.push({
        _id: `repair_${i}`,
        orderNo: `BX${String(date.getFullYear()).slice(2)}${String(date.getMonth() + 1).padStart(2, '0')}${String(i).padStart(4, '0')}`,
        studentId: `user_${Math.ceil(Math.random() * 50)}`,
        dormId: `dorm_${Math.ceil(Math.random() * 20)}`,
        type: repairTypes[Math.floor(Math.random() * repairTypes.length)],
        description: `报修内容描述${i}，请尽快处理`,
        status: statuses[Math.floor(Math.random() * statuses.length)],
        createTime: date.toISOString(),
        updateTime: date.toISOString()
      })
    }

    // 生成通知数据
    const noticeTitles = [
      '关于宿舍安全检查的通知',
      '寒假放假安排通知',
      '宿舍用电安全提醒',
      '新生入住指南',
      '关于调整作息时间的通知'
    ]
    for (let i = 1; i &lt;= 10; i++) {
      const date = new Date()
      date.setDate(date.getDate() - Math.floor(Math.random() * 30))
      this.collections.notices.push({
        _id: `notice_${i}`,
        title: noticeTitles[(i - 1) % noticeTitles.length] + (i &gt; 5 ? ` (${i})` : ''),
        content: `这是通知${i}的详细内容，请各位同学认真阅读并遵守相关规定。`,
        isTop: i &lt;= 3,
        createTime: date.toISOString(),
        updateTime: date.toISOString()
      })
    }
  }

  // 模拟获取集合
  collection(name) {
    const self = this
    return {
      get: async () =&gt; ({
        data: self.collections[name]
      }),
      add: async (data) =&gt; {
        const id = `${name}_${Date.now()}`
        const newItem = { _id: id, ...data, createTime: new Date().toISOString() }
        self.collections[name].push(newItem)
        return { id }
      },
      doc: (id) =&gt; ({
        get: async () =&gt; ({
          data: self.collections[name].find(item =&gt; item._id === id)
        }),
        update: async (data) =&gt; {
          const index = self.collections[name].findIndex(item =&gt; item._id === id)
          if (index !== -1) {
            self.collections[name][index] = { ...self.collections[name][index], ...data, updateTime: new Date().toISOString() }
          }
          return { success: true }
        },
        remove: async () =&gt; {
          self.collections[name] = self.collections[name].filter(item =&gt; item._id !== id)
          return { success: true }
        }
      }),
      where: (condition) =&gt; ({
        get: async () =&gt; {
          let result = self.collections[name]
          if (condition) {
            result = result.filter(item =&gt; {
              for (const key in condition) {
                if (condition[key].$regex) {
                  return item[key].includes(condition[key].$regex)
                }
                if (item[key] !== condition[key]) return false
              }
              return true
            })
          }
          return { data: result }
        },
        count: async () =&gt; {
          let result = self.collections[name]
          if (condition) {
            result = result.filter(item =&gt; {
              for (const key in condition) {
                if (condition[key].$regex) {
                  return item[key].includes(condition[key].$regex)
                }
                if (item[key] !== condition[key]) return false
              }
              return true
            })
          }
          return { total: result.length }
        }
      })
    }
  }
}

// 初始化云开发
export const initCloud = () =&gt; {
  // 真实项目中初始化微信云开发
  // window.cloud.init({ env: ENV_ID })
  return new CloudDatabase()
}

export const db = initCloud()
