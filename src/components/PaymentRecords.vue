<template>
  <div class="payment-records">
    <el-alert
      v-if="showSuccess"
      :title="successMessage"
      type="success"
      show-icon
      closable
      @close="showSuccess = false"
      class="mb-4"
    />

    <!-- 回款登记表单 -->
    <el-card class="form-card">
      <template #header>
        <span class="card-title">回款登记</span>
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
            <el-form-item label="回款金额 *" prop="amount">
              <el-input-number
                v-model="formData.amount"
                :min="0"
                :precision="2"
                :step="100"
                placeholder="0.00"
                style="width: 100%"
              />
            </el-form-item>
          </el-col>
          <el-col :span="8">
            <el-form-item label="回款日期 *" prop="paymentDate">
              <el-date-picker
                v-model="formData.paymentDate"
                type="date"
                placeholder="选择日期"
                style="width: 100%"
                value-format="YYYY-MM-DD"
              />
            </el-form-item>
          </el-col>
          <el-col :span="8">
            <el-form-item label="付款方式" prop="paymentMethod">
              <el-select v-model="formData.paymentMethod" placeholder="请选择" style="width: 100%">
                <el-option label="银行转账" value="transfer" />
                <el-option label="支票" value="check" />
                <el-option label="现金" value="cash" />
                <el-option label="承兑汇票" value="bill" />
              </el-select>
            </el-form-item>
          </el-col>
          <el-col :span="8">
            <el-form-item label="备注" prop="remark">
              <el-input v-model="formData.remark" placeholder="备注信息" />
            </el-form-item>
          </el-col>
        </el-row>

        <el-form-item>
          <el-button type="primary" @click="handleAddPayment" :loading="loading">
            <el-icon><DocumentAdd /></el-icon>
            登记回款
          </el-button>
          <el-button @click="handleReset">
            <el-icon><RefreshLeft /></el-icon>
            重置
          </el-button>
        </el-form-item>
      </el-form>
    </el-card>

    <!-- 回款记录列表 -->
    <el-card class="table-card mt-4">
      <template #header>
        <div class="card-header">
          <span class="card-title">回款记录</span>
          <el-input
            v-model="searchKeyword"
            placeholder="搜索客户名称..."
            style="width: 250px"
            clearable
          />
        </div>
      </template>

      <el-table :data="filteredRecords" stripe border>
        <el-table-column prop="id" label="ID" width="80" />
        <el-table-column prop="customerName" label="客户名称" min-width="150" />
        <el-table-column prop="amount" label="金额 (元)" width="120">
          <template #default="scope">
            <span class="amount">¥{{ scope.row.amount.toLocaleString() }}</span>
          </template>
        </el-table-column>
        <el-table-column prop="paymentDate" label="回款日期" width="120" />
        <el-table-column prop="paymentMethod" label="付款方式" width="100">
          <template #default="scope">
            <el-tag :type="getMethodTagType(scope.row.paymentMethod)">
              {{ getMethodLabel(scope.row.paymentMethod) }}
            </el-tag>
          </template>
        </el-table-column>
        <el-table-column prop="remark" label="备注" min-width="150" />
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
      title="编辑回款记录"
      width="600px"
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
            <el-form-item label="回款金额 *" prop="amount">
              <el-input-number
                v-model="editFormData.amount"
                :min="0"
                :precision="2"
                style="width: 100%"
              />
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="回款日期 *" prop="paymentDate">
              <el-date-picker
                v-model="editFormData.paymentDate"
                type="date"
                placeholder="选择日期"
                style="width: 100%"
                value-format="YYYY-MM-DD"
              />
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="付款方式" prop="paymentMethod">
              <el-select v-model="editFormData.paymentMethod" placeholder="请选择" style="width: 100%">
                <el-option label="银行转账" value="transfer" />
                <el-option label="支票" value="check" />
                <el-option label="现金" value="cash" />
                <el-option label="承兑汇票" value="bill" />
              </el-select>
            </el-form-item>
          </el-col>
          <el-col :span="24">
            <el-form-item label="备注" prop="remark">
              <el-input
                v-model="editFormData.remark"
                type="textarea"
                :rows="2"
                placeholder="备注信息"
              />
            </el-form-item>
          </el-col>
        </el-row>
      </el-form>
      <template #footer>
        <el-button @click="editDialogVisible = false">取消</el-button>
        <el-button type="primary" @click="handleSaveEdit">保存</el-button>
      </template>
    </el-dialog>
  </div>
</template>

<script setup>
import { ref, reactive, computed, onMounted } from 'vue'
import { saveToStorage, loadFromStorage, STORAGE_KEYS } from '../utils/storage'

const formRef = ref(null)
const editFormRef = ref(null)
const loading = ref(false)
const showSuccess = ref(false)
const successMessage = ref('')

const formData = reactive({
  customerId: null,
  amount: 0,
  paymentDate: '',
  paymentMethod: '',
  remark: ''
})

const formRules = {
  customerId: [{ required: true, message: '请选择客户', trigger: 'change' }],
  amount: [{ required: true, message: '请输入金额', trigger: 'blur' }],
  paymentDate: [{ required: true, message: '请选择日期', trigger: 'change' }]
}

const customerList = ref([
  { id: 1, customerName: '浙江科技有限公司' },
  { id: 2, customerName: '上海贸易公司' }
])

const paymentRecords = ref([])

// 加载回款数据
const loadPayments = () => {
  const savedData = loadFromStorage(STORAGE_KEYS.PAYMENTS)
  if (savedData && savedData.length > 0) {
    paymentRecords.value = savedData
    console.log(`✅ 已加载 ${savedData.length} 条回款记录`)
  } else {
    // 默认示例数据
    paymentRecords.value = [
      {
        id: 1,
        customerId: 1,
        customerName: '浙江科技有限公司',
        amount: 50000,
        paymentDate: '2026-04-15',
        paymentMethod: 'transfer',
        remark: '第一季度货款'
      }
    ]
    saveToStorage(STORAGE_KEYS.PAYMENTS, paymentRecords.value)
  }
}

// 保存回款数据
const savePayments = () => {
  saveToStorage(STORAGE_KEYS.PAYMENTS, paymentRecords.value)
}

const searchKeyword = ref('')
const currentPage = ref(1)
const pageSize = ref(10)

// 过滤后的记录
const filteredRecords = computed(() => {
  const filtered = searchKeyword.value
    ? paymentRecords.value.filter(r =>
        r.customerName.toLowerCase().includes(searchKeyword.value.toLowerCase())
      )
    : paymentRecords.value
  
  // 分页
  const start = (currentPage.value - 1) * pageSize.value
  const end = start + pageSize.value
  return filtered.slice(start, end)
})

// 总记录数
const totalRecords = computed(() => {
  return searchKeyword.value
    ? paymentRecords.value.filter(r =>
        r.customerName.toLowerCase().includes(searchKeyword.value.toLowerCase())
      ).length
    : paymentRecords.value.length
})

// 页码变化时重新加载数据
const handlePageChange = () => {
  const tableCard = document.querySelector('.table-card')
  if (tableCard) {
    tableCard.scrollIntoView({ behavior: 'smooth', block: 'start' })
  }
}

const handleAddPayment = async () => {
  if (!formRef.value) return
  await formRef.value.validate(async (valid) => {
    if (valid) {
      loading.value = true
      await new Promise(resolve => setTimeout(resolve, 500))
      
      const customer = customerList.value.find(c => c.id === formData.customerId)
      const maxId = paymentRecords.value.reduce((max, r) => Math.max(max, r.id), 0)
      paymentRecords.value.push({
        id: maxId + 1,
        customerId: formData.customerId,
        customerName: customer?.customerName,
        amount: formData.amount,
        paymentDate: formData.paymentDate,
        paymentMethod: formData.paymentMethod,
        remark: formData.remark
      })
      
      // 保存到 LocalStorage
      savePayments()
      
      loading.value = false
      showSuccess.value = true
      successMessage.value = '回款登记成功！数据已保存 ✅'
      handleReset()
    }
  })
}

const handleReset = () => {
  if (!formRef.value) return
  formRef.value.resetFields()
}

// 编辑对话框
const editDialogVisible = ref(false)
const editFormData = reactive({
  id: null,
  customerId: null,
  amount: 0,
  paymentDate: '',
  paymentMethod: '',
  remark: ''
})

// 编辑回款记录
const handleEdit = (row) => {
  editFormData.id = row.id
  editFormData.customerId = row.customerId
  editFormData.amount = row.amount
  editFormData.paymentDate = row.paymentDate
  editFormData.paymentMethod = row.paymentMethod
  editFormData.remark = row.remark
  editDialogVisible.value = true
}

// 保存编辑
const handleSaveEdit = async () => {
  const index = paymentRecords.value.findIndex(r => r.id === editFormData.id)
  if (index !== -1) {
    const customer = customerList.value.find(c => c.id === editFormData.customerId)
    paymentRecords.value[index] = {
      ...paymentRecords.value[index],
      customerId: editFormData.customerId,
      customerName: customer?.customerName,
      amount: editFormData.amount,
      paymentDate: editFormData.paymentDate,
      paymentMethod: editFormData.paymentMethod,
      remark: editFormData.remark
    }
    // 保存到 LocalStorage
    savePayments()
    
    editDialogVisible.value = false
    showSuccess.value = true
    successMessage.value = '更新成功！数据已保存 ✅'
  }
}

// 删除回款记录
const handleDelete = (row) => {
  paymentRecords.value = paymentRecords.value.filter(r => r.id !== row.id)
  // 保存到 LocalStorage
  savePayments()
  
  showSuccess.value = true
  successMessage.value = '删除成功'
}

const getMethodTagType = (method) => {
  const types = { transfer: 'primary', check: 'success', cash: 'warning', bill: 'info' }
  return types[method] || 'info'
}

const getMethodLabel = (method) => {
  const labels = { transfer: '银行转账', check: '支票', cash: '现金', bill: '承兑汇票' }
  return labels[method] || method
}

// 组件挂载时加载数据
onMounted(() => {
  loadPayments()
})

// 监听页面关闭/刷新，自动保存
window.addEventListener('beforeunload', () => {
  savePayments()
})
</script>

<style scoped>
.payment-records {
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

.amount {
  color: #67C23A;
  font-weight: 600;
}

:deep(.el-card__header) {
  background: #f5f7fa;
  border-bottom: 1px solid #e4e7ed;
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
