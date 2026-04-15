---
name: deposit-distribution-payment
overview: 实现存单分销缴款流程营运端功能，基于 React + TypeScript + Ant Design，包含待缴款列表和详情页（含存单信息、三种产品类型对应的不同缴款流程节点），使用 Mock 数据。
design:
  architecture:
    framework: react
    component: shadcn
  styleKeywords:
    - 企业级中后台
    - 简洁专业
    - 信息密度适中
    - Ant Design 设计体系
  fontSystem:
    fontFamily: PingFang SC, -apple-system, BlinkMacSystemFont, Segoe UI
    heading:
      size: 20px
      weight: 600
    subheading:
      size: 16px
      weight: 500
    body:
      size: 14px
      weight: 400
  colorSystem:
    primary:
      - "#ddaf59"
    background:
      - "#F5F5F5"
      - "#FFFFFF"
    text:
      - "#1F1F1F"
      - "#666666"
      - "#999999"
    functional:
      - "#A75237"
      - "#FF4D4F"
      - "#d13c3c"
todos:
  - id: init-project
    content: 使用 Vite 初始化 React + TypeScript 项目，安装 Ant Design、React Router、Axios、MSW 依赖
    status: pending
  - id: create-types-config
    content: 创建类型定义（types/payment.ts）和流程节点配置（config/flowConfig.ts）
    status: pending
    dependencies:
      - init-project
  - id: create-mock-service
    content: 创建 Mock 数据、MSW 拦截器和 API 服务层
    status: pending
    dependencies:
      - create-types-config
  - id: create-layout-routing
    content: 创建营运端布局组件（OperLayout）和 React Router 路由配置（App.tsx）
    status: pending
    dependencies:
      - init-project
  - id: create-list-page
    content: 实现待缴款列表页（搜索筛选 + 表格 + 分页）
    status: pending
    dependencies:
      - create-layout-routing
      - create-mock-service
  - id: create-detail-page
    content: 实现缴款详情页（存单信息组件 + 流程节点组件）
    status: pending
    dependencies:
      - create-layout-routing
      - create-mock-service
---

## 产品概述

存单分销缴款流程营运端系统，用于管理存单产品的分销缴款业务流程。初始页面为待缴款列表，支持按存单类型查看待缴款数据，点击列表项进入详情页，展示存单基本信息和缴款流程节点。

## 核心功能

### 1. 待缴款列表页

- 表格展示待缴款数据：产品名称、存单类型（货币产品/非货产品实时冻款/非货产品预冻款）、金额、创建时间、状态等
- 支持按存单类型、状态、关键字筛选/搜索
- 支持分页

### 2. 缴款详情页

- **存单信息区**：展示产品名称、存单类型、存单编号、金额、发行日期、到期日期、利率等基本信息
- **流程节点区**：以步骤条（Steps）形式展示缴款流程节点，不同存单类型对应不同节点流程：
- **货币产品**（7 节点）：拍单执行 → 经理确认 → 032 减现金 → 032 加现券 → 邮件外部发送 → 划款指令执行 → 结束
- **非货产品实时冻款**（8 节点）：032 冻结 → 邮件外部发送 → 划款指令执行 → 032 取消资金冻结 → 032 减现金 → 032 加现券 → 结束
- **非货产品预冻款**（10 节点）：032 预冻款申请 → 032 预冻款 → 032 冻结 → 邮件外部发送 → 划款指令执行 → 032 取消资金冻结 → 032 减现金 → 032 加现券 → 结束
- 每个节点显示当前状态（已完成/进行中/待处理），进行中的节点可触发操作

## 技术栈

- **框架**: React 18 + TypeScript
- **构建工具**: Vite 5
- **UI 组件库**: Ant Design 5
- **路由**: React Router v6
- **状态管理**: React Context + useState（项目规模适中，无需 Redux）
- **Mock 数据**: MSW (Mock Service Worker)
- **HTTP 请求**: Axios
- **样式方案**: CSS Modules + Ant Design 主题定制

## 实现方案

### 架构设计

采用经典中后台分层架构：路由层 → 页面层 → 组件层 → 服务层。通过 React Router 实现列表页与详情页的路由跳转，使用 MSW 拦截 API 请求提供 Mock 数据。

```mermaid
graph TD
    A[App Entry] --> B[React Router]
    B --> C[Layout - 营运端布局]
    C --> D[待缴款列表页 /payment/list]
    C --> E[缴款详情页 /payment/detail/:id]
    D -->|点击行| E
    E --> F[存单信息组件]
    E --> G[流程节点组件]
    G --> H{存单类型判断}
    H -->|货币产品| I[7节点流程]
    H -->|非货实时冻款| J[8节点流程]
    H -->|非货预冻款| K[10节点流程]
```

### 数据模型设计

- **PaymentItem**（列表项）：id, productName, depositType, amount, createTime, status
- **PaymentDetail**（详情）：继承 PaymentItem + depositNo, issueDate, maturityDate, rate, currentStep
- **DepositType** 枚举：MONETARY（货币产品）、NON_MONETARY_REALTIME（非货实时冻款）、NON_MONETARY_PREFROZEN（非货预冻款）
- **FlowStep**：stepName, stepKey, status（completed/current/pending）, operator, operateTime

### 核心设计决策

1. **流程节点配置化**：将三种存单类型的流程节点定义为配置数据，详情页根据 `depositType` 动态渲染，避免大量条件分支
2. **MSW Mock**：使用 MSW 拦截 API，后续对接真实 API 时只需关闭 MSW，切换 axios baseURL 即可
3. **路由参数传递**：列表跳详情使用 `/payment/detail/:id` 路径参数，支持浏览器刷新保持状态

### 性能与可靠性

- 列表分页请求，避免一次性加载大量数据
- MSW 仅在开发环境启用，生产构建自动排除
- 详情页数据按需获取，不预加载

## 目录结构

```
c:\Users\13362\CodeBuddy\d\
├── package.json                    # [NEW] 项目依赖配置
├── tsconfig.json                   # [NEW] TypeScript 配置
├── vite.config.ts                  # [NEW] Vite 构建配置
├── index.html                      # [NEW] 入口 HTML
├── src/
│   ├── main.tsx                    # [NEW] 应用入口，挂载 React
│   ├── App.tsx                     # [NEW] 根组件，配置路由和布局
│   ├── vite-env.d.ts               # [NEW] Vite 类型声明
│   ├── layouts/
│   │   └── OperLayout.tsx          # [NEW] 营运端布局组件（侧边栏+顶栏+内容区）
│   ├── pages/
│   │   ├── payment/
│   │   │   ├── PaymentList.tsx     # [NEW] 待缴款列表页，包含搜索筛选和表格
│   │   │   ├── PaymentList.module.css  # [NEW] 列表页样式
│   │   │   ├── PaymentDetail.tsx   # [NEW] 缴款详情页，展示存单信息和流程节点
│   │   │   └── PaymentDetail.module.css # [NEW] 详情页样式
│   ├── components/
│   │   ├── DepositInfo.tsx         # [NEW] 存单信息展示组件（Descriptions）
│   │   └── FlowSteps.tsx           # [NEW] 流程步骤条组件，根据类型动态渲染节点
│   ├── types/
│   │   └── payment.ts              # [NEW] 存单类型定义、流程节点类型、API 响应类型
│   ├── config/
│   │   └── flowConfig.ts           # [NEW] 三种存单类型的流程节点配置数据
│   ├── services/
│   │   ├── api.ts                  # [NEW] Axios 实例封装
│   │   └── paymentService.ts       # [NEW] 缴款相关 API 调用（列表查询、详情查询）
│   └── mocks/
│       ├── browser.ts              # [NEW] MSW 浏览器端入口
│       ├── handlers/
│       │   └── paymentHandlers.ts  # [NEW] 缴款相关 Mock 数据和请求拦截
│       └── data/
│           └── paymentMockData.ts  # [NEW] Mock 数据：列表数据和详情数据
```

## 设计风格

采用企业级中后台管理系统风格，基于 Ant Design 设计体系，简洁专业、信息密度适中。整体布局为经典的后台管理布局：左侧菜单导航 + 顶部标题栏 + 右侧内容区域。

### 页面规划

#### 1. 待缴款列表页

- **顶部搜索区**：产品名称搜索框、存单类型下拉选择、状态筛选、查询/重置按钮
- **数据表格区**：Ant Design Table，列包含产品名称、存单编号、存单类型（Tag 标签区分）、金额、创建时间、状态（Tag 标签）、操作列（查看详情）
- **分页区**：表格底部集成分页器
- **交互**：点击操作列"详情"按钮或表格行，跳转至详情页

#### 2. 缴款详情页

- **顶部返回栏**：返回按钮 + 页面标题"缴款详情"
- **存单信息卡片**：Ant Design Descriptions 组件，分两列展示产品名称、存单类型、存单编号、金额、发行日期、到期日期、利率等信息
- **流程节点区域**：Ant Design Steps 组件（垂直方向），展示当前缴款流程。已完成的节点显示绿色对勾，当前进行中节点高亮蓝色，待处理节点灰色。每个步骤下方可显示操作人和操作时间
- **交互**：返回按钮回到列表页；进行中的节点可展示操作按钮

## Agent Extensions

### MCP

- **MasterGo Magic MCP - mcp__getDsl**
- 用途：尝试解析 MasterGo 设计稿获取精确的 UI 设计 DSL 数据，指导前端组件和样式的实现
- 预期结果：获取设计稿的组件层级、布局参数、样式 token 等，确保实现与设计稿一致