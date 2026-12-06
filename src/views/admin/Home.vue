<template>
  <div class="admin-home">
    <!-- 数据卡片 -->
    <div class="stat-cards">
      <div
        v-for="(item, index) in cardList"
        :key="index"
        class="stat-card"
        :style="{ background: item.bg }"
      >
        <div class="stat-icon">
          <el-icon :size="32"><component :is="item.icon" /></el-icon>
        </div>
        <div class="stat-info">
          <div class="stat-value">{{ item.value }}</div>
          <div class="stat-label">{{ item.label }}</div>
        </div>
      </div>
    </div>

    <!-- 图表区域 -->
    <div class="chart-row">
      <div class="chart-box card-box">
        <h3>宠物分类占比</h3>
        <div ref="pieChartRef" class="chart"></div>
      </div>
      <div class="chart-box card-box">
        <h3>领养申请状态</h3>
        <div ref="barChartRef" class="chart"></div>
      </div>
    </div>

    <div class="chart-row">
      <div class="chart-box card-box">
        <h3>近7天领养申请趋势</h3>
        <div ref="lineChartRef" class="chart"></div>
      </div>
      <div class="chart-box card-box">
        <h3>宠物领养状态</h3>
        <div ref="petPieRef" class="chart"></div>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, onMounted, onUnmounted, nextTick } from 'vue'
import * as echarts from 'echarts'
import { statsApi } from '@/api'
import { useIsMobile } from '@/composables/useIsMobile'

const { isMobile } = useIsMobile()
const pieChartRef = ref()
const barChartRef = ref()
const lineChartRef = ref()
const petPieRef = ref()
const cardList = ref([])
let charts = []

const initPieChart = (el, data, title) => {
  const chart = echarts.init(el)
  // 手机上容器太窄，外部标签会被裁掉，改为只显示图例 + 百分比
  const mobile = isMobile.value
  chart.setOption({
    tooltip: { trigger: 'item', formatter: '{b}: {c} ({d}%)' },
    legend: { bottom: 0, itemWidth: mobile ? 12 : 25, itemHeight: mobile ? 8 : 14, textStyle: { fontSize: mobile ? 11 : 12 } },
    color: ['#667eea', '#764ba2', '#f093fb', '#4facfe', '#43e97b'],
    series: [
      {
        type: 'pie',
        radius: mobile ? ['42%', '66%'] : ['40%', '65%'],
        center: ['50%', '45%'],
        data,
        label: mobile ? { show: false } : { formatter: '{b}\n{d}%' },
        labelLine: { show: !mobile },
        emphasis: { itemStyle: { shadowBlur: 10, shadowColor: 'rgba(0,0,0,0.2)' } },
      },
    ],
  })
  charts.push(chart)
}

const initBarChart = (el, data) => {
  const chart = echarts.init(el)
  chart.setOption({
    tooltip: { trigger: 'axis' },
    xAxis: { type: 'category', data: data.map((d) => d.name) },
    yAxis: { type: 'value', minInterval: 1 },
    series: [
      {
        type: 'bar',
        data: data.map((d) => d.value),
        itemStyle: {
          borderRadius: [6, 6, 0, 0],
          color: new echarts.graphic.LinearGradient(0, 0, 0, 1, [
            { offset: 0, color: '#667eea' },
            { offset: 1, color: '#764ba2' },
          ]),
        },
        barWidth: '40%',
      },
    ],
  })
  charts.push(chart)
}

const initLineChart = (el, trend) => {
  const chart = echarts.init(el)
  chart.setOption({
    tooltip: { trigger: 'axis' },
    xAxis: { type: 'category', data: trend.dates, boundaryGap: false },
    yAxis: { type: 'value', minInterval: 1 },
    series: [
      {
        type: 'line',
        data: trend.counts,
        smooth: true,
        areaStyle: {
          color: new echarts.graphic.LinearGradient(0, 0, 0, 1, [
            { offset: 0, color: 'rgba(102,126,234,0.4)' },
            { offset: 1, color: 'rgba(102,126,234,0.05)' },
          ]),
        },
        lineStyle: { color: '#667eea', width: 3 },
        itemStyle: { color: '#667eea' },
      },
    ],
  })
  charts.push(chart)
}

onMounted(async () => {
  const res = await statsApi.admin()
  const data = res.data
  const cards = data.cards

  cardList.value = [
    {
      label: '注册用户',
      value: cards.userCount,
      icon: 'User',
      bg: 'linear-gradient(135deg, #667eea, #764ba2)',
    },
    {
      label: '宠物总数',
      value: cards.petCount,
      icon: 'Chicken',
      bg: 'linear-gradient(135deg, #f093fb, #f5576c)',
    },
    {
      label: '领养申请',
      value: cards.adoptionCount,
      icon: 'Document',
      bg: 'linear-gradient(135deg, #4facfe, #00f2fe)',
    },
    {
      label: '待审核',
      value: cards.pendingAdoption,
      icon: 'Clock',
      bg: 'linear-gradient(135deg, #43e97b, #38f9d7)',
    },
    {
      label: '资讯数量',
      value: cards.newsCount,
      icon: 'Notebook',
      bg: 'linear-gradient(135deg, #fa709a, #fee140)',
    },
    {
      label: '评论数量',
      value: cards.commentCount,
      icon: 'ChatDotRound',
      bg: 'linear-gradient(135deg, #a18cd1, #fbc2eb)',
    },
  ]

  await nextTick()
  initPieChart(pieChartRef.value, data.categoryStats)
  initBarChart(barChartRef.value, data.adoptionStatusStats)
  initLineChart(lineChartRef.value, data.adoptionTrend)
  initPieChart(petPieRef.value, data.petStatusStats)

  window.addEventListener('resize', handleResize)
})

const handleResize = () => charts.forEach((c) => c.resize())

onUnmounted(() => {
  window.removeEventListener('resize', handleResize)
  charts.forEach((c) => c.dispose())
})
</script>

<style scoped>
.stat-cards {
  display: grid;
  grid-template-columns: repeat(6, 1fr);
  gap: 16px;
  margin-bottom: 20px;
}

.stat-card {
  border-radius: 12px;
  padding: 20px;
  color: #fff;
  display: flex;
  align-items: center;
  gap: 16px;
}

.stat-value {
  font-size: 28px;
  font-weight: 700;
}

.stat-label {
  font-size: 14px;
  opacity: 0.9;
}

.chart-row {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 20px;
  margin-bottom: 20px;
}

.chart-box h3 {
  margin-bottom: 12px;
  font-size: 16px;
}

.chart {
  height: 320px;
}

/* ============ 移动端（手机）适配 ============ */
@media (max-width: 768px) {
  .stat-cards {
    grid-template-columns: repeat(2, minmax(0, 1fr));
    gap: 10px;
    margin-bottom: 12px;
  }

  .stat-card {
    padding: 12px;
    gap: 10px;
    border-radius: 10px;
  }

  .stat-card :deep(.el-icon) {
    font-size: 22px !important;
  }

  .stat-value {
    font-size: 20px;
    line-height: 1.2;
  }

  .stat-label {
    font-size: 12px;
    white-space: nowrap;
  }

  .chart-row {
    grid-template-columns: minmax(0, 1fr);
    gap: 12px;
    margin-bottom: 12px;
  }

  .chart-box h3 {
    font-size: 14px;
    margin-bottom: 4px;
  }

  .chart {
    height: 240px;
  }
}
</style>
