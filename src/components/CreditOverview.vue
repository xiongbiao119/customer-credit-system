<template>
  <div class="credit-overview">
    <!-- 提示信息 -->
    <el-alert
      v-if="showSuccess"
      :title="successMessage"
      type="success"
      show-icon
      closable
      @close="showSuccess = false"
      class="mb-4"
    />

    <!-- 统计卡片 -->
    <el-row :gutter="20" class="mb-4">
      <el-col :span="6">
        <el-card class="stat-card">
          <div class="stat-content">
            <div class="stat-icon blue">
              <el-icon :size="28"><User /></el-icon>
            </div>
            <div class="stat-info">
              <div class="stat-value">{{ totalCustomers }}</div>
              <div class="stat-label">客户总数</div>
            </div>
          </div>
        </el-card>
      </el-col>

      <el-col :span="6">
        <el-card class="stat-card">
          <div class="stat-content">
            <div class="stat-icon green">
              <el-icon :size="28"><Star /></el-icon>
            </div>
            <div class="stat-info">
              <div class="stat-value">{{ excellentCount }}</div>
              <div class="stat-label">信用优秀 (AAA/AA)</div>
            </div>
          </div>
        </el-card>
      </el-col>

      <el-col :span="6">
        <el-card class="stat-card">
          <div class="stat-content">
            <div class="stat-icon orange">
              <el-icon :size="28"><Warning /></el-icon>
            </div>
            <div class="stat-info">
              <div class="stat-value">{{ riskCount }}</div>
              <div class="stat-label">风险客户 (BB/B)</div>
            </div>
          </div>
        </el-card>
      </el-col>

      <el-col :span="6">
        <el-card class="stat-card">
          <div class="stat-content">
            <div class="stat-icon purple">
              <el-icon :size="28"><CircleCheck /></el-icon>
            </div>
            <div class="stat-info">
              <div class="stat-value">{{ avgScore }}</div>
              <div class="stat-label">平均信用分</div>
            </div>
          </div>
        </el-card>
      </el-col>
    </el-row>

    <!-- 筛选和搜索 -->
    <el-card class="filter-card mb-4">
      <div class="filter-container">
        <el-input
          v-model="searchKeyword"
          placeholder="搜索客户名称、信用代码..."
          style="width: 300px"
          clearable
          prefix-icon="Search"
        />

        <el-select
          v-model="creditLevelFilter"
          placeholder="信用等级"
          style="width: 150px; margin-left: 15px"
          clearable
        >
          <el-option label="AAA" value="AAA" />
          <el-option label="AA" value="AA" />
          <el-option label="A" value="A" />
          <el-option label="BBB" value="BBB" />
          <el-option label="BB" value="BB" />
          <el-option label="B" value="B" />
        </el-select>

        <el-select
          v-model="statusFilter"
          placeholder="评估状态"
          style="width: 150px; margin-left: 15px"
          clearable
        >
          <el-option label="已评估" value="evaluated" />
          <el-option label="未评估" value="pending" />
        </el-select>

        <el-button
          type="primary"
          @click="handleExport"
          style="margin-left: 15px"
        >
          <el-icon><Download /></el-icon>
          导出 Excel
        </el-button>

        <el-button
          type="success"
          @click="handleRefresh"
          style="margin-left: 10px"
        >
          <el-icon><Refresh /></el-icon>
          刷新
        </el-button>
      </div>
    </el-card>

    <!-- 客户信用列表 -->
    <el-card class="table-card">
      <template #header>
        <div class="card-header">
          <span class="card-title">客户信用评估总览</span>
          <el-tag type="info">
            共 {{ filteredCustomers.length }} 条记录
          </el-tag>
        </div>
      </template>

      <el-table
        :data="filteredCustomers"
        stripe
        border
        style="width: 100%"
        v-loading="loading"
        :default-sort="{ prop: 'totalScore', order: 'descending' }"
      >
        <el-table-column prop="id" label="ID" width="70" sortable />
        
        <el-table-column prop="customerName" label="客户名称" min-width="180" sortable>
          <template #default="scope">
            <div class="customer-name">
              <el-icon :size="18" color="#409EFF"><OfficeBuilding /></el-icon>
              <span>{{ scope.row.customerName }}</span>
            </div>
          </template>
        </el-table-column>

        <el-table-column prop="creditCode" label="信用代码" width="180" />

        <el-table-column prop="creditLevel" label="信用等级" width="100" sortable>
          <template #default="scope">
            <el-tag
              :type="getCreditLevelType(scope.row.creditLevel)"
              size="large"
              effect="dark"
            >
              {{ scope.row.creditLevel || '未评估' }}
            </el-tag>
          </template>
        </el-table-column>

        <el-table-column prop="totalScore" label="信用评分" width="110" sortable>
          <template #default="scope">
            <div class="score-display">
              <el-progress
                :percentage="scope.row.totalScore || 0"
                :color="getScoreColor(scope.row.totalScore)"
                :format="() => scope.row.totalScore || '-'"
              />
            </div>
          </template>
        </el-table-column>

        <el-table-column prop="creditLimit" label="信用额度" width="120" sortable>
          <template #default="scope">
            <span class="amount">
              ¥{{ (scope.row.creditLimit || 0).toLocaleString() }}
            </span>
          </template>
        </el-table-column>

        <el-table-column label="评估指标" min-width="200">
          <template #default="scope">
            <div class="radar-data" v-if="scope.row.scores">
              <el-tooltip
                content="财务 / 付款 / 合作 / 信誉 / 稳定"
                placement="top"
              >
                <div class="score-badges">
                  <el-tag size="small" type="info">{{ scope.row.scores.financial || 0 }}</el-tag>
                  <el-tag size="small" type="success">{{ scope.row.scores.payment || 0 }}</el-tag>
                  <el-tag size="small" type="warning">{{ scope.row.scores.cooperation || 0 }}</el-tag>
                  <el-tag size="small" type="danger">{{ scope.row.scores.reputation || 0 }}</el-tag>
                  <el-tag size="small" type="primary">{{ scope.row.scores.stability || 0 }}</el-tag>
                </div>
              </el-tooltip>
            </div>
            <span v-else class="no-data">-</span>
          </template>
        </el-table-column>

        <el-table-column prop="lastEvalDate" label="最后评估" width="110" sortable>
          <template #default="scope">
            {{ scope.row.lastEvalDate || '未评估' }}
          </template>
        </el-table-column>

        <el-table-column prop="status" label="状态" width="90" sortable>
          <template #default="scope">
            <el-tag :type="scope.row.status === 'evaluated' ? 'success' : 'warning'">
              {{ scope.row.status === 'evaluated' ? '已评估' : '未评估' }}
            </el-tag>
          </template>
        </el-table-column>

        <el-table-column label="操作" width="220" fixed="right">
          <template #default="scope">
            <el-button
              type="primary"
              size="small"
              @click="handleViewDetail(scope.row)"
            >
              查看详情
            </el-button>
            <el-button
              type="success"
              size="small"
              @click="handleEvaluate(scope.row)"
            >
              评估
            </el-button>
            <el-button
              type="danger"
              size="small"
              @click="handleDelete(scope.row)"
            >
              删除
            </el-button>
          </template>
        </el-table-column>
      </el-table>

      <!-- 分页 -->
      <el-pagination
        v-model:current-page="currentPage"
        v-model:page-size="pageSize"
        :page-sizes="[10, 20, 50, 100]"
        layout="total, sizes, prev, pager, next, jumper"
        :total="filteredCustomers.length"
        class="mt-4"
      />
    </el-card>

    <!-- 详情对话框 -->
    <el-dialog
      v-model="detailDialogVisible"
      title="客户信用详情"
      width="800px"
    >
      <div v-if="selectedCustomer" class="detail-content">
        <!-- 基本信息 -->
        <el-descriptions title="基本信息" :column="2" border>
          <el-descriptions-item label="客户名称">
            {{ selectedCustomer.customerName }}
          </el-descriptions-item>
          <el-descriptions-item label="信用代码">
            {{ selectedCustomer.creditCode }}
          </el-descriptions-item>
          <el-descriptions-item label="法定代表人">
            {{ selectedCustomer.legalPerson }}
          </el-descriptions-item>
          <el-descriptions-item label="注册资本">
            ¥{{ (selectedCustomer.registeredCapital || 0).toLocaleString() }} 万元
          </el-descriptions-item>
          <el-descriptions-item label="联系电话">
            {{ selectedCustomer.contactPhone }}
          </el-descriptions-item>
          <el-descriptions-item label="所在城市">
            {{ selectedCustomer.city }}
          </el-descriptions-item>
        </el-descriptions>

        <!-- 信用评级 -->
        <el-divider>信用评级</el-divider>
        <el-row :gutter="20" class="mb-4">
          <el-col :span="8">
            <el-statistic title="信用评分" :value="selectedCustomer.totalScore || 0">
              <template #suffix>分</template>
            </el-statistic>
          </el-col>
          <el-col :span="8">
            <el-statistic title="信用等级" :value="selectedCustomer.creditLevel || '-'" />
          </el-col>
          <el-col :span="8">
            <el-statistic title="信用额度">
              <template #prefix>¥</template>
              <template #suffix>元</template>
              <span>{{ (selectedCustomer.creditLimit || 0).toLocaleString() }}</span>
            </el-statistic>
          </el-col>
        </el-row>

        <!-- 评估指标雷达图 -->
        <el-divider>评估指标</el-divider>
        <div class="radar-chart-container" ref="radarChartRef">
          <v-chart
            v-if="radarChartOption"
            :option="radarChartOption"
            style="height: 350px"
            autoresize
          />
        </div>

        <!-- 评估历史 -->
        <el-divider>评估历史</el-divider>
        <el-timeline>
          <el-timeline-item
            v-for="(record, index) in selectedCustomer.evalHistory"
            :key="index"
            :timestamp="record.date"
            placement="top"
          >
            <el-card>
              <p>评分：<strong>{{ record.score }}</strong> | 等级：<strong>{{ record.level }}</strong></p>
              <p class="comment">{{ record.comment }}</p>
            </el-card>
          </el-timeline-item>
        </el-timeline>
      </div>
    </el-dialog>
  </div>
</template>

<script setup>
import { ref, reactive, computed, onMounted } from 'vue'
import * as echarts from 'echarts/core'

const loading = ref(false)
const showSuccess = ref(false)
const successMessage = ref('')

// 搜索和筛选
const searchKeyword = ref('')
const creditLevelFilter = ref('')
const statusFilter = ref('')
const currentPage = ref(1)
const pageSize = ref(10)

// 详情对话框
const detailDialogVisible = ref(false)
const selectedCustomer = ref(null)
const radarChartRef = ref(null)

// 客户数据（示例）
const customers = ref([
  {
    id: 1,
    customerName: '浙江科技有限公司',
    creditCode: '91330000MA28ABCD12',
    legalPerson: '张三',
    registeredCapital: 1000,
    contactPhone: '13800138000',
    city: '杭州',
    creditLevel: 'AAA',
    totalScore: 92,
    creditLimit: 1000000,
    status: 'evaluated',
    lastEvalDate: '2026-04-15',
    scores: {
      financial: 95,
      payment: 90,
      cooperation: 88,
      reputation: 94,
      stability: 93
    },
    evalHistory: [
      { date: '2026-04-15', score: 92, level: 'AAA', comment: '财务状况优秀，付款及时' },
      { date: '2026-03-15', score: 90, level: 'AAA', comment: '经营稳定，信用良好' }
    ]
  },
  {
    id: 2,
    customerName: '上海贸易公司',
    creditCode: '91310000MA1K3EFG34',
    legalPerson: '李四',
    registeredCapital: 500,
    contactPhone: '13900139000',
    city: '上海',
    creditLevel: 'AA',
    totalScore: 85,
    creditLimit: 500000,
    status: 'evaluated',
    lastEvalDate: '2026-04-10',
    scores: {
      financial: 88,
      payment: 85,
      cooperation: 82,
      reputation: 86,
      stability: 84
    },
    evalHistory: [
      { date: '2026-04-10', score: 85, level: 'AA', comment: '整体表现良好' }
    ]
  },
  {
    id: 3,
    customerName: '北京制造企业',
    creditCode: '91110000MA01234567',
    legalPerson: '王五',
    registeredCapital: 2000,
    contactPhone: '13700137000',
    city: '北京',
    creditLevel: 'A',
    totalScore: 78,
    creditLimit: 200000,
    status: 'evaluated',
    lastEvalDate: '2026-04-08',
    scores: {
      financial: 80,
      payment: 75,
      cooperation: 78,
      reputation: 80,
      stability: 77
    },
    evalHistory: [
      { date: '2026-04-08', score: 78, level: 'A', comment: '需要加强付款管理' }
    ]
  },
  {
    id: 4,
    customerName: '广州商贸集团',
    creditCode: '91440000MA98765432',
    legalPerson: '赵六',
    registeredCapital: 800,
    contactPhone: '13600136000',
    city: '广州',
    creditLevel: 'BBB',
    totalScore: 68,
    creditLimit: 100000,
    status: 'evaluated',
    lastEvalDate: '2026-04-05',
    scores: {
      financial: 70,
      payment: 65,
      cooperation: 68,
      reputation: 70,
      stability: 67
    },
    evalHistory: [
      { date: '2026-04-05', score: 68, level: 'BBB', comment: '风险控制需加强' }
    ]
  },
  {
    id: 5,
    customerName: '深圳电子科技',
    creditCode: '91440300MA55667788',
    legalPerson: '钱七',
    registeredCapital: 300,
    contactPhone: '13500135000',
    city: '深圳',
    creditLevel: 'BB',
    totalScore: 55,
    creditLimit: 50000,
    status: 'evaluated',
    lastEvalDate: '2026-04-01',
    scores: {
      financial: 58,
      payment: 52,
      cooperation: 55,
      reputation: 56,
      stability: 54
    },
    evalHistory: [
      { date: '2026-04-01', score: 55, level: 'BB', comment: '存在一定风险，需密切关注' }
    ]
  },
  {
    id: 6,
    customerName: '杭州创新实业',
    creditCode: '91330100MA11223344',
    legalPerson: '孙八',
    registeredCapital: 150,
    contactPhone: '13400134000',
    city: '杭州',
    creditLevel: 'B',
    totalScore: 42,
    creditLimit: 10000,
    status: 'evaluated',
    lastEvalDate: '2026-03-28',
    scores: {
      financial: 45,
      payment: 40,
      cooperation: 42,
      reputation: 43,
      stability: 41
    },
    evalHistory: [
      { date: '2026-03-28', score: 42, level: 'B', comment: '高风险客户，建议谨慎合作' }
    ]
  },
  {
    id: 7,
    customerName: '南京新材料公司',
    creditCode: '91320100MA99887766',
    legalPerson: '周九',
    registeredCapital: 600,
    contactPhone: '13300133000',
    city: '南京',
    creditLevel: '',
    totalScore: 0,
    creditLimit: 0,
    status: 'pending',
    lastEvalDate: '',
    scores: null,
    evalHistory: []
  }
])

// 统计数据
const totalCustomers = computed(() => customers.value.length)
const excellentCount = computed(() => 
  customers.value.filter(c => ['AAA', 'AA'].includes(c.creditLevel)).length
)
const riskCount = computed(() => 
  customers.value.filter(c => ['BB', 'B'].includes(c.creditLevel)).length
)
const avgScore = computed(() => {
  const evaluated = customers.value.filter(c => c.status === 'evaluated')
  if (evaluated.length === 0) return 0
  const total = evaluated.reduce((sum, c) => sum + (c.totalScore || 0), 0)
  return Math.round(total / evaluated.length)
})

// 过滤后的客户列表
const filteredCustomers = computed(() => {
  return customers.value.filter(customer => {
    // 关键词搜索
    const matchKeyword = !searchKeyword.value || 
      customer.customerName.toLowerCase().includes(searchKeyword.value.toLowerCase()) ||
      customer.creditCode.toLowerCase().includes(searchKeyword.value.toLowerCase())
    
    // 信用等级筛选
    const matchCreditLevel = !creditLevelFilter.value || 
      customer.creditLevel === creditLevelFilter.value
    
    // 状态筛选
    const matchStatus = !statusFilter.value || 
      customer.status === statusFilter.value
    
    return matchKeyword && matchCreditLevel && matchStatus
  })
})

// 雷达图配置
const radarChartOption = computed(() => {
  if (!selectedCustomer.value || !selectedCustomer.value.scores) return null
  
  const scores = selectedCustomer.value.scores
  const maxScore = 100
  
  return {
    tooltip: {
      formatter: '{b}: {c}'
    },
    radar: {
      indicator: [
        { name: '财务状况', max: maxScore },
        { name: '付款记录', max: maxScore },
        { name: '合作时长', max: maxScore },
        { name: '行业信誉', max: maxScore },
        { name: '经营稳定', max: maxScore }
      ],
      radius: '65%'
    },
    series: [{
      type: 'radar',
      data: [
        {
          value: [
            scores.financial,
            scores.payment,
            scores.cooperation,
            scores.reputation,
            scores.stability
          ],
          name: '信用评分',
          areaStyle: {
            color: 'rgba(64, 158, 255, 0.3)'
          },
          lineStyle: {
            color: '#409EFF',
            width: 2
          },
          itemStyle: {
            color: '#409EFF'
          }
        }
      ]
    }]
  }
})

// 方法
const getCreditLevelType = (level) => {
  const types = {
    'AAA': 'success',
    'AA': 'success',
    'A': 'primary',
    'BBB': 'warning',
    'BB': 'danger',
    'B': 'danger'
  }
  return types[level] || 'info'
}

const getScoreColor = (score) => {
  if (score >= 90) return '#67C23A'
  if (score >= 80) return '#67C23A'
  if (score >= 70) return '#409EFF'
  if (score >= 60) return '#E6A23C'
  return '#F56C6C'
}

const handleViewDetail = (row) => {
  selectedCustomer.value = row
  detailDialogVisible.value = true
}

const handleEvaluate = (row) => {
  // 跳转到信用评估页面
  // 这里可以传递客户 ID
  alert(`即将对客户 "${row.customerName}" 进行评估`)
}

const handleDelete = (row) => {
  // 删除逻辑
  showSuccess.value = true
  successMessage.value = '客户已删除'
}

const handleExport = () => {
  showSuccess.value = true
  successMessage.value = '导出功能开发中...'
}

const handleRefresh = () => {
  loading.value = true
  setTimeout(() => {
    loading.value = false
    showSuccess.value = true
    successMessage.value = '数据已刷新'
  }, 500)
}
</script>

<style scoped>
.credit-overview {
  animation: fadeIn 0.3s ease-in;
}

@keyframes fadeIn {
  from { opacity: 0; }
  to { opacity: 1; }
}

.mb-4 {
  margin-bottom: 16px;
}

.mt-4 {
  margin-top: 16px;
}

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
  width: 56px;
  height: 56px;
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

.stat-info {
  flex: 1;
}

.stat-value {
  font-size: 24px;
  font-weight: bold;
  color: #303133;
}

.stat-label {
  font-size: 13px;
  color: #909399;
  margin-top: 5px;
}

.filter-container {
  display: flex;
  align-items: center;
  flex-wrap: wrap;
  gap: 10px;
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

.customer-name {
  display: flex;
  align-items: center;
  gap: 8px;
  font-weight: 500;
}

.score-display {
  width: 100px;
}

.amount {
  color: #67C23A;
  font-weight: 600;
}

.score-badges {
  display: flex;
  gap: 5px;
  flex-wrap: wrap;
}

.no-data {
  color: #909399;
}

.detail-content {
  padding: 10px 0;
}

.comment {
  color: #606266;
  margin-top: 8px;
  font-size: 13px;
}

.radar-chart-container {
  margin: 20px 0;
}

:deep(.el-card__header) {
  background: #f5f7fa;
  border-bottom: 1px solid #e4e7ed;
}

:deep(.el-descriptions__label) {
  font-weight: 500;
  width: 120px;
}
</style>
