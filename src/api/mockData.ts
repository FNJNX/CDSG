import { PaymentItem, PaymentDetail, FilterParams, ProcessNodeEnum, NodeStatusEnum } from '../types'

// 流程节点列表（用于筛选）
export const processNodeOptions = Object.entries(ProcessNodeEnum).map(([key, value]) => ({ value, label: value }))

// 节点状态列表（用于筛选）
export const nodeStatusOptions = Object.entries(NodeStatusEnum).map(([key, value]) => ({ value: key, label: value }))

// 产品列表
const products = [
  { code: '300831', name: 'GM医疗服务混合', type: 'non_currency' as const },
  { code: '300838', name: 'GM优势精选混合工行', type: 'non_currency' as const },
  { code: '511990', name: 'GM货币A浦发', type: 'currency' as const },
  { code: '000001', name: '平安货币A', type: 'currency' as const },
  { code: '519018', name: '易方达货币A', type: 'currency' as const },
  { code: '300839', name: 'GM消费服务混合', type: 'non_currency' as const },
]

// 生成 Mock 待缴款列表数据
export const generateMockListData = (): PaymentItem[] => {
  const depositNames = [
    'CD250718PF', 'CD260309华夏银行3M', 'CD250801工商1M',
    'CD260101建设银行', 'CD260215农业银行6M'
  ]

  const data: PaymentItem[] = []

  for (let i = 1; i <= 20; i++) {
    const product = products[(i - 1) % products.length]
    const date = new Date(2026, 2, 10 + (i % 15))
    const productType = product.type
    const orderMode = productType === 'currency' ? 'buy' : 'freeze'
    // 奇数是15:30冻款(time_freeze)，偶数是实时冻款(realtime_freeze)
    const freezeMode = productType === 'non_currency' ? (i % 2 === 1 ? 'time_freeze' : 'realtime_freeze') : undefined
    
    // 根据产品类型和索引确定场景
    let currentNode = ''
    let nodeStatus: PaymentItem['nodeStatus'] = 'pending'
    const scenarioIndex = (i - 1) % 8
    
    if (productType === 'currency') {
      // 货币产品流程：拍单执行 → 经理确认 → O32减现金 → O32加现券 → 邮件外部发送 → 划款指令执行 → 结束
      switch (scenarioIndex) {
        case 0: // 待执行（经理确认待执行）
          currentNode = '经理确认'
          nodeStatus = 'pending'
          break
        case 1: // 经理确认执行中 → 下一个节点：O32减现金待执行
          currentNode = 'O32减现金'
          nodeStatus = 'pending'
          break
        case 2: // O32减现金完成，O32加现券执行中 → 下一个节点：邮件外部发送待执行
          currentNode = '邮件外部发送'
          nodeStatus = 'pending'
          break
        case 3: // O32加现券完成，邮件外部发送执行中 → 下一个节点：划款指令执行待执行
          currentNode = '划款指令执行'
          nodeStatus = 'pending'
          break
        case 4: // 邮件外部发送完成，划款指令执行执行中 → 下一个节点：结束待执行
          currentNode = '结束'
          nodeStatus = 'pending'
          break
        case 5: // 全部完成
          currentNode = '结束'
          nodeStatus = 'executed'
          break
        case 6: // 划款执行失败
          currentNode = '划款指令执行'
          nodeStatus = 'failed'
          break
        case 7: // 经理确认失败
          currentNode = '经理确认'
          nodeStatus = 'failed'
          break
        default:
          currentNode = '经理确认'
          nodeStatus = 'pending'
      }
    } else if (freezeMode === 'realtime_freeze') {
      // 非货实时冻款流程：拍单执行 → O32冻款 → 邮件外部发送 → 划款指令执行 → O32取消资金冻结 → O32减现金 → O32加现券 → 结束
      switch (scenarioIndex) {
        case 0: // 拍单执行执行中 → 下一个节点：O32冻款待执行
          currentNode = 'O32冻款'
          nodeStatus = 'pending'
          break
        case 1: // O32冻款执行中 → 下一个节点：邮件外部发送待执行
          currentNode = '邮件外部发送'
          nodeStatus = 'pending'
          break
        case 2: // 邮件外部发送执行中 → 下一个节点：划款指令执行待执行
          currentNode = '划款指令执行'
          nodeStatus = 'pending'
          break
        case 3: // 划款指令执行执行中 → 下一个节点：O32取消资金冻结待执行
          currentNode = 'O32取消资金冻结'
          nodeStatus = 'pending'
          break
        case 4: // 全部完成
          currentNode = '结束'
          nodeStatus = 'executed'
          break
        case 5: // 冻结失败
          currentNode = 'O32冻款'
          nodeStatus = 'failed'
          break
        default:
          currentNode = 'O32冻款'
          nodeStatus = 'pending'
      }
    } else {
        // 非货预冻款流程：O32预冻结申请 → O32预冻结 → 拍单执行 → O32冻款 → 邮件外部发送 → 划款指令执行 → O32取消资金冻结 → O32减现金 → O32加现券 → 结束
        switch (scenarioIndex) {
          case 0: // 拍单执行执行中 → 下一个节点：O32冻款待执行
            currentNode = 'O32冻款'
            nodeStatus = 'pending'
            break
          case 1: // O32冻款执行中 → 下一个节点：邮件外部发送待执行
            currentNode = '邮件外部发送'
            nodeStatus = 'pending'
            break
          case 2: // 邮件外部发送执行中 → 下一个节点：划款指令执行待执行
            currentNode = '划款指令执行'
            nodeStatus = 'pending'
            break
          case 3: // O32冻款已执行，邮件外部发送待执行
            currentNode = '邮件外部发送'
            nodeStatus = 'pending' // 按需求，显示下一个节点并保持待执行状态
            break
          case 4: // 全部完成
            currentNode = '结束'
            nodeStatus = 'executed'
            break
          case 5: // 冻款失败
            currentNode = 'O32冻款'
            nodeStatus = 'failed'
            break
          default:
            currentNode = 'O32冻款'
            nodeStatus = 'pending'
        }
      }
    
    data.push({
      id: `PAY${String(i).padStart(6, '0')}`,
      paymentDate: date.toISOString().split('T')[0],
      processNode: currentNode,
      nodeStatus: nodeStatus,
      depositCode: `CD${250000 + i}`,
      depositName: depositNames[i % depositNames.length],
      productCode: product.code,
      productShortName: product.name,
      productType,
      orderMode,
      freezeMode,
      paymentAmount: Math.floor(Math.random() * 100000000) + 1000000,
      transferStatus: nodeStatus === 'executed' ? '已划款' : '未划款',
      transferDate: nodeStatus === 'executed' ? '2026/03/10' : undefined,
      isQDII: i % 3 === 0,
      createDate: `2026/3/${10 + (i % 15)}`,
    })
  }

  return data
}

// 生成 Mock 详情数据
export const generateMockDetailData = (id: string, productType: string = 'non_currency', freezeMode: string = 'time_freeze', scenario: string = 'normal'): PaymentDetail => {
  // 从id中提取索引
  const index = parseInt(id.replace(/\D/g, ''), 10) || 1
  // ========== 货币产品流程节点 ==========
  // 场景1：待执行（经理确认待执行）
  const currencyNodesPending = [
    { name: '拍单执行', status: 'executed' as const, operator: '林怡', isAuto: false, operateTime: '2026-03-07 12:56' },
    { name: '经理确认', status: 'pending' as const, isAuto: false },
    { name: 'O32减现金', status: 'pending' as const, isAuto: true },
    { name: 'O32加现券', status: 'pending' as const, isAuto: true },
    { name: '邮件外部发送', status: 'pending' as const, isAuto: false },
    { name: '划款指令执行', status: 'pending' as const, isAuto: true },
    { name: '结束', status: 'pending' as const, isAuto: true },
  ]

  // 场景1.5：经理确认执行中
  const currencyNodesManagerExecuting = [
    { name: '拍单执行', status: 'executed' as const, operator: '林怡', isAuto: false, operateTime: '2026-03-07 12:56' },
    { name: '经理确认', status: 'executing' as const, isAuto: false },
    { name: 'O32减现金', status: 'pending' as const, isAuto: true },
    { name: 'O32加现券', status: 'pending' as const, isAuto: true },
    { name: '邮件外部发送', status: 'pending' as const, isAuto: false },
    { name: '划款指令执行', status: 'pending' as const, isAuto: true },
    { name: '结束', status: 'pending' as const, isAuto: true },
  ]

  // 场景2：经理确认完成，O32减现金执行中
  const currencyNodesManagerConfirmed = [
    { name: '拍单执行', status: 'executed' as const, operator: '林怡', isAuto: false, operateTime: '2026-03-07 12:56' },
    { name: '经理确认', status: 'executed' as const, operator: '王丽', isAuto: false, operateTime: '2026-03-07 12:56' },
    { name: 'O32减现金', status: 'executing' as const, isAuto: true },
    { name: 'O32加现券', status: 'pending' as const, isAuto: true },
    { name: '邮件外部发送', status: 'pending' as const, isAuto: false },
    { name: '划款指令执行', status: 'pending' as const, isAuto: true },
    { name: '结束', status: 'pending' as const, isAuto: true },
  ]

  // 场景3：O32减现金完成，O32加现券执行中
  const currencyNodesO32Reduced = [
    { name: '拍单执行', status: 'executed' as const, operator: '林怡', isAuto: false, operateTime: '2026-03-07 12:56' },
    { name: '经理确认', status: 'executed' as const, operator: '王丽', isAuto: false, operateTime: '2026-03-07 12:56' },
    { name: 'O32减现金', status: 'executed' as const, operator: '吴无', isAuto: true, operateTime: '2026-03-07 12:56' },
    { name: 'O32加现券', status: 'executing' as const, isAuto: true },
    { name: '邮件外部发送', status: 'pending' as const, isAuto: false },
    { name: '划款指令执行', status: 'pending' as const, isAuto: true },
    { name: '结束', status: 'pending' as const, isAuto: true },
  ]

  // 场景4：O32加现券完成，邮件外部发送执行中
  const currencyNodesO32Added = [
    { name: '拍单执行', status: 'executed' as const, operator: '林怡', isAuto: false, operateTime: '2026-03-07 12:56' },
    { name: '经理确认', status: 'executed' as const, operator: '王丽', isAuto: false, operateTime: '2026-03-07 12:56' },
    { name: 'O32减现金', status: 'executed' as const, operator: '吴无', isAuto: true, operateTime: '2026-03-07 12:56' },
    { name: 'O32加现券', status: 'executed' as const, operator: '吴无', isAuto: true, operateTime: '2026-03-07 12:56' },
    { name: '邮件外部发送', status: 'executing' as const, isAuto: false },
    { name: '划款指令执行', status: 'pending' as const, isAuto: true },
    { name: '结束', status: 'pending' as const, isAuto: true },
  ]

  // 场景5：O32加现券完成，邮件外部发送执行中
  const currencyNodesEmailSent = [
    { name: '拍单执行', status: 'executed' as const, operator: '林怡', isAuto: false, operateTime: '2026-03-07 12:56' },
    { name: '经理确认', status: 'executed' as const, operator: '王丽', isAuto: false, operateTime: '2026-03-07 12:56' },
    { name: 'O32减现金', status: 'executed' as const, operator: '吴无', isAuto: true, operateTime: '2026-03-07 12:56' },
    { name: 'O32加现券', status: 'executed' as const, operator: '吴无', isAuto: true, operateTime: '2026-03-07 12:56' },
    { name: '邮件外部发送', status: 'executing' as const, operator: '张三', isAuto: false, operateTime: '2020-03-07 12:56' },
    { name: '划款指令执行', status: 'pending' as const, isAuto: true },
    { name: '结束', status: 'pending' as const, isAuto: true },
  ]

  // 场景6：邮件外部发送完成，划款指令执行执行中
  const currencyNodesTransferExecuting = [
    { name: '拍单执行', status: 'executed' as const, operator: '林怡', isAuto: false, operateTime: '2026-03-07 12:56' },
    { name: '经理确认', status: 'executed' as const, operator: '王丽', isAuto: false, operateTime: '2026-03-07 12:56' },
    { name: 'O32减现金', status: 'executed' as const, operator: '吴无', isAuto: true, operateTime: '2026-03-07 12:56' },
    { name: 'O32加现券', status: 'executed' as const, operator: '吴无', isAuto: true, operateTime: '2026-03-07 12:56' },
    { name: '邮件外部发送', status: 'executed' as const, operator: '张三', isAuto: false, operateTime: '2020-03-07 12:56' },
    { name: '划款指令执行', status: 'executing' as const, isAuto: true },
    { name: '结束', status: 'pending' as const, isAuto: true },
  ]

  // 场景6：全部完成
  const currencyNodesCompleted = [
    { name: '拍单执行', status: 'executed' as const, operator: '林怡', isAuto: false, operateTime: '2026-03-07 12:56' },
    { name: '经理确认', status: 'executed' as const, operator: '王丽', isAuto: false, operateTime: '2026-03-07 12:56' },
    { name: 'O32减现金', status: 'executed' as const, operator: '吴无', isAuto: true, operateTime: '2026-03-07 12:56' },
    { name: 'O32加现券', status: 'executed' as const, operator: '吴无', isAuto: true, operateTime: '2026-03-07 12:56' },
    { name: '邮件外部发送', status: 'executed' as const, operator: '张三', isAuto: false, operateTime: '2020-03-07 12:56' },
    { name: '划款指令执行', status: 'executed' as const, operator: '刘丽', isAuto: true, operateTime: '2020-03-07 12:56' },
    { name: '结束', status: 'executed' as const, operator: '系统', isAuto: true, operateTime: '2020-03-07 12:56' },
  ]

  // 场景7：划款执行失败
  const currencyNodesTransferFailed = [
    { name: '拍单执行', status: 'executed' as const, operator: '林怡', isAuto: false, operateTime: '2026-03-07 12:56' },
    { name: '经理确认', status: 'executed' as const, operator: '王丽', isAuto: false, operateTime: '2026-03-07 12:56' },
    { name: 'O32减现金', status: 'executed' as const, operator: '吴无', isAuto: true, operateTime: '2026-03-07 12:56' },
    { name: 'O32加现券', status: 'executed' as const, operator: '吴无', isAuto: true, operateTime: '2026-03-07 12:56' },
    { name: '邮件外部发送', status: 'executed' as const, operator: '张三', isAuto: false, operateTime: '2020-03-07 12:56' },
    { name: '划款指令执行', status: 'failed' as const, operator: '刘丽', isAuto: true, operateTime: '2020-03-07 12:56', failReason: '请在投资端确认' },
    { name: '结束', status: 'pending' as const, isAuto: true },
  ]

  // 场景8：经理确认失败
  const currencyNodesManagerFailed = [
    { name: '拍单执行', status: 'executed' as const, operator: '林怡', isAuto: false, operateTime: '2026-03-07 12:56' },
    { name: '经理确认', status: 'failed' as const, operator: '王丽', isAuto: false, operateTime: '2026-03-07 12:56', failReason: '审批拒绝' },
    { name: 'O32减现金', status: 'no_need' as const, isAuto: true },
    { name: 'O32加现券', status: 'no_need' as const, isAuto: true },
    { name: '邮件外部发送', status: 'no_need' as const, isAuto: false },
    { name: '划款指令执行', status: 'no_need' as const, isAuto: true },
    { name: '结束', status: 'pending' as const, isAuto: true },
  ]

  // 非货预冻款 - 拍单执行执行中
  const nonCurrencyPreFreezeOrderExecuting = [
    { name: 'O32预冻结申请', status: 'executed' as const, operator: '李艺', isAuto: false, operateTime: '2026-03-10 09:00' },
    { name: 'O32预冻结', status: 'executed' as const, operator: '系统', isAuto: true, operateTime: '2026-03-10 15:30' },
    { name: '拍单执行', status: 'executing' as const, operator: '李艺', isAuto: false, operateTime: '2026-03-10 15:31' },
    { name: 'O32冻款', status: 'pending' as const, isAuto: true },
    { name: '邮件外部发送', status: 'pending' as const, isAuto: false },
    { name: '划款指令执行', status: 'pending' as const, isAuto: true },
    { name: 'O32取消资金冻结', status: 'pending' as const, isAuto: true },
    { name: 'O32减现金', status: 'pending' as const, isAuto: true },
    { name: 'O32加现券', status: 'pending' as const, isAuto: true },
    { name: '结束', status: 'pending' as const, isAuto: true },
  ]

  // 非货预冻款 - 全部完成场景
  const nonCurrencyPreFreezeCompleted = [
    { name: 'O32预冻结申请', status: 'executed' as const, operator: '李艺', isAuto: false, operateTime: '2026-03-10 09:00' },
    { name: 'O32预冻结', status: 'executed' as const, operator: '系统', isAuto: true, operateTime: '2026-03-10 15:30' },
    { name: '拍单执行', status: 'executed' as const, operator: '李艺', isAuto: false, operateTime: '2026-03-10 15:31' },
    { name: 'O32冻款', status: 'executed' as const, operator: '系统', isAuto: true, operateTime: '2026-03-10 15:32' },
    { name: '邮件外部发送', status: 'executed' as const, operator: '王芳', isAuto: false, operateTime: '2026-03-10 15:33' },
    { name: '划款指令执行', status: 'executed' as const, operator: '系统', isAuto: true, operateTime: '2026-03-10 15:34' },
    { name: 'O32取消资金冻结', status: 'executed' as const, operator: '系统', isAuto: true, operateTime: '2026-03-10 15:35' },
    { name: 'O32减现金', status: 'executed' as const, operator: '系统', isAuto: true, operateTime: '2026-03-10 15:36' },
    { name: 'O32加现券', status: 'executed' as const, operator: '系统', isAuto: true, operateTime: '2026-03-10 15:37' },
    { name: '结束', status: 'executed' as const, operator: '系统', isAuto: true, operateTime: '2026-03-10 15:38' },
  ]

  // 非货实时冻款流程节点
  const nonCurrencyRealtimeNodes = [
    { name: '拍单执行', status: 'executed' as const, operator: '李艺', isAuto: false, operateTime: '2026-03-10 09:30' },
    { name: 'O32冻款', status: 'executing' as const, operator: '系统', isAuto: true, operateTime: '2026-03-10 15:30' },
    { name: '邮件外部发送', status: 'pending' as const, isAuto: false },
    { name: '划款指令执行', status: 'pending' as const, isAuto: true },
    { name: 'O32取消资金冻结', status: 'pending' as const, isAuto: true },
    { name: 'O32减现金', status: 'pending' as const, isAuto: true },
    { name: 'O32加现券', status: 'pending' as const, isAuto: true },
    { name: '结束', status: 'pending' as const, isAuto: true },
  ]

  // 非货实时冻款 - 拍单执行执行中
  const nonCurrencyRealtimeOrderExecuting = [
    { name: '拍单执行', status: 'executing' as const, operator: '李艺', isAuto: false, operateTime: '2026-03-10 09:30' },
    { name: 'O32冻款', status: 'pending' as const, isAuto: true },
    { name: '邮件外部发送', status: 'pending' as const, isAuto: false },
    { name: '划款指令执行', status: 'pending' as const, isAuto: true },
    { name: 'O32取消资金冻结', status: 'pending' as const, isAuto: true },
    { name: 'O32减现金', status: 'pending' as const, isAuto: true },
    { name: 'O32加现券', status: 'pending' as const, isAuto: true },
    { name: '结束', status: 'pending' as const, isAuto: true },
  ]

  // 非货实时冻款 - 邮件外部发送执行中
  const nonCurrencyRealtimeEmailExecuting = [
    { name: '拍单执行', status: 'executed' as const, operator: '李艺', isAuto: false, operateTime: '2026-03-10 09:30' },
    { name: 'O32冻款', status: 'executed' as const, operator: '系统', isAuto: true, operateTime: '2026-03-10 15:30' },
    { name: '邮件外部发送', status: 'executing' as const, operator: '王芳', isAuto: false, operateTime: '2026-03-10 15:31' },
    { name: '划款指令执行', status: 'pending' as const, isAuto: true },
    { name: 'O32取消资金冻结', status: 'pending' as const, isAuto: true },
    { name: 'O32减现金', status: 'pending' as const, isAuto: true },
    { name: 'O32加现券', status: 'pending' as const, isAuto: true },
    { name: '结束', status: 'pending' as const, isAuto: true },
  ]

  // 非货实时冻款 - 划款指令执行执行中
  const nonCurrencyRealtimeTransferExecuting = [
    { name: '拍单执行', status: 'executed' as const, operator: '李艺', isAuto: false, operateTime: '2026-03-10 09:30' },
    { name: 'O32冻款', status: 'executed' as const, operator: '系统', isAuto: true, operateTime: '2026-03-10 15:30' },
    { name: '邮件外部发送', status: 'executed' as const, operator: '王芳', isAuto: false, operateTime: '2026-03-10 15:31' },
    { name: '划款指令执行', status: 'executing' as const, operator: '系统', isAuto: true, operateTime: '2026-03-10 16:00' },
    { name: 'O32取消资金冻结', status: 'pending' as const, isAuto: true },
    { name: 'O32减现金', status: 'pending' as const, isAuto: true },
    { name: 'O32加现券', status: 'pending' as const, isAuto: true },
    { name: '结束', status: 'pending' as const, isAuto: true },
  ]

  // 非货预冻款 - O32冻款执行中
  const nonCurrencyPreFreezeO32Executing = [
    { name: 'O32预冻结申请', status: 'executed' as const, operator: '李艺', isAuto: false, operateTime: '2026-03-10 09:00' },
    { name: 'O32预冻结', status: 'executed' as const, operator: '系统', isAuto: true, operateTime: '2026-03-10 15:30' },
    { name: '拍单执行', status: 'executed' as const, operator: '李艺', isAuto: false, operateTime: '2026-03-10 15:31' },
    { name: 'O32冻款', status: 'executing' as const, operator: '系统', isAuto: true, operateTime: '2026-03-10 15:32' },
    { name: '邮件外部发送', status: 'pending' as const, isAuto: false },
    { name: '划款指令执行', status: 'pending' as const, isAuto: true },
    { name: 'O32取消资金冻结', status: 'pending' as const, isAuto: true },
    { name: 'O32减现金', status: 'pending' as const, isAuto: true },
    { name: 'O32加现券', status: 'pending' as const, isAuto: true },
    { name: '结束', status: 'pending' as const, isAuto: true },
  ]

  // 非货预冻款 - 邮件外部发送执行中
  const nonCurrencyPreFreezeEmailExecuting = [
    { name: 'O32预冻结申请', status: 'executed' as const, operator: '李艺', isAuto: false, operateTime: '2026-03-10 09:00' },
    { name: 'O32预冻结', status: 'executed' as const, operator: '系统', isAuto: true, operateTime: '2026-03-10 15:30' },
    { name: '拍单执行', status: 'executed' as const, operator: '李艺', isAuto: false, operateTime: '2026-03-10 15:31' },
    { name: 'O32冻款', status: 'executed' as const, operator: '系统', isAuto: true, operateTime: '2026-03-10 15:32' },
    { name: '邮件外部发送', status: 'executing' as const, operator: '王芳', isAuto: false, operateTime: '2026-03-10 15:33' },
    { name: '划款指令执行', status: 'pending' as const, isAuto: true },
    { name: 'O32取消资金冻结', status: 'pending' as const, isAuto: true },
    { name: 'O32减现金', status: 'pending' as const, isAuto: true },
    { name: 'O32加现券', status: 'pending' as const, isAuto: true },
    { name: '结束', status: 'pending' as const, isAuto: true },
  ]

  // 非货预冻款 - O32冻款已执行，邮件外部发送待执行
  const nonCurrencyPreFreezeO32Completed = [
    { name: 'O32预冻结申请', status: 'executed' as const, operator: '李艺', isAuto: false, operateTime: '2026-03-10 09:00' },
    { name: 'O32预冻结', status: 'executed' as const, operator: '系统', isAuto: true, operateTime: '2026-03-10 15:30' },
    { name: '拍单执行', status: 'executed' as const, operator: '李艺', isAuto: false, operateTime: '2026-03-10 15:31' },
    { name: 'O32冻款', status: 'executed' as const, operator: '系统', isAuto: true, operateTime: '2026-03-10 15:32' },
    { name: '邮件外部发送', status: 'pending' as const, isAuto: false },
    { name: '划款指令执行', status: 'pending' as const, isAuto: true },
    { name: 'O32取消资金冻结', status: 'pending' as const, isAuto: true },
    { name: 'O32减现金', status: 'pending' as const, isAuto: true },
    { name: 'O32加现券', status: 'pending' as const, isAuto: true },
    { name: '结束', status: 'pending' as const, isAuto: true },
  ]

  // 非货实时冻款 - 全部完成场景
  const nonCurrencyRealtimeCompleted = [
    { name: '拍单执行', status: 'executed' as const, operator: '李艺', isAuto: false, operateTime: '2026-03-10 09:30' },
    { name: 'O32冻款', status: 'executed' as const, operator: '系统', isAuto: true, operateTime: '2026-03-10 15:30' },
    { name: '邮件外部发送', status: 'executed' as const, operator: '王芳', isAuto: false, operateTime: '2026-03-10 15:31' },
    { name: '划款指令执行', status: 'executed' as const, operator: '系统', isAuto: true, operateTime: '2026-03-10 16:00' },
    { name: 'O32取消资金冻结', status: 'executed' as const, operator: '系统', isAuto: true, operateTime: '2026-03-10 16:01' },
    { name: 'O32减现金', status: 'executed' as const, operator: '系统', isAuto: true, operateTime: '2026-03-10 16:02' },
    { name: 'O32加现券', status: 'executed' as const, operator: '系统', isAuto: true, operateTime: '2026-03-10 16:03' },
    { name: '结束', status: 'executed' as const, operator: '系统', isAuto: true, operateTime: '2026-03-10 16:04' },
  ]

  // 非货预冻款 - 执行失败场景
  const nonCurrencyPreFreezeFailed = [
    { name: 'O32预冻结申请', status: 'executed' as const, operator: '李艺', isAuto: false, operateTime: '2026-03-10 09:00' },
    { name: 'O32预冻结', status: 'executed' as const, operator: '系统', isAuto: true, operateTime: '2026-03-10 15:30' },
    { name: '拍单执行', status: 'executed' as const, operator: '李艺', isAuto: false, operateTime: '2026-03-10 15:31' },
    { name: 'O32冻款', status: 'failed' as const, operator: '系统', isAuto: true, operateTime: '2026-03-10 15:32', failReason: '冻结失败' },
    { name: '邮件外部发送', status: 'no_need' as const, isAuto: false },
    { name: '划款指令执行', status: 'no_need' as const, isAuto: true },
    { name: 'O32取消资金冻结', status: 'no_need' as const, isAuto: true },
    { name: 'O32减现金', status: 'no_need' as const, isAuto: true },
    { name: 'O32加现券', status: 'no_need' as const, isAuto: true },
    { name: '结束', status: 'pending' as const, isAuto: true },
  ]

  // 非货实时冻款 - 执行失败场景
  const nonCurrencyRealtimeFailed = [
    { name: '拍单执行', status: 'executed' as const, operator: '李艺', isAuto: false, operateTime: '2026-03-10 09:30' },
    { name: 'O32冻款', status: 'failed' as const, operator: '系统', isAuto: true, operateTime: '2026-03-10 15:30', failReason: '冻结失败' },
    { name: '邮件外部发送', status: 'no_need' as const, isAuto: false },
    { name: '划款指令执行', status: 'no_need' as const, isAuto: true },
    { name: 'O32取消资金冻结', status: 'no_need' as const, isAuto: true },
    { name: 'O32减现金', status: 'no_need' as const, isAuto: true },
    { name: 'O32加现券', status: 'no_need' as const, isAuto: true },
    { name: '结束', status: 'pending' as const, isAuto: true },
  ]



  // 节点类型
  type ProcessNodeType = {
    name: string
    status: 'executed' | 'failed' | 'pending' | 'no_need' | 'executing'
    operator?: string
    isAuto: boolean
    operateTime?: string
    failReason?: string
  }

  // 根据产品类型和场景选择节点
  let nodes: ProcessNodeType[]
  switch (productType) {
    case 'currency':
      // 货币产品流程：拍单执行 → 经理确认 → O32减现金 → O32加现券 → 邮件外部发送 → 划款指令执行 → 结束
      switch (scenario) {
        case 'currency_pending':
          nodes = currencyNodesPending // 待执行（经理确认待执行）
          break
        case 'currency_manager_executing':
          nodes = currencyNodesManagerExecuting // 经理确认执行中
          break
        case 'currency_manager_confirmed':
          nodes = currencyNodesManagerConfirmed // 经理确认完成，O32减现金执行中
          break
        case 'currency_o32_reduced':
          nodes = currencyNodesO32Reduced // O32减现金完成，O32加现券执行中
          break
        case 'currency_o32_added':
          nodes = currencyNodesO32Added // O32加现券完成，邮件外部发送执行中
          break
        case 'currency_email_sent':
          nodes = currencyNodesEmailSent // 邮件外部发送完成，划款指令执行执行中
          break
        case 'currency_transfer_executing':
          nodes = currencyNodesTransferExecuting // 划款指令执行执行中
          break
        case 'completed':
          nodes = currencyNodesCompleted // 全部完成
          break
        case 'currency_transfer_failed':
          nodes = currencyNodesTransferFailed // 划款执行失败
          break
        case 'failed':
          nodes = currencyNodesManagerFailed // 经理确认失败
          break
        default:
          nodes = currencyNodesPending
      }
      break
    default:
      // 非货产品流程区分
      if (freezeMode === 'realtime_freeze') {
        // 非货实时冻结流程：拍单执行 → O32冻款 → 邮件外部发送 → 划款指令执行 → O32取消资金冻结 → O32减现金 → O32加现券 → 结束
        switch (scenario) {
          case 'realtime_order_executing':
            nodes = nonCurrencyRealtimeOrderExecuting // 拍单执行执行中
            break
          case 'realtime_freeze_executing':
            nodes = nonCurrencyRealtimeNodes // O32冻款执行中
            break
          case 'realtime_email_executing':
            nodes = nonCurrencyRealtimeEmailExecuting // 邮件外部发送执行中
            break
          case 'realtime_transfer_executing':
            nodes = nonCurrencyRealtimeTransferExecuting // 划款指令执行执行中
            break
          case 'completed':
            nodes = nonCurrencyRealtimeCompleted
            break
          case 'failed':
            nodes = nonCurrencyRealtimeFailed
            break
          default:
            nodes = nonCurrencyRealtimeOrderExecuting
        }
      } else {
        // 非货预冻结流程（15:30冻结）：O32预冻结申请 → O32预冻结 → 拍单执行 → O32冻款 → 邮件外部发送 → 划款指令执行 → O32取消资金冻结 → O32减现金 → O32加现券 → 结束
        switch (scenario) {
          case 'pre_freeze_order_executing':
            nodes = nonCurrencyPreFreezeOrderExecuting // 拍单执行执行中
            break
          case 'pre_freeze_freeze_executing':
            nodes = nonCurrencyPreFreezeO32Executing // O32冻款执行中
            break
          case 'pre_freeze_email_executing':
            nodes = nonCurrencyPreFreezeEmailExecuting // 邮件外部发送执行中
            break
          case 'pre_freeze_freeze_completed':
            nodes = nonCurrencyPreFreezeO32Completed // O32冻款已执行，邮件外部发送待执行
            break
          case 'completed':
            nodes = nonCurrencyPreFreezeCompleted
            break
          case 'failed':
            nodes = nonCurrencyPreFreezeFailed
            break
          default:
            nodes = nonCurrencyPreFreezeOrderExecuting
        }
      }
  }

  // 存单名称列表
  const depositNames = [
    'CD250718PF', 'CD260309华夏银行3M', 'CD250801工商1M',
    'CD260101建设银行', 'CD260215农业银行6M'
  ]

  // 根据产品类型和索引生成详情数据
  const product = products[(index - 1) % products.length]
  const depositIndex = (index - 1) % depositNames.length
  const depositName = depositNames[depositIndex]
  const depositCode = `CD${250000 + index}`
  const date = new Date(2026, 2, 10 + (index % 15))
  const paymentDate = date.toISOString().split('T')[0]
  const paymentAmount = Math.floor(Math.random() * 100000000) + 1000000

  // 生成详情数据
  const productInfo = {
    batchNo: `CD260315PF${String(index).padStart(3, '0')}`,
    productCode: product.code,
    productShortName: product.name,
    productType: product.type,
    depositCode: depositCode,
    depositName: depositName,
    paymentDate: paymentDate,
    paymentAmount: paymentAmount / 100,
    currency: '人民币',
    direction: (product.type === 'currency' ? 'in' : 'out') as 'in' | 'out',
    subscriptionPrice: product.type === 'currency' ? 1.00 : Math.random() * 0.5 + 0.8,
    subscriptionAmount: product.type === 'currency' ? paymentAmount : Math.floor(paymentAmount / (Math.random() * 0.5 + 0.8)),
    payeeAccountName: product.type === 'currency' ? '中国工商银行股份有限公司' : '华夏银行股份有限公司',
    payeeAccountNo: `622202123456789${index % 10}`,
    remittanceBankName: product.type === 'currency' ? '中国工商银行北京分行' : '华夏银行北京分行',
    largePaymentSystemNo: `10210009999${6 + (index % 4)}`,
  }

  return {
    id,
    ...productInfo,
    processNodes: nodes.map((n, i) => ({
      ...n,
      id: `node_${i}`,
    })),
  }
}

// 获取统计数据
export interface PaymentStatistics {
  total: number
  abnormal: number
  unfinished: number
}

export const fetchPaymentStatistics = (): Promise<PaymentStatistics> => {
  return new Promise((resolve) => {
    setTimeout(() => {
      resolve({
        total: 11,
        abnormal: 5,
        unfinished: 6,
      })
    }, 200)
  })
}

// 模拟 API 请求
export const fetchPaymentList = (params?: FilterParams): Promise<PaymentItem[]> => {
  return new Promise((resolve) => {
    setTimeout(() => {
      let data = generateMockListData()
      
      if (params) {
        if (params.paymentDateRange) {
          data = data.filter(item => 
            item.paymentDate >= params.paymentDateRange![0] && 
            item.paymentDate <= params.paymentDateRange![1]
          )
        }
        if (params.processNode) {
          data = data.filter(item => item.processNode === params.processNode)
        }
        if (params.nodeStatus) {
          data = data.filter(item => item.nodeStatus === params.nodeStatus)
        }
        if (params.productType) {
          data = data.filter(item => item.productType === params.productType)
        }
        if (params.depositCode) {
          data = data.filter(item => item.depositCode.includes(params.depositCode!))
        }
        if (params.productCode) {
          data = data.filter(item => item.productCode.includes(params.productCode!))
        }
        // 缴款金额筛选
        if (params.paymentAmountMin !== undefined || params.paymentAmountMax !== undefined) {
          data = data.filter(item => {
            const amount = item.paymentAmount
            const minOk = params.paymentAmountMin === undefined || amount >= params.paymentAmountMin
            const maxOk = params.paymentAmountMax === undefined || amount <= params.paymentAmountMax
            return minOk && maxOk
          })
        }
        // 划款状态筛选
        if (params.transferStatus) {
          data = data.filter(item => item.transferStatus === params.transferStatus)
        }
      }
      
      resolve(data)
    }, 500)
  })
}

export const fetchPaymentDetail = (id: string): Promise<PaymentDetail> => {
  return new Promise((resolve) => {
    setTimeout(() => {
      // 根据 id 生成确定的产品类型和冻款模式
      const index = parseInt(id.replace(/\D/g, ''), 10) || 1
      const product = products[(index - 1) % products.length]
      const productType = product.type
      const freezeMode = productType === 'non_currency' ? (index % 2 === 1 ? 'time_freeze' : 'realtime_freeze') : undefined
      
      // 根据索引确定场景
      const scenarioIndex = (index - 1) % 8
      let scenario = 'normal'
      
      if (productType === 'currency') {
        // 货币产品场景映射
        switch (scenarioIndex) {
          case 0: scenario = 'currency_pending'; break // 待执行（经理确认待执行）
          case 1: scenario = 'currency_manager_executing'; break // 经理确认执行中
          case 2: scenario = 'currency_o32_reduced'; break // O32减现金执行中
          case 3: scenario = 'currency_o32_added'; break // O32加现券执行中
          case 4: scenario = 'currency_email_sent'; break // 邮件外部发送执行中
          case 5: scenario = 'currency_transfer_executing'; break // 划款指令执行执行中
          case 6: scenario = 'completed'; break // 全部完成
          case 7: scenario = 'currency_transfer_failed'; break // 划款执行失败
          default: scenario = 'currency_pending'
        }
      } else {
        // 非货产品场景映射
        if (freezeMode === 'realtime_freeze') {
          // 非货实时冻款场景映射
          switch (scenarioIndex) {
            case 0: scenario = 'realtime_order_executing'; break // 拍单执行执行中
            case 1: scenario = 'realtime_freeze_executing'; break // O32冻款执行中
            case 2: scenario = 'realtime_email_executing'; break // 邮件外部发送执行中
            case 3: scenario = 'realtime_transfer_executing'; break // 划款指令执行执行中
            case 4: scenario = 'completed'; break // 全部完成
            case 5: scenario = 'failed'; break // 冻结失败
            default: scenario = 'realtime_order_executing'
          }
        } else {
          // 非货预冻款场景映射
          switch (scenarioIndex) {
            case 0: scenario = 'pre_freeze_order_executing'; break // 拍单执行执行中
            case 1: scenario = 'pre_freeze_freeze_executing'; break // O32冻款执行中
            case 2: scenario = 'pre_freeze_email_executing'; break // 邮件外部发送执行中
            case 3: scenario = 'pre_freeze_freeze_completed'; break // O32冻款已执行，邮件外部发送待执行
            case 4: scenario = 'completed'; break // 全部完成
            case 5: scenario = 'failed'; break // 冻款失败
            default: scenario = 'pre_freeze_order_executing'
          }
        }
      }
      
      resolve(generateMockDetailData(id, productType, freezeMode, scenario))
    }, 300)
  })
}
