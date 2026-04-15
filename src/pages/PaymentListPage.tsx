import { useState, useEffect, useRef, useCallback } from 'react'
import { Table, Button, Select, DatePicker, Space, Breadcrumb, Input, Pagination } from 'antd'
import type { ColumnsType } from 'antd/es/table'
import { ReloadOutlined, MoonOutlined, SunOutlined } from '@ant-design/icons'
import dayjs, { Dayjs } from 'dayjs'
import { PaymentItem, FilterParams, PaymentStatistics } from '../types'
import { fetchPaymentList, fetchPaymentStatistics, processNodeOptions, nodeStatusOptions } from '../api/mockData'
import PaymentDetailDrawer from '../components/PaymentDetailDrawer'
import ColumnSettings, { ColumnSettingItem } from '../components/ColumnSettings'
import '../styles/themes.css'
import '../styles/global.css'
import { useTheme } from '../contexts/ThemeContext'

const { RangePicker } = DatePicker





// 产品类型选项
const productTypeOptions = [
  { value: 'currency', label: '货币' },
  { value: 'non_currency', label: '非货' },
]

// 下单模式选项
const orderModeOptions = [
  { value: 'freeze', label: '冻款' },
  { value: 'buy', label: '买入' },
]

// 冻款方式选项
const freezeModeOptions = [
  { value: 'time_freeze', label: '15:30冻款' },
  { value: 'realtime_freeze', label: '实时冻款' },
]

// QDII选项
const qdiiOptions = [
  { value: true, label: '是' },
  { value: false, label: '否' },
]

// 划款状态选项
const transferStatusOptions = [
  { value: '未划款', label: '未划款' },
  { value: '已划款', label: '已划款' },
]

// 状态标签颜色映射
const statusColors: Record<string, { bg: string; color: string }> = {
  pending: { bg: '#E3E3E3', color: 'rgba(0,0,0,0.65)' },
  executing: { bg: '#DA723C', color: '#FFFFFF' },
  executed: { bg: '#DDAF59', color: '#FFFFFF' },
  failed: { bg: '#D13C3C', color: '#FFFFFF' },
  no_need: { bg: '#E0E0E0', color: '#999999' },
  repending: { bg: '#4A90E2', color: '#FFFFFF' },
  cancelled: { bg: '#D13C3C', color: '#FFFFFF' },
}

const statusLabels: Record<string, string> = {
  pending: '待执行',
  executing: '执行中',
  executed: '已执行',
  failed: '执行失败',
  no_need: '无需执行',
  repending: '再次待处理',
  cancelled: '已撤单',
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

// 列配置
const columnConfigs: ColumnConfig[] = [
  { key: 'index', title: '序号', width: 50, minWidth: 50, filterType: 'none' },
  { key: 'paymentDate', title: '缴款日期', width: 120, minWidth: 80, filterType: 'dateRange' },
  { key: 'processNode', title: '流程节点', width: 140, minWidth: 80, filterType: 'select', filterOptions: processNodeOptions },
  { key: 'nodeStatus', title: '节点状态', width: 120, minWidth: 80, filterType: 'select', filterOptions: nodeStatusOptions },
  { key: 'depositCode', title: '存单代码', width: 140, minWidth: 80, filterType: 'text' },
  { key: 'depositName', title: '存单名称', width: 180, minWidth: 100, filterType: 'text' },
  { key: 'productCode', title: '产品代码', width: 110, minWidth: 60, filterType: 'text' },
  { key: 'productShortName', title: '产品简称', width: 170, minWidth: 100, filterType: 'text' },
  { key: 'productType', title: '产品类型', width: 110, minWidth: 70, filterType: 'select', filterOptions: productTypeOptions },
  { key: 'orderMode', title: '下单模式', width: 110, minWidth: 70, filterType: 'select', filterOptions: orderModeOptions },
  { key: 'freezeMode', title: '冻款方式', width: 120, minWidth: 80, filterType: 'select', filterOptions: freezeModeOptions },
  { key: 'paymentAmount', title: '缴款金额(元)', width: 150, minWidth: 100, filterType: 'amountRange' },
  { key: 'transferStatus', title: '划款状态', width: 180, minWidth: 80, filterType: 'select', filterOptions: transferStatusOptions },
  { key: 'isQDII', title: 'QDII', width: 90, minWidth: 50, filterType: 'select', filterOptions: qdiiOptions },
  { key: 'createDate', title: '创建日期', width: 120, minWidth: 80, filterType: 'none' },
]

// 可拖拽调整列宽的Table组件
interface FixedWidthTableProps {
  columns: ColumnsType<PaymentItem>
  dataSource: PaymentItem[]
  loading: boolean
  rowClassName?: (record: PaymentItem, index: number) => string
  onRow?: (record: PaymentItem) => { onClick: () => void; style: { cursor: string } }
  columnWidths: Record<string, number>
}

const FixedWidthTable: React.FC<FixedWidthTableProps> = ({
  columns,
  dataSource,
  loading,
  rowClassName,
  onRow,
  columnWidths,
}) => {
  // 计算总宽度
  const totalWidth = columns.reduce((sum, col) => {
    const width = col.width || columnWidths[String(col.key)] || 100
    return sum + (typeof width === 'number' ? width : 100)
  }, 0)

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
        showHeader={false}
      />
    </div>
  )
}

const PaymentListPage = () => {
  const tableRef = useRef<HTMLDivElement>(null)
  const [loading, setLoading] = useState(false)
  const [dataSource, setDataSource] = useState<PaymentItem[]>([])
  const [filters, setFilters] = useState<FilterParams>({})
  const [drawerVisible, setDrawerVisible] = useState(false)
  const [selectedItem, setSelectedItem] = useState<PaymentItem | null>(null)
  const [statistics, setStatistics] = useState<PaymentStatistics>({ total: 0, abnormal: 0, unfinished: 0 })
  const [dateRange, setDateRange] = useState<[Dayjs | null, Dayjs | null]>([dayjs(), dayjs()])
  
  // 列宽状态
  const [columnWidths, setColumnWidths] = useState<Record<string, number>>(() => {
    const initial: Record<string, number> = {}
    columnConfigs.forEach(config => {
      initial[config.key] = config.width
    })
    return initial
  })

  // 筛选值状态
  const [filterValues, setFilterValues] = useState<Record<string, any>>({})

  // 表头配置状态
  const [columnSettings, setColumnSettings] = useState<ColumnSettingItem[]>(() => {
    return columnConfigs.map((config, index) => ({
      key: config.key,
      title: config.title,
      visible: true,
      fixed: false,
      width: config.width,
      sort: index,
      isFrozen: false,
      isTotal: false,
    }))
  })

  // 主题状态管理
  const { isDarkTheme, toggleTheme } = useTheme()

  // 加载统计数据
  const loadStatistics = useCallback(async () => {
    const stats = await fetchPaymentStatistics()
    setStatistics(stats)
  }, [])

  // 加载数据
  const loadData = useCallback(async () => {
    setLoading(true)
    try {
      // 构建筛选参数
      const params: FilterParams = { ...filters }
      
      // 缴款金额筛选
      const parseAmount = (val: string) => {
        if (!val || val.trim() === '') return undefined;
        const num = parseFloat(val);
        if (Number.isNaN(num)) return undefined;
        if (num < 0) return undefined;
        if (num > Number.MAX_SAFE_INTEGER) return undefined;
        return num;
      };
      if (filterValues.paymentAmountMin || filterValues.paymentAmountMax) {
        const min = filterValues.paymentAmountMin ? parseAmount(filterValues.paymentAmountMin) : undefined;
        const max = filterValues.paymentAmountMax ? parseAmount(filterValues.paymentAmountMax) : undefined;
        params.paymentAmountMin = min;
        params.paymentAmountMax = max;
      }
      
      // 划款状态筛选
      if (filterValues.transferStatus) {
        params.transferStatus = filterValues.transferStatus
      }
      
      const data = await fetchPaymentList(params)
      setDataSource(data)
      await loadStatistics()
    } finally {
      setLoading(false)
    }
  }, [filters, filterValues, loadStatistics])

  useEffect(() => {
    loadData()
  }, [loadData])

  // 应用筛选
  const handleApplyFilter = () => {
    loadData()
  }

  // 重置筛选
  const handleResetFilter = () => {
    setFilters({})
    setFilterValues({})
    setDateRange([dayjs(), dayjs()])
    loadData()
  }

  // 格式化金额
  const formatAmount = (amount: number) => {
    return amount.toLocaleString('zh-CN', { minimumFractionDigits: 2 })
  }

  // 打开详情抽屉
  const handleOpenDetail = (record: PaymentItem) => {
    setSelectedItem(record)
    setDrawerVisible(true)
  }

  // 关闭详情抽屉
  const handleCloseDrawer = () => {
    setDrawerVisible(false)
    setSelectedItem(null)
  }

  // 处理筛选值变化
  const handleFilterChange = (key: string, value: any) => {
    setFilterValues(prev => ({
      ...prev,
      [key]: value,
    }))
  }

  // 处理表头配置变化
  const handleColumnSettingsChange = (newSettings: ColumnSettingItem[]) => {
    setColumnSettings(newSettings)
    // 同步更新列宽设置，实现表头配置与列表的联动
    const newWidths: Record<string, number> = {}
    newSettings.forEach(col => {
      if (col.width) {
        newWidths[col.key] = col.width
      }
    })
    setColumnWidths(newWidths)
  }

  // CSV数据转义函数
  const escapeCsvValue = (value: any) => {
    const str = String(value);
    if (str.includes(',') || str.includes('"') || str.includes('\n')) {
      return `"${str.replace(/"/g, '""')}"`;
    }
    return str;
  };

  // 处理数据下载
  const handleDownload = () => {
    // 获取可见列
    const visibleColumns = columnSettings.filter(col => col.visible)
    
    // 构建 CSV 表头
    const headers = visibleColumns.map(col => escapeCsvValue(col.title)).join(',')
    
    // 构建 CSV 数据行
    const rows = dataSource.map(item => {
      return visibleColumns.map(col => {
        const value = (item as any)[col.key]
        // 处理特殊字段
        let processedValue: any = value
        if (col.key === 'paymentAmount') {
          processedValue = value.toString()
        }
        if (col.key === 'productType') {
          processedValue = value === 'currency' ? '货币' : '非货'
        }
        if (col.key === 'isQDII') {
          processedValue = value ? '是' : '否'
        }
        if (processedValue === undefined || processedValue === null) {
          processedValue = ''
        }
        return escapeCsvValue(processedValue)
      }).join(',')
    }).join('\n')
    
    // 构建完整的 CSV 内容
    const csvContent = `\ufeff${headers}\n${rows}`
    
    // 创建下载链接
    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' })
    const link = document.createElement('a')
    const url = URL.createObjectURL(blob)
    link.setAttribute('href', url)
    link.setAttribute('download', `缴款列表_${dayjs().format('YYYY-MM-DD_HH-mm-ss')}.csv`)
    document.body.appendChild(link)
    link.click()
    document.body.removeChild(link)
  }

  // 渲染筛选单元格
  const renderFilterCell = (config: ColumnConfig) => {
    switch (config.filterType) {
      case 'dateRange':
        return (
          <RangePicker
            value={dateRange}
            onChange={(dates) => {
              if (dates && dates[0] && dates[1]) {
                const startDate = dates[0];
                const endDate = dates[1];
                if (startDate && endDate) {
                  setDateRange([startDate, endDate]);
                  setFilterValues(prev => ({
                    ...prev,
                    paymentDate: `${startDate.format('YYYY-MM-DD')},${endDate.format('YYYY-MM-DD')}`,
                  }));
                }
              }
            }}
            style={{ width: '100%', height: '100%' }}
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

  // 表格列定义
  const columns: ColumnsType<PaymentItem> = columnSettings
    .filter(col => col.visible)
    .sort((a, b) => a.sort - b.sort)
    .map(col => {
      const baseColumn: any = {
        title: col.title as string,
        dataIndex: col.key as keyof PaymentItem,
        key: col.key,
        width: columnWidths[col.key] || col.width,
        fixed: col.isFrozen ? 'left' : undefined,
      }

      // 根据列类型设置对齐方式和渲染函数
      switch (col.key) {
        case 'index':
          return {
            ...baseColumn,
            align: 'center',
            render: (_, __, index) => index + 1,
          }
        case 'paymentDate':
          return {
            ...baseColumn,
            align: 'center',
            render: (date: string) => date.replace(/-/g, '/'),
          }
        case 'processNode':
          return {
            ...baseColumn,
            align: 'center',
          }
        case 'nodeStatus':
          return {
            ...baseColumn,
            align: 'center',
            render: (status: keyof typeof statusLabels) => (
              <span
                style={{
                  display: 'inline-block',
                  padding: '2px 8px',
                  borderRadius: '2px',
                  fontSize: '12px',
                  backgroundColor: statusColors[status]?.bg,
                  color: statusColors[status]?.color,
                  border: 'none',
                }}
              >
                {statusLabels[status]}
              </span>
            ),
          }
        case 'depositCode':
          return {
            ...baseColumn,
            align: 'center',
          }
        case 'depositName':
          return {
            ...baseColumn,
            ellipsis: true,
          }
        case 'productCode':
          return {
            ...baseColumn,
            align: 'center',
          }
        case 'productShortName':
          return {
            ...baseColumn,
            ellipsis: true,
          }
        case 'productType':
          return {
            ...baseColumn,
            align: 'center',
            render: (type: string) => type === 'currency' ? '货币' : '非货',
          }
        case 'orderMode':
          return {
            ...baseColumn,
            align: 'center',
            render: (_, record) => {
              return record.productType === 'currency' ? '买入' : '冻款'
            },
          }
        case 'freezeMode':
          return {
            ...baseColumn,
            align: 'center',
            render: (_, record) => {
              if (record.productType === 'currency') {
                return '--'
              }
              return record.freezeMode === 'time_freeze' ? '15:30冻款' : '实时冻款'
            },
          }
        case 'paymentAmount':
          return {
            ...baseColumn,
            align: 'right',
            render: (amount: number) => formatAmount(amount),
          }
        case 'transferStatus':
          return {
            ...baseColumn,
            align: 'center',
            render: (status: string, record: PaymentItem) => (
              <span>
                {status}
                {record.transferDate && <span style={{ color: 'rgba(0,0,0,0.45)', marginLeft: 4 }}>{record.transferDate}</span>}
              </span>
            ),
          }
        case 'isQDII':
          return {
            ...baseColumn,
            align: 'center',
            render: (isQDII: boolean) => isQDII ? '是' : '否',
          }
        case 'createDate':
          return {
            ...baseColumn,
            align: 'center',
          }
        default:
          return baseColumn
      }
    })

  // 可见列就是 columns，因为已经在上面过滤了
  const visibleColumnKeys = columnSettings.filter(col => col.visible).map(col => col.key)
  const visibleColumns = columns.filter(col => visibleColumnKeys.includes(col.key))

  return (
    <div className="page-container">
      {/* 面包屑 */}
      <div className="page-breadcrumb">
        <Breadcrumb
          items={[
            { title: '营运管理' },
            { title: '存单缴款' },
            { title: '待缴款列表' },
          ]}
        />
      </div>

      {/* 顶部统计提示模块 */}
      <div className="statistics-banner">
        <div className="statistics-content">
          <span className="statistics-dot"></span>
          <span className="statistics-text">
            今日缴款申请{' '}
            <span className="statistics-highlight">{statistics.total}</span>{' '}笔 异常{' '}
            <span className="statistics-highlight">{statistics.abnormal}</span>{' '}笔 未完成{' '}
            <span className="statistics-highlight">{statistics.unfinished}</span>{' '}笔
          </span>
        </div>
      </div>

      {/* 顶部筛选区域 - 仅缴款日日期查询 */}
      <div className="filter-section">
        <div className="filter-row">
          <div className="filter-item">
            <span className="filter-label">缴款日：</span>
            <RangePicker
              value={dateRange}
              onChange={(dates) => {
                if (dates && dates[0] && dates[1]) {
                  const startDate = dates[0];
                  const endDate = dates[1];
                  if (startDate && endDate) {
                    setDateRange([startDate, endDate]);
                    setFilters(prev => ({
                      ...prev,
                      paymentDateRange: [
                        startDate.format('YYYY-MM-DD'),
                        endDate.format('YYYY-MM-DD'),
                      ],
                    }));
                  }
                }
              }}
              style={{ width: 240 }}
            />
          </div>
          <Space>
            <Button type="primary" onClick={handleApplyFilter}>查询</Button>
            <Button onClick={handleResetFilter}>重置</Button>
            <Button icon={<ReloadOutlined />} onClick={loadData}>刷新</Button>
            <ColumnSettings
              columns={columnSettings}
              onChange={handleColumnSettingsChange}
              onDownload={handleDownload}
            />
          </Space>
        </div>
      </div>

      {/* 数据表格 */}
      <div className="table-section">
        <div className="table-with-filter">
          {/* 统一滚动容器 - 表头、筛选行、数据行一起滚动 */}
          <div 
            className="table-unified-scroll"
            ref={tableRef as any}
          >
            {/* 表头 */}
            <div className="table-header-row" style={{ width: `${columns.reduce((sum, col) => {
              const width = col.width || columnWidths[String(col.key)] || 100
              return sum + (typeof width === 'number' ? width : 100)
            }, 0)}px` }}>
              {columns.map((col) => {
                const config = columnConfigs.find(c => c.key === col.key)
                return (
                  <div
                    key={col.key}
                    className={`table-header-cell ${col.fixed ? 'frozen-column' : ''}`}
                    style={{ 
                      width: `${col.width || columnWidths[String(col.key)] || 100}px`,
                      minWidth: `${config?.minWidth || 80}px`,
                      position: col.fixed ? 'sticky' : 'relative',
                      left: col.fixed === 'left' ? 0 : 'auto',
                      zIndex: col.fixed ? 1 : 'auto',
                      backgroundColor: col.fixed ? '#f5f5f5' : 'transparent',
                    }}
                  >
                    {true && (
                      <div
                        className="column-resize-handle"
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
                            // 更新 columnSettings 中的宽度信息，实现与表头配置的联动
                            setColumnSettings(prev => prev.map(item => 
                              item.key === col.key ? { ...item, width: newWidth } : item
                            ))
                          }
                          document.addEventListener('mousemove', handleMouseMove, { passive: false })
                          document.addEventListener('mouseup', handleMouseUp)
                          document.body.style.cursor = 'col-resize'
                          document.body.style.userSelect = 'none'
                        }}
                      />
                    )}
                    <span className="header-title">{col.title as string}</span>
                  </div>
                )
              })}
            </div>

            {/* 筛选行 */}
            <div className="table-filter-row" style={{ width: `${columns.reduce((sum, col) => {
              const width = col.width || columnWidths[String(col.key)] || 100
              return sum + (typeof width === 'number' ? width : 100)
            }, 0)}px` }}>
              {columns.map((col, index) => {
                const config = columnConfigs.find(c => c.key === col.key)
                return (
                  <div
                    key={col.key}
                    className="table-filter-cell"
                    style={{ 
                      width: `${col.width || columnWidths[String(col.key)] || 100}px`,
                      minWidth: `${config?.minWidth || 80}px`,
                      position: col.fixed ? 'sticky' : 'relative',
                      left: col.fixed === 'left' ? 0 : 'auto',
                      zIndex: col.fixed ? 1 : 0,
                      backgroundColor: col.fixed ? '#f5f5f5' : 'transparent',
                    }}
                  >
                    {index === 0 ? (
                      <Button size="small" onClick={handleResetFilter}>重置</Button>
                    ) : config ? (
                      renderFilterCell(config)
                    ) : null}
                  </div>
                )
              })}
            </div>

            {/* 数据行 */}
            <FixedWidthTable
              columns={visibleColumns}
              dataSource={dataSource}
              loading={loading}
              columnWidths={columnWidths}
              rowClassName={(_, index) => index % 2 === 0 ? 'even-row' : 'odd-row'}
              onRow={(record) => ({
                onClick: () => handleOpenDetail(record),
                style: { cursor: 'pointer' },
              })}
            />
          </div>

          {/* 分页 */}
          <div className="table-pagination">
            <Pagination
              total={dataSource.length}
              pageSize={10}
              showSizeChanger={false}
              showTotal={(total) => `共 ${total} 条`}
              style={{ textAlign: 'right' }}
            />
          </div>
        </div>
      </div>

      {/* 详情抽屉 */}
      <PaymentDetailDrawer
        visible={drawerVisible}
        item={selectedItem}
        onClose={handleCloseDrawer}
      />
    </div>
  )
}

export default PaymentListPage
