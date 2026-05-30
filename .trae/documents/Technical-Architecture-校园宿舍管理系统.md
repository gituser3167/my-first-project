# 校园宿舍综合管理系统 - 技术架构文档

## 1. 架构设计

```mermaid
graph TB
    subgraph "表现层 (Presentation Layer)"
        A[React Components]
        B[Pages]
        C[Layout Components]
    end
    
    subgraph "业务逻辑层 (Business Logic Layer)"
        D[Auth Context]
        E[Data Context]
        F[Custom Hooks]
    end
    
    subgraph "数据层 (Data Layer)"
        G[Mock Data]
        H[Data Generator]
    end
    
    subgraph "第三方库 (Libraries)"
        I[React Router]
        J[TailwindCSS]
        K[ECharts]
        L[Lucide Icons]
    end
    
    A --> D
    A --> E
    B --> A
    C --> A
    D --> G
    E --> G
    F --> G
```

## 2. 技术栈

### 2.1 核心框架
- **React**: 18.2.0 - 用户界面构建
- **Vite**: 5.0.0 - 快速构建工具
- **TypeScript**: 5.3.0 - 类型安全

### 2.2 UI框架与样式
- **TailwindCSS**: 3.4.0 - 原子化CSS框架
- **Lucide React**: 最新版 - 图标库

### 2.3 路由与状态
- **React Router DOM**: 6.21.0 - 路由管理
- **React Context**: 内置 - 全局状态管理

### 2.4 数据可视化
- **ECharts**: 5.4.0 - 图表库
- **echarts-for-react**: 3.0.0 - React封装

### 2.5 开发工具
- **Auto Prefix**: 内置 - CSS前缀自动补全
- **ESLint**: 代码规范检查

## 3. 路由定义

| 路由 | 页面组件 | 功能描述 |
|------|---------|---------|
| /login | LoginPage | 登录页面 |
| / | Layout + Dashboard | 首页仪表盘 |
| /students | Layout + Students | 学生管理 |
| /dorms | Layout + Dorms | 宿舍管理 |
| /repairs | Layout + Repairs | 报修管理 |
| /notices | Layout + Notices | 通知公告 |

## 4. 数据模型

### 4.1 数据模型定义

```mermaid
erDiagram
    Student ||--o| Dorm : "lives in"
    Dorm ||--o{ Repair : "has"
    Student ||--o{ Repair : "submits"
    
    Student {
        string studentId PK
        string name
        string gender
        string dormId FK
        string phone
    }
    
    Dorm {
        string dormId PK
        string building
        string roomNumber
        int capacity
        int occupied
        string status
    }
    
    Repair {
        string repairId PK
        string studentId FK
        string dormId FK
        string type
        string status
        datetime createTime
        string description
    }
    
    Notice {
        string noticeId PK
        string title
        string content
        datetime publishTime
        boolean isPinned
    }
```

### 4.2 Mock数据生成

#### 学生数据生成规则
```typescript
interface Student {
  studentId: string;      // 10位学号，如 "2024010001"
  name: string;            // 中文姓名
  gender: "男" | "女";    // 性别
  dormId: string | null;   // 宿舍ID，未分配为null
  phone: string;          // 11位手机号
}
```

#### 宿舍数据生成规则
```typescript
interface Dorm {
  dormId: string;        // 宿舍ID，如 "D001"
  building: string;      // 楼栋，如 "A栋"
  roomNumber: string;    // 房间号，如 "101"
  capacity: number;      // 可住人数 4-6
  occupied: number;      // 已住人数 0-capacity
  status: "可用" | "已满"; // 状态
}
```

#### 报修数据生成规则
```typescript
interface Repair {
  repairId: string;      // 工单编号，如 "RP20240530001"
  studentId: string;      // 报修学生ID
  dormId: string;         // 宿舍ID
  type: "水" | "电" | "家具" | "其他"; // 报修类型
  status: "待处理" | "处理中" | "已完成"; // 状态
  createTime: Date;      // 创建时间
  description: string;   // 报修描述
}
```

#### 通知数据生成规则
```typescript
interface Notice {
  noticeId: string;      // 通知ID
  title: string;         // 标题
  content: string;       // 内容
  publishTime: Date;    // 发布时间
  isPinned: boolean;     // 是否置顶
}
```

## 5. 组件结构

```
src/
├── components/
│   ├── Layout/
│   │   ├── Sidebar.tsx          # 侧边栏组件
│   │   ├── Header.tsx           # 顶部导航组件
│   │   └── Breadcrumb.tsx       # 面包屑组件
│   ├── Dashboard/
│   │   ├── StatCard.tsx         # 统计卡片组件
│   │   └── RepairChart.tsx      # 报修图表组件
│   ├── Students/
│   │   ├── StudentTable.tsx     # 学生表格组件
│   │   ├── StudentForm.tsx      # 学生表单组件
│   │   └── StudentSearch.tsx     # 学生搜索组件
│   ├── Dorms/
│   │   ├── DormTable.tsx        # 宿舍表格组件
│   │   ├── DormForm.tsx         # 宿舍表单组件
│   │   └── DormAssign.tsx       # 学生分配组件
│   ├── Repairs/
│   │   ├── RepairTable.tsx      # 报修表格组件
│   │   ├── RepairDetail.tsx     # 报修详情组件
│   │   └── RepairStatus.tsx     # 状态标签组件
│   └── Notices/
│       ├── NoticeTable.tsx      # 通知表格组件
│       ├── NoticeForm.tsx       # 通知表单组件
│       └── NoticePin.tsx        # 置顶组件
├── pages/
│   ├── LoginPage.tsx            # 登录页
│   ├── DashboardPage.tsx        # 首页仪表盘
│   ├── StudentsPage.tsx         # 学生管理页
│   ├── DormsPage.tsx            # 宿舍管理页
│   ├── RepairsPage.tsx          # 报修管理页
│   └── NoticesPage.tsx          # 通知公告页
├── contexts/
│   ├── AuthContext.tsx          # 认证上下文
│   └── DataContext.tsx          # 数据上下文
├── hooks/
│   ├── useAuth.ts               # 认证Hook
│   └── useData.ts               # 数据Hook
├── data/
│   ├── mockData.ts              # Mock数据生成
│   └── generator.ts            # 数据生成器
├── utils/
│   └── helpers.ts               # 工具函数
├── App.tsx                      # 应用入口
├── main.tsx                     # 渲染入口
└── index.css                    # 全局样式
```

## 6. 状态管理

### 6.1 AuthContext
```typescript
interface AuthContextType {
  isAuthenticated: boolean;
  user: { username: string } | null;
  login: (username: string, password: string) => boolean;
  logout: () => void;
}
```

### 6.2 DataContext
```typescript
interface DataContextType {
  students: Student[];
  dorms: Dorm[];
  repairs: Repair[];
  notices: Notice[];
  
  // CRUD操作
  addStudent: (student: Omit<Student, 'studentId'>) => void;
  updateStudent: (id: string, student: Partial<Student>) => void;
  deleteStudent: (id: string) => void;
  
  addDorm: (dorm: Omit<Dorm, 'dormId'>) => void;
  updateDorm: (id: string, dorm: Partial<Dorm>) => void;
  deleteDorm: (id: string) => void;
  
  addRepair: (repair: Omit<Repair, 'repairId'>) => void;
  updateRepair: (id: string, repair: Partial<Repair>) => void;
  deleteRepair: (id: string) => void;
  
  addNotice: (notice: Omit<Notice, 'noticeId'>) => void;
  updateNotice: (id: string, notice: Partial<Notice>) => void;
  deleteNotice: (id: string) => void;
  togglePin: (id: string) => void;
  
  // 统计数据
  getStats: () => Stats;
  getRecentRepairs: (days: number) => Repair[];
}
```

## 7. 性能优化

### 7.1 代码分割
- 使用React.lazy进行路由级代码分割
- 首屏只加载Login和Dashboard

### 7.2 数据缓存
- Context数据缓存在内存中
- 刷新页面数据重置（无持久化需求）

### 7.3 渲染优化
- 使用React.memo减少不必要的重渲染
- 表格使用虚拟化（数据量小时跳过）

## 8. 安全性考虑

- 认证状态存储在内存中（简单演示）
- 表单输入进行基本验证
- 按钮操作有防抖处理
- 删除操作有确认机制

## 9. 浏览器兼容性

- Chrome 90+
- Firefox 90+
- Safari 14+
- Edge 90+

## 10. 项目结构特点

- 组件化设计：高内聚低耦合
- 统一的UI风格：TailwindCSS原子化类名
- 清晰的目录结构：按功能模块划分
- 完整的类型定义：TypeScript类型安全
- 丰富的Mock数据：50+条演示数据
- 流畅的动画效果：CSS过渡和Transform
