import { useState } from 'react'
import { Button, Checkbox, Table, InputNumber, message, Modal, Space } from 'antd'
import { SettingOutlined, DownloadOutlined, UpOutlined, DownOutlined } from '@ant-design/icons'

// 列配置项
export interface ColumnSettingItem {
  key: string
  title: string
  visible: boolean
  fixed?: 'left' | 'right' | false
  width: number
  sort: number
  isFrozen: boolean
  isTotal: boolean
}

interface ColumnSettingsProps {
  columns: ColumnSettingItem[]
  onChange: (columns: ColumnSettingItem[]) => void
  onDownload: () => void
}

const ColumnSettings = ({ columns, onChange, onDownload }: ColumnSettingsProps) => {
  const [visible, setVisible] = useState(false)
  const [localColumns, setLocalColumns] = useState<ColumnSettingItem[]>(columns)
  const [isDragging, setIsDragging] = useState(false)
  const [dragIndex, setDragIndex] = useState(-1)
  const [dropIndex, setDropIndex] = useState(-1)
  const [selectedRowKey, setSelectedRowKey] = useState<string | null>(null)

  // 打开设置面板
  const handleOpen = () => {
    setLocalColumns([...columns])
    setVisible(true)
  }

  // 关闭设置面板
  const handleClose = () => {
    setVisible(false)
  }

  // 应用设置
  const handleApply = () => {
    // 按排序字段重新排序
    const sortedColumns = [...localColumns].sort((a, b) => a.sort - b.sort)
    onChange(sortedColumns)
    message.success('保存成功')
    setVisible(false)
  }

  // 恢复默认设置
  const handleReset = () => {
    Modal.confirm({
      title: '确认恢复默认设置吗？',
      onOk: () => {
        const resetColumns = columns.map((col, index) => ({
          ...col,
          visible: true,
          fixed: false as const,
          width: 100,
          sort: index,
          isFrozen: false,
          isTotal: false,
        }))
        setLocalColumns(resetColumns)
      },
    })
  }

  // 切换列显示状态
  const handleToggleVisible = (key: string, checked: boolean) => {
    setLocalColumns(prev =>
      prev.map(col =>
        col.key === key ? { ...col, visible: checked } : col
      )
    )
  }

  // 切换冻结状态
  const handleToggleFrozen = (key: string, checked: boolean) => {
    setLocalColumns(prev =>
      prev.map(col =>
        col.key === key ? { ...col, isFrozen: checked, fixed: checked ? 'left' : false } : col
      )
    )
  }

  // 切换合计状态
  const handleToggleTotal = (key: string, checked: boolean) => {
    setLocalColumns(prev =>
      prev.map(col =>
        col.key === key ? { ...col, isTotal: checked } : col
      )
    )
  }

  // 调整列宽
  const handleWidthChange = (key: string, width: number) => {
    setLocalColumns(prev =>
      prev.map(col =>
        col.key === key ? { ...col, width } : col
      )
    )
  }

  // 置顶
  const handleMoveToTop = () => {
    if (!selectedRowKey) return
    const newColumns = [...localColumns]
    const index = newColumns.findIndex(col => col.key === selectedRowKey)
    if (index > 0) {
      const [item] = newColumns.splice(index, 1)
      newColumns.unshift(item)
      // 更新排序值
      newColumns.forEach((col, i) => {
        col.sort = i
      })
      setLocalColumns(newColumns)
    }
  }

  // 上移
  const handleMoveUp = () => {
    if (!selectedRowKey) return
    const newColumns = [...localColumns]
    const index = newColumns.findIndex(col => col.key === selectedRowKey)
    if (index > 0) {
      const [item] = newColumns.splice(index, 1)
      newColumns.splice(index - 1, 0, item)
      // 更新排序值
      newColumns.forEach((col, i) => {
        col.sort = i
      })
      setLocalColumns(newColumns)
    }
  }

  // 下移
  const handleMoveDown = () => {
    if (!selectedRowKey) return
    const newColumns = [...localColumns]
    const index = newColumns.findIndex(col => col.key === selectedRowKey)
    if (index < newColumns.length - 1) {
      const [item] = newColumns.splice(index, 1)
      newColumns.splice(index + 1, 0, item)
      // 更新排序值
      newColumns.forEach((col, i) => {
        col.sort = i
      })
      setLocalColumns(newColumns)
    }
  }

  // 置底
  const handleMoveToBottom = () => {
    if (!selectedRowKey) return
    const newColumns = [...localColumns]
    const index = newColumns.findIndex(col => col.key === selectedRowKey)
    if (index < newColumns.length - 1) {
      const [item] = newColumns.splice(index, 1)
      newColumns.push(item)
      // 更新排序值
      newColumns.forEach((col, i) => {
        col.sort = i
      })
      setLocalColumns(newColumns)
    }
  }

  // 表格列定义
  const tableColumns = [
    {
      title: '字段名',
      dataIndex: 'key',
      width: 100,
      render: (text: string) => text,
    },
    {
      title: '显示名',
      dataIndex: 'title',
      width: 120,
      render: (text: string) => text,
    },
    {
      title: '是否可见',
      dataIndex: 'visible',
      width: 80,
      render: (visible: boolean, record: ColumnSettingItem) => (
        <Checkbox
          checked={visible}
          onChange={(e) => handleToggleVisible(record.key, e.target.checked)}
        />
      ),
    },
    {
      title: '是否冻结',
      dataIndex: 'isFrozen',
      width: 80,
      render: (isFrozen: boolean, record: ColumnSettingItem) => (
        <Checkbox
          checked={isFrozen}
          onChange={(e) => handleToggleFrozen(record.key, e.target.checked)}
        />
      ),
    },
    {
      title: '是否合计',
      dataIndex: 'isTotal',
      width: 80,
      render: (isTotal: boolean, record: ColumnSettingItem) => (
        <Checkbox
          checked={isTotal}
          onChange={(e) => handleToggleTotal(record.key, e.target.checked)}
        />
      ),
    },
    {
      title: '宽度(px)',
      dataIndex: 'width',
      width: 100,
      render: (width: number, record: ColumnSettingItem) => (
        <InputNumber
          min={50}
          max={500}
          value={width}
          onChange={(value) => value && handleWidthChange(record.key, value)}
          style={{ width: 80 }}
        />
      ),
    },
  ]

  return (
    <>
      {/* 功能按钮组 */}
      <Space>
        <Button
          icon={<SettingOutlined />}
          onClick={handleOpen}
        >
          表头配置
        </Button>
        <Button
          icon={<DownloadOutlined />}
          onClick={onDownload}
        >
          下载
        </Button>
      </Space>

      {/* 表头配置弹窗 */}
      <Modal
        title="表格设置"
        open={visible}
        onCancel={handleClose}
        width={800}
        footer={
          <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '8px' }}>
            <Button onClick={handleReset}>恢复默认设置</Button>
            <Button onClick={handleClose}>取消</Button>
            <Button type="primary" onClick={handleApply}>保存</Button>
          </div>
        }
        centered
      >
        <div className="column-settings-content">
          {/* 操作按钮 */}
          <div className="action-buttons">
            <Button size="small" onClick={handleMoveToTop} icon={<UpOutlined />}>置顶</Button>
            <Button size="small" onClick={handleMoveUp} icon={<UpOutlined />}>上移</Button>
            <Button size="small" onClick={handleMoveDown} icon={<DownOutlined />}>下移</Button>
            <Button size="small" onClick={handleMoveToBottom} icon={<DownOutlined />}>置底</Button>
            <span className="drag-tip">
              <span className="tip-dot"></span>
              拖动表格行可调整显示顺序
            </span>
          </div>

          {/* 表格设置 */}
          <Table
            columns={tableColumns}
            dataSource={localColumns}
            pagination={false}
            rowKey="key"
            rowSelection={{
              type: 'radio',
              selectedRowKeys: selectedRowKey ? [selectedRowKey] : [],
              onChange: (selectedRowKeys) => {
                setSelectedRowKey(selectedRowKeys[0] as string)
              },
            }}
            onRow={(_, index) => ({
              onMouseDown: () => {
                setIsDragging(true)
                setDragIndex(index || -1)
              },
              onMouseOver: () => {
                if (isDragging) {
                  setDropIndex(index || -1)
                }
              },
              onMouseUp: () => {
                if (isDragging && dragIndex !== -1 && dropIndex !== -1 && dragIndex !== dropIndex) {
                  const newColumns = [...localColumns]
                  const [draggedItem] = newColumns.splice(dragIndex, 1)
                  newColumns.splice(dropIndex, 0, draggedItem)
                  // 更新排序值
                  newColumns.forEach((col, i) => {
                    col.sort = i
                  })
                  setLocalColumns(newColumns)
                }
                setIsDragging(false)
                setDragIndex(-1)
                setDropIndex(-1)
              },
              style: {
                cursor: isDragging ? 'grabbing' : 'grab',
                backgroundColor: dragIndex === index ? '#e6f7ff' : '',
                opacity: isDragging && dragIndex !== index ? 0.5 : 1,
              },
            })}
          />
        </div>
      </Modal>

      <style>{`
        .column-settings-content {
          padding: 0;
        }
        
        .action-buttons {
          margin-bottom: 16px;
          display: flex;
          align-items: center;
          gap: 8px;
        }
        
        .drag-tip {
          margin-left: 16px;
          font-size: 12px;
          color: #666;
          display: flex;
          align-items: center;
          gap: 4px;
        }
        
        .tip-dot {
          width: 6px;
          height: 6px;
          background: #1890ff;
          border-radius: 50%;
        }
      `}</style>
    </>
  )
}

export default ColumnSettings
