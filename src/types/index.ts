// 待缴款列表项
export interface PaymentItem {
  id: string
  paymentDate: string // 缴款日期
  processNode: string // 流程节点
  nodeStatus: NodeStatusType // 节点状态
  depositCode: string // 存单代码
  depositName: string // 存单名称
  productCode: string // 产品代码
  productShortName: string // 产品简称
  productType: 'currency' | 'non_currency' // 产品类型
  orderMode: 'freeze' | 'buy' // 下单模式：非货产品=冻款，货币产品=买入
  freezeMode?: 'time_freeze' | 'realtime_freeze' // 冻款模式（非货产品才有值）
  paymentAmount: number // 缴款金额
  transferStatus: string // 划款状态
  transferDate?: string // 划款日期
  isQDII: boolean // 是否QDII
  createDate: string // 创建日期
}

// 缴款详情
export interface PaymentDetail {
  id: string
  batchNo: string // 批次号
  productCode: string // 产品代码
  productShortName: string // 产品简称
  productType: 'currency' | 'non_currency' // 产品类型：货币/非货
  depositCode: string // 存单代码
  depositName: string // 存单名称
  paymentDate: string // 缴款日
  paymentAmount: number // 缴款金额
  currency: string // 币种
  direction: 'in' | 'out' // 调入/调出
  // 认购信息
  subscriptionPrice: number // 认购价格
  subscriptionAmount: number // 认购量
  // 收款人信息
  payeeAccountName: string // 收款人账户名称
  payeeAccountNo: string // 收款人账户号
  remittanceBankName: string // 汇入行名称
  largePaymentSystemNo: string // 大额支付系统号
  // 流程节点
  processNodes: ProcessNode[]
}

// 流程节点
export interface ProcessNode {
  id: string
  name: string // 节点名称
  status: NodeStatusType
  operator?: string // 操作人
  operateTime?: string // 操作时间
  isAuto: boolean // 是否自动触发
  failReason?: string // 失败原因
}

// 节点状态枚举
export const NodeStatusEnum = {
  executed: '已执行',
  failed: '执行失败',
  executing: '执行中',
  pending: '待执行',
  no_need: '无需执行',
  repending: '再次待处理',
  cancelled: '已取消',
} as const

export type NodeStatusType = keyof typeof NodeStatusEnum

// 流程节点枚举（货币+非货的并集）
export const ProcessNodeEnum = {
  // 货币产品
  order_execution: '拍单执行',
  manager_confirm: '经理确认',
  o32_reduce_cash: 'O32减现金',
  o32_add_bond: 'O32加现券',
  email_external: '邮件外部发送',
  transfer_execution: '划款指令执行',
  end: '结束',
  // 非货产品预冻款（15:30冻结）
  o32_prefreeze_apply: 'O32预冻结申请',
  o32_prefreeze: 'O32预冻结',
  o32_freeze: 'O32冻款',
  o32_cancel_freeze: 'O32取消资金冻结',
  // 非货产品实时冻结
  o32_freeze_direct: 'O32冻结',
} as const

export type ProcessNodeType = keyof typeof ProcessNodeEnum

// 筛选条件
export interface FilterParams {
  paymentDateRange?: [string, string] // 缴款日期范围
  processNode?: string // 流程节点
  nodeStatus?: string // 节点状态
  productType?: string // 产品类型
  depositCode?: string // 存单代码
  productCode?: string // 产品代码
  paymentAmountMin?: number // 缴款金额最小值
  paymentAmountMax?: number // 缴款金额最大值
  transferStatus?: string // 划款状态
}

// 统计数据
export interface PaymentStatistics {
  total: number
  abnormal: number
  unfinished: number
}
