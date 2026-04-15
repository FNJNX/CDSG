import { useState, useEffect } from 'react'
import { Table, Button, Space, Breadcrumb, Form, Input, DatePicker, InputNumber, Card, message } from 'antd'
import type { ColumnsType } from 'antd/es/table'
import { ReloadOutlined, PlusOutlined, DownloadOutlined } from '@ant-design/icons'
import '../styles/global.css'

// 存单申购类型
interface DepositPurchase {
  id: string
  depositCode: string
  depositName: string
  purchaseAmount: number
  purchaseDate: string
  maturityDate: string
  interestRate: number
  status: string
  operator: string
  createTime: string
}

// 模拟数据
const mockPurchases: DepositPurchase[] = [
  {
    id: '1',
    depositCode: 'CD20260401',
    depositName: '同业存单001',
    purchaseAmount: 10000000,
    purchaseDate: '2026-04-10',
    maturityDate: '2026-10-10',
    interestRate: 2.8,
    status: '待审批',
    operator: '张三',
    createTime: '2026-04-09 10:00'
  },
  {
    id: '2',
    depositCode: 'CD20260402',
    depositName: '同业存单002',
    purchaseAmount: 5000000,
    purchaseDate: '2026-04-11',
    maturityDate: '2026-10-11',
    interestRate: 2.75,
    status: '已审批',
    operator: '李四',
    createTime: '2026-04-09 09:30'
  },
  {
    id: '3',
    depositCode: 'CD20260403',
    depositName: '同业存单003',
    purchaseAmount: 8000000,
    purchaseDate: '2026-04-12',
    maturityDate: '2026-10-12',
    interestRate: 2.9,
    status: '待审批',
    operator: '王五',
    createTime: '2026-04-09 08:45'
  }
]

const DepositPurchase = () => {
  const [loading, setLoading] = useState(false)
  const [purchases, setPurchases] = useState<DepositPurchase[]>([])
  const [form] = Form.useForm()
  const [isModalVisible, setIsModalVisible] = useState(false)

  // 加载数据
  const loadData = async () => {
    setLoading(true)
    try {
      // 模拟API调用
      setTimeout(() => {
        setPurchases(mockPurchases)
      }, 500)
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    loadData()
  }, [])

  // 处理表单提交
  const handleFormSubmit = (values: any) => {
    console.log('表单提交:', values)
    message.success('申购申请已提交')
    setIsModalVisible(false)
    form.resetFields()
    loadData()
  }

  // 处理新建申购
  const handleCreatePurchase = () => {
    setIsModalVisible(true)
  }

  // 处理下载
  const handleDownload = () => {
    // 实现下载逻辑
    console.log('下载申购列表')
  }

  // 格式化金额
  const formatAmount = (amount: number) => {
    return amount.toLocaleString('zh-CN', { minimumFractionDigits: 2 })
  }

  // 表格列定义
  const columns: ColumnsType<DepositPurchase> = [
    {
      title: '序号',
      key: 'index',
      width: 80,
      align: 'center',
      render: (_, __, index) => index + 1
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
      title: '申购日期',
      dataIndex: 'purchaseDate',
      key: 'purchaseDate',
      width: 120,
      align: 'center'
    },
    {
      title: '到期日期',
      dataIndex: 'maturityDate',
      key: 'maturityDate',
      width: 120,
      align: 'center'
    },
    {
      title: '利率(%)',
      dataIndex: 'interestRate',
      key: 'interestRate',
      width: 100,
      align: 'center'
    },
    {
      title: '状态',
      dataIndex: 'status',
      key: 'status',
      width: 100,
      align: 'center',
      render: (status: string) => (
        <span style={{
          padding: '2px 8px',
          borderRadius: '2px',
          fontSize: '12px',
          backgroundColor: status === '已审批' ? '#52c41a' : '#faad14',
          color: '#fff'
        }}>
          {status}
        </span>
      )
    },
    {
      title: '操作人',
      dataIndex: 'operator',
      key: 'operator',
      width: 100,
      align: 'center'
    },
    {
      title: '创建时间',
      dataIndex: 'createTime',
      key: 'createTime',
      width: 150,
      align: 'center'
    },
    {
      title: '操作',
      key: 'action',
      width: 120,
      align: 'center',
      render: (_: any, record: DepositPurchase) => (
        <Space size="middle">
          <Button size="small" onClick={() => console.log('编辑', record.id)}>编辑</Button>
          <Button size="small" onClick={() => console.log('详情', record.id)}>详情</Button>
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
            { title: '存单申购' },
          ]}
        />
      </div>

      {/* 顶部操作区域 */}
      <div className="filter-section">
        <div className="filter-row">
          <Space>
            <Button type="primary" icon={<PlusOutlined />} onClick={handleCreatePurchase}>新建申购</Button>
            <Button icon={<ReloadOutlined />} onClick={loadData}>刷新</Button>
            <Button icon={<DownloadOutlined />} onClick={handleDownload}>导出</Button>
          </Space>
        </div>
      </div>

      {/* 数据表格 */}
      <div className="table-section">
        <Table
          columns={columns}
          dataSource={purchases}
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

      {/* 新建申购表单 */}
      {isModalVisible && (
        <Card
          title="新建存单申购"
          style={{ position: 'fixed', top: 100, left: '50%', transform: 'translateX(-50%)', width: 600, zIndex: 1000 }}
        >
        <Form
          form={form}
          layout="vertical"
          onFinish={handleFormSubmit}
        >
          <Form.Item
            name="depositCode"
            label="存单代码"
            rules={[{ required: true, message: '请输入存单代码' }]}
          >
            <Input placeholder="请输入存单代码" />
          </Form.Item>
          <Form.Item
            name="depositName"
            label="存单名称"
            rules={[{ required: true, message: '请输入存单名称' }]}
          >
            <Input placeholder="请输入存单名称" />
          </Form.Item>
          <Form.Item
            name="purchaseAmount"
            label="申购金额(元)"
            rules={[{ required: true, message: '请输入申购金额' }]}
          >
            <InputNumber style={{ width: '100%' }} placeholder="请输入申购金额" />
          </Form.Item>
          <Form.Item
            name="purchaseDate"
            label="申购日期"
            rules={[{ required: true, message: '请选择申购日期' }]}
          >
            <DatePicker style={{ width: '100%' }} />
          </Form.Item>
          <Form.Item
            name="maturityDate"
            label="到期日期"
            rules={[{ required: true, message: '请选择到期日期' }]}
          >
            <DatePicker style={{ width: '100%' }} />
          </Form.Item>
          <Form.Item
            name="interestRate"
            label="利率(%)"
            rules={[{ required: true, message: '请输入利率' }]}
          >
            <InputNumber style={{ width: '100%' }} placeholder="请输入利率" />
          </Form.Item>
          <Form.Item
            name="operator"
            label="操作人"
            rules={[{ required: true, message: '请输入操作人' }]}
          >
            <Input placeholder="请输入操作人" />
          </Form.Item>
          <Form.Item>
            <Space style={{ float: 'right' }}>
              <Button onClick={() => setIsModalVisible(false)}>取消</Button>
              <Button type="primary" htmlType="submit">提交</Button>
            </Space>
          </Form.Item>
        </Form>
      </Card>
      )}
    </div>
  )
}

export default DepositPurchase