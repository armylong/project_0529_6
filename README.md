# 套餐试用到期回收协同台

一个用于管理试用账户到期、额度冻结、续用批准和回收结果的协同工作平台。

## 项目概述

本系统为运营、客户成功和财务团队提供协同工作环境，用于处理试用账户的到期回收流程。

### 核心功能

- **试用账户日历**：可视化展示所有试用账户的到期时间
- **批次编排**：批量管理回收任务
- **组织详情**：查看试用组织的完整信息
- **冻结/回收确认**：执行额度冻结和账户回收操作
- **续用暂缓面板**：处理续用申请和暂缓请求
- **影响统计**：分析回收操作的影响范围
- **审计时间线**：记录所有操作的审计轨迹

## 技术栈

### 后端
- Node.js + Express
- SQLite (轻量级数据库)
- Jest (测试框架)

### 前端
- React 18
- TypeScript
- Ant Design
- React Router
- Axios
- React Query
- Zustand (状态管理)

## 项目结构

```
.
├── frontend/           # 前端项目
│   ├── src/           # 业务代码
│   └── tests/         # 测试文件
├── backend/           # 后端项目
│   ├── src/           # 业务代码
│   └── tests/         # 测试文件
├── README.md
├── LICENSE
└── NOTICE
```

## 快速开始

### 安装依赖

```bash
# 安装后端依赖
cd backend
npm install

# 安装前端依赖
cd ../frontend
npm install
```

### 启动开发服务器

```bash
# 启动后端服务 (端口 3001)
cd backend
npm run dev

# 启动前端服务 (端口 3000)
cd ../frontend
npm run dev
```

### 运行测试

```bash
# 后端测试
cd backend
npm test

# 前端测试
cd ../frontend
npm test
```

## 数据模型

### TrialOrg (试用组织)
- orgSlug: 组织标识
- legalName: 法定名称
- trialPlanCode: 试用套餐代码
- contractPotential: 合同潜力
- csmName: 客户成功经理

### FeatureQuota (功能额度)
- orgSlug: 组织标识
- featureKey: 功能键
- quotaCap: 额度上限
- usageNow: 当前使用量
- unitName: 单位名称
- billingImpact: 计费影响

### RecoveryBatch (回收批次)
- batchNo: 批次号
- plannedDate: 计划日期
- includedOrgSlugs: 包含的组织
- batchState: 批次状态
- operatorMemo: 操作备注

### HoldRequest (暂缓请求)
- orgSlug: 组织标识
- featureKey: 功能键
- holdUntil: 暂缓截止日期
- holdReason: 暂缓原因
- requestedBy: 申请人

### RecoveryAudit (回收审计)
- batchNo: 批次号
- orgSlug: 组织标识
- featureKey: 功能键
- beforeQuota: 操作前额度
- afterQuota: 操作后额度
- actionAt: 操作时间

## 协同流程

1. 运营团队创建回收批次，将即将到期的试用账户加入批次
2. 客户成功团队审核暂缓请求，决定是否延长试用期
3. 财务团队确认额度冻结和回收操作
4. 系统自动记录所有操作到审计时间线

## 许可证

本项目采用 MIT 许可证，详见 [LICENSE](LICENSE) 文件。
