import { Routes, Route } from 'react-router-dom'
import { Layout } from 'antd'
import TopNav from './components/TopNav'
import PaymentListPage from './pages/PaymentListPage'
import DepositPurchase from './pages/DepositPurchase'
import RiskTaskDistribution from './pages/risk/RiskTaskDistribution'
import RiskTaskApproval from './pages/risk/RiskTaskApproval'
import RiskTrialSummary from './pages/risk/RiskTrialSummary'
import TestPage from './pages/TestPage'
import SimpleTest from './pages/SimpleTest'
import DirectHtml from './pages/DirectHtml'
import { ThemeProvider } from './contexts/ThemeContext'

const { Content } = Layout

function App() {
  return (
    <ThemeProvider>
      <Layout className="layout-container">
        <TopNav />
        <Content className="layout-content">
          <Routes>
            <Route path="/" element={<PaymentListPage />} />
            <Route path="/deposit-purchase" element={<DepositPurchase />} />
            <Route path="/risk-management/task-distribution" element={<RiskTaskDistribution />} />
            <Route path="/risk-management/task-approval" element={<RiskTaskApproval />} />
            <Route path="/risk-management/trial-summary" element={<RiskTrialSummary />} />
            <Route path="/test" element={<TestPage />} />
            <Route path="/simple-test" element={<SimpleTest />} />
            <Route path="/direct-html" element={<DirectHtml />} />
          </Routes>
        </Content>
      </Layout>
    </ThemeProvider>
  )
}

export default App
