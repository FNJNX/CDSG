import { useState, useEffect, useRef } from 'react'
import { Table, Button, Space, Breadcrumb, Select, Checkbox, Modal, message, DatePicker, Input } from 'antd'
import type { ColumnsType } from 'antd/es/table'
import { ReloadOutlined, PlusOutlined } from '@ant-design/icons'
import dayjs from 'dayjs'
import '../../styles/global.css'

interface RiskTask {
  id: string
  index: number
  depositCode: string
  status: string
  term: string
  purchaseDate: string
  productCode: string
  winningProduct: string
  winningAmount: number
  approver: string
  approverName: string
  distributor: string
  distributeTime: string
  operator: string
  children?: RiskTask[]
}

// 列配置类型
interface ColumnConfig {
  key: string
  title: string
  width: number
  minWidth: number
  filterType: 'none' | 'dateRange' | 'select' | 'text' | 'amountRange'
  filterOptions?: { value: string; label: string }[]
}

// 列配置 - 第一列合并复选框+序号，展开图标放在存单代码列
const columnConfigs: ColumnConfig[] = [
  { key: 'selection', title: '序号', width: 100, minWidth: 100, filterType: 'none' },
  { key: 'depositCode', title: '存单代码', width: 200, minWidth: 150, filterType: 'text' },
  { key: 'status', title: '分发状态', width: 100, minWidth: 100, filterType: 'select', filterOptions: [
    { value: '待分配', label: '待分配' },
    { value: '已分配', label: '已分配' }
  ]},
  { key: 'term', title: '期限', width: 80, minWidth: 80, filterType: 'select', filterOptions: [
    { value: '1M', label: '1M' },
    { value: '3M', label: '3M' },
    { value: '6M', label: '6M' },
    { value: '1Y', label: '1Y' }
  ]},
  { key: 'purchaseDate', title: '申购日期', width: 120, minWidth: 120, filterType: 'dateRange' },
  { key: 'productCode', title: '产品代码', width: 100, minWidth: 100, filterType: 'text' },
  { key: 'winningProduct', title: '中标产品', width: 150, minWidth: 150, filterType: 'text' },
  { key: 'winningAmount', title: '中标金额(万元)', width: 130, minWidth: 130, filterType: 'amountRange' },
  { key: 'approver', title: '审批人', width: 150, minWidth: 150, filterType: 'none' },
  { key: 'distributor', title: '分发人', width: 100, minWidth: 100, filterType: 'text' },
  { key: 'distributeTime', title: '分发时间', width: 160, minWidth: 160, filterType: 'none' },
  { key: 'operator', title: '操办人', width: 100, minWidth: 100, filterType: 'text' },
  { key: 'action', title: '操作', width: 100, minWidth: 100, filterType: 'none' }
]

// 可拖拽调整列宽的Table组件
interface ResizableTableProps {
  columns: ColumnsType<RiskTask>
  dataSource: RiskTask[]
  loading: boolean
  rowClassName?: (record: RiskTask, index: number) => string
  onRow?: (record: RiskTask) => { onClick: () => void }
  expandable?: any
}

interface Approver {
  id: string
  name: string
  department: string
  role: string
  available: boolean
}

const mockApprovers: Approver[] = [
  { id: '1', name: '张三', department: '风控部', role: '风控经理', available: true },
  { id: '2', name: '王五', department: '风控部', role: '风控专员', available: true },
  { id: '3', name: '孙七', department: '风控部', role: '风控专员', available: false },
  { id: '4', name: '钱九', department: '风控部', role: '风控经理', available: true }
]

const mockTasks: RiskTask[] = [
  {
    id: '1',
    index: 1,
    depositCode: 'CD20260227工商银行H402',
    status: '待分配',
    term: '1M',
    purchaseDate: '2025-05-07',
    productCode: '',
    winningProduct: '',
    winningAmount: 48.0000,
    approver: '',
    approverName: '',
    distributor: '',
    distributeTime: '',
    operator: '',
    children: [
      {
        id: '1-1',
        index: 2,
        depositCode: 'G-农行-利鑫稳健(农商行端代销)',
        status: '',
        term: '',
        purchaseDate: '',
        productCode: '519198',
        winningProduct: '',
        winningAmount: 12.0000,
        approver: '',
        approverName: '',
        distributor: '张三',
        distributeTime: '2026-01-12 00:00:30',
        operator: '周三'
      },
      {
        id: '1-2',
        index: 3,
        depositCode: 'G-农行-利鑫稳健(农商行端代销)',
        status: '',
        term: '',
        purchaseDate: '',
        productCode: '519193',
        winningProduct: '',
        winningAmount: 12.0000,
        approver: '',
        approverName: '',
        distributor: '张三',
        distributeTime: '2026-01-12 00:00:30',
        operator: '周三'
      },
      {
        id: '1-3',
        index: 4,
        depositCode: 'G-农行-利鑫稳健(农商行端代销)',
        status: '',
        term: '',
        purchaseDate: '',
        productCode: '519193',
        winningProduct: '',
        winningAmount: 12.0000,
        approver: '',
        approverName: '',
        distributor: '张三',
        distributeTime: '2026-01-12 00:00:30',
        operator: '周三'
      },
      {
        id: '1-4',
        index: 5,
        depositCode: 'G-农行-利鑫稳健(农商行端代销)',
        status: '',
        term: '',
        purchaseDate: '',
        productCode: '519193',
        winningProduct: '',
        winningAmount: 12.0000,
        approver: '',
        approverName: '',
        distributor: '张三',
        distributeTime: '2026-01-12 00:00:30',
        operator: '周三'
      }
    ]
  },
  {
    id: '2',
    index: 6,
    depositCode: 'CD20260227浦发银行H402',
    status: '待分配',
    term: '1M',
    purchaseDate: '2025-05-06',
    productCode: '',
    winningProduct: '',
    winningAmount: 9.2236,
    approver: '',
    approverName: '',
    distributor: '',
    distributeTime: '',
    operator: ''
  },
  {
    id: '3',
    index: 7,
    depositCode: 'CD20260227浦发银行H402',
    status: '已分配',
    term: '1M',
    purchaseDate: '2025-05-02',
    productCode: '',
    winningProduct: '',
    winningAmount: 8.4237,
    approver: '2',
    approverName: '王五',
    distributor: '蓝定定',
    distributeTime: '2026-01-12 00:00:30',
    operator: '周三'
  },
  {
    id: '4',
    index: 8,
    depositCode: 'CD20260227渤海银行H402',
    status: '待分配',
    term: '1M',
    purchaseDate: '2025-05-05',
    productCode: '',
    winningProduct: '',
    winningAmount: 1.2252,
    approver: '',
    approverName: '',
    distributor: '',
    distributeTime: '',
    operator: ''
  },
  {
    id: '5',
    index: 9,
    depositCode: 'CD20260227工商银行H402',
    status: '待分配',
    term: '1M',
    purchaseDate: '2025-04-28',
    productCode: '',
    winningProduct: '',
    winningAmount: 0.3408,
    approver: '',
    approverName: '',
    distributor: '',
    distributeTime: '',
    operator: ''
  }
]

const RiskTaskDistribution = () => {
  const tableRef = useRef<HTMLDivElement>(null)
  const [loading, setLoading] = useState(false)
  const [tasks, setTasks] = useState<RiskTask[]>([])
  const [approvers, setApprovers] = useState<Approver[]>([])
  const [selectedRowKeys, setSelectedRowKeys] = useState<React.Key[]>([])
  const [statusFilter, setStatusFilter] = useState('全部')
  const [filterValues, setFilterValues] = useState<Record<string, any>>({})
  const [dateRange, setDateRange] = useState<[dayjs.Dayjs | null, dayjs.Dayjs | null]>([dayjs(), dayjs()])
  const [batchModalVisible, setBatchModalVisible] = useState(false)
  const [batchApprover, setBatchApprover] = useState<string[]>([])
  const [expandedRowKeys, setExpandedRowKeys] = useState<React.Key[]>([])
  const [editingApproverKey, setEditingApproverKey] = useState<string | null>(null)
  

  
  // 列宽状态
  const [columnWidths, setColumnWidths] = useState<Record<string, number>>(() => {
    const initial: Record<string, number> = {}
    columnConfigs.forEach(config => {
      initial[config.key] = config.width
    })
    return initial
  })

  const loadData = async () => {
    setLoading(true)
    try {
      setTimeout(() => {
        setTasks(mockTasks)
        setApprovers(mockApprovers)
      }, 500)
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    loadData()
  }, [])

  const handleStatusFilter = (value: string) => {
    setStatusFilter(value)
  }

  const handleFilterChange = (key: string, value: any) => {
    setFilterValues(prev => ({
      ...prev,
      [key]: value,
    }))
  }

  const handleResetFilter = () => {
    setFilterValues({})
    setDateRange([dayjs(), dayjs()])
  }



  const handleExpand = (expanded: boolean, record: RiskTask) => {
    setExpandedRowKeys(prev => {
      if (expanded) {
        return [...prev, record.id]
      } else {
        return prev.filter(key => key !== record.id)
      }
    })
  }

  const handleApproverChange = (taskId: string, approverIds: string[]) => {
    const approverNames = approverIds.map(id => {
      const approver = approvers.find(a => a.id === id)
      return approver?.name || ''
    }).join(', ')
    setTasks(prev => prev.map(task => {
      if (task.id === taskId) {
        return {
          ...task,
          approver: approverIds.join(','),
          approverName: approverNames,
          status: approverIds.length > 0 ? '已分配' : '待分配'
        }
      }
      if (task.children) {
        return {
          ...task,
          children: task.children.map(child => {
            if (child.id === taskId) {
              return {
                ...child,
                approver: approverIds.join(','),
                approverName: approverNames,
                status: approverIds.length > 0 ? '已分配' : '待分配'
              }
            }
            return child
          })
        }
      }
      return task
    }))
    setEditingApproverKey(null)
    message.success('审批人分配成功')
  }

  const handleBatchAssign = () => {
    if (selectedRowKeys.length === 0) {
      message.warning('请先选择要分配的任务')
      return
    }
    setBatchModalVisible(true)
  }

  const handleBatchAssignConfirm = () => {
    if (batchApprover.length === 0) {
      message.warning('请选择审批人')
      return
    }

    const approverNames = batchApprover.map(id => {
      const approver = approvers.find(a => a.id === id)
      return approver?.name || ''
    }).join(', ')

    setTasks(prev => prev.map(task => {
      if (selectedRowKeys.includes(task.id)) {
        return {
          ...task,
          approver: batchApprover.join(','),
          approverName: approverNames,
          status: '已分配',
          distributor: '批量分配',
          distributeTime: dayjs().format('YYYY-MM-DD HH:mm:ss')
        }
      }
      return task
    }))

    setSelectedRowKeys([])
    setBatchApprover([])
    setBatchModalVisible(false)
    message.success(`成功分配 ${selectedRowKeys.length} 个任务`)
  }



  // 表格列定义
  const columns: ColumnsType<RiskTask> = columnConfigs.map(col => {
    const baseColumn: any = {
      title: col.title,
      dataIndex: col.key as keyof RiskTask,
      key: col.key,
      width: columnWidths[col.key] || col.width,
      filterType: col.filterType,
      filterOptions: col.filterOptions,
    }

    // 根据列类型设置对齐方式和渲染函数
    switch (col.key) {
      case 'selection':
        // 第一列：复选框+序号，合并成一列
        return {
          ...baseColumn,
          align: 'center',
          title: (
            <Checkbox
              checked={selectedRowKeys.length > 0 && selectedRowKeys.length === tasks.filter(t => 
                !tasks.some(task => 
                  task.children && task.children.some(child => child.id === t.id)
                )
              ).length}
              indeterminate={selectedRowKeys.length > 0 && selectedRowKeys.length < tasks.filter(t => 
                !tasks.some(task => 
                  task.children && task.children.some(child => child.id === t.id)
                )
              ).length}
              onChange={(e) => {
                if (e.target.checked) {
                  const selectableKeys = tasks
                    .filter(t => !tasks.some(task => 
                      task.children && task.children.some(child => child.id === t.id)
                    ))
                    .map(t => t.id)
                  setSelectedRowKeys(selectableKeys)
                } else {
                  setSelectedRowKeys([])
                }
              }}
            >
              序号
            </Checkbox>
          ),
          render: (_, record: RiskTask, index) => {
            // 检查是否为子级记录（在children数组中）
            const isChild = tasks.some(task => 
              task.children && task.children.some(child => child.id === record.id)
            )
            return (
              <Checkbox
                checked={selectedRowKeys.includes(record.id)}
                disabled={isChild}
                onChange={(e) => {
                  if (e.target.checked) {
                    setSelectedRowKeys([...selectedRowKeys, record.id])
                  } else {
                    setSelectedRowKeys(selectedRowKeys.filter(key => key !== record.id))
                  }
                }}
                onClick={(e) => e.stopPropagation()}
              >
                {index + 1}
              </Checkbox>
            )
          },
        }
      case 'depositCode':
        // 存单代码列：包含展开图标
        return {
          ...baseColumn,
          render: (value: string, record: RiskTask) => {
            const hasChildren = record.children && record.children.length > 0
            const isExpanded = expandedRowKeys.includes(record.id)
            return (
              <span style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                {hasChildren && (
                  <span
                    style={{ cursor: 'pointer', color: '#1890ff' }}
                    onClick={(e) => {
                      e.stopPropagation()
                      handleExpand(!isExpanded, record)
                    }}
                  >
                    {isExpanded ? '▼' : '▶'}
                </span>
                )}
                <span>{value}</span>
              </span>
            )
          },
        }
      case 'status':
        return {
          ...baseColumn,
          align: 'center',
          render: (status: string) => {
            if (!status) return '-'
            
            // 按照设计稿样式优化状态标签
  const tagStyle = {
    display: 'inline-flex',
    alignItems: 'center',
    justifyContent: 'center',
    height: '20px',
    padding: '2px 8px',
    borderRadius: '2px',
    fontSize: '12px',
    fontWeight: 'normal',
    border: '0.5px solid var(--bg-primary)',
    lineHeight: '16px'
  }

  if (status === '待分配') {
    return (
      <span style={{
        ...tagStyle,
        backgroundColor: '#D13C3C', // 错误红色，对应CSS变量--error-color
        color: 'var(--bg-primary)',
      }}>
        {status}
      </span>
    )
  } else if (status === '已分配') {
    return (
      <span style={{
        ...tagStyle,
        backgroundColor: '#DDAF59', // 金色主色调，对应CSS变量--primary-color
        color: 'var(--bg-primary)',
      }}>
        {status}
      </span>
    )
  } else {
    return (
      <span style={{
        ...tagStyle,
        backgroundColor: '#D13C3C', // 错误红色，对应CSS变量--error-color
        color: 'var(--bg-primary)',
      }}>
        {status}
      </span>
    )
  }
          },
        }
      case 'term':
        return {
          ...baseColumn,
          align: 'center',
        }
      case 'purchaseDate':
        return {
          ...baseColumn,
          align: 'center',
        }
      case 'productCode':
        return {
          ...baseColumn,
          align: 'center',
        }
      case 'winningProduct':
        return {
          ...baseColumn,
        }
      case 'winningAmount':
        return {
          ...baseColumn,
          align: 'right',
          render: (amount: number) => amount ? amount.toFixed(4) : '-',
        }
      case 'approver':
        return {
          ...baseColumn,
          align: 'center',
          render: (approver: string, record: RiskTask) => {
            // 检查是否为子级记录（在children数组中）
            const isChild = tasks.some(task => 
              task.children && task.children.some(child => child.id === record.id)
            )
            const isEditing = editingApproverKey === record.id
            
            if (!isChild && isEditing) {
              return (
                <Select
                  placeholder="选择审批人"
                  style={{ width: '100%' }}
                  onChange={(value) => handleApproverChange(record.id, value)}
                  onBlur={() => setEditingApproverKey(null)}
                  autoFocus
                  mode="multiple"
                >
                  {approvers.map(a => (
                    <Select.Option key={a.id} value={a.id} disabled={!a.available}>
                      {a.name} - {a.role} {!a.available && '(不可用)'}
                    </Select.Option>
                  ))}
                </Select>
              )
            }
            
            if (!isChild) {
              return (
                <div
                  onClick={(e) => {
                    e.stopPropagation()
                    setEditingApproverKey(record.id)
                  }}
                  style={{ 
                    color: approver ? 'rgba(0, 0, 0, 0.85)' : 'rgba(0, 0, 0, 0.45)', 
                    cursor: 'pointer',
                    textDecoration: 'none',
                    fontSize: '12px',
                    padding: '2px 4px',
                    borderRadius: '2px',
                    backgroundColor: approver ? 'transparent' : '#F6F6F6',
                    border: approver ? 'none' : '1px dashed #CCCCCC',
                    display: 'inline-block',
                    minWidth: '60px',
                    textAlign: 'center'
                  }}
                >
                  {approver ? approver.split(',').map(id => {
                    const a = approvers.find(ap => ap.id === id)
                    return a?.name
                  }).join(', ') : '点击分配'}
                </div>
              )
            }
            
            // 子级记录显示普通文本，不可编辑
            return (
              <span style={{ 
                color: approver ? 'rgba(0, 0, 0, 0.85)' : 'rgba(0, 0, 0, 0.25)', 
                fontSize: '12px' 
              }}>
                {approver ? approver.split(',').map(id => {
                  const a = approvers.find(ap => ap.id === id)
                  return a?.name
                }).join(', ') : '-'}
              </span>
            )
          },
        }
      case 'distributor':
        return {
          ...baseColumn,
          align: 'center',
        }
      case 'distributeTime':
        return {
          ...baseColumn,
          align: 'center',
        }
      case 'operator':
        return {
          ...baseColumn,
          align: 'center',
        }
      case 'action':
        return {
          ...baseColumn,
          align: 'center',
          render: (_: any, _record: RiskTask) => (
            <Space size="middle">
              <Button size="small">查看</Button>
            </Space>
          ),
        }
      default:
        return baseColumn
    }
  })

  const visibleColumns = columns.filter(col => {
    if (statusFilter === '未分发' && col.key === 'approver') return true
    return true
  })

  // 计算总宽度
  const totalWidth = visibleColumns.reduce((sum, col) => {
    const width = col.width || columnWidths[String(col.key)] || 100
    return sum + (typeof width === 'number' ? width : 100)
  }, 0)

  // 获取数据行索引（排除子级记录）
  const getRowIndex = (record: RiskTask) => {
    const mainRows = tasks.filter(t => 
      !tasks.some(task => 
        task.children && task.children.some(child => child.id === t.id)
      )
    )
    return mainRows.findIndex(t => t.id === record.id)
  }

  // 获取行背景颜色
  const getRowBackgroundColor = (record: RiskTask) => {
    const rowIndex = getRowIndex(record)
    if (rowIndex >= 0) {
      // 使用CSS变量：偶数行使用--bg-primary，奇数行使用--primary-light
      return rowIndex % 2 === 0 ? 'var(--bg-primary)' : 'var(--primary-light)'
    }
    return 'var(--bg-primary)' // 子级记录默认使用--bg-primary
  }

  const ResizableTable: React.FC<ResizableTableProps> = ({
    columns,
    dataSource,
    loading,
    rowClassName,
    onRow,
    expandable,
  }) => {
    return (
      <div className="resizable-data-table" style={{ width: totalWidth }}>
        <Table
          columns={columns}
          dataSource={dataSource}
          loading={loading}
          rowKey="id"
          pagination={false}
          rowClassName={rowClassName}
          onRow={onRow}
          expandable={expandable}
          showHeader={false}
        />
      </div>
    )
  }

  // 渲染筛选单元格 - 参考缴款列表实现，直接使用Ant Design组件
  const renderFilterCell = (config: ColumnConfig) => {
    switch (config.filterType) {
      case 'dateRange':
        return (
          <DatePicker.RangePicker
            value={dateRange}
            onChange={(dates: [dayjs.Dayjs | null, dayjs.Dayjs | null] | null, dateStrings: [string, string]) => {
              if (dates) {
                setDateRange(dates)
                if (dates[0] && dates[1]) {
                  handleFilterChange(config.key, {
                    startDate: dateStrings[0],
                    endDate: dateStrings[1]
                  })
                }
              }
            }}
            style={{ width: '100%', height: '100%' }}
            format="YYYY-MM-DD"
          />
        )
      case 'select':
        return (
          <Select
            placeholder="请选择"
            allowClear
            size="small"
            style={{ width: '100%', height: '100%' }}
            options={config.filterOptions}
            value={filterValues[config.key]}
            onChange={(value) => handleFilterChange(config.key, value)}
          />
        )
      case 'text':
        return (
          <Input
            placeholder="请输入"
            size="small"
            style={{ width: '100%', height: '100%' }}
            value={filterValues[config.key] || ''}
            onChange={(e) => handleFilterChange(config.key, e.target.value)}
          />
        )
      case 'amountRange':
        return (
          <div style={{ display: 'flex', alignItems: 'center', gap: '4px', height: '100%' }}>
            <Input
              placeholder="最小"
              size="small"
              style={{ flex: 1 }}
              value={filterValues[`${config.key}Min`] || ''}
              onChange={(e) => handleFilterChange(`${config.key}Min`, e.target.value)}
            />
            <span style={{ color: 'rgba(0,0,0,0.45)' }}>-</span>
            <Input
              placeholder="最大"
              size="small"
              style={{ flex: 1 }}
              value={filterValues[`${config.key}Max`] || ''}
              onChange={(e) => handleFilterChange(`${config.key}Max`, e.target.value)}
            />
          </div>
        )
      default:
        return null
    }
  }

  return (
    <div className="page-container" style={{ padding: '16px' }}>
      <div className="page-breadcrumb" style={{ marginBottom: '16px' }}>
        <Breadcrumb
          items={[
            { title: '营运管理' },
            { title: '风控管理' },
            { title: '风控任务分发' },
          ]}
        />
      </div>

      <div className="filter-section" style={{ marginBottom: '16px' }}>
        <div className="filter-row" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <div className="filter-item">
            <span className="filter-label" style={{ fontWeight: '500', marginRight: '8px' }}>风控任务分发：</span>
            <Space style={{ gap: '6px' }}>
              <div
                style={{
                  display: 'inline-flex',
                  alignItems: 'center',
                  padding: '0 8px',
                  height: '24px',
                  borderRadius: '4px',
                  border: '0.5px solid var(--primary-color)',
                  backgroundColor: statusFilter === '全部' ? 'var(--primary-light)' : 'var(--bg-primary)',
                  cursor: 'pointer',
                  gap: '2px'
                }}
                onClick={() => handleStatusFilter('全部')}
              >
                <span style={{ color: statusFilter === '全部' ? 'var(--text-primary)' : 'var(--text-primary)' }}>全部</span>
                <span style={{ color: 'var(--primary-color)', fontSize: '12px' }}>10</span>
              </div>
              <div
                style={{
                  display: 'inline-flex',
                  alignItems: 'center',
                  padding: '0 8px',
                  height: '24px',
                  borderRadius: '4px',
                  border: '0.5px solid var(--border-color)',
                  backgroundColor: 'var(--bg-primary)',
                  cursor: 'pointer',
                  gap: '2px'
                }}
                onClick={() => handleStatusFilter('未分发')}
              >
                <span style={{ color: statusFilter === '未分发' ? 'var(--text-primary)' : 'var(--text-primary)' }}>未分发</span>
                <span style={{ color: '#D13C3C', fontSize: '12px' }}>{tasks.filter(t => t.status === '待分配').length}</span>
              </div>
              <div
                style={{
                  display: 'inline-flex',
                  alignItems: 'center',
                  padding: '0 8px',
                  height: '24px',
                  borderRadius: '4px',
                  border: '0.5px solid var(--border-color)',
                  backgroundColor: statusFilter === '已分发' ? 'var(--bg-primary)' : 'var(--bg-primary)',
                  cursor: 'pointer',
                  gap: '2px'
                }}
                onClick={() => handleStatusFilter('已分发')}
              >
                <span style={{ color: statusFilter === '已分发' ? 'var(--text-primary)' : 'var(--text-primary)' }}>已分发</span>
                <span style={{ color: '#22A7F0', fontSize: '12px' }}>{tasks.filter(t => t.status === '已分配').length}</span>
              </div>
            </Space>
          </div>
          <Space style={{ gap: '8px' }}>
            <Button 
              type="primary" 
              icon={<PlusOutlined />}
              style={{ background: 'var(--primary-color)', borderColor: 'var(--primary-color)' }}
            >
              新建任务
            </Button>
            <Button
              type="primary"
              onClick={handleBatchAssign}
              disabled={selectedRowKeys.length === 0}
              style={{ background: selectedRowKeys.length === 0 ? 'var(--border-color)' : 'var(--primary-color)', 
                       borderColor: selectedRowKeys.length === 0 ? 'var(--border-color)' : 'var(--primary-color)',
                       color: selectedRowKeys.length === 0 ? 'var(--text-tertiary)' : 'var(--bg-primary)' }}
            >
              批量分配 ({selectedRowKeys.length})
            </Button>
            <Button 
              icon={<ReloadOutlined />} 
              onClick={loadData}
              style={{ borderColor: 'var(--border-color)' }}
            >
              刷新
            </Button>
          </Space>
        </div>
      </div>

      <div className="table-section" style={{ backgroundColor: 'var(--bg-primary)', borderRadius: '4px', border: '1px solid var(--primary-border)' }}>
        <div className="table-with-filter">
          {/* 统一滚动容器 - 表头、筛选行、数据行一起滚动 */}
          <div 
            className="table-unified-scroll"
            ref={tableRef as any}
          >
            {/* 表头 */}
            <div className="table-header-row" style={{ width: `${totalWidth}px`, backgroundColor: 'var(--primary-light)', borderBottom: '1px solid var(--primary-border)' }}>
              {visibleColumns.map((col) => {
                const config = columnConfigs.find(c => c.key === col.key)
                return (
                  <div
                    key={col.key}
                    className="table-header-cell"
                    style={{ 
                      width: `${col.width || columnWidths[String(col.key)] || 100}px`,
                      minWidth: `${config?.minWidth || 80}px`,
                      height: '32px',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      fontWeight: '500',
                      color: 'var(--text-primary)',
                      fontSize: '12px',
                      padding: '0 8px',
                      position: 'relative'
                    }}
                  >
                    <div
                      className="column-resize-handle"
                      style={{
                        position: 'absolute',
                        right: 0,
                        top: 0,
                        bottom: 0,
                        width: '4px',
                        cursor: 'col-resize'
                      }}
                      onMouseDown={(e) => {
                        e.preventDefault()
                        e.stopPropagation()
                        const startX = e.clientX
                        const startWidth = typeof col.width === 'number' ? col.width : (columnWidths[String(col.key)] || 100)
                        let newWidth = startWidth
                        const handleMouseMove = (moveEvent: MouseEvent) => {
                          const diff = moveEvent.clientX - startX
                          newWidth = Math.max(config?.minWidth || 50, startWidth + diff)
                          setColumnWidths(prev => ({
                            ...prev,
                            [String(col.key)]: newWidth,
                          }))
                        }
                        const handleMouseUp = () => {
                          document.removeEventListener('mousemove', handleMouseMove)
                          document.removeEventListener('mouseup', handleMouseUp)
                          document.body.style.cursor = ''
                          document.body.style.userSelect = ''
                        }
                        document.addEventListener('mousemove', handleMouseMove, { passive: false })
                        document.addEventListener('mouseup', handleMouseUp)
                        document.body.style.cursor = 'col-resize'
                        document.body.style.userSelect = 'none'
                      }}
                    />
                    <span className="header-title">{col.title as string}</span>
                  </div>
                )
              })}
            </div>

            {/* 筛选行 */}
            <div className="table-filter-row" style={{ width: `${totalWidth}px`, borderBottom: '2px solid var(--primary-color)', backgroundColor: 'var(--primary-light)' }}>
              {visibleColumns.map((col, index) => {
                const config = columnConfigs.find(c => c.key === col.key)
                return (
                  <div
                    key={col.key}
                    className="table-filter-cell"
                    style={{ 
                      width: `${col.width || columnWidths[String(col.key)] || 100}px`,
                      minWidth: `${config?.minWidth || 80}px`,
                      height: '40px',
                      display: 'flex',
                      alignItems: 'center',
                      padding: '8px',
                      borderRight: '1px solid var(--primary-border)'
                    }}
                  >
                    {index === 0 ? (
                      <Button size="small" onClick={handleResetFilter} style={{ borderColor: 'var(--primary-color)', color: 'var(--primary-color)' }}>重置</Button>
                    ) : config ? (
                      renderFilterCell(config)
                    ) : null}
                  </div>
                )
              })}
            </div>

            {/* 数据行 */}
            <ResizableTable
              columns={visibleColumns}
              dataSource={tasks}
              loading={loading}
              rowClassName={(record) => {
                // 根据设计稿，奇数行为白色背景，偶数行为#FFFBF5背景
                const isChild = tasks.some(task => 
                  task.children && task.children.some(child => child.id === record.id)
                )
                if (isChild) {
                  return ''
                }
                const rowIndex = getRowIndex(record)
                return rowIndex >= 0 && rowIndex % 2 === 0 ? 'even-row' : 'odd-row'
              }}
              onRow={(record) => ({
                onClick: () => {
                  if (editingApproverKey === record.id) {
                    return
                  }
                  const isExpanded = expandedRowKeys.includes(record.id)
                  handleExpand(!isExpanded, record)
                },
                style: {
                  height: '32px',
                  backgroundColor: getRowBackgroundColor(record),
                  cursor: 'pointer'
                }
              })}
              expandable={{
                expandedRowKeys,
                expandIcon: () => null, // 隐藏默认展开图标，使用自定义的
                onExpand: (expanded: boolean, record: RiskTask) => {
                  handleExpand(expanded, record)
                }
              }}
            />
          </div>

          <div className="table-pagination" style={{ 
            display: 'flex', 
            justifyContent: 'space-between', 
            alignItems: 'center', 
            padding: '12px 16px',
            borderTop: '1px solid var(--primary-border)',
            backgroundColor: 'var(--primary-light)'
          }}>
            <span className="pagination-info" style={{ color: 'var(--text-secondary)', fontSize: '12px' }}>
              共 {tasks.length} 条，已选择 {selectedRowKeys.length} 条
            </span>
            <div className="pagination-controls" style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
              <Button size="small" style={{ borderColor: 'var(--border-color)' }}>上一页</Button>
              <span className="page-number" style={{ color: 'var(--text-secondary)', fontSize: '12px' }}>1 / 1</span>
              <Button size="small" style={{ borderColor: 'var(--border-color)' }}>下一页</Button>
            </div>
          </div>
        </div>
      </div>

      <Modal
        title="批量分配审批人"
        open={batchModalVisible}
        onCancel={() => {
          setBatchModalVisible(false)
          setBatchApprover([])
        }}
        onOk={handleBatchAssignConfirm}
        okText="确认分配"
        cancelText="取消"
        styles={{
          content: {
            backgroundColor: 'var(--bg-primary)',
            borderRadius: '8px',
            border: '1px solid var(--primary-border)'
          },
          header: {
            backgroundColor: 'var(--primary-light)',
            borderBottom: '1px solid var(--primary-border)',
            padding: '16px 24px'
          },
          footer: {
            backgroundColor: 'var(--primary-light)',
            borderTop: '1px solid var(--primary-border)',
            padding: '12px 24px'
          }
        }}
      >
        <div style={{ 
          marginBottom: 16, 
          backgroundColor: 'var(--bg-primary)',
          padding: '16px'
        }}>
          <p style={{ 
            marginBottom: 12, 
            color: 'var(--text-primary)',
            fontSize: '14px'
          }}>
            已选择 {selectedRowKeys.length} 个任务
          </p>
          <Select
            mode="multiple"
            placeholder="请选择审批人"
            style={{ 
              width: '100%',
              backgroundColor: 'var(--bg-primary)',
              borderColor: 'var(--primary-color)'
            }}
            value={batchApprover}
            onChange={setBatchApprover}
          >
            {approvers.map(a => (
              <Select.Option key={a.id} value={a.id} disabled={!a.available}>
                {a.name} - {a.role} {!a.available && '(不可用)'}
              </Select.Option>
            ))}
          </Select>
        </div>
      </Modal>
    </div>
  )
}

export default RiskTaskDistribution