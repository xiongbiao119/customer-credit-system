<template>
  <div class="delivery-records">
    <el-alert
      v-if="showSuccess"
      :title="successMessage"
      type="success"
      show-icon
      closable
      @close="showSuccess = false"
      class="mb-4"
    />

    <!-- 发货登记表单 -->
    <el-card class="form-card">
      <template #header>
        <span class="card-title">发货登记</span>
      </template>

      <el-form
        ref="formRef"
        :model="formData"
        :rules="formRules"
        label-position="top"
      >
        <el-row :gutter="20">
          <el-col :span="8">
            <el-form-item label="发货单号">
              <el-input
                :value="previewDeliveryNo"
                disabled
                placeholder="自动生成"
                style="background: #f5f7fa; font-weight: bold; font-size: 14px"
              >
                <template #prefix>
                  <el-icon><Document /></el-icon>
                </template>
                <template #label>
                  <span style="color: #67C23A; font-weight: bold;">📦 发货单号（自动生成）</span>
                </template>
              </el-input>
            </el-form-item>
          </el-col>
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
            <el-form-item label="订单编号 *" prop="orderNo">
              <el-input v-model="formData.orderNo" placeholder="请输入订单编号" />
            </el-form-item>
          </el-col>
        </el-row>
        <el-row :gutter="20">
          <el-col :span="8">
            <el-form-item label="发货日期 *" prop="deliveryDate">
              <el-date-picker
                v-model="formData.deliveryDate"
                type="date"
                placeholder="选择日期"
                style="width: 100%"
                value-format="YYYY-MM-DD"
              />
            </el-form-item>
          </el-col>
          <el-col :span="8">
            <el-form-item label="产品名称 *" prop="productName">
              <el-input v-model="formData.productName" placeholder="产品名称" />
            </el-form-item>
          </el-col>
          <el-col :span="8">
            <el-form-item label="数量 *" prop="quantity">
              <el-input-number
                v-model="formData.quantity"
                :min="1"
                placeholder="数量"
                style="width: 100%"
              />
            </el-form-item>
          </el-col>
          <el-col :span="8">
            <el-form-item label="金额 (元)" prop="amount">
              <el-input-number
                v-model="formData.amount"
                :min="0"
                :precision="2"
                style="width: 100%"
              />
            </el-form-item>
          </el-col>
          <el-col :span="8">
            <el-form-item label="物流单号" prop="trackingNo">
              <el-input v-model="formData.trackingNo" placeholder="物流单号" />
            </el-form-item>
          </el-col>
          <el-col :span="8">
            <el-form-item label="收货地址" prop="address">
              <el-input v-model="formData.address" placeholder="收货地址" />
            </el-form-item>
          </el-col>
          <el-col :span="8">
            <el-form-item label="备注" prop="remark">
              <el-input v-model="formData.remark" placeholder="备注" />
            </el-form-item>
          </el-col>
        </el-row>

        <el-form-item>
          <el-button type="primary" @click="handleAddDelivery" :loading="loading">
            <el-icon><Box /></el-icon>
            登记发货
          </el-button>
          <el-button @click="handleReset">
            <el-icon><RefreshLeft /></el-icon>
            重置
          </el-button>
        </el-form-item>
      </el-form>
    </el-card>

    <!-- 发货记录列表 -->
    <el-card class="table-card mt-4">
      <template #header>
        <div class="card-header">
          <span class="card-title">发货记录</span>
          <el-input
            v-model="searchKeyword"
            placeholder="搜索客户或订单..."
            style="width: 250px"
            clearable
          />
        </div>
      </template>

      <el-table :data="filteredRecords" stripe border>
        <el-table-column prop="id" label="ID" width="60" />
        <el-table-column prop="deliveryNo" label="发货单号" width="160" fixed>
          <template #default="scope">
            <el-tag type="info" size="small" style="font-weight: bold; font-size: 13px">
              {{ scope.row.deliveryNo }}
            </el-tag>
          </template>
        </el-table-column>
        <el-table-column prop="customerName" label="客户名称" min-width="150" />
        <el-table-column prop="orderNo" label="订单编号" width="140" />
        <el-table-column prop="productName" label="产品" width="120" />
        <el-table-column prop="quantity" label="数量" width="80" />
        <el-table-column prop="amount" label="金额" width="100">
          <template #default="scope">
            ¥{{ scope.row.amount?.toLocaleString() }}
          </template>
        </el-table-column>
        <el-table-column prop="deliveryDate" label="发货日期" width="110" />
        <el-table-column prop="trackingNo" label="物流单号" width="140" />
        <el-table-column prop="status" label="状态" width="90">
          <template #default="scope">
            <el-tag :type="getStatusTagType(scope.row.status)">
              {{ scope.row.status }}
            </el-tag>
          </template>
        </el-table-column>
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
      title="编辑发货记录"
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
            <el-form-item label="订单编号 *" prop="orderNo">
              <el-input v-model="editFormData.orderNo" />
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="发货单号">
              <el-input v-model="editFormData.deliveryNo" disabled style="background: #f5f7fa" />
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="发货日期 *" prop="deliveryDate">
              <el-date-picker
                v-model="editFormData.deliveryDate"
                type="date"
                style="width: 100%"
                value-format="YYYY-MM-DD"
              />
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="产品名称 *" prop="productName">
              <el-input v-model="editFormData.productName" />
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="数量 *" prop="quantity">
              <el-input-number
                v-model="editFormData.quantity"
                :min="1"
                style="width: 100%"
              />
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="金额" prop="amount">
              <el-input-number
                v-model="editFormData.amount"
                :min="0"
                :precision="2"
                style="width: 100%"
              />
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="物流单号" prop="trackingNo">
              <el-input v-model="editFormData.trackingNo" />
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="收货地址" prop="address">
              <el-input v-model="editFormData.address" />
            </el-form-item>
          </el-col>
          <el-col :span="24">
            <el-form-item label="备注" prop="remark">
              <el-input
                v-model="editFormData.remark"
                type="textarea"
                :rows="2"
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
  orderNo: '',
  deliveryDate: '',
  productName: '',
  quantity: 1,
  amount: 0,
  trackingNo: '',
  address: '',
  remark: ''
})

const formRules = {
  customerId: [{ required: true, message: '请选择客户', trigger: 'change' }],
  orderNo: [{ required: true, message: '请输入订单编号', trigger: 'blur' }],
  deliveryDate: [{ required: true, message: '请选择日期', trigger: 'change' }],
  productName: [{ required: true, message: '请输入产品名称', trigger: 'blur' }],
  quantity: [{ required: true, message: '请输入数量', trigger: 'blur' }]
}

const customerList = ref([])
const deliveryRecords = ref([])

// 加载客户数据
const loadCustomers = () => {
  const savedData = loadFromStorage(STORAGE_KEYS.CUSTOMERS)
  if (savedData && savedData.length > 0) {
    customerList.value = savedData
  }
}

// 加载发货数据
const loadDeliveries = () => {
  const savedData = loadFromStorage(STORAGE_KEYS.DELIVERIES)
  if (savedData && savedData.length > 0) {
    deliveryRecords.value = savedData
    console.log(`✅ 已加载 ${savedData.length} 条发货记录`)
  } else {
    // 默认示例数据
    deliveryRecords.value = [
      {
        id: 1,
        customerId: 1,
        customerName: '浙江科技有限公司',
        deliveryNo: '202604180001',
        orderNo: '20260418001',
        productName: '零部件 A',
        quantity: 100,
        amount: 50000,
        deliveryDate: '2026-04-18',
        trackingNo: 'SF1234567890',
        status: '已发货'
      }
    ]
    saveToStorage(STORAGE_KEYS.DELIVERIES, deliveryRecords.value)
  }
}

// 保存发货数据
const saveDeliveries = () => {
  saveToStorage(STORAGE_KEYS.DELIVERIES, deliveryRecords.value)
}

// 生成发货单号：年月日 +4 位序号
const generateDeliveryNo = () => {
  const today = new Date()
  const dateStr = today.toISOString().slice(0, 10).replace(/-/g, '') // 格式：20260418
  
  // 获取今天的发货记录
  const todayDeliveries = deliveryRecords.value.filter(d => {
    if (!d.deliveryDate) return false
    const dDate = d.deliveryDate.replace(/-/g, '')
    return dDate === dateStr
  })
  
  // 计算下一个序号
  const nextSeq = todayDeliveries.length + 1
  const seqStr = String(nextSeq).padStart(4, '0') // 格式：0001, 0002...
  
  return dateStr + seqStr // 如：202604180001
}

// 预览下一个发货单号
const previewDeliveryNo = computed(() => {
  return generateDeliveryNo()
})

const searchKeyword = ref('')
const currentPage = ref(1)
const pageSize = ref(10)

// 过滤后的记录
const filteredRecords = computed(() => {
  if (!searchKeyword.value) return deliveryRecords.value
  const filtered = deliveryRecords.value.filter(r =>
    r.customerName.toLowerCase().includes(searchKeyword.value.toLowerCase()) ||
    r.orderNo.toLowerCase().includes(searchKeyword.value.toLowerCase()) ||
    r.deliveryNo.toLowerCase().includes(searchKeyword.value.toLowerCase())
  )
  
  // 分页
  const start = (currentPage.value - 1) * pageSize.value
  const end = start + pageSize.value
  return filtered.slice(start, end)
})

// 总记录数
const totalRecords = computed(() => {
  return deliveryRecords.value.filter(r =>
    r.customerName.toLowerCase().includes(searchKeyword.value.toLowerCase()) ||
    r.orderNo.toLowerCase().includes(searchKeyword.value.toLowerCase()) ||
    r.deliveryNo.toLowerCase().includes(searchKeyword.value.toLowerCase())
  ).length
})

// 页码变化时重新加载数据
const handlePageChange = () => {
  // 滚动到表格顶部
  const tableCard = document.querySelector('.table-card')
  if (tableCard) {
    tableCard.scrollIntoView({ behavior: 'smooth', block: 'start' })
  }
}

const handleAddDelivery = async () => {
  if (!formRef.value) return
  await formRef.value.validate(async (valid) => {
    if (valid) {
      loading.value = true
      await new Promise(resolve => setTimeout(resolve, 500))
      
      const customer = customerList.value.find(c => c.id === formData.customerId)
      const maxId = deliveryRecords.value.reduce((max, r) => Math.max(max, r.id), 0)
      
      // 自动生成发货单号
      const deliveryNo = generateDeliveryNo()
      
      deliveryRecords.value.push({
        id: maxId + 1,
        customerId: formData.customerId,
        customerName: customer?.customerName,
        deliveryNo: deliveryNo, // 自动生成的单号
        orderNo: formData.orderNo,
        productName: formData.productName,
        quantity: formData.quantity,
        amount: formData.amount,
        deliveryDate: formData.deliveryDate,
        trackingNo: formData.trackingNo,
        address: formData.address,
        remark: formData.remark,
        status: '已发货'
      })
      
      // 保存到 LocalStorage
      saveDeliveries()
      
      loading.value = false
      showSuccess.value = true
      successMessage.value = `发货登记成功！单号：${deliveryNo} ✅`
      handleReset()
    }
  })
}

// 编辑对话框
const editDialogVisible = ref(false)
const editFormData = reactive({
  id: null,
  customerId: null,
  deliveryNo: '',
  orderNo: '',
  deliveryDate: '',
  productName: '',
  quantity: 1,
  amount: 0,
  trackingNo: '',
  address: '',
  remark: ''
})

// 编辑发货记录
const handleEdit = (row) => {
  editFormData.id = row.id
  editFormData.customerId = row.customerId
  editFormData.deliveryNo = row.deliveryNo
  editFormData.orderNo = row.orderNo
  editFormData.deliveryDate = row.deliveryDate
  editFormData.productName = row.productName
  editFormData.quantity = row.quantity
  editFormData.amount = row.amount
  editFormData.trackingNo = row.trackingNo
  editFormData.address = row.address
  editFormData.remark = row.remark
  editDialogVisible.value = true
}

// 保存编辑
const handleSaveEdit = async () => {
  const index = deliveryRecords.value.findIndex(r => r.id === editFormData.id)
  if (index !== -1) {
    const customer = customerList.value.find(c => c.id === editFormData.customerId)
    deliveryRecords.value[index] = {
      ...deliveryRecords.value[index],
      customerId: editFormData.customerId,
      customerName: customer?.customerName,
      deliveryNo: editFormData.deliveryNo, // 保持原单号
      orderNo: editFormData.orderNo,
      deliveryDate: editFormData.deliveryDate,
      productName: editFormData.productName,
      quantity: editFormData.quantity,
      amount: editFormData.amount,
      trackingNo: editFormData.trackingNo,
      address: editFormData.address,
      remark: editFormData.remark
    }
    // 保存到 LocalStorage
    saveDeliveries()
    
    editDialogVisible.value = false
    showSuccess.value = true
    successMessage.value = '更新成功！数据已保存 ✅'
  }
}

// 删除发货记录
const handleDelete = (row) => {
  deliveryRecords.value = deliveryRecords.value.filter(r => r.id !== row.id)
  // 保存到 LocalStorage
  saveDeliveries()
  
  showSuccess.value = true
  successMessage.value = '删除成功'
}

const handleReset = () => {
  if (!formRef.value) return
  formRef.value.resetFields()
}

const getStatusTagType = (status) => {
  const types = { '已发货': 'success', '运输中': 'primary', '已签收': 'info' }
  return types[status] || 'info'
}

// 组件挂载时加载数据
onMounted(() => {
  loadCustomers()
  loadDeliveries()
})

// 监听页面关闭/刷新，自动保存
window.addEventListener('beforeunload', () => {
  saveDeliveries()
})
</script>

<style scoped>
.delivery-records {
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
