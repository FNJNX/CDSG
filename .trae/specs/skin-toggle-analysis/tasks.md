# 皮肤切换功能分析 - 实施计划

## [ ] Task 1: 检查导航栏在深色皮肤下的显示问题
- **Priority**: P0
- **Depends On**: None
- **Description**:
  - 分析导航栏在深色皮肤下显示白色背景的原因
  - 检查相关CSS样式和选择器优先级
  - 修复导航栏背景色问题
- **Acceptance Criteria Addressed**: AC-1
- **Test Requirements**:
  - `human-judgment` TR-1.1: 导航栏在深色皮肤下应为深色背景，无白色区域
  - `human-judgment` TR-1.2: 导航栏在白色皮肤下显示正常，不受影响
- **Notes**: 重点检查TopNav组件的样式和Ant Design Menu组件的默认样式

## [ ] Task 2: 检查下拉选择框在深色皮肤下的显示问题
- **Priority**: P0
- **Depends On**: None
- **Description**:
  - 分析下拉选择框在深色皮肤下显示问题的原因
  - 检查Ant Design Select组件的样式
  - 修复下拉框背景色和文字颜色问题
- **Acceptance Criteria Addressed**: AC-2
- **Test Requirements**:
  - `human-judgment` TR-2.1: 下拉选择框在深色皮肤下应为深色背景，文字为白色
  - `human-judgment` TR-2.2: 下拉选择框在白色皮肤下显示正常，不受影响
- **Notes**: 重点检查.ant-select-dropdown相关样式

## [ ] Task 3: 验证滚动条在深色皮肤下的显示
- **Priority**: P1
- **Depends On**: None
- **Description**:
  - 检查滚动条在深色皮肤下的显示效果
  - 如有必要，调整滚动条样式
- **Acceptance Criteria Addressed**: AC-3
- **Test Requirements**:
  - `human-judgment` TR-3.1: 滚动条在深色皮肤下应为深色，与整体主题协调
  - `human-judgment` TR-3.2: 滚动条在白色皮肤下显示正常，不受影响
- **Notes**: 检查::-webkit-scrollbar相关样式

## [ ] Task 4: 验证表格行在深色皮肤下的显示
- **Priority**: P1
- **Depends On**: None
- **Description**:
  - 检查表格行在深色皮肤下的显示效果
  - 如有必要，调整表格行样式
- **Acceptance Criteria Addressed**: AC-4
- **Test Requirements**:
  - `human-judgment` TR-4.1: 表格行在深色皮肤下应为深浅交替的深色背景
  - `human-judgment` TR-4.2: 表格行在白色皮肤下显示正常，不受影响
- **Notes**: 检查.ant-table-row相关样式

## [ ] Task 5: 验证皮肤设置持久化功能
- **Priority**: P1
- **Depends On**: None
- **Description**:
  - 测试皮肤设置的持久化功能
  - 验证刷新页面后皮肤设置是否保持
- **Acceptance Criteria Addressed**: AC-5
- **Test Requirements**:
  - `programmatic` TR-5.1: 切换皮肤后刷新页面，皮肤设置应保持
  - `programmatic` TR-5.2: 检查localStorage中是否正确存储了皮肤设置
- **Notes**: 检查TopNav组件中的localStorage相关代码

## [ ] Task 6: 全面测试皮肤切换功能
- **Priority**: P1
- **Depends On**: Task 1, Task 2, Task 3, Task 4, Task 5
- **Description**:
  - 在所有页面测试皮肤切换功能
  - 验证所有组件在两种皮肤下都能正常显示
  - 检查是否有其他样式问题
- **Acceptance Criteria Addressed**: AC-1, AC-2, AC-3, AC-4, AC-5
- **Test Requirements**:
  - `human-judgment` TR-6.1: 所有页面在两种皮肤下都能正常显示
  - `human-judgment` TR-6.2: 皮肤切换功能响应迅速，无明显延迟
- **Notes**: 测试包括存单申购、风控管理、存单缴款等所有页面