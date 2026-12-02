<template>
  <div class="overview">
    <div class="page-intro">
      <div>
        <h2>平台总览</h2>
        <p>基于 AgentScope 构建的智能体平台，统一查看运行态势与资源概况。</p>
      </div>
      <div class="page-actions">
        <el-select v-model="range" size="default" style="width: 140px">
          <el-option label="最近 7 天" value="7" />
          <el-option label="最近 30 天" value="30" />
          <el-option label="最近 90 天" value="90" />
        </el-select>
        <el-button size="default" @click="refreshData">刷新数据</el-button>
      </div>
    </div>

    <div class="stats-grid">
      <div v-for="card in statCards" :key="card.id" class="stat-card panel">
        <div class="stat-label">
          <span>{{ card.label }}</span>
          <span class="stat-icon" v-html="card.icon"></span>
        </div>
        <div class="stat-value">{{ card.value }}</div>
        <div class="stat-trend" :class="{ down: card.trend < 0 }">
          {{ card.trend >= 0 ? '+' : '' }}{{ card.trend }}% 较上期
        </div>
      </div>
    </div>

    <div class="chart-grid">
      <div class="panel">
        <div class="panel-head">
          <div>
            <div class="panel-title">任务执行趋势</div>
            <div class="panel-subtitle">按日统计的任务创建与完成情况</div>
          </div>
          <el-tag size="small" type="success">实时</el-tag>
        </div>
        <div class="panel-body">
          <div ref="lineChart" class="chart-box"></div>
        </div>
      </div>

      <div class="panel">
        <div class="panel-head">
          <div>
            <div class="panel-title">智能体分布</div>
            <div class="panel-subtitle">按能力类型统计</div>
          </div>
        </div>
        <div class="panel-body">
          <div ref="pieChart" class="chart-box"></div>
        </div>
      </div>
    </div>

    <div class="panel">
      <div class="panel-head">
        <div>
          <div class="panel-title">最近任务</div>
          <div class="panel-subtitle">平台最新执行的任务记录</div>
        </div>
        <el-button link type="primary" @click="handleViewAll">查看全部</el-button>
      </div>
      <el-table :data="taskList" style="width: 100%" size="default">
        <el-table-column prop="name" label="任务名称" min-width="200" />
        <el-table-column prop="agents" label="参与智能体" min-width="120" />
        <el-table-column prop="status" label="状态" width="120">
          <template #default="scope">
            <span class="badge" :class="scope.row.statusClass">{{ scope.row.status }}</span>
          </template>
        </el-table-column>
        <el-table-column prop="progress" label="进度" min-width="160">
          <template #default="scope">
            <el-progress :percentage="scope.row.progress" :stroke-width="8" />
          </template>
        </el-table-column>
        <el-table-column prop="time" label="更新时间" width="150" />
      </el-table>
    </div>
  </div>
</template>

<script>
import * as echarts from 'echarts'
import { clearPlatformDataCache, loadPlatformData } from '@/views/OverviewView/apis'

/**
 * 页面默认展示数据（接口不可用时兜底）
 */
const DEFAULT_STAT_CARDS = [
  {
    id: 'tasks',
    label: '任务总数',
    value: '1,284',
    trend: 12.5,
    icon: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><path d="M7 3h10v4H7zM5 7h14v14H5z"/></svg>'
  },
  {
    id: 'agents',
    label: '活跃智能体',
    value: '96',
    trend: 8.2,
    icon: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><circle cx="9" cy="8" r="3"/><circle cx="17" cy="10" r="2"/><path d="M3 20a6 6 0 0 1 12 0"/></svg>'
  },
  {
    id: 'success',
    label: '任务成功率',
    value: '96.8%',
    trend: 2.1,
    icon: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><circle cx="12" cy="12" r="9"/><path d="m8 12 3 3 5-6"/></svg>'
  },
  {
    id: 'tokens',
    label: 'Token 消耗',
    value: '3.2M',
    trend: -4.3,
    icon: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><path d="M4 19V9m5 10V5m5 14v-7m5 7V3"/></svg>'
  }
]

const DEFAULT_TASK_LIST = [
  { id: 1, name: '卫星事件检索与研判', agents: 5, status: '已完成', statusClass: 'success', progress: 100, time: '12-02 09:42' },
  { id: 2, name: '多源情报关联分析', agents: 3, status: '执行中', statusClass: 'info', progress: 68, time: '12-02 09:30' },
  { id: 3, name: '态势报告自动生成', agents: 4, status: '执行中', statusClass: 'info', progress: 42, time: '12-02 09:15' },
  { id: 4, name: '异常目标风险定级', agents: 2, status: '待处理', statusClass: 'warn', progress: 0, time: '12-02 08:58' },
  { id: 5, name: '数据质量校验', agents: 2, status: '失败', statusClass: 'error', progress: 30, time: '12-01 18:20' }
]

const DEFAULT_AGENT_DISTRIBUTION = [
  { value: 32, name: '分析研判' },
  { value: 24, name: '数据检索' },
  { value: 18, name: '任务规划' },
  { value: 14, name: '内容生成' },
  { value: 8, name: '质量校验' }
]

/**
 * 概览页面
 * 展示平台统计卡片、Echarts 趋势图与分布图、Element Plus 任务表格；
 * 页面自带默认展示数据，扩展接口启用后由真实平台数据覆盖
 * @author ElizabethNiu / elizaniu18@gmail.com
 * @since 2026-12-02 17:03:53
 */
export default {
  name: 'OverviewView',

  props: {
    // 当前主题标识，用于切换图表配色
    theme: {
      type: String,
      default: 'light'
    }
  },

  emits: ['view-all'],

  data() {
    return {
      range: '7',
      lineChartInstance: null,
      pieChartInstance: null,
      statCards: JSON.parse(JSON.stringify(DEFAULT_STAT_CARDS)),
      taskList: JSON.parse(JSON.stringify(DEFAULT_TASK_LIST)),
      agentDistribution: JSON.parse(JSON.stringify(DEFAULT_AGENT_DISTRIBUTION))
    }
  },

  mounted() {
    this.renderLineChart()
    this.renderPieChart()
    this.loadData()
    window.addEventListener('resize', this.handleResize)
  },

  beforeUnmount() {
    window.removeEventListener('resize', this.handleResize)
    this.lineChartInstance?.dispose()
    this.pieChartInstance?.dispose()
  },

  watch: {
    theme() {
      this.renderLineChart()
      this.renderPieChart()
    }
  },

  methods: {
    /**
     * 拉取真实平台数据并刷新统计卡片、任务表格与分布图
     * 接口未启用或某块数据不可用时保留页面默认展示数据
     * @param {boolean} force 是否忽略缓存强制刷新
     * @returns {Promise<void>} 加载完成
     */
    async loadData(force = false) {
      const data = await loadPlatformData({ force })
      if (!data.enabled) return

      if (data.tasks) {
        this.taskList = data.tasks.map(task => this.mapTaskToRow(task))
        const done = data.tasks.filter(item => item.status === '已完成').length
        const successRate = data.tasks.length ? ((done / data.tasks.length) * 100).toFixed(1) : '0.0'
        this.updateStatCard('tasks', String(data.tasks.length))
        this.updateStatCard('success', `${successRate}%`)
      }
      if (data.agents) {
        this.updateStatCard('agents', String(data.agents.length))
        const counts = {}
        data.agents.forEach(item => {
          const name = item.role || '未分类'
          counts[name] = (counts[name] || 0) + 1
        })
        this.agentDistribution = Object.entries(counts).map(([name, value]) => ({ name, value }))
      }
      if (data.health) {
        this.updateStatCard('tokens', '已连接')
      }
      this.$nextTick(() => {
        this.renderLineChart()
        this.renderPieChart()
      })
    },

    /**
     * 更新指定统计卡片的显示值
     * @param {string} id 卡片标识
     * @param {string} value 新值
     * @returns {void}
     */
    updateStatCard(id, value) {
      const card = this.statCards.find(item => item.id === id)
      if (card) card.value = value
    },

    /**
     * 把平台任务数据映射为总览表格行
     * @param {object} task 任务数据
     * @returns {object} 表格行
     */
    mapTaskToRow(task) {
      const status = task.status || '排队中'
      let statusClass = 'info'
      if (status.includes('完成') || status.includes('成功')) statusClass = 'success'
      else if (status.includes('异常') || status.includes('失败')) statusClass = 'error'
      else if (status.includes('排队') || status.includes('待')) statusClass = 'warn'
      return {
        id: task.id,
        name: task.name,
        agents: Number.parseInt(task.agent, 10) || 1,
        status,
        statusClass,
        progress: task.progress,
        time: task.start || '刚刚'
      }
    },

    /**
     * 依据智能体分布生成饼图数据，并保证配色跟随主题
     * @param {object} palette 主题配色
     * @returns {Array} 饼图数据
     */
    buildAgentPieData(palette) {
      const colors = [palette.primary, palette.blue, palette.purple, palette.orange, palette.green]
      return this.agentDistribution.map((item, index) => ({
        ...item,
        itemStyle: { color: colors[index % colors.length] }
      }))
    },

    /**
     * 从主题 CSS 变量读取图表配色，保证图表与界面、Element Plus 组件同源同色
     * @returns {object} 图表配色集合
     */
    getChartPalette() {
      const styles = getComputedStyle(document.documentElement)
      const read = (name) => styles.getPropertyValue(name).trim()
      return {
        text: read('--muted'),
        line: read('--line'),
        primary: read('--accent'),
        blue: read('--blue'),
        orange: read('--orange'),
        purple: read('--purple'),
        green: read('--green')
      }
    },

    /**
     * 渲染任务趋势折线图
     * @returns {void}
     */
    renderLineChart() {
      if (!this.$refs.lineChart) {
        return
      }
      if (!this.lineChartInstance) {
        this.lineChartInstance = echarts.init(this.$refs.lineChart)
      }
      const palette = this.getChartPalette()
      this.lineChartInstance.setOption({
        tooltip: { trigger: 'axis' },
        legend: { data: ['创建任务', '完成任务'], textStyle: { color: palette.text }, right: 0 },
        grid: { left: 8, right: 8, bottom: 4, top: 40, containLabel: true },
        xAxis: {
          type: 'category',
          boundaryGap: false,
          data: ['周一', '周二', '周三', '周四', '周五', '周六', '周日'],
          axisLine: { lineStyle: { color: palette.line } },
          axisLabel: { color: palette.text }
        },
        yAxis: {
          type: 'value',
          splitLine: { lineStyle: { color: palette.line } },
          axisLabel: { color: palette.text }
        },
        series: [
          {
            name: '创建任务',
            type: 'line',
            smooth: true,
            data: [12, 18, 15, 24, 20, 9, 11],
            itemStyle: { color: palette.primary },
            areaStyle: { opacity: 0.12 }
          },
          {
            name: '完成任务',
            type: 'line',
            smooth: true,
            data: [10, 16, 14, 22, 19, 8, 10],
            itemStyle: { color: palette.blue },
            areaStyle: { opacity: 0.08 }
          }
        ]
      }, true)
    },

    /**
     * 渲染智能体分布饼图
     * @returns {void}
     */
    renderPieChart() {
      if (!this.$refs.pieChart) {
        return
      }
      if (!this.pieChartInstance) {
        this.pieChartInstance = echarts.init(this.$refs.pieChart)
      }
      const palette = this.getChartPalette()
      this.pieChartInstance.setOption({
        tooltip: { trigger: 'item' },
        legend: { orient: 'vertical', right: 0, top: 'center', textStyle: { color: palette.text } },
        series: [
          {
            name: '智能体分布',
            type: 'pie',
            radius: ['52%', '74%'],
            center: ['35%', '50%'],
            avoidLabelOverlap: false,
            itemStyle: { borderColor: 'transparent', borderWidth: 2, borderRadius: 6 },
            label: { show: false },
            data: this.buildAgentPieData(palette)
          }
        ]
      }, true)
    },

    /**
     * 窗口尺寸变化时重绘图表
     * @returns {void}
     */
    handleResize() {
      this.lineChartInstance?.resize()
      this.pieChartInstance?.resize()
    },

    /**
     * 刷新数据：清除缓存后重新拉取真实平台数据并重绘图表
     * @returns {void}
     */
    refreshData() {
      clearPlatformDataCache()
      this.loadData(true)
    },

    /**
     * 查看全部任务
     * @returns {void}
     */
    handleViewAll() {
      this.$emit('view-all')
    }
  }
}
</script>

<style lang="scss" scoped>
.overview {
  min-width: 0;
}

.page-intro {
  display: flex;
  align-items: flex-end;
  justify-content: space-between;
  gap: 18px;
  margin-bottom: 18px;

  h2 {
    margin: 0 0 6px;
    font-size: calc(24px * var(--font-scale));
    letter-spacing: -0.025em;
  }

  p {
    margin: 0;
    color: var(--muted);
    font-size: calc(13px * var(--font-scale));
    line-height: 1.6;
  }
}

.page-actions {
  display: flex;
  align-items: center;
  gap: 8px;
  flex-wrap: wrap;
}

.stats-grid {
  display: grid;
  grid-template-columns: repeat(4, minmax(0, 1fr));
  gap: 12px;
  margin-bottom: 14px;
}

.stat-card {
  padding: 16px;
  border-radius: 16px;
  min-width: 0;
}

.stat-label {
  display: flex;
  align-items: center;
  justify-content: space-between;
  color: var(--muted);
  font-size: calc(12px * var(--font-scale));
}

.stat-icon {
  color: var(--accent);
}

.stat-value {
  margin-top: 10px;
  font-size: calc(26px * var(--font-scale));
  font-weight: 720;
  letter-spacing: -0.03em;
}

.stat-trend {
  margin-top: 5px;
  color: var(--green);
  font-size: calc(11px * var(--font-scale));
  font-weight: 650;

  &.down {
    color: var(--red);
  }
}

.chart-grid {
  display: grid;
  grid-template-columns: 1.4fr 0.8fr;
  gap: 14px;
  margin-bottom: 14px;
  align-items: stretch;

  > .panel {
    height: 100%;
  }
}

.chart-box {
  height: 260px;
  width: 100%;
}

@media (max-width: 1400px) {
  .stats-grid {
    grid-template-columns: repeat(2, minmax(0, 1fr));
  }
}
</style>
