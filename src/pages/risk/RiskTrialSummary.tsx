import { useState, useEffect } from 'react'
import { Table, Button, Space, Breadcrumb, DatePicker, Select } from 'antd'
import type { ColumnsType } from 'antd/es/table'
import { ReloadOutlined, DownloadOutlined } from '@ant-design/icons'
import dayjs, { Dayjs } from 'dayjs'
import '../../styles/global.css'

const { RangePicker } = DatePicker

// 风控试算汇总类型
interface RiskTrial {
  id: string
  productName: string
  productCode: string
  trialDate: string
  riskLevel: string
  trialResult: string
  trialBy: string
  remarks: string
}

// 模拟数据
const mockTrials: RiskTrial[] = [
  {
    id: '1',
    productName: '同业存单001',
    productCode: 'CD20260401',
    trialDate: '2026-04-09',
    riskLevel: '低',
    trialResult: '通过',
    trialBy: '张三',
    remarks: '风险评估通过，符合要求'
  },
  {
    id: '2',
    productName: '同业存单002',
    productCode: 'CD20260402',
    trialDate: '2026-04-09',
    riskLevel: '中',
    trialResult: '通过',
    trialBy: '李四',
    remarks: '风险评估通过，需关注市场波动'
  },
  {
    id: '3',
    productName: '同业存单003',
    productCode: 'CD20260403',
    trialDate: '2026-04-08',
    riskLevel: '高',
    trialResult: '拒绝',
    trialBy: '王五',
    remarks: '风险评估未通过，不符合风控要求'
  }
]

const RiskTrialSummary = () => {
  const [loading, setLoading] = useState(false)
  const [trials, setTrials] = useState<RiskTrial[]>([])
  const [dateRange, setDateRange] = useState<[Dayjs | null, Dayjs | null]>([dayjs().subtract(7, 'day'), dayjs()])
  const [riskLevel, setRiskLevel] = useState('')

  // 加载数据
  const loadData = async () => {
    setLoading(true)
    try {
      // 模拟API调用
      setTimeout(() => {
        setTrials(mockTrials)
      }, 500)
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    loadData()
  }, [])

  // 处理筛选
  const handleApplyFilter = () => {
    loadData()
  }

  // 处理重置
  const handleResetFilter = () => {
    setDateRange([dayjs().subtract(7, 'day'), dayjs()])
    setRiskLevel('')
    loadData()
  }

  // 处理下载
  const handleDownload = () => {
    // 实现下载逻辑
    console.log('下载风控试算汇总')
  }

  // 表格列定义
  const columns: ColumnsType<RiskTrial> = [
    {
      title: '序号',
      key: 'index',
      width: 80,
      align: 'center',
      render: (_, __, index) => index + 1
    },
    {
      title: '产品名称',
      dataIndex: 'productName',
      key: 'productName',
      width: 180
    },
    {
      title: '产品代码',
      dataIndex: 'productCode',
      key: 'productCode',
      width: 150,
      align: 'center'
    },
    {
      title: '试算日期',
      dataIndex: 'trialDate',
      key: 'trialDate',
      width: 120,
      align: 'center'
    },
    {
      title: '风险等级',
      dataIndex: 'riskLevel',
      key: 'riskLevel',
      width: 100,
      align: 'center',
      render: (level: string) => (
        <span style={{
          padding: '2px 8px',
          borderRadius: '2px',
          fontSize: '12px',
          backgroundColor: level === '高' ? '#ff4d4f' : level === '中' ? '#faad14' : '#52c41a',
          color: '#fff'
        }}>
          {level}
        </span>
      )
    },
    {
      title: '试算结果',
      dataIndex: 'trialResult',
      key: 'trialResult',
      width: 100,
      align: 'center',
      render: (result: string) => (
        <span style={{
          padding: '2px 8px',
          borderRadius: '2px',
          fontSize: '12px',
          backgroundColor: result === '通过' ? '#52c41a' : '#ff4d4f',
          color: '#fff'
        }}>
          {result}
        </span>
      )
    },
    {
      title: '试算人',
      dataIndex: 'trialBy',
      key: 'trialBy',
      width: 100,
      align: 'center'
    },
    {
      title: '备注',
      dataIndex: 'remarks',
      key: 'remarks'
    },
    {
      title: '操作',
      key: 'action',
      width: 100,
      align: 'center',
      render: (_: any, _record: RiskTrial) => (
        <Space size="middle">
          <Button size="small">详情</Button>
        </Space>
      )
    }
  ]

  return (
    <div className="page-container">
      {/* 面包屑 */}
      <div className="page-breadcrumb">
        <Breadcrumb
          items={[
            { title: '营运管理' },
            { title: '风控管理' },
            { title: '风控试算汇总' },
          ]}
        />
      </div>

      {/* 顶部筛选区域 */}
      <div className="filter-section">
        <div className="filter-row">
          <div className="filter-item">
            <span className="filter-label">试算日期：</span>
            <RangePicker
              value={dateRange}
              onChange={(dates) => setDateRange(dates as [Dayjs | null, Dayjs | null])}
              style={{ width: 240 }}
            />
          </div>
          <div className="filter-item">
            <span className="filter-label">风险等级：</span>
            <Select
              placeholder="请选择风险等级"
              allowClear
              style={{ width: 180 }}
              value={riskLevel}
              onChange={(value) => setRiskLevel(value)}
              options={[
                { value: '低', label: '低' },
                { value: '中', label: '中' },
                { value: '高', label: '高' }
              ]}
            />
          </div>
          <Space>
            <Button type="primary" onClick={handleApplyFilter}>查询</Button>
            <Button onClick={handleResetFilter}>重置</Button>
            <Button icon={<ReloadOutlined />} onClick={loadData}>刷新</Button>
            <Button icon={<DownloadOutlined />} onClick={handleDownload}>导出</Button>
          </Space>
        </div>
      </div>

      {/* 数据表格 */}
      <div className="table-section">
        <Table
          columns={columns}
          dataSource={trials}
          loading={loading}
          rowKey="id"
          pagination={{
            pageSize: 10,
            showSizeChanger: true,
            showQuickJumper: true,
            showTotal: (total) => `共 ${total} 条`
          }}
        />
      </div>
    </div>
  )
}

export default RiskTrialSummary