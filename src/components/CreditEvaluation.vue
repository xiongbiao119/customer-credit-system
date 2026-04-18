<template>
  <div class="credit-evaluation">
    <el-alert
      v-if="showSuccess"
      :title="successMessage"
      type="success"
      show-icon
      closable
      @close="showSuccess = false"
      class="mb-4"
    />

    <!-- 信用评估表单 -->
    <el-card class="form-card">
      <template #header>
        <span class="card-title">信用评估</span>
      </template>

      <el-form
        ref="formRef"
        :model="formData"
        :rules="formRules"
        label-position="top"
      >
        <el-row :gutter="20">
          <el-col :span="8">
            <el-form-item label="客户名称 *" prop="customerId">
              <el-select
                v-model="formData.customerId"
                placeholder="选择客户"
                style="width: 100%"
                filterable
                @change="handleCustomerChange"
              >
                <el-option
                  v-for="customer in customerList"
                  :key="customer.id"
                  :label="customer.customerName"
                  :value="customer.id"
                />
              </el-select>
            </el-form-item>
          </el-col>
          <el-col :span="8">
            <el-form-item label="评估日期 *" prop="evalDate">
              <el-date-picker
                v-model="formData.evalDate"
                type="date"
                placeholder="选择日期"
                style="width: 100%"
                value-format="YYYY-MM-DD"
              />
            </el-form-item>
          </el-col>
        </el-row>

        <!-- 评估指标 -->
        <el-divider content-position="left">评估指标</el-divider>

        <el-row :gutter="20">
          <el-col :span="8">
            <el-form-item label="财务状况 (0-100)" prop="financialScore">
              <el-slider
                v-model="formData.financialScore"
                :min="0"
                :max="100"
                :step="1"
                show-input
              />
            </el-form-item>
          </el-col>
          <el-col :span="8">
            <el-form-item label="付款记录 (0-100)" prop="paymentScore">
              <el-slider
                v-model="formData.paymentScore"
                :min="0"
                :max="100"
                :step="1"
                show-input
              />
            </el-form-item>
          </el-col>
          <el-col :span="8">
            <el-form-item label="合作时长 (0-100)" prop="cooperationScore">
              <el-slider
                v-model="formData.cooperationScore"
                :min="0"
                :max="100"
                :step="1"
                show-input
              />
            </el-form-item>
          </el-col>
          <el-col :span="8">
            <el-form-item label="行业信誉 (0-100)" prop="reputationScore">
              <el-slider
                v-model="formData.reputationScore"
                :min="0"
                :max="100"
                :step="1"
                show-input
              />
            </el-form-item>
          </el-col>
          <el-col :span="8">
            <el-form-item label="经营稳定性 (0-100)" prop="stabilityScore">
              <el-slider
                v-model="formData.stabilityScore"
                :min="0"
                :max="100"
                :step="1"
                show-input
              />
            </el-form-item>
          </el-col>
        </el-row>

        <el-divider content-position="left">评估结果</el-divider>

        <el-row :gutter="20">
          <el-col :span="8">
            <el-form-item label="综合得分">
              <el-input
                v-model="totalScore"
                :disabled="true"
                style="width: 100%"
              >
                <template #prefix>
                  <el-icon><Star /></el-icon>
                </template>
              </el-input>
            </el-form-item>
          </el-col>
          <el-col :span="8">
            <el-form-item label="信用等级">
              <el-tag :type="getCreditLevelType(creditLevel)" size="large">
                {{ creditLevel }}
              </el-tag>
            </el-form-item>
          </el-col>
          <el-col :span="8">
            <el-form-item label="信用额度">
              <el-input
                v-model="creditLimit"
                :disabled="true"
                style="width: 100%"
              >
                <template #prefix>¥</template>
                <template #suffix>元</template>
              </el-input>
            </el-form-item>
          </el-col>
        </el-row>

        <el-form-item label="评估意见" prop="comment">
          <el-input
            v-model="formData.comment"
            type="textarea"
            :rows="3"
            placeholder="请输入评估意见"
          />
        </el-form-item>

        <el-form-item>
          <el-button type="primary" @click="handleEvaluate" :loading="loading">
            <el-icon><Star /></el-icon>
            提交评估
          </el-button>
          <el-button @click="handleReset">
            <el-icon><RefreshLeft /></el-icon>
            重置
          </el-button>
        </el-form-item>
      </el-form>
    </el-card>

    <!-- 评估历史 -->
    <el-card class="table-card mt-4">
      <template #header>
        <div class="card-header">
          <span class="card-title">评估历史</span>
          <el-input
            v-model="searchKeyword"
            placeholder="搜索客户名称..."
            style="width: 250px"
            clearable
          />
        </div>
      </template>

      <el-table :data="filteredRecords" stripe border>
        <el-table-column prop="id" label="ID" width="70" />
        <el-table-column prop="customerName" label="客户名称" min-width="150" />
        <el-table-column prop="totalScore" label="综合得分" width="90">
          <template #default="scope">
            <span :class="['score', getScoreClass(scope.row.totalScore)]">
              {{ scope.row.totalScore }}
            </span>
          </template>
        </el-table-column>
        <el-table-column prop="creditLevel" label="信用等级" width="90">
          <template #default="scope">
            <el-tag :type="getCreditLevelType(scope.row.creditLevel)">
              {{ scope.row.creditLevel }}
            </el-tag>
          </template>
        </el-table-column>
        <el-table-column prop="creditLimit" label="信用额度" width="120">
          <template #default="scope">
            ¥{{ scope.row.creditLimit?.toLocaleString() }}
          </template>
        </el-table-column>
        <el-table-column prop="evalDate" label="评估日期" width="110" />
        <el-table-column prop="comment" label="评估意见" min-width="200" show-overflow-tooltip />
        <el-table-column label="操作" width="200" fixed="right">
          <template #default="scope">
            <el-button type="primary" size="small" @click="handleEdit(scope.row)">
              编辑
            </el-button>
            <el-button type="danger" size="small" @click="handleDelete(scope.row)">
              删除
            </el-button>
          </template>
        </el-table-column>
      </el-table>

      <!-- 分页 -->
      <div class="pagination-container">
        <el-pagination
          v-model:current-page="currentPage"
          v-model:page-size="pageSize"
          :page-sizes="[10, 20, 50, 100]"
          :total="totalRecords"
          layout="total, sizes, prev, pager, next, jumper"
          @size-change="handlePageChange"
          @current-change="handlePageChange"
        />
      </div>
    </el-card>

    <!-- 编辑对话框 -->
    <el-dialog
      v-model="editDialogVisible"
      title="编辑信用评估"
      width="700px"
    >
      <el-form
        ref="editFormRef"
        :model="editFormData"
        :rules="formRules"
        label-position="top"
      >
        <el-row :gutter="20">
          <el-col :span="12">
            <el-form-item label="客户名称 *" prop="customerId">
              <el-select
                v-model="editFormData.customerId"
                placeholder="选择客户"
                style="width: 100%"
                filterable
              >
                <el-option
                  v-for="customer in customerList"
                  :key="customer.id"
                  :label="customer.customerName"
                  :value="customer.id"
                />
              </el-select>
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="评估日期 *" prop="evalDate">
              <el-date-picker
                v-model="editFormData.evalDate"
                type="date"
                style="width: 100%"
                value-format="YYYY-MM-DD"
              />
            </el-form-item>
          </el-col>
        </el-row>

        <el-divider content-position="left">评估指标</el-divider>

        <el-row :gutter="20">
          <el-col :span="12">
            <el-form-item label="财务状况 (0-100)" prop="financialScore">
              <el-slider
                v-model="editFormData.financialScore"
                :min="0"
                :max="100"
                :step="1"
                show-input
              />
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="付款记录 (0-100)" prop="paymentScore">
              <el-slider
                v-model="editFormData.paymentScore"
                :min="0"
                :max="100"
                :step="1"
                show-input
              />
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="合作时长 (0-100)" prop="cooperationScore">
              <el-slider
                v-model="editFormData.cooperationScore"
                :min="0"
                :max="100"
                :step="1"
                show-input
              />
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="行业信誉 (0-100)" prop="reputationScore">
              <el-slider
                v-model="editFormData.reputationScore"
                :min="0"
                :max="100"
                :step="1"
                show-input
              />
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="经营稳定性 (0-100)" prop="stabilityScore">
              <el-slider
                v-model="editFormData.stabilityScore"
                :min="0"
                :max="100"
                :step="1"
                show-input
              />
            </el-form-item>
          </el-col>
        </el-row>

        <el-form-item label="评估意见" prop="comment">
          <el-input
            v-model="editFormData.comment"
            type="textarea"
            :rows="3"
          />
        </el-form-item>
      </el-form>
      <template #footer>
        <el-button @click="editDialogVisible = false">取消</el-button>
        <el-button type="primary" @click="handleSaveEdit">保存</el-button>
      </template>
    </el-dialog>
  </div>
</template>

<script setup>
import { ref, reactive, computed, watch, onMounted } from 'vue'
import { saveToStorage, loadFromStorage, STORAGE_KEYS } from '../utils/storage'

const formRef = ref(null)
const editFormRef = ref(null)

// 加载评估数据
const loadEvaluations = () => {
  const savedData = loadFromStorage(STORAGE_KEYS.EVALUATIONS)
  if (savedData && savedData.length > 0) {
    evaluationRecords.value = savedData
    console.log(`✅ 已加载 ${savedData.length} 条评估记录`)
  }
}

// 保存评估数据
const saveEvaluations = () => {
  saveToStorage(STORAGE_KEYS.EVALUATIONS, evaluationRecords.value)
}
const loading = ref(false)
const showSuccess = ref(false)
const successMessage = ref('')

const formData = reactive({
  customerId: null,
  evalDate: '',
  financialScore: 80,
  paymentScore: 80,
  cooperationScore: 80,
  reputationScore: 80,
  stabilityScore: 80,
  comment: ''
})

const formRules = {
  customerId: [{ required: true, message: '请选择客户', trigger: 'change' }],
  evalDate: [{ required: true, message: '请选择日期', trigger: 'change' }]
}

const customerList = ref([
  { id: 1, customerName: '浙江科技有限公司' },
  { id: 2, customerName: '上海贸易公司' }
])

const evaluationRecords = ref([
  {
    id: 1,
    customerId: 1,
    customerName: '浙江科技有限公司',
    totalScore: 92,
    creditLevel: 'AAA',
    creditLimit: 1000000,
    evalDate: '2026-04-15',
    comment: '财务状况良好，付款及时，建议维持 AAA 级'
  }
])

const searchKeyword = ref('')
const currentPage = ref(1)
const pageSize = ref(10)

// 过滤后的记录（带分页）
const filteredRecords = computed(() => {
  const filtered = searchKeyword.value
    ? evaluationRecords.value.filter(r =>
        r.customerName.toLowerCase().includes(searchKeyword.value.toLowerCase())
      )
    : evaluationRecords.value
  
  // 分页
  const start = (currentPage.value - 1) * pageSize.value
  const end = start + pageSize.value
  return filtered.slice(start, end)
})

// 总记录数
const totalRecords = computed(() => {
  return searchKeyword.value
    ? evaluationRecords.value.filter(r =>
        r.customerName.toLowerCase().includes(searchKeyword.value.toLowerCase())
      ).length
    : evaluationRecords.value.length
})

// 页码变化时滚动到表格顶部
const handlePageChange = () => {
  const tableCard = document.querySelector('.table-card')
  if (tableCard) {
    tableCard.scrollIntoView({ behavior: 'smooth', block: 'start' })
  }
}

// 计算总分
const totalScore = computed(() => {
  const scores = [
    formData.financialScore,
    formData.paymentScore,
    formData.cooperationScore,
    formData.reputationScore,
    formData.stabilityScore
  ]
  return Math.round(scores.reduce((a, b) => a + b, 0) / scores.length)
})

// 计算信用等级
const creditLevel = computed(() => {
  const score = totalScore.value
  if (score >= 90) return 'AAA'
  if (score >= 80) return 'AA'
  if (score >= 70) return 'A'
  if (score >= 60) return 'BBB'
  if (score >= 50) return 'BB'
  return 'B'
})

// 计算信用额度
const creditLimit = computed(() => {
  const baseLimit = { 'AAA': 1000000, 'AA': 500000, 'A': 200000, 'BBB': 100000, 'BB': 50000, 'B': 10000 }
  return baseLimit[creditLevel.value] || 10000
})

const handleCustomerChange = (customerId) => {
  // 可以加载该客户的历史评估数据
  console.log('Selected customer:', customerId)
}

const handleEvaluate = async () => {
  if (!formRef.value) return
  await formRef.value.validate(async (valid) => {
    if (valid) {
      loading.value = true
      await new Promise(resolve => setTimeout(resolve, 500))
      
      const customer = customerList.value.find(c => c.id === formData.customerId)
      evaluationRecords.value.push({
        id: evaluationRecords.value.length + 1,
        customerId: formData.customerId,
        customerName: customer?.customerName,
        totalScore: totalScore.value,
        creditLevel: creditLevel.value,
        creditLimit: creditLimit.value,
        evalDate: formData.evalDate,
        comment: formData.comment
      })
      
      loading.value = false
      
      // 保存到 LocalStorage
      saveEvaluations()
      
      showSuccess.value = true
      successMessage.value = '信用评估完成！数据已保存 ✅'
      handleReset()
    }
  })
}

const handleReset = () => {
  if (!formRef.value) return
  formRef.value.resetFields()
}

// 组件挂载时加载数据
onMounted(() => {
  loadEvaluations()
})

// 编辑对话框
const editDialogVisible = ref(false)
const editFormData = reactive({
  id: null,
  customerId: null,
  evalDate: '',
  financialScore: 80,
  paymentScore: 80,
  cooperationScore: 80,
  reputationScore: 80,
  stabilityScore: 80,
  comment: ''
})

// 编辑评估记录
const handleEdit = (row) => {
  editFormData.id = row.id
  editFormData.customerId = row.customerId
  editFormData.evalDate = row.evalDate
  editFormData.financialScore = row.financialScore || 80
  editFormData.paymentScore = row.paymentScore || 80
  editFormData.cooperationScore = row.cooperationScore || 80
  editFormData.reputationScore = row.reputationScore || 80
  editFormData.stabilityScore = row.stabilityScore || 80
  editFormData.comment = row.comment
  editDialogVisible.value = true
}

// 保存编辑
const handleSaveEdit = async () => {
  const index = evaluationRecords.value.findIndex(r => r.id === editFormData.id)
  if (index !== -1) {
    const customer = customerList.value.find(c => c.id === editFormData.customerId)
    // 计算总分和等级
    const scores = [
      editFormData.financialScore,
      editFormData.paymentScore,
      editFormData.cooperationScore,
      editFormData.reputationScore,
      editFormData.stabilityScore
    ]
    const totalScore = Math.round(scores.reduce((a, b) => a + b, 0) / scores.length)
    
    let creditLevel = 'B'
    if (totalScore >= 90) creditLevel = 'AAA'
    else if (totalScore >= 80) creditLevel = 'AA'
    else if (totalScore >= 70) creditLevel = 'A'
    else if (totalScore >= 60) creditLevel = 'BBB'
    else if (totalScore >= 50) creditLevel = 'BB'
    
    const baseLimit = { 'AAA': 1000000, 'AA': 500000, 'A': 200000, 'BBB': 100000, 'BB': 50000, 'B': 10000 }
    
    evaluationRecords.value[index] = {
      ...evaluationRecords.value[index],
      customerId: editFormData.customerId,
      customerName: customer?.customerName,
      evalDate: editFormData.evalDate,
      totalScore,
      creditLevel,
      creditLimit: baseLimit[creditLevel],
      comment: editFormData.comment
    }
    editDialogVisible.value = false
    showSuccess.value = true
    successMessage.value = '更新成功！'
  }
}

// 删除评估记录
const handleDelete = (row) => {
  evaluationRecords.value = evaluationRecords.value.filter(r => r.id !== row.id)
  // 保存到 LocalStorage（支持手动删除）
  saveEvaluations()
  
  showSuccess.value = true
  successMessage.value = '删除成功'
}

const getCreditLevelType = (level) => {
  const types = { 'AAA': 'success', 'AA': 'success', 'A': 'primary', 'BBB': 'warning', 'BB': 'warning', 'B': 'danger' }
  return types[level] || 'info'
}

const getScoreClass = (score) => {
  if (score >= 90) return 'score-excellent'
  if (score >= 80) return 'score-good'
  if (score >= 60) return 'score-medium'
  return 'score-poor'
}

// 监听页面关闭/刷新，自动保存
window.addEventListener('beforeunload', () => {
  saveEvaluations()
})
</script>

<style scoped>
.credit-evaluation {
  animation: fadeIn 0.3s ease-in;
}

@keyframes fadeIn {
  from { opacity: 0; }
  to { opacity: 1; }
}

.mb-4 { margin-bottom: 16px; }
.mt-4 { margin-top: 16px; }

.card-title {
  font-size: 16px;
  font-weight: 600;
  color: #303133;
}

.card-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
}

.score {
  font-weight: bold;
  font-size: 16px;
}

.score-excellent { color: #67C23A; }
.score-good { color: #409EFF; }
.score-medium { color: #E6A23C; }
.score-poor { color: #F56C6C; }

:deep(.el-card__header) {
  background: #f5f7fa;
  border-bottom: 1px solid #e4e7ed;
}

:deep(.el-divider__text) {
  font-weight: 600;
  color: #606266;
}

.pagination-container {
  display: flex;
  justify-content: flex-start;
  margin-top: 20px;
  padding: 20px 0;
}

:deep(.el-pagination) {
  white-space: nowrap;
}
</style>
