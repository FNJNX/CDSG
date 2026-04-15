import { useState, useEffect } from 'react'
import { Table, Button, Space, Breadcrumb, Select, Card, Row, Col, Calendar, Divider, Descriptions, Tag } from 'antd'
import type { ColumnsType } from 'antd/es/table'
import { ReloadOutlined, CheckOutlined, CloseOutlined, CalendarOutlined, FileTextOutlined, DiffOutlined } from '@ant-design/icons'
import dayjs, { Dayjs } from 'dayjs'
import '../../styles/global.css'

// 风控任务类型
interface RiskTask {
  id: string
  taskName: string
  taskType: string
  priority: string
  status: string
  createTime: string
  submitTime: string
  assignee: string
  submitter: string
  description: string
  result: string
  depositCode: string
  depositName: string
  purchaseAmount: number
}

// 存单信息类型
interface DepositInfo {
  id: string
  depositCode: string
  depositName: string
  issueDate: string
  maturityDate: string
  interestRate: number
  amount: number
  issuer: string
  rating: string
  status: string
}

// 模拟数据 - 审批任务
const mockTasks: RiskTask[] = [
  {
    id: '1',
    taskName: '存单风险评估',
    taskType: '风险评估',
    priority: '高',
    status: '待审批',
    createTime: '2026-04-09 10:00',
    submitTime: '2026-04-09 14:30',
    assignee: '张三',
    submitter: '李四',
    description: '对新提交的存单进行风险评估',
    result: '风险等级：低',
    depositCode: 'CD20260401',
    depositName: '同业存单001',
    purchaseAmount: 10000000
  },
  {
    id: '2',
    taskName: '客户资质审核',
    taskType: '资质审核',
    priority: '中',
    status: '待审批',
    createTime: '2026-04-09 09:30',
    submitTime: '2026-04-09 13:45',
    assignee: '王五',
    submitter: '赵六',
    description: '审核客户提交的资质材料',
    result: '资质审核通过',
    depositCode: 'CD20260402',
    depositName: '同业存单002',
    purchaseAmount: 5000000
  },
  {
    id: '3',
    taskName: '交易异常检测',
    taskType: '异常检测',
    priority: '高',
    status: '待审批',
    createTime: '2026-04-09 08:45',
    submitTime: '2026-04-09 12:20',
    assignee: '孙七',
    submitter: '周八',
    description: '检测异常交易模式',
    result: '未发现异常',
    depositCode: 'CD20260403',
    depositName: '同业存单003',
    purchaseAmount: 8000000
  }
]

// 模拟数据 - 存单信息
const mockDepositInfo: DepositInfo = {
  id: '1',
  depositCode: 'CD20260401',
  depositName: '同业存单001',
  issueDate: '2026-04-10',
  maturityDate: '2026-10-10',
  interestRate: 2.8,
  amount: 10000000,
  issuer: '中国银行',
  rating: 'AAA',
  status: '待审批'
}

// 模拟数据 - 日历事件
const mockCalendarEvents = [
  { date: '2026-04-10', title: '存单到期', type: 'warning' },
  { date: '2026-04-12', title: '审批截止', type: 'danger' },
  { date: '2026-04-15', title: '季度审核', type: 'info' }
]

const RiskTaskApproval = () => {
  const [loading, setLoading] = useState(false)
  const [tasks, setTasks] = useState<RiskTask[]>([])
  const [selectedTask, setSelectedTask] = useState<RiskTask | null>(null)
  const [depositInfo, setDepositInfo] = useState<DepositInfo | null>(null)
  const [status, setStatus] = useState('')
  const [selectedDate, setSelectedDate] = useState<Dayjs>(dayjs())

  // 加载数据
  const loadData = async () => {
    setLoading(true)
    try {
      // 模拟API调用
      setTimeout(() => {
        setTasks(mockTasks)
        setDepositInfo(mockDepositInfo)
      }, 500)
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    loadData()
  }, [])

  // 处理任务选择
  const handleTaskSelect = (task: RiskTask) => {
    setSelectedTask(task)
    // 这里可以根据任务获取对应的存单信息
    setDepositInfo(mockDepositInfo)
  }

  // 处理日期选择
  const handleDateSelect = (date: Dayjs) => {
    setSelectedDate(date)
  }

  // 格式化金额
  const formatAmount = (amount: number) => {
    return amount.toLocaleString('zh-CN', { minimumFractionDigits: 2 })
  }

  // 表格列定义
  const columns: ColumnsType<RiskTask> = [
    {
      title: '任务ID',
      dataIndex: 'id',
      key: 'id',
      width: 80,
      align: 'center'
    },
    {
      title: '任务名称',
      dataIndex: 'taskName',
      key: 'taskName',
      width: 180
    },
    {
      title: '存单代码',
      dataIndex: 'depositCode',
      key: 'depositCode',
      width: 150,
      align: 'center'
    },
    {
      title: '存单名称',
      dataIndex: 'depositName',
      key: 'depositName',
      width: 180
    },
    {
      title: '申购金额(元)',
      dataIndex: 'purchaseAmount',
      key: 'purchaseAmount',
      width: 160,
      align: 'right',
      render: (amount: number) => formatAmount(amount)
    },
    {
      title: '任务类型',
      dataIndex: 'taskType',
      key: 'taskType',
      width: 120,
      align: 'center'
    },
    {
      title: '优先级',
      dataIndex: 'priority',
      key: 'priority',
      width: 80,
      align: 'center',
      render: (priority: string) => (
        <span style={{
          padding: '2px 8px',
          borderRadius: '2px',
          fontSize: '12px',
        backgroundColor: priority === '高' ? '#ff4d4f' : priority === '中' ? '#faad14' : '#52c41a',
        color: 'var(--bg-primary)'
        }}>
          {priority}
        </span>
      )
    },
    {
      title: '状态',
      dataIndex: 'status',
      key: 'status',
      width: 100,
      align: 'center'
    },
    {
      title: '提交人',
      dataIndex: 'submitter',
      key: 'submitter',
      width: 100,
      align: 'center'
    },
    {
      title: '操作',
      key: 'action',
      width: 150,
      align: 'center',
      render: (_: any, record: RiskTask) => (
        <Space size="middle">
          <Button type="primary" size="small" icon={<CheckOutlined />}>通过</Button>
          <Button danger size="small" icon={<CloseOutlined />}>拒绝</Button>
          <Button size="small" onClick={() => handleTaskSelect(record)}>查看</Button>
        </Space>
      )
    }
  ]

  // 渲染日历日期单元格
  const cellRender = (date: Dayjs) => {
    const dateStr = date.format('YYYY-MM-DD')
    const events = mockCalendarEvents.filter(event => event.date === dateStr)
    return (
      <div style={{ padding: '4px 0' }}>
        {events.map((event, index) => (
          <Tag key={index} color={event.type} style={{ margin: '2px 0', display: 'block', fontSize: '12px', padding: '2px 6px' }}>
            {event.title}
          </Tag>
        ))}
      </div>
    )
  }

  return (
    <div className="page-container">
      {/* 面包屑 */}
      <div className="page-breadcrumb">
        <Breadcrumb
          items={[
            { title: '营运管理' },
            { title: '风控管理' },
            { title: '风控任务审批' },
          ]}
        />
      </div>

      {/* 顶部操作区域 */}
      <div className="filter-section">
        <div className="filter-row">
          <div className="filter-item">
            <span className="filter-label">状态：</span>
            <Select
              placeholder="请选择状态"
              allowClear
              style={{ width: 180 }}
              value={status}
              onChange={(value) => setStatus(value)}
              options={[
                { value: '待审批', label: '待审批' },
                { value: '已通过', label: '已通过' },
                { value: '已拒绝', label: '已拒绝' }
              ]}
            />
          </div>
          <Space>
            <Button icon={<ReloadOutlined />} onClick={loadData}>刷新</Button>
          </Space>
        </div>
      </div>

      {/* 上中下结构布局 */}
      
      {/* 上：存单日历 */}
      <Card
        title={<Space><CalendarOutlined /> 存单日历</Space>}
        variant="outlined"
        style={{ marginTop: 16 }}
      >
        <Calendar
          value={selectedDate}
          onChange={handleDateSelect}
          cellRender={cellRender}
          fullscreen={false}
        />
        <div style={{ marginTop: 16, fontSize: 12, color: 'var(--text-tertiary)' }}>
          <p>选中日期: {selectedDate.format('YYYY年MM月DD日')}</p>
          <p>今日待审批: 3 笔</p>
          <p>本周待审批: 12 笔</p>
          <p>本月待审批: 45 笔</p>
        </div>
      </Card>

      {/* 中：审批列表 */}
      <Card
        title={<Space><FileTextOutlined /> 审批列表</Space>}
        variant="outlined"
        style={{ marginTop: 16 }}
      >
        <Table
          columns={columns}
          dataSource={tasks}
          loading={loading}
          rowKey="id"
          pagination={{
            pageSize: 10,
            showSizeChanger: true,
            showTotal: (total) => `共 ${total} 条`
          }}
          onRow={(record) => ({
            onClick: () => handleTaskSelect(record)
          })}
        />
      </Card>

      {/* 下：存单信息比对 */}
      <Card
        title={<Space><DiffOutlined /> 存单信息比对</Space>}
        variant="outlined"
        style={{ marginTop: 16, marginBottom: 16 }}
      >
        {selectedTask ? (
          <>
            <Descriptions title="任务信息" bordered size="small">
              <Descriptions.Item label="任务名称">{selectedTask.taskName}</Descriptions.Item>
              <Descriptions.Item label="任务类型">{selectedTask.taskType}</Descriptions.Item>
              <Descriptions.Item label="优先级">
                <Tag color={selectedTask.priority === '高' ? 'red' : selectedTask.priority === '中' ? 'orange' : 'green'}>
                  {selectedTask.priority}
                </Tag>
              </Descriptions.Item>
              <Descriptions.Item label="状态">{selectedTask.status}</Descriptions.Item>
              <Descriptions.Item label="提交人">{selectedTask.submitter}</Descriptions.Item>
              <Descriptions.Item label="提交时间">{selectedTask.submitTime}</Descriptions.Item>
              <Descriptions.Item label="任务描述" span={2}>{selectedTask.description}</Descriptions.Item>
              <Descriptions.Item label="评估结果" span={2}>{selectedTask.result}</Descriptions.Item>
            </Descriptions>
            
            <Divider style={{ margin: '16px 0' }} />
            
            {depositInfo && (
              <Descriptions title="存单信息" bordered size="small">
                <Descriptions.Item label="存单代码">{depositInfo.depositCode}</Descriptions.Item>
                <Descriptions.Item label="存单名称">{depositInfo.depositName}</Descriptions.Item>
                <Descriptions.Item label="发行日期">{depositInfo.issueDate}</Descriptions.Item>
                <Descriptions.Item label="到期日期">{depositInfo.maturityDate}</Descriptions.Item>
                <Descriptions.Item label="利率(%)">{depositInfo.interestRate}</Descriptions.Item>
                <Descriptions.Item label="金额(元)">{formatAmount(depositInfo.amount)}</Descriptions.Item>
                <Descriptions.Item label="发行机构">{depositInfo.issuer}</Descriptions.Item>
                <Descriptions.Item label="评级">{depositInfo.rating}</Descriptions.Item>
                <Descriptions.Item label="状态">{depositInfo.status}</Descriptions.Item>
              </Descriptions>
            )}
            
            <Divider style={{ margin: '16px 0' }} />
            
            <Descriptions title="信息比对结果" bordered size="small">
              <Descriptions.Item label="比对状态">已比对</Descriptions.Item>
              <Descriptions.Item label="比对结果">信息一致</Descriptions.Item>
              <Descriptions.Item label="异常项">无</Descriptions.Item>
              <Descriptions.Item label="风险提示">低风险</Descriptions.Item>
              <Descriptions.Item label="建议">建议通过审批</Descriptions.Item>
            </Descriptions>
            
            <Divider style={{ margin: '16px 0' }} />
            
            <div style={{ display: 'flex', justifyContent: 'flex-end', gap: 8 }}>
              <Button danger icon={<CloseOutlined />}>拒绝</Button>
              <Button type="primary" icon={<CheckOutlined />}>通过</Button>
            </div>
          </>
        ) : (
          <div style={{ textAlign: 'center', padding: '40px 0', color: 'var(--text-tertiary)' }}>
            请从审批列表中选择一个任务查看详情
          </div>
        )}
      </Card>
    </div>
  )
}

export default RiskTaskApproval