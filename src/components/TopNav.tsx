import { useState, useEffect } from 'react'
import { Menu, Layout, Tabs, Button } from 'antd'
import { Link, useLocation, useNavigate } from 'react-router-dom'
import { MoonOutlined, SunOutlined } from '@ant-design/icons'
import { useTheme } from '../contexts/ThemeContext'

const { Header } = Layout

const TopNav = () => {
  const location = useLocation()
  const navigate = useNavigate()
  const [current, setCurrent] = useState('deposit-payment')
  const [activeRiskTab, setActiveRiskTab] = useState('risk-task-distribution')
  const { isDarkTheme, toggleTheme } = useTheme()

  // 菜单项配置
  const menuItems = [
    {
      key: 'deposit-purchase',
      label: (
        <Link to="/deposit-purchase">存单申购</Link>
      ),
    },
    {
      key: 'risk-management',
      label: '风控管理',
    },
    {
      key: 'deposit-payment',
      label: (
        <Link to="/">存单缴款</Link>
      ),
    },
  ]

  // 风控管理下的Tab项
  const riskTabs = [
    {
      key: 'risk-task-distribution',
      label: '风控任务分发',
      path: '/risk-management/task-distribution'
    },
    {
      key: 'risk-task-approval',
      label: '风控任务审批',
      path: '/risk-management/task-approval'
    },
    {
      key: 'risk-trial-summary',
      label: '风控试算汇总',
      path: '/risk-management/trial-summary'
    }
  ]

  // 根据当前路径设置活动菜单项和Tab
  useEffect(() => {
    const path = location.pathname
    if (path.includes('/risk-management')) {
      setCurrent('risk-management')
      // 提取子路径确定activeTab
      const parts = path.split('/')
      if (parts.length >= 3) {
        const tabKey = `risk-${parts[2]}`
        setActiveRiskTab(tabKey)
      }
    } else if (path.includes('/deposit-purchase')) {
      setCurrent('deposit-purchase')
    } else {
      setCurrent('deposit-payment')
    }
  }, [location.pathname])

  // 处理菜单项点击
  const handleMenuClick = (e: any) => {
    setCurrent(e.key)
    // 当点击风控管理菜单时，跳转到默认的风控任务分发页面
    if (e.key === 'risk-management') {
      navigate('/risk-management/task-distribution')
    }
  }

  // 处理Tab点击
  const handleTabChange = (key: string) => {
    setActiveRiskTab(key)
    // 找到对应的路径并跳转
    const tab = riskTabs.find(t => t.key === key)
    if (tab) {
      navigate(tab.path)
    }
  }

  return (
    <Header className="top-nav">
      <div className="top-nav-content">
        <div className="logo-and-menu">
          <div className="logo">
            <h1>存单分销系统</h1>
          </div>
          <Menu
            mode="horizontal"
            selectedKeys={[current]}
            onClick={handleMenuClick}
            items={menuItems}
            className="top-menu"
          />
          {/* 皮肤切换按钮 */}
          <div className="theme-toggle">
            <Button
              type="text"
              icon={isDarkTheme ? <SunOutlined /> : <MoonOutlined />}
              onClick={toggleTheme}
              style={{
                color: 'var(--text-primary)'
              }}
            />
          </div>
        </div>
        {/* 风控管理的Tab切换 */}
        {current === 'risk-management' && (
          <div className="risk-tabs">
            <Tabs 
              activeKey={activeRiskTab} 
              onChange={handleTabChange}
              className="risk-tab-content"
              items={riskTabs.map(tab => ({
                key: tab.key,
                label: tab.label
              }))}
            />
          </div>
        )}
      </div>
    </Header>
  )
}

export default TopNav