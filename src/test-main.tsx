import React from 'react'
import ReactDOM from 'react-dom/client'

const TestApp = () => {
  return (
    <div>
      <h1 style={{ color: 'red' }}>React测试应用</h1>
      <p>这个应用不使用任何路由或复杂组件</p>
      <div style={{ backgroundColor: 'blue', color: 'white', padding: '20px' }}>
        蓝色测试区块
      </div>
    </div>
  )
}

ReactDOM.createRoot(document.getElementById('root')!).render(
  <React.StrictMode>
    <TestApp />
  </React.StrictMode>
)