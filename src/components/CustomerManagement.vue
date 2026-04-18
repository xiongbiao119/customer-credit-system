<template>
  <div class="customer-management">
    <!-- 提示信息 -->
    <el-alert
      v-if="showError"
      :title="errorMessage"
      type="error"
      show-icon
      closable
      @close="showError = false"
      class="mb-4"
    />

    <el-alert
      v-if="showSuccess"
      :title="successMessage"
      type="success"
      show-icon
      closable
      @close="showSuccess = false"
      class="mb-4"
    />

    <!-- 客户信息管理表单 -->
    <el-card class="form-card">
      <template #header>
        <div class="card-header">
          <span class="title">客户信息管理</span>
        </div>
      </template>

      <el-form
        ref="formRef"
        :model="formData"
        :rules="formRules"
        label-position="top"
        size="default"
      >
        <el-row :gutter="20">
          <el-col :span="8">
            <el-form-item label="客户名称 *" prop="customerName">
              <el-input
                v-model="formData.customerName"
                placeholder="请输入客户名称"
                clearable
              />
            </el-form-item>
          </el-col>
          <el-col :span="8">
            <el-form-item label="统一社会信用代码" prop="creditCode">
              <el-input
                v-model="formData.creditCode"
                placeholder="18 位信用代码"
                maxlength="18"
                clearable
              />
            </el-form-item>
          </el-col>
          <el-col :span="8">
            <el-form-item label="法定代表人" prop="legalPerson">
              <el-input
                v-model="formData.legalPerson"
                placeholder="法人姓名"
                clearable
              />
            </el-form-item>
          </el-col>
          <el-col :span="8">
            <el-form-item label="注册资本 (万元)" prop="registeredCapital">
              <el-input-number
                v-model="formData.registeredCapital"
                :min="0"
                :precision="2"
                :step="0.01"
                placeholder="0.00"
                style="width: 100%"
              />
            </el-form-item>
          </el-col>
          <el-col :span="8">
            <el-form-item label="成立日期" prop="establishDate">
              <el-date-picker
                v-model="formData.establishDate"
                type="date"
                placeholder="年 / 月/日"
                style="width: 100%"
                format="YYYY/MM/DD"
                value-format="YYYY-MM-DD"
              />
            </el-form-item>
          </el-col>
          <el-col :span="8">
            <el-form-item label="联系电话" prop="contactPhone">
              <el-input
                v-model="formData.contactPhone"
                placeholder="手机号码"
                maxlength="11"
                clearable
              />
            </el-form-item>
          </el-col>
          <el-col :span="8">
            <el-form-item label="联系人" prop="contactPerson">
              <el-input
                v-model="formData.contactPerson"
                placeholder="联系人姓名"
                clearable
              />
            </el-form-item>
          </el-col>
          <el-col :span="8">
            <el-form-item label="所属行业" prop="industry">
              <el-input
                v-model="formData.industry"
                placeholder="如：汽车零部件"
                clearable
              />
            </el-form-item>
          </el-col>
          <el-col :span="8">
            <el-form-item label="省份" prop="province">
              <el-input
                v-model="formData.province"
                placeholder="如：浙江"
                clearable
              />
            </el-form-item>
          </el-col>
          <el-col :span="8">
            <el-form-item label="城市" prop="city">
              <el-input
                v-model="formData.city"
                placeholder="如：金华"
                clearable
              />
            </el-form-item>
          </el-col>
        </el-row>

        <!-- 操作按钮 -->
        <el-form-item class="button-group">
          <el-button type="primary" @click="handleAddCustomer" :loading="loading">
            <el-icon><Plus /></el-icon>
            添加客户
          </el-button>
          <el-button type="success" @click="handleRefresh">
            <el-icon><Refresh /></el-icon>
            刷新列表
          </el-button>
          <el-button @click="handleReset">
            <el-icon><RefreshLeft /></el-icon>
            重置表单
          </el-button>
        </el-form-item>
      </el-form>
    </el-card>

    <!-- 客户列表 -->
    <el-card class="table-card mt-4">
      <template #header>
        <div class="card-header">
          <span class="title">客户列表</span>
          <el-input
            v-model="searchKeyword"
            placeholder="搜索客户名称..."
            style="width: 250px"
            clearable
            prefix-icon="Search"
          />
        </div>
      </template>

      <el-table
        :data="filteredCustomerList"
        stripe
        border
        style="width: 100%"
        v-loading="tableLoading"
      >
        <el-table-column prop="id" label="ID" width="80" />
        <el-table-column prop="customerName" label="客户名称" min-width="150" />
        <el-table-column prop="creditCode" label="信用代码" width="180" />
        <el-table-column prop="legalPerson" label="法人" width="100" />
        <el-table-column prop="registeredCapital" label="注册资本 (万元)" width="120" />
        <el-table-column prop="contactPhone" label="联系电话" width="120" />
        <el-table-column prop="industry" label="行业" width="120" />
        <el-table-column prop="city" label="城市" width="100" />
        <el-table-column label="操作" width="200" fixed="right">
          <template #default="scope">
            <el-button
              type="primary"
              size="small"
              @click="handleEdit(scope.row)"
            >
              编辑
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
        :total="customerList.length"
        class="mt-4"
      />
    </el-card>

    <!-- 编辑对话框 -->
    <el-dialog
      v-model="editDialogVisible"
      title="编辑客户信息"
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
            <el-form-item label="客户名称 *" prop="customerName">
              <el-input v-model="editFormData.customerName" />
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="信用代码" prop="creditCode">
              <el-input v-model="editFormData.creditCode" />
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="法人" prop="legalPerson">
              <el-input v-model="editFormData.legalPerson" />
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="注册资本" prop="registeredCapital">
              <el-input-number
                v-model="editFormData.registeredCapital"
                :min="0"
                :precision="2"
                style="width: 100%"
              />
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="联系电话" prop="contactPhone">
              <el-input v-model="editFormData.contactPhone" />
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="城市" prop="city">
              <el-input v-model="editFormData.city" />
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
import { ElMessage, ElMessageBox } from 'element-plus'
import { saveToStorage, loadFromStorage, STORAGE_KEYS } from '../utils/storage'

// 表单引用
const formRef = ref(null)
const editFormRef = ref(null)

// 加载状态
const loading = ref(false)
const tableLoading = ref(false)

// 错误/成功提示
const showError = ref(false)
const errorMessage = ref('')
const showSuccess = ref(false)
const successMessage = ref('')

// 表单数据
const formData = reactive({
  customerName: '',
  creditCode: '',
  legalPerson: '',
  registeredCapital: 0,
  establishDate: '',
  contactPhone: '',
  contactPerson: '',
  industry: '',
  province: '',
  city: ''
})

// 表单验证规则
const formRules = {
  customerName: [
    { required: true, message: '请输入客户名称', trigger: 'blur' },
    { min: 2, max: 100, message: '长度在 2 到 100 个字符', trigger: 'blur' }
  ],
  creditCode: [
    {
      pattern: /^[0-9A-HJ-NPQRTUWXY]{2}\d{6}[0-9A-HJ-NPQRTUWXY]{10}$/,
      message: '请输入正确的 18 位统一社会信用代码',
      trigger: 'blur'
    }
  ],
  contactPhone: [
    {
      pattern: /^1[3-9]\d{9}$/,
      message: '请输入正确的手机号码',
      trigger: 'blur'
    }
  ]
}

// 客户列表数据
const customerList = ref([])

// 从 LocalStorage 加载数据
const loadCustomers = () => {
  const savedData = loadFromStorage(STORAGE_KEYS.CUSTOMERS)
  if (savedData && savedData.length > 0) {
    customerList.value = savedData
    console.log(`✅ 已加载 ${savedData.length} 个客户数据`)
  } else {
    // 如果没有保存的数据，使用默认示例数据
    customerList.value = [
      {
        id: 1,
        customerName: '浙江科技有限公司',
        creditCode: '91330000MA28ABCD12',
        legalPerson: '张三',
        registeredCapital: 1000,
        contactPhone: '13800138000',
        industry: '科技',
        city: '杭州'
      },
      {
        id: 2,
        customerName: '上海贸易公司',
        creditCode: '91310000MA1K3EFG34',
        legalPerson: '李四',
        registeredCapital: 500,
        contactPhone: '13900139000',
        industry: '贸易',
        city: '上海'
      }
    ]
    saveToStorage(STORAGE_KEYS.CUSTOMERS, customerList.value)
  }
}

// 保存到 LocalStorage
const saveCustomers = () => {
  saveToStorage(STORAGE_KEYS.CUSTOMERS, customerList.value)
}

// 搜索和分页
const searchKeyword = ref('')
const currentPage = ref(1)
const pageSize = ref(10)

// 过滤后的客户列表
const filteredCustomerList = computed(() => {
  if (!searchKeyword.value) {
    return customerList.value
  }
  return customerList.value.filter(customer =>
    customer.customerName.toLowerCase().includes(searchKeyword.value.toLowerCase())
  )
})

// 编辑对话框
const editDialogVisible = ref(false)
const editFormData = reactive({
  id: null,
  customerName: '',
  creditCode: '',
  legalPerson: '',
  registeredCapital: 0,
  contactPhone: '',
  city: ''
})

// 添加客户
const handleAddCustomer = async () => {
  if (!formRef.value) return

  await formRef.value.validate(async (valid) => {
    if (valid) {
      loading.value = true
      // 模拟 API 调用
      await new Promise(resolve => setTimeout(resolve, 500))

      // 生成新 ID（取最大 ID + 1）
      const maxId = customerList.value.reduce((max, c) => Math.max(max, c.id), 0)
      const newCustomer = {
        id: maxId + 1,
        ...formData
      }
      customerList.value.push(newCustomer)
      
      // 保存到 LocalStorage
      saveCustomers()

      loading.value = false
      showSuccess.value = true
      successMessage.value = '客户添加成功！数据已保存到本地存储 ✅'
      handleReset()
    } else {
      showError.value = true
      errorMessage.value = '请完善必填信息'
      return false
    }
  })
}

// 刷新列表
const handleRefresh = () => {
  tableLoading.value = true
  setTimeout(() => {
    tableLoading.value = false
    showSuccess.value = true
    successMessage.value = '列表已刷新'
  }, 500)
}

// 重置表单
const handleReset = () => {
  if (!formRef.value) return
  formRef.value.resetFields()
  formData.customerName = ''
  formData.creditCode = ''
  formData.legalPerson = ''
  formData.registeredCapital = 0
  formData.establishDate = ''
  formData.contactPhone = ''
  formData.contactPerson = ''
  formData.industry = ''
  formData.province = ''
  formData.city = ''
}

// 组件挂载时加载数据
onMounted(() => {
  loadCustomers()
})

// 编辑客户
const handleEdit = (row) => {
  editFormData.id = row.id
  editFormData.customerName = row.customerName
  editFormData.creditCode = row.creditCode
  editFormData.legalPerson = row.legalPerson
  editFormData.registeredCapital = row.registeredCapital
  editFormData.contactPhone = row.contactPhone
  editFormData.city = row.city
  editDialogVisible.value = true
}

// 保存编辑
const handleSaveEdit = async () => {
  if (!editFormRef.value) return

  await editFormRef.value.validate(async (valid) => {
    if (valid) {
      const index = customerList.value.findIndex(c => c.id === editFormData.id)
      if (index !== -1) {
        customerList.value[index] = {
          ...customerList.value[index],
          ...editFormData
        }
        // 保存到 LocalStorage
        saveCustomers()
        
        editDialogVisible.value = false
        showSuccess.value = true
        successMessage.value = '客户信息更新成功！数据已保存 ✅'
      }
    }
  })
}

// 删除客户
const handleDelete = (row) => {
  ElMessageBox.confirm(
    `确定要删除客户 "${row.customerName}" 吗？`,
    '警告',
    {
      confirmButtonText: '确定',
      cancelButtonText: '取消',
      type: 'warning'
    }
  ).then(() => {
    customerList.value = customerList.value.filter(c => c.id !== row.id)
    // 保存到 LocalStorage
    saveCustomers()
    
    showSuccess.value = true
    successMessage.value = '删除成功'
  }).catch(() => {})
}
// 监听页面关闭/刷新，自动保存
window.addEventListener('beforeunload', () => {
  saveCustomers()
})
</script>

<style scoped>
.customer-management {
  animation: fadeIn 0.3s ease-in;
}

@keyframes fadeIn {
  from { opacity: 0; transform: translateY(10px); }
  to { opacity: 1; transform: translateY(0); }
}

.mb-4 {
  margin-bottom: 16px;
}

.mt-4 {
  margin-top: 16px;
}

.form-card, .table-card {
  border-radius: 8px;
}

.card-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
}

.card-header .title {
  font-size: 16px;
  font-weight: 600;
  color: #303133;
}

.button-group {
  margin-top: 20px;
  margin-bottom: 0;
}

.button-group .el-button {
  margin-right: 10px;
}

:deep(.el-form-item__label) {
  font-weight: 500;
  color: #606266;
}

:deep(.el-card__header) {
  background: #f5f7fa;
  border-bottom: 1px solid #e4e7ed;
}
</style>
