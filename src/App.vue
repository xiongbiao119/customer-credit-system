<template>
  <div class="app-container">
    <!-- 顶部标题 -->
    <header class="app-header">
      <div class="logo">
        <el-icon :size="32"><Frog /></el-icon>
        <div class="title">
          <h1>客户信用评估系统</h1>
          <p>Customer Credit Evaluation System</p>
        </div>
      </div>
    </header>

    <!-- 导航栏 -->
    <nav class="app-nav">
      <el-menu
        mode="horizontal"
        :default-active="activeMenu"
        @select="handleMenuSelect"
        background-color="#6B5CE7"
        text-color="#fff"
        active-text-color="#fff"
      >
        <el-menu-item index="dashboard">
          <el-icon><DataLine /></el-icon>
          <span>仪表盘</span>
        </el-menu-item>
        <el-menu-item index="customer">
          <el-icon><User /></el-icon>
          <span>客户管理</span>
        </el-menu-item>
        <el-menu-item index="payment">
          <el-icon><Money /></el-icon>
          <span>回款记录</span>
        </el-menu-item>
        <el-menu-item index="delivery">
          <el-icon><Box /></el-icon>
          <span>发货记录</span>
        </el-menu-item>
        <el-menu-item index="credit">
          <el-icon><Star /></el-icon>
          <span>信用评估</span>
        </el-menu-item>
        <el-menu-item index="overview">
          <el-icon><DataAnalysis /></el-icon>
          <span>信用总览</span>
        </el-menu-item>
      </el-menu>
    </nav>

    <!-- 主内容区 -->
    <main class="app-main">
      <!-- 仪表盘 -->
      <Dashboard v-if="activeMenu === 'dashboard'" />
      <!-- 客户管理 -->
      <CustomerManagement v-if="activeMenu === 'customer'" />
      <!-- 回款记录 -->
      <PaymentRecords v-if="activeMenu === 'payment'" />
      <!-- 发货记录 -->
      <DeliveryRecords v-if="activeMenu === 'delivery'" />
      <!-- 信用评估 -->
      <CreditEvaluation v-if="activeMenu === 'credit'" />
      <!-- 信用总览 -->
      <CreditOverview v-if="activeMenu === 'overview'" />
    </main>
  </div>
</template>

<script setup>
import { ref } from 'vue'
import Dashboard from './components/Dashboard.vue'
import CustomerManagement from './components/CustomerManagement.vue'
import PaymentRecords from './components/PaymentRecords.vue'
import DeliveryRecords from './components/DeliveryRecords.vue'
import CreditEvaluation from './components/CreditEvaluation.vue'
import CreditOverview from './components/CreditOverview.vue'

const activeMenu = ref('customer')

const handleMenuSelect = (index) => {
  activeMenu.value = index
}
</script>

<style scoped>
.app-container {
  min-height: 100vh;
  background: #f5f7fa;
}

.app-header {
  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
  padding: 20px 40px;
  color: white;
}

.logo {
  display: flex;
  align-items: center;
  gap: 15px;
}

.title h1 {
  margin: 0;
  font-size: 24px;
  font-weight: 600;
}

.title p {
  margin: 5px 0 0 0;
  font-size: 12px;
  opacity: 0.9;
}

.app-nav {
  background: #6B5CE7;
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.1);
}

.app-nav :deep(.el-menu) {
  border: none !important;
}

.app-main {
  padding: 20px;
  max-width: 1400px;
  margin: 0 auto;
}
</style>
