import { useState, useEffect } from 'react'
import { Drawer, Spin, Modal, Radio, Select, message } from 'antd'
import { PaymentItem, PaymentDetail, ProcessNode } from '../types'
import { fetchPaymentDetail } from '../api/mockData'

// 节点状态样式 - 根据设计稿
const getNodeStatusStyle = (status: ProcessNode['status']) => {
  switch (status) {
    case 'executed':
      return {
        bg: 'var(--primary-light)', // 底部浅金色背景
        topBg: 'var(--primary-color)', // 顶部金色背景
        border: 'none',
        shadow: '0px 3px 11px 1px var(--shadow-color)', // 金色阴影
        textColor: '#FFFFFF', // 白色文字
        subTextColor: 'var(--text-secondary)', // 灰色子文字
        connectorColor: 'var(--primary-color)', // 金色连接线
        height: 76, // 高度76px
      }
    case 'executing':
      return {
        bg: 'var(--primary-light)', // 底部浅金色背景
        topBg: 'var(--secondary-color)', // 顶部金色背景
        border: 'none',
        shadow: '0px 3px 11px 1px var(--shadow-color)', // 金色阴影
        textColor: '#FFFFFF', // 白色文字
        subTextColor: 'var(--text-secondary)',
        connectorColor: 'var(--secondary-color)', // 金色连接线
        height: 76, // 执行中也是76px
      }
    case 'failed':
      return {
        bg: 'var(--primary-light)', // 底部浅红色背景
        topBg: 'var(--error-color)', // 顶部红色背景
        border: 'none',
        shadow: '0px 3px 11px 1px var(--shadow-color)', // 红色阴影（与金色阴影结构一致）
        textColor: '#FFFFFF', // 白色文字
        subTextColor: 'var(--text-secondary)', // 灰色子文字
        tagBg: 'var(--error-color)', // 失败原因标签红色背景
        connectorColor: 'var(--error-color)', // 红色连接线
        height: 76, // 高度76px
      }
    case 'no_need':
      // 无需执行 - 灰色背景虚化
      return {
        bg: 'var(--primary-light)', // 浅灰色背景
        topBg: '#E0E0E0', // 顶部灰色
        border: 'none',
        shadow: 'none', // 无阴影
        textColor: 'var(--text-tertiary)', // 灰色文字
        subTextColor: 'var(--text-tertiary)', // 灰色子文字
        connectorColor: '#CCCCCC', // 灰色连接线
        height: 32, // 高度32px
      }
    case 'repending':
      // 再次待处理 - 蓝色边框
      return {
        bg: 'var(--primary-light)', // 浅蓝色背景
        topBg: '#4A90E2', // 顶部蓝色
        border: 'none',
        shadow: '0px 2px 8px 2px var(--shadow-color)', // 蓝色阴影
        textColor: '#FFFFFF', // 白色文字
        subTextColor: 'var(--text-secondary)', // 灰色子文字
        connectorColor: '#4A90E2', // 蓝色连接线
        height: 76, // 高度76px
      }
    default:
      return {
        bg: '#E3E3E3', // 灰色背景
        topBg: 'transparent',
        border: 'none',
        shadow: '0px 2px 13px 2px var(--shadow-color)', // 灰色阴影
        textColor: 'var(--text-secondary)', // 灰色文字
        subTextColor: 'var(--text-secondary)',
        connectorColor: '#B5B8BE',
        height: 32, // 待执行高度32px
      }
  }
}

interface Props {
  visible: boolean
  item: PaymentItem | null
  onClose: () => void
}

const PaymentDetailDrawer: React.FC<Props> = ({ visible, item, onClose }) => {
  const [loading, setLoading] = useState(false)
  const [detail, setDetail] = useState<PaymentDetail | null>(null)
  
  // 当前点击的节点（用于弹窗显示）
  const [selectedNode, setSelectedNode] = useState<ProcessNode | null>(null)
  
  // 手工确认弹窗状态（冻结失败）
  const [confirmModalVisible, setConfirmModalVisible] = useState(false)
  const [retryType, setRetryType] = useState<'retry' | 'manual' | null>(null)
  const [manualReason, setManualReason] = useState<string>('')
  
  // 邮件发送弹窗状态
  const [emailModalVisible, setEmailModalVisible] = useState(false)
  
  // 划款指令执行弹窗状态
  const [transferModalVisible, setTransferModalVisible] = useState(false)
  const [transferType, setTransferType] = useState<string>('')

  // 非货产品加现券失败弹窗状态
  const [bondModalVisible, setBondModalVisible] = useState(false)
  const [bondType, setBondType] = useState<string>('')

  // 手工确认选项
  const manualConfirmOptions = [
    { value: 'freeze_success', label: '冻结成功' },
    { value: 'other', label: '其他' },
  ]

  useEffect(() => {
    const loadDetail = async () => {
      if (!item || !visible) return
      setLoading(true)
      try {
        const data = await fetchPaymentDetail(item.id)
        setDetail(data)
      } finally {
        setLoading(false)
      }
    }
    loadDetail()
  }, [item, visible])

  // 点击节点，根据节点类型和状态打开相应弹窗
  const handleNodeClick = (node: ProcessNode) => {
    // 记录当前点击的节点
    setSelectedNode(node)

    // 检查detail是否存在
    if (!detail) return;

    // 检查productType是否存在
    if (!detail.productType) return;

    // 失败节点 - 打开手工确认弹窗
    if (node.status === 'failed') {
      // 非货产品加现券失败 - 打开加现券弹窗
      if (node.name === 'O32加现券' && detail.productType === 'non_currency') {
        setBondType('')
        setBondModalVisible(true)
        return
      }
      // 其他失败节点 - 打开普通手工确认弹窗
      setRetryType(null)
      setManualReason('')
      setConfirmModalVisible(true)
      return
    }
    // 邮件外部发送 - pending状态可手动执行
    if (node.name === '邮件外部发送' && node.status === 'pending') {
      setEmailModalVisible(true)
      return
    }
    // 划款指令执行 - pending状态可操作
    if (node.name === '划款指令执行' && node.status === 'pending') {
      setTransferType('')
      setTransferModalVisible(true)
    }
  }

  // 处理手工确认提交（冻结失败）
  const handleConfirm = () => {
    if (!retryType) {
      message.warning('请选择处理方式')
      return
    }
    if (retryType === 'manual' && !manualReason) {
      message.warning('请选择手工确认原因')
      return
    }
    message.success(retryType === 'retry' ? '已重新发起冻结' : '手工确认成功')
    setConfirmModalVisible(false)
  }

  // 处理邮件发送提交
  const handleEmailSend = () => {
    message.success('邮件发送成功')
    setEmailModalVisible(false)
  }

  // 处理划款指令执行提交
  const handleTransferConfirm = () => {
    if (!transferType) {
      message.warning('请选择处理方式')
      return
    }
    message.success(transferType === 'success' ? '划款指令执行成功' : '划款指令执行失败')
    setTransferModalVisible(false)
  }

  const formatAmount = (amount: number) => {
    return amount.toLocaleString('zh-CN', { minimumFractionDigits: 2 })
  }

  // 判断节点是否可点击
  const isNodeClickable = (node: ProcessNode): boolean => {
    if (node.status === 'failed' || node.status === 'pending') {
      // 失败节点可点击
      if (node.status === 'failed') return true
      // pending节点：邮件外部发送、划款指令执行可点击
      if (node.name === '邮件外部发送' || node.name === '划款指令执行') return true
    }
    return false
  }

  if (loading) {
    return (
      <Drawer
        title="流程详情"
        placement="bottom"
        height={500}
        onClose={onClose}
        open={visible}
        closable={true}
      >
        <div style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', height: 300 }}>
          <Spin size="large" />
        </div>
      </Drawer>
    )
  }

  if (!detail || !item) {
    return null
  }

  // 使用从API获取的真实流程节点数据
  const processNodes = detail.processNodes

  return (
    <>
    <Drawer
      title={
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', width: '100%' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
            <svg width="20" height="20" viewBox="0 0 20 20" fill="none" style={{ transform: 'rotate(-90deg)' }}>
              <path d="M3.93 3.93L8.07 8.07L3.93 12.21" stroke="var(--primary-color)" strokeWidth="2" strokeLinecap="round"/>
              <path d="M8.07 8.07H16.21" stroke="var(--primary-color)" strokeWidth="2" strokeLinecap="round"/>
            </svg>
            <span style={{ fontWeight: 600, color: 'var(--text-primary)' }}>流程详情</span>
          </div>
          <div style={{ fontSize: 14, color: 'var(--text-primary)' }}>
            <span style={{ color: 'var(--primary-color)', fontWeight: 600 }}>【{detail.batchNo}】</span>
            {detail.productShortName} {detail.direction === 'in' ? '调入' : '调出'} {detail.currency} {formatAmount(detail.paymentAmount)} {detail.paymentDate}
          </div>
        </div>
      }
      placement="bottom"
      height={500}
      onClose={onClose}
      open={visible}
      closable={true}
      style={{ background: 'var(--bg-primary)' }}
    >
      <div className="drawer-content">
        {/* 指令信息区域 */}
        <div className="info-section">
          <div className="info-title">指令信息</div>
          <div className="info-grid">
            <div className="info-item">
              <span className="info-label">产品（主）代码：</span>
              <span className="info-value">{detail.productCode}</span>
            </div>
            <div className="info-item">
              <span className="info-label">产品内部简称：</span>
              <span className="info-value">{detail.productShortName}</span>
            </div>
            <div className="info-item">
              <span className="info-label">存单代码：</span>
              <span className="info-value">{detail.depositCode}</span>
            </div>
            <div className="info-item">
              <span className="info-label">存单名称：</span>
              <span className="info-value">{detail.depositName}</span>
            </div>
            <div className="info-item">
              <span className="info-label">缴款日：</span>
              <span className="info-value">{detail.paymentDate}</span>
            </div>
            <div className="info-item">
              <span className="info-label">缴款金额：</span>
              <span className="info-value">{formatAmount(detail.paymentAmount)}</span>
            </div>
            <div className="info-item">
              <span className="info-label">认购价格（元）：</span>
              <span className="info-value">{formatAmount(detail.subscriptionPrice)}</span>
            </div>
            <div className="info-item">
              <span className="info-label">认购量（元）：</span>
              <span className="info-value">{formatAmount(detail.subscriptionAmount)}</span>
            </div>
            <div className="info-item">
              <span className="info-label">收款人账户名称：</span>
              <span className="info-value">{detail.payeeAccountName}</span>
            </div>
            <div className="info-item">
              <span className="info-label">收款人账户号：</span>
              <span className="info-value">{detail.payeeAccountNo}</span>
            </div>
            <div className="info-item">
              <span className="info-label">汇入行名称：</span>
              <span className="info-value">{detail.remittanceBankName}</span>
            </div>
            <div className="info-item">
              <span className="info-label">大额支付系统号：</span>
              <span className="info-value">{detail.largePaymentSystemNo}</span>
            </div>
          </div>
        </div>

        {/* 流程信息区域 */}
        <div className="process-section">
          <div className="info-title">流程信息</div>
          
          {/* 流程节点图 - 居中显示 */}
          <div className="process-timeline-center">
            {processNodes.map((node, index) => {
              const isLast = index === processNodes.length - 1
              const currentStyle = getNodeStatusStyle(node.status)
              
              // 判断是否为需要76px高度的节点
              const isLargeNode = ['executed', 'executing', 'failed', 'repending'].includes(node.status)
              const nodeHeight = isLargeNode ? currentStyle.height : 32
              
              // 箭头颜色判断：当前节点已执行/成功时显示金色箭头，否则灰色
              const arrowColor = ['executed', 'failed', 'repending'].includes(node.status) ? 'var(--primary-color)' : '#B5B8BE'
              
              return (
                <div key={node.id} className="process-node-wrapper">
                  {/* 节点卡片 - 根据设计稿结构 */}
                  <div
                    style={{
                      width: 116,
                      height: nodeHeight,
                      position: 'relative',
                      display: 'flex',
                      flexDirection: 'column',
                      alignItems: 'center',
                      justifyContent: 'center',
                      cursor: isNodeClickable(node) ? 'pointer' : 'default',
                    }}
                    onClick={() => handleNodeClick(node)}
                  >
                    {/* 外层白色圆角矩形 */}
                    <div
                      style={{
                        width: 116,
                        height: nodeHeight,
                        backgroundColor: 'var(--bg-primary)',
                        borderRadius: 10,
                        boxShadow: currentStyle.shadow,
                        border: node.status === 'executing' ? '1px solid var(--primary-color)' : 'none',
                        overflow: 'hidden',
                        display: 'flex',
                        flexDirection: 'column',
                      }}
                    >
                      {/* 顶部区域 - 节点名称 */}
                      <div
                        style={{
                          width: '100%',
                          height: 32,
                          backgroundColor: currentStyle.topBg || currentStyle.bg,
                          display: 'flex',
                          alignItems: 'center',
                          justifyContent: 'center',
                          borderRadius: 8,
                          boxShadow: isLargeNode ? '0px 3px 11px 1px rgba(171, 123, 32, 0.369)' : 'none',
                          position: 'relative',
                          zIndex: 2,
                        }}
                      >
                        <span
                          style={{
                            fontSize: 13,
                            fontWeight: 500,
                            color: currentStyle.textColor,
                            textAlign: 'center',
                          }}
                        >
                          {node.name}
                        </span>
                      </div>
                      
                      {/* 底部区域 - 操作信息和状态 */}
                      {isLargeNode && (
                        <div
                          style={{
                            width: '100%',
                            flex: 1,
                            backgroundColor: currentStyle.bg,
                            display: 'flex',
                            flexDirection: 'column',
                            alignItems: 'center',
                            justifyContent: 'center',
                            padding: '4px 5px',
                            gap: 2,
                          }}
                        >
                          {/* 执行中菱形标记 */}
                          {node.status === 'executing' && (
                            <div
                              style={{
                                width: 6,
                                height: 6,
                                backgroundColor: '#DDAF59',
                                transform: 'rotate(45deg)',
                              }}
                            />
                          )}
                          
                          {/* 操作人/系统 */}
                          <span
                            style={{
                              fontSize: 12,
                              color: currentStyle.subTextColor,
                              textAlign: 'center',
                              lineHeight: 1.3,
                            }}
                          >
                            {node.operator || (node.isAuto ? '系统' : '')}
                          </span>
                          
                          {/* 执行失败菱形标记 */}
                          {node.status === 'failed' && (
                            <div
                              style={{
                                width: 6,
                                height: 6,
                                backgroundColor: '#D13C3C',
                                transform: 'rotate(45deg)',
                              }}
                            />
                          )}
                          
                          {/* 执行失败标签 */}
                          {node.status === 'failed' && node.failReason && (
                            <div
                              style={{
                                backgroundColor: '#D13C3C',
                                borderRadius: 2,
                                padding: '2px 6px',
                                display: 'flex',
                                alignItems: 'center',
                                gap: 2,
                              }}
                            >
                              <span style={{ fontSize: 12, color: '#FFFFFF' }}>
                                {node.failReason}
                              </span>
                            </div>
                          )}
                          
                          {/* 时间 */}
                          {node.operateTime && (
                            <span
                              style={{
                                fontSize: 12,
                                color: currentStyle.subTextColor,
                                textAlign: 'center',
                                lineHeight: 1.3,
                              }}
                            >
                              {node.operateTime}
                            </span>
                          )}
                        </div>
                      )}
                    </div>
                  </div>
                  
                  {/* 右箭头连接 - 根据当前节点状态变色 */}
                  {!isLast && (
                    <div className="node-arrow">
                      <svg width="16" height="16" viewBox="0 0 16 16" fill="none">
                        <defs>
                          <linearGradient id={`arrowGrad-${node.id}`} x1="0%" y1="0%" x2="100%" y2="0%">
                            <stop offset="0%" stopColor={arrowColor} />
                            <stop offset="100%" stopColor="#FFFFFF" />
                          </linearGradient>
                        </defs>
                        <path
                          d="M12 4.86C12 5.42 11.73 5.62 10.88 5.82L10.04 5.82C9.47 5.82 8.82 5.83 8.18 5.83L7.56 5.83C5.50 5.83 3.62 4.86 3.62 4.86L0.41 8.08C0.0006 8.40 0.0006 8.95 0.37 8.58C0.74 8.26 1.26 7.77 1.89 7.33L6.26 7.33C6.64 7.33 6.93 7.43 7.56 7.43L12 7.43C12 7.43 12 4.86 12 4.86Z"
                          fill={`url(#arrowGrad-${node.id})`}
                        />
                      </svg>
                    </div>
                  )}
                </div>
              )
            })}
          </div>

          {/* 图例 */}
          <div className="process-legend">
            <div className="legend-item">
              <div className="legend-box executed"></div>
              <span>已执行</span>
            </div>
            <div className="legend-item">
              <div className="legend-box failed"></div>
              <span>执行失败</span>
            </div>
            <div className="legend-item">
              <div className="legend-box executing"></div>
              <span>执行中</span>
            </div>
            <div className="legend-item">
              <div className="legend-box pending"></div>
              <span>待执行</span>
            </div>
            <div className="legend-item">
              <div className="legend-box no-need"></div>
              <span>无需执行</span>
            </div>
            <div className="legend-item">
              <div className="legend-box repending"></div>
              <span>再次待处理</span>
            </div>
            <span className="legend-note">*无边框为自动触发，带边框的为手动触发</span>
          </div>
        </div>
      </div>
    </Drawer>

    {/* 手工确认弹窗 */}
    <Modal
      title={
        <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
          <span style={{ fontSize: 16, fontWeight: 600, color: 'var(--text-primary)' }}>
            {selectedNode?.name}失败
          </span>
        </div>
      }
      open={confirmModalVisible}
      onCancel={() => setConfirmModalVisible(false)}
      footer={[
        <button
          key="cancel"
          onClick={() => setConfirmModalVisible(false)}
          style={{
            width: 80,
            height: 28,
            border: '1px solid var(--border-color)',
            borderRadius: 4,
            background: 'var(--bg-primary)',
            cursor: 'pointer',
            fontSize: 14,
            color: 'var(--text-primary)',
          }}
        >
          取消
        </button>,
        <button
          key="confirm"
          onClick={handleConfirm}
          style={{
            width: 80,
            height: 28,
            border: 'none',
            borderRadius: 4,
            background: 'var(--primary-color)',
            color: '#FFFFFF',
            cursor: 'pointer',
            fontSize: 14,
          }}
        >
          确定
        </button>,
      ]}
      width={518}
      centered
      closable
      className="dark-modal"
      style={{ background: 'var(--bg-primary)' }}
      bodyStyle={{ background: 'var(--bg-primary)' }}
    >
      <div style={{ padding: '12px 0' }}>
        {/* 提示文本 */}
        <div style={{ marginBottom: 16 }}>
          <span style={{ fontSize: 14, color: 'var(--text-primary)' }}>
            【{detail?.batchNo}】{detail?.productShortName} {detail?.direction === 'in' ? '调入' : '调出'} {detail?.currency} {formatAmount(detail?.paymentAmount || 0)} {selectedNode?.failReason || '处理失败'}，请选择处理方式：
          </span>
        </div>

        {/* 单选选项 */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
          {/* 选项1：重新发起 */}
          <div
            style={{
              padding: '12px 16px',
              background: retryType === 'retry' ? 'var(--primary-light)' : 'var(--bg-primary)',
              border: retryType === 'retry' ? '1px solid var(--primary-color)' : '1px solid var(--border-color)',
              borderRadius: 4,
              cursor: 'pointer',
            }}
            onClick={() => setRetryType('retry')}
          >
            <Radio checked={retryType === 'retry'} style={{ marginRight: 8 }} />
            <span style={{ fontSize: 12, color: 'var(--text-primary)' }}>重新发起</span>
            <div style={{ marginLeft: 22, marginTop: 4 }}>
              <span style={{ fontSize: 12, color: 'var(--text-tertiary)' }}>
                重新调用O32接口，发起冻结
              </span>
            </div>
          </div>

          {/* 选项2：手动确认 */}
          <div
            style={{
              padding: 12,
              background: retryType === 'manual' ? 'var(--primary-light)' : 'var(--bg-primary)',
              border: retryType === 'manual' ? '1px solid var(--primary-color)' : '1px solid var(--border-color)',
              borderRadius: 4,
            }}
          >
            <Radio
              checked={retryType === 'manual'}
              onChange={() => setRetryType('manual')}
              style={{ marginRight: 8 }}
            />
            <span style={{ fontSize: 12, color: 'var(--text-primary)' }}>手动确认</span>
            <div style={{ marginLeft: 22, marginTop: 8 }}>
              <Select
                placeholder="请选择"
                value={manualReason || undefined}
                onChange={(value) => setManualReason(value)}
                style={{ width: 200 }}
                options={manualConfirmOptions}
              />
              {retryType === 'manual' && manualReason && (
                <div style={{ marginTop: 4 }}>
                  <span style={{ fontSize: 12, color: 'var(--text-tertiary)' }}>
                    {manualReason === 'freeze_success' ? '已在O32中手工执行冻结' : '其他原因手动确认'}
                  </span>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </Modal>

    {/* 邮件发送弹窗 */}
    <Modal
      title={
        <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
          <span style={{ fontSize: 16, fontWeight: 600, color: 'var(--text-primary)' }}>
            发送邮件
          </span>
        </div>
      }
      open={emailModalVisible}
      onCancel={() => setEmailModalVisible(false)}
      footer={[
        <button
          key="cancel"
          onClick={() => setEmailModalVisible(false)}
          style={{
            width: 80,
            height: 28,
            border: '1px solid var(--border-color)',
            borderRadius: 4,
            background: 'var(--bg-primary)',
            cursor: 'pointer',
            fontSize: 14,
            color: 'var(--text-primary)',
          }}
        >
          取消
        </button>,
        <button
          key="send"
          onClick={handleEmailSend}
          style={{
            width: 80,
            height: 28,
            border: 'none',
            borderRadius: 4,
            background: 'var(--primary-color)',
            color: '#FFFFFF',
            cursor: 'pointer',
            fontSize: 14,
          }}
        >
          发送
        </button>,
      ]}
      width={520}
      centered
      closable
      className="dark-modal"
      style={{ background: 'var(--bg-primary)' }}
      bodyStyle={{ background: 'var(--bg-primary)' }}
    >
      <div style={{ padding: '16px 0' }}>
        {/* 邮件内容区域 */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
          {/* 收件人 */}
          <div style={{ display: 'flex', alignItems: 'center' }}>
            <span style={{ width: 60, fontSize: 12, color: 'var(--text-secondary)', textAlign: 'right', marginRight: 8 }}>
              <span style={{ color: 'var(--error-color)' }}>*</span>收件人
            </span>
            <div style={{ 
              flex: 1, 
              padding: '4px 8px', 
              border: '1px solid var(--border-color)', 
              borderRadius: 4,
              background: 'var(--bg-primary)',
              display: 'flex',
              alignItems: 'center',
              gap: 4,
            }}>
              <span style={{ fontSize: 12, color: 'var(--text-primary)', background: 'var(--primary-light)', padding: '2px 8px', borderRadius: 2 }}>
                xxx@htffund.com
              </span>
              <span style={{ fontSize: 12, color: 'var(--text-primary)', background: 'var(--primary-light)', padding: '2px 8px', borderRadius: 2 }}>
                lisi@htffund.com
              </span>
            </div>
          </div>

          {/* 抄送 */}
          <div style={{ display: 'flex', alignItems: 'center' }}>
            <span style={{ width: 60, fontSize: 12, color: 'var(--text-secondary)', textAlign: 'right', marginRight: 8 }}>
              抄送
            </span>
            <div style={{ 
              flex: 1, 
              padding: '4px 8px', 
              border: '1px solid var(--border-color)', 
              borderRadius: 4,
              background: 'var(--bg-primary)',
              minHeight: 28,
            }} />
          </div>

          {/* 主题 */}
          <div style={{ display: 'flex', alignItems: 'center' }}>
            <span style={{ width: 60, fontSize: 12, color: 'var(--text-secondary)', textAlign: 'right', marginRight: 8 }}>
              <span style={{ color: 'var(--error-color)' }}>*</span>主题
            </span>
            <div style={{ 
              flex: 1, 
              padding: '4px 8px', 
              border: '1px solid var(--border-color)', 
              borderRadius: 4,
              background: 'var(--bg-primary)',
              fontSize: 12,
              color: 'var(--text-primary)',
            }}>
              存单分销缴款提醒
            </div>
          </div>

          {/* 附件 */}
          <div style={{ display: 'flex', alignItems: 'center' }}>
            <span style={{ width: 60, fontSize: 12, color: 'var(--text-secondary)', textAlign: 'right', marginRight: 8 }}>
              <span style={{ color: 'var(--error-color)' }}>*</span>附件
            </span>
            <div style={{ 
              flex: 1, 
              display: 'flex', 
              alignItems: 'center',
              gap: 8,
            }}>
              <button style={{
                padding: '4px 12px',
                border: '1px solid var(--primary-color)',
                borderRadius: 4,
                background: 'var(--bg-primary)',
                color: 'var(--primary-color)',
                cursor: 'pointer',
                fontSize: 12,
                display: 'flex',
                alignItems: 'center',
                gap: 4,
              }}>
                <span style={{ fontSize: 14 }}>+</span> 上传
              </button>
              <span style={{ fontSize: 12, color: 'var(--text-tertiary)', background: 'var(--primary-light)', padding: '2px 8px', borderRadius: 2 }}>
                xxx.pdf
              </span>
            </div>
          </div>

          {/* 邮件正文预览 */}
          <div style={{ 
            marginTop: 8,
            padding: 12, 
            background: 'var(--primary-light)', 
            borderRadius: 4,
            fontSize: 12,
            color: 'var(--text-primary)',
            lineHeight: 1.8,
          }}>
            您好：<br/>
            &nbsp;&nbsp;&nbsp;&nbsp;我司292821 汇添富xxx产品今有【业务类型】存单分销业务待缴款，烦请操作并在完成后通过本邮件回复操作状态，详情请见附件。<br/><br/>
            汇添富基金管理股份有限公司<br/>
            基金营运部
          </div>
        </div>
      </div>
    </Modal>

    {/* 划款指令执行弹窗 */}
    <Modal
      title={
        <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
          <span style={{ fontSize: 16, fontWeight: 600, color: 'var(--text-primary)' }}>
            划款指令执行
          </span>
        </div>
      }
      open={transferModalVisible}
      onCancel={() => setTransferModalVisible(false)}
      footer={[
        <button
          key="cancel"
          onClick={() => setTransferModalVisible(false)}
          style={{
            width: 80,
            height: 28,
            border: '1px solid var(--border-color)',
            borderRadius: 4,
            background: 'var(--bg-primary)',
            cursor: 'pointer',
            fontSize: 14,
            color: 'var(--text-primary)',
          }}
        >
          取消
        </button>,
        <button
          key="submit"
          onClick={handleTransferConfirm}
          style={{
            width: 80,
            height: 28,
            border: 'none',
            borderRadius: 4,
            background: 'var(--primary-color)',
            color: '#FFFFFF',
            cursor: 'pointer',
            fontSize: 14,
          }}
        >
          提交
        </button>,
      ]}
      width={560}
      centered
      closable
      className="dark-modal"
      style={{ background: 'var(--bg-primary)' }}
      bodyStyle={{ background: 'var(--bg-primary)' }}
    >
      <div style={{ padding: '16px 0' }}>
        {/* 划款指令执行选项 */}
        <div style={{ marginBottom: 12 }}>
          <div style={{ display: 'flex', alignItems: 'center', marginBottom: 12, paddingLeft: 8 }}>
            <span style={{ fontSize: 12, color: 'var(--error-color)', marginRight: 4 }}>*</span>
            <span style={{ fontSize: 12, color: 'var(--text-secondary)', marginRight: 12 }}>单选</span>
            <Select
              placeholder="请选择"
              value={transferType || undefined}
              onChange={(value) => setTransferType(value)}
              style={{ width: 260 }}
              options={[
                { value: 'success', label: '成功' },
                { value: 'failed', label: '失败' },
              ]}
            />
          </div>
          
          {/* 选择说明 */}
          {transferType === 'success' && (
            <div style={{ marginLeft: 20, fontSize: 12, color: 'var(--text-tertiary)' }}>
              划款指令执行成功
            </div>
          )}
          {transferType === 'failed' && (
            <div style={{ marginLeft: 20, fontSize: 12, color: 'var(--text-tertiary)' }}>
              划款指令执行失败
            </div>
          )}
        </div>

        {/* 划款信息 */}
        <div style={{ 
          padding: 12, 
          background: 'var(--primary-light)', 
          borderRadius: 4,
          border: '1px solid var(--border-color)',
        }}>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
              <div style={{ display: 'flex', alignItems: 'center' }}>
                <span style={{ width: 72, fontSize: 12, color: 'var(--text-tertiary)', textAlign: 'right', marginRight: 8 }}>
                  托管行
                </span>
                <span style={{ fontSize: 12, color: 'var(--text-primary)' }}>
                  建设银行
                </span>
              </div>
              <div style={{ display: 'flex', alignItems: 'center' }}>
                <span style={{ width: 72, fontSize: 12, color: 'var(--text-tertiary)', textAlign: 'right', marginRight: 8 }}>
                  产品代码
                </span>
                <span style={{ fontSize: 12, color: 'var(--text-primary)' }}>
                  {detail?.productCode}
                </span>
              </div>
            </div>
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
              <div style={{ display: 'flex', alignItems: 'center' }}>
                <span style={{ width: 72, fontSize: 12, color: 'var(--text-tertiary)', textAlign: 'right', marginRight: 8 }}>
                  产品内部简称
                </span>
                <span style={{ fontSize: 12, color: 'var(--text-primary)' }}>
                  {detail?.productShortName}
                </span>
              </div>
              <div style={{ display: 'flex', alignItems: 'center' }}>
                <span style={{ width: 72, fontSize: 12, color: 'var(--text-tertiary)', textAlign: 'right', marginRight: 8 }}>
                  申请日期
                </span>
                <span style={{ fontSize: 12, color: 'var(--text-primary)' }}>
                  {detail?.paymentDate}
                </span>
              </div>
            </div>
            <div style={{ display: 'flex', alignItems: 'center' }}>
              <span style={{ width: 72, fontSize: 12, color: 'var(--text-tertiary)', textAlign: 'right', marginRight: 8 }}>
                缴款金额
              </span>
              <span style={{ fontSize: 12, color: 'var(--text-primary)' }}>
                {formatAmount(detail?.paymentAmount || 0)}
              </span>
            </div>
          </div>
        </div>
      </div>
    </Modal>

    {/* 非货产品O32加现券失败弹窗 */}
    <Modal
      title={
        <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
          <span style={{ fontSize: 16, fontWeight: 600, color: 'var(--text-primary)' }}>
            O32加现券失败
          </span>
        </div>
      }
      open={bondModalVisible}
      onCancel={() => setBondModalVisible(false)}
      footer={[
        <button
          key="cancel"
          onClick={() => setBondModalVisible(false)}
          style={{
            width: 80,
            height: 28,
            border: '1px solid var(--border-color)',
            borderRadius: 4,
            background: 'var(--bg-primary)',
            cursor: 'pointer',
            fontSize: 14,
            color: 'var(--text-primary)',
          }}
        >
          取消
        </button>,
        <button
          key="confirm"
          onClick={() => {
            if (!bondType) {
              message.warning('请选择处理方式')
              return
            }
            message.success(bondType === 'retry' ? '已重新发起加现券' : '手动确认成功')
            setBondModalVisible(false)
          }}
          style={{
            width: 80,
            height: 28,
            border: 'none',
            borderRadius: 4,
            background: 'var(--primary-color)',
            color: '#FFFFFF',
            cursor: 'pointer',
            fontSize: 14,
          }}
        >
          确定
        </button>,
      ]}
      width={592}
      centered
      closable
      className="dark-modal"
      style={{ background: 'var(--bg-primary)' }}
      bodyStyle={{ background: 'var(--bg-primary)' }}
    >
      <div style={{ padding: '16px 0' }}>
        {/* 失败提示 */}
        <div style={{ marginBottom: 16 }}>
          <span style={{ fontSize: 14, color: 'var(--text-primary)' }}>
            {detail?.productCode} {detail?.productShortName} 加现券失败，请选择处理方式：
          </span>
        </div>

        {/* 单选选项 */}
        <div style={{ marginBottom: 16 }}>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
            {/* 选项1：重新发起 */}
            <div
              style={{
                padding: '12px 16px',
                background: bondType === 'retry' ? 'var(--primary-light)' : 'var(--bg-primary)',
                border: bondType === 'retry' ? '1px solid var(--primary-color)' : '1px solid var(--border-color)',
                borderRadius: 4,
                cursor: 'pointer',
              }}
              onClick={() => setBondType('retry')}
            >
              <Radio checked={bondType === 'retry'} style={{ marginRight: 8 }} />
              <span style={{ fontSize: 14, color: 'var(--text-primary)' }}>重新发起</span>
              <div style={{ marginLeft: 22, marginTop: 4 }}>
                <span style={{ fontSize: 12, color: 'var(--text-tertiary)' }}>
                  重新调用O32接口，发起加现券
                </span>
              </div>
            </div>

            {/* 选项2：手动确认 */}
            <div
              style={{
                padding: 12,
                background: bondType === 'manual' ? 'var(--primary-light)' : 'var(--bg-primary)',
                border: bondType === 'manual' ? '1px solid var(--primary-color)' : '1px solid var(--border-color)',
                borderRadius: 4,
                cursor: 'pointer',
              }}
              onClick={() => setBondType('manual')}
            >
              <Radio checked={bondType === 'manual'} style={{ marginRight: 8 }} />
              <span style={{ fontSize: 14, color: 'var(--text-primary)' }}>手动确认</span>
              <div style={{ marginLeft: 22, marginTop: 4 }}>
                <span style={{ fontSize: 12, color: 'var(--text-tertiary)' }}>
                  已在O32中加现券
                </span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </Modal>
    </>
  )
}

export default PaymentDetailDrawer
