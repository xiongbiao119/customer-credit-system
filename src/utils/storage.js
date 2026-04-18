/**
 * 本地存储工具类
 * 使用 LocalStorage 保存数据，刷新后不丢失
 */

const STORAGE_KEYS = {
  CUSTOMERS: 'credit_system_customers',
  PAYMENTS: 'credit_system_payments',
  DELIVERIES: 'credit_system_deliveries',
  EVALUATIONS: 'credit_system_evaluations'
}

/**
 * 保存数据到 LocalStorage
 * @param {string} key - 存储键名
 * @param {any} data - 要保存的数据
 */
export const saveToStorage = (key, data) => {
  try {
    const jsonData = JSON.stringify(data)
    localStorage.setItem(key, jsonData)
    console.log(`✅ 数据已保存：${key}`)
  } catch (error) {
    console.error('❌ 保存数据失败:', error)
  }
}

/**
 * 从 LocalStorage 加载数据
 * @param {string} key - 存储键名
 * @returns {any} 加载的数据，如果不存在则返回 null
 */
export const loadFromStorage = (key) => {
  try {
    const jsonData = localStorage.getItem(key)
    if (!jsonData) return null
    return JSON.parse(jsonData)
  } catch (error) {
    console.error('❌ 加载数据失败:', error)
    return null
  }
}

/**
 * 从 LocalStorage 删除数据
 * @param {string} key - 存储键名
 */
export const removeFromStorage = (key) => {
  try {
    localStorage.removeItem(key)
    console.log(`🗑️ 数据已删除：${key}`)
  } catch (error) {
    console.error('❌ 删除数据失败:', error)
  }
}

/**
 * 清空所有存储数据
 */
export const clearAllStorage = () => {
  try {
    localStorage.clear()
    console.log('🗑️ 所有数据已清空')
  } catch (error) {
    console.error('❌ 清空数据失败:', error)
  }
}

// 导出存储键名，供组件使用
export { STORAGE_KEYS }
