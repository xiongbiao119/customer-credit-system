<template>
  <div class="dashboard">
    <!-- 统计卡片 -->
    <el-row :gutter="20" class="mb-4">
      <el-col :span="6">
        <el-card class="stat-card">
          <div class="stat-content">
            <div class="stat-icon blue">
              <el-icon :size="32"><User /></el-icon>
            </div>
            <div class="stat-info">
              <div class="stat-value">{{ customerCount }}</div>
              <div class="stat-label">客户总数</div>
            </div>
          </div>
        </el-card>
      </el-col>

      <el-col :span="6">
        <el-card class="stat-card">
          <div class="stat-content">
            <div class="stat-icon green">
              <el-icon :size="32"><Money /></el-icon>
            </div>
            <div class="stat-info">
              <div class="stat-value">¥{{ totalPayment }}</div>
              <div class="stat-label">总回款金额</div>
            </div>
          </div>
        </el-card>
      </el-col>

      <el-col :span="6">
        <el-card class="stat-card">
          <div class="stat-content">
            <div class="stat-icon orange">
              <el-icon :size="32"><Box /></el-icon>
            </div>
            <div class="stat-info">
              <div class="stat-value">{{ deliveryCount }}</div>
              <div class="stat-label">发货记录</div>
            </div>
          </div>
        </el-card>
      </el-col>

      <el-col :span="6">
        <el-card class="stat-card">
          <div class="stat-content">
            <div class="stat-icon purple">
              <el-icon :size="32"><Star /></el-icon>
            </div>
            <div class="stat-info">
              <div class="stat-value">{{ excellentCreditCount }}</div>
              <div class="stat-label">信用优秀客户</div>
            </div>
          </div>
        </el-card>
      </el-col>
    </el-row>

    <!-- 图表区域 - 使用 ref 直接渲染 -->
    <el-row :gutter="20" class="mb-4">
      <el-col :span="16">
        <el-card class="chart-card">
          <template #header>
            <div class="card-header">
              <span class="card-title">📈 回款趋势（近 6 个月）</span>
            </div>
          </template>
          <div ref="paymentChartRef" class="chart"></div>
        </el-card>
      </el-col>

      <el-col :span="8">
        <el-card class="chart-card">
          <template #header>
            <span class="card-title">🏭 客户行业分布</span>
          </template>
          <div ref="industryChartRef" class="chart"></div>
        </el-card>
      </el-col>
    </el-row>

    <el-row :gutter="20" class="mb-4">
      <el-col :span="12">
        <el-card class="chart-card">
          <template #header>
            <span class="card-title">📦 月度发货统计</span>
          </template>
          <div ref="deliveryChartRef" class="chart"></div>
        </el-card>
      </el-col>

      <el-col :span="12">
        <el-card class="chart-card">
          <template #header>
            <span class="card-title">⭐ 客户信用等级分布</span>
          </template>
          <div ref="creditChartRef" class="chart"></div>
        </el-card>
      </el-col>
    </el-row>

    <el-row :gutter="20">
      <el-col :span="16">
        <el-card class="chart-card">
          <template #header>
            <span class="card-title">👥 客户增长趋势</span>
          </template>
          <div ref="customerGrowthChartRef" class="chart"></div>
        </el-card>
      </el-col>

      <el-col :span="8">
        <el-card class="chart-card">
          <template #header>
            <span class="card-title">💯 评估完成率</span>
          </template>
          <div ref="completionChartRef" class="chart"></div>
        </el-card>
      </el-col>
    </el-row>

    <!-- 快捷操作 -->
    <el-card class="mt-4">
      <template #header>
        <span class="card-title">⚡ 快捷操作</span>
      </template>
      <div class="quick-actions">
        <el-button type="primary" size="large" @click="emit('navigate', 'customer')">
          <el-icon><Plus /></el-icon>
          新增客户
        </el-button>
        <el-button type="success" size="large" @click="emit('navigate', 'payment')">
          <el-icon><DocumentAdd /></el-icon>
          登记回款
        </el-button>
        <el-button type="warning" size="large" @click="emit('navigate', 'delivery')">
          <el-icon><Box /></el-icon>
          发货登记
        </el-button>
        <el-button type="danger" size="large" @click="emit('navigate', 'credit')">
          <el-icon><Star /></el-icon>
          信用评估
        </el-button>
      </div>
    </el-card>

    <!-- 最近动态 -->
    <el-card class="mt-4">
      <template #header>
        <span class="card-title">📝 最近动态</span>
      </template>
      <el-timeline>
        <el-timeline-item
          v-for="(activity, index) in recentActivities"
          :key="index"
          :timestamp="activity.timestamp"
          placement="top"
          :color="activity.color"
        >
          <el-card>
            <p>{{ activity.content }}</p>
          </el-card>
        </el-timeline-item>
      </el-timeline>
    </el-card>
  </div>
</template>

<script setup>
import { ref, computed, onMounted, nextTick } from 'vue'
import * as echarts from 'echarts/core'
import { CanvasRenderer } from 'echarts/renderers'
import { LineChart, BarChart, PieChart } from 'echarts/charts'
import {
  TitleComponent,
  TooltipComponent,
  LegendComponent,
  GridComponent,
  ToolboxComponent
} from 'echarts/components'
import { loadFromStorage, STORAGE_KEYS } from '../utils/storage'

// 注册 ECharts 组件
echarts.use([
  CanvasRenderer,
  LineChart,
  BarChart,
  PieChart,
  TitleComponent,
  TooltipComponent,
  LegendComponent,
  GridComponent,
  ToolboxComponent
])

const emit = defineEmits(['navigate'])

// 图表引用
const paymentChartRef = ref(null)
const industryChartRef = ref(null)
const deliveryChartRef = ref(null)
const creditChartRef = ref(null)
const customerGrowthChartRef = ref(null)
const completionChartRef = ref(null)

// 图表实例
let paymentChart = null
let industryChart = null
let deliveryChart = null
let creditChart = null
let customerGrowthChart = null
let completionChart = null

// 动态数据
const customers = ref([])
const payments = ref([])
const deliveries = ref([])

// 统计数据
const customerCount = computed(() => customers.value.length)
const totalPayment = computed(() => {
  const total = payments.value.reduce((sum, p) => sum + (p.amount || 0), 0)
  return total.toLocaleString()
})
const deliveryCount = computed(() => deliveries.value.length)
const excellentCreditCount = computed(() => {
  return customers.value.filter(c => ['AAA', 'AA'].includes(c.creditLevel)).length
})

// 最近动态
const recentActivities = computed(() => {
  const activities = []
  payments.value.slice(0, 3).forEach(p => {
    activities.push({
      content: `登记回款：¥${(p.amount || 0).toLocaleString()} - ${p.customerName}`,
      timestamp: p.paymentDate || '今天',
      color: '#67C23A'
    })
  })
  customers.value.slice(-2).forEach(c => {
    activities.push({
      content: `新增客户：${c.customerName}`,
      timestamp: '今天',
      color: '#409EFF'
    })
  })
  return activities.slice(0, 5)
})

// 加载数据
const loadData = () => {
  customers.value = loadFromStorage(STORAGE_KEYS.CUSTOMERS) || []
  payments.value = loadFromStorage(STORAGE_KEYS.PAYMENTS) || []
  deliveries.value = loadFromStorage(STORAGE_KEYS.DELIVERIES) || []
  
  console.log('✅ 数据已加载:', {
    customers: customers.value.length,
    payments: payments.value.length,
    deliveries: deliveries.value.length
  })
  
  // 数据变化时重新渲染图表
  renderAllCharts()
}

// 渲染所有图表
const renderAllCharts = () => {
  nextTick(() => {
    renderPaymentChart()
    renderIndustryChart()
    renderDeliveryChart()
    renderCreditChart()
    renderCustomerGrowthChart()
    renderCompletionChart()
  })
}

// 渲染回款趋势图
const renderPaymentChart = () => {
  if (!paymentChartRef.value) return
  
  if (!paymentChart) {
    paymentChart = echarts.init(paymentChartRef.value)
  }
  
  const monthMap = {}
  const last6Months = []
  for (let i = 5; i >= 0; i--) {
    const date = new Date()
    date.setMonth(date.getMonth() - i)
    const month = `${date.getMonth() + 1}月`
    last6Months.push(month)
    monthMap[month] = 0
  }
  
  payments.value.forEach(p => {
    if (p.paymentDate) {
      const date = new Date(p.paymentDate)
      const month = `${date.getMonth() + 1}月`
      if (monthMap[month] !== undefined) {
        monthMap[month] += p.amount || 0
      }
    }
  })
  
  const option = {
    tooltip: { trigger: 'axis', formatter: '{b}<br/>{a}: ¥{c}' },
    xAxis: { type: 'category', data: last6Months },
    yAxis: { type: 'value', axisLabel: { formatter: '¥{value}' } },
    series: [{
      name: '回款金额',
      type: 'line',
      data: last6Months.map(m => monthMap[m]),
      smooth: true,
      itemStyle: { color: '#667eea' },
      areaStyle: {
        color: new echarts.graphic.LinearGradient(0, 0, 0, 1, [
          { offset: 0, color: 'rgba(102, 126, 234, 0.3)' },
          { offset: 1, color: 'rgba(102, 126, 234, 0.01)' }
        ])
      }
    }]
  }
  
  paymentChart.setOption(option)
}

// 渲染行业分布图
const renderIndustryChart = () => {
  if (!industryChartRef.value) return
  
  if (!industryChart) {
    industryChart = echarts.init(industryChartRef.value)
  }
  
  const industryMap = {}
  customers.value.forEach(c => {
    const industry = c.industry || '其他'
    industryMap[industry] = (industryMap[industry] || 0) + 1
  })
  
  const data = Object.entries(industryMap).map(([name, value]) => ({ value, name }))
  
  const option = {
    tooltip: { trigger: 'item', formatter: '{b}: {c}家 ({d}%)' },
    series: [{
      type: 'pie',
      radius: ['40%', '70%'],
      data: data,
      label: { formatter: '{b}\n{d}%' }
    }]
  }
  
  industryChart.setOption(option)
}

// 渲染发货统计图
const renderDeliveryChart = () => {
  if (!deliveryChartRef.value) return
  
  if (!deliveryChart) {
    deliveryChart = echarts.init(deliveryChartRef.value)
  }
  
  const monthMap = {}
  const last6Months = []
  for (let i = 5; i >= 0; i--) {
    const date = new Date()
    date.setMonth(date.getMonth() - i)
    const month = `${date.getMonth() + 1}月`
    last6Months.push(month)
    monthMap[month] = 0
  }
  
  deliveries.value.forEach(d => {
    if (d.deliveryDate) {
      const date = new Date(d.deliveryDate)
      const month = `${date.getMonth() + 1}月`
      if (monthMap[month] !== undefined) {
        monthMap[month] += d.quantity || 0
      }
    }
  })
  
  const option = {
    tooltip: { trigger: 'axis', formatter: '{b}<br/>{a}: {c}单' },
    xAxis: { type: 'category', data: last6Months },
    yAxis: { type: 'value', axisLabel: { formatter: '{value}单' } },
    series: [{
      name: '发货单数',
      type: 'bar',
      data: last6Months.map(m => monthMap[m]),
      itemStyle: { color: '#f093fb' }
    }]
  }
  
  deliveryChart.setOption(option)
}

// 渲染信用等级分布图
const renderCreditChart = () => {
  if (!creditChartRef.value) return
  
  if (!creditChart) {
    creditChart = echarts.init(creditChartRef.value)
  }
  
  const levelMap = { 'AAA': 0, 'AA': 0, 'A': 0, 'BBB': 0, 'BB': 0, 'B': 0 }
  customers.value.forEach(c => {
    if (c.creditLevel && levelMap[c.creditLevel] !== undefined) {
      levelMap[c.creditLevel]++
    }
  })
  
  const data = Object.entries(levelMap)
    .filter(([_, value]) => value > 0)
    .map(([name, value]) => ({
      value,
      itemStyle: {
        color: name === 'AAA' ? '#67C23A' :
               name === 'AA' ? '#67C23A' :
               name === 'A' ? '#409EFF' :
               name === 'BBB' ? '#E6A23C' :
               name === 'BB' ? '#F56C6C' : '#909399'
      }
    }))
  
  const option = {
    tooltip: { trigger: 'item', formatter: '{b}: {c}家' },
    xAxis: {
      type: 'category',
      data: data.map(d => d.itemStyle.color ? Object.entries(levelMap).find(([_, v]) => v === d.value)?.[0] : '')
    },
    yAxis: { type: 'value', axisLabel: { formatter: '{value}家' } },
    series: [{ type: 'bar', data }]
  }
  
  creditChart.setOption(option)
}

// 渲染客户增长图
const renderCustomerGrowthChart = () => {
  if (!customerGrowthChartRef.value) return
  
  if (!customerGrowthChart) {
    customerGrowthChart = echarts.init(customerGrowthChartRef.value)
  }
  
  const last6Months = []
  const values = []
  for (let i = 5; i >= 0; i--) {
    const date = new Date()
    date.setMonth(date.getMonth() - i)
    last6Months.push(`${date.getMonth() + 1}月`)
    const total = customers.value.length
    values.push(i === 0 ? total : Math.max(0, total - (i * Math.ceil(total / 6))))
  }
  
  const option = {
    tooltip: { trigger: 'axis', formatter: '{b}<br/>{a}: {c}家' },
    xAxis: { type: 'category', data: last6Months },
    yAxis: { type: 'value', axisLabel: { formatter: '{value}家' } },
    series: [{
      name: '客户总数',
      type: 'line',
      data: values,
      smooth: true,
      itemStyle: { color: '#4facfe' },
      areaStyle: {
        color: new echarts.graphic.LinearGradient(0, 0, 0, 1, [
          { offset: 0, color: 'rgba(79, 172, 254, 0.3)' },
          { offset: 1, color: 'rgba(79, 172, 254, 0.01)' }
        ])
      }
    }]
  }
  
  customerGrowthChart.setOption(option)
}

// 渲染完成率仪表盘
const renderCompletionChart = () => {
  if (!completionChartRef.value) return
  
  if (!completionChart) {
    completionChart = echarts.init(completionChartRef.value)
  }
  
  const total = customers.value.length
  const evaluated = customers.value.filter(c => c.creditLevel).length
  const rate = total > 0 ? Math.round((evaluated / total) * 100) : 0
  
  const option = {
    series: [{
      type: 'gauge',
      progress: { show: true, width: 18 },
      axisLine: { lineStyle: { width: 18 } },
      axisTick: { show: false },
      splitLine: { length: 15, lineStyle: { width: 2, color: '#999' } },
      axisLabel: { show: false },
      anchor: { show: true, showAbove: true, size: 25 },
      title: { show: false },
      detail: {
        valueAnimation: true,
        fontSize: 30,
        offsetCenter: [0, '70%'],
        formatter: '{value}%'
      },
      data: [{ value: rate, name: '完成率' }]
    }]
  }
  
  completionChart.setOption(option)
}

// 窗口大小改变时调整图表
const handleResize = () => {
  paymentChart?.resize()
  industryChart?.resize()
  deliveryChart?.resize()
  creditChart?.resize()
  customerGrowthChart?.resize()
  completionChart?.resize()
}

// 组件挂载时初始化
onMounted(() => {
  loadData()
  window.addEventListener('resize', handleResize)
  
  // 定期刷新
  setInterval(() => {
    loadData()
  }, 5000)
})
</script>

<style scoped>
.dashboard {
  animation: fadeIn 0.3s ease-in;
}

@keyframes fadeIn {
  from { opacity: 0; }
  to { opacity: 1; }
}

.mb-4 { margin-bottom: 20px; }
.mt-4 { margin-top: 20px; }

.stat-card {
  border-radius: 8px;
  transition: all 0.3s;
}

.stat-card:hover {
  transform: translateY(-5px);
  box-shadow: 0 8px 20px rgba(0, 0, 0, 0.15);
}

.stat-content {
  display: flex;
  align-items: center;
  gap: 15px;
}

.stat-icon {
  width: 64px;
  height: 64px;
  border-radius: 12px;
  display: flex;
  align-items: center;
  justify-content: center;
  color: white;
}

.stat-icon.blue { background: linear-gradient(135deg, #667eea, #764ba2); }
.stat-icon.green { background: linear-gradient(135deg, #56ab2f, #a8e063); }
.stat-icon.orange { background: linear-gradient(135deg, #f093fb, #f5576c); }
.stat-icon.purple { background: linear-gradient(135deg, #4facfe, #00f2fe); }

.stat-info { flex: 1; }

.stat-value {
  font-size: 28px;
  font-weight: bold;
  color: #303133;
}

.stat-label {
  font-size: 14px;
  color: #909399;
  margin-top: 5px;
}

.card-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
}

.card-title {
  font-size: 16px;
  font-weight: 600;
  color: #303133;
}

.chart-card {
  border-radius: 8px;
}

.chart {
  height: 300px;
  width: 100%;
}

.quick-actions {
  display: flex;
  gap: 15px;
  flex-wrap: wrap;
}

:deep(.el-card__header) {
  background: #f5f7fa;
  border-bottom: 1px solid #e4e7ed;
}
</style>
