<template>
  <div class="monitor-view">
    <page-header :title="meta.title" :description="meta.desc" />

    <stat-cards :stats="meta.stats" />

    <div class="chart-grid">
      <section class="panel chart-panel">
        <div class="panel-head">
          <div>
            <div class="panel-title">运行趋势</div>
            <div class="panel-subtitle">最近 24 小时 · 每 2 小时聚合</div>
          </div>
        </div>
        <div ref="lineChart" class="chart"></div>
      </section>

      <section class="panel chart-panel">
        <div class="panel-head">
          <div>
            <div class="panel-title">状态分布</div>
            <div class="panel-subtitle">当前统计窗口</div>
          </div>
        </div>
        <div ref="pieChart" class="chart"></div>
      </section>
    </div>

    <section class="panel table-panel">
      <div class="panel-head">
        <div>
          <div class="panel-title">运行任务</div>
          <div class="panel-subtitle">实时任务队列与执行进度</div>
        </div>
        <el-button text @click="$router.push({ name: 'task-monitor' })">查看全部 <el-icon><ArrowRight /></el-icon></el-button>
      </div>
      <div class="table-wrap">
        <el-table :data="tasks" style="width: 100%">
          <el-table-column prop="name" label="任务" min-width="160" />
          <el-table-column prop="agent" label="执行智能体" min-width="150" />
          <el-table-column prop="status" label="状态" width="100">
            <template #default="{ row }"><status-tag :text="row.status" /></template>
          </el-table-column>
          <el-table-column label="进度" min-width="140">
            <template #default="{ row }">
              <el-progress :percentage="row.progress" :stroke-width="6" :color="progressColor(row.status)" />
            </template>
          </el-table-column>
          <el-table-column prop="duration" label="耗时" width="90" />
        </el-table>
      </div>
    </section>
  </div>
</template>

<script>
import * as echarts from 'echarts'
import { loadPlatformData } from '@/views/MonitorView/apis'

/**
 * 页面默认展示数据（接口不可用时兜底）
 */
const DEFAULT_TASKS = [
  { id: 'TASK-8941', name: '竞品能力分析', agent: '深度研究团队', mode: 'multi', status: '执行中', progress: 72, start: '10:28:04', duration: '01:42' },
  { id: 'TASK-8938', name: '发布风险评估', agent: '研发协作智能体', mode: 'single', status: '已完成', progress: 100, start: '10:18:32', duration: '03:16' },
  { id: 'TASK-8936', name: '周度经营报告', agent: '经营分析团队', mode: 'multi', status: '排队中', progress: 8, start: '10:12:09', duration: '--' },
  { id: 'TASK-8930', name: '异常日志归因', agent: '运维助手', mode: 'single', status: '异常', progress: 46, start: '09:58:21', duration: '02:08' }
]

/**
 * 各监控子页的默认标题与统计卡片
 */
const DEFAULT_MONITOR = {
  overview: {
    title: '运行与监控',
    desc: '实时掌握平台任务、智能体、工具与模型的运行状况。',
    stats: [['执行中任务', '18', '当前并发'], ['今日完成', '3,824', '成功率 97.6%'], ['在线智能体', '13 / 16', '健康率 96.8%'], ['今日调用', '22.3K', '较昨日 +12.4%']]
  },
  tasks: {
    title: '任务监控',
    desc: '实时查看任务队列、执行进度与完整调用链。',
    stats: [['执行中', '18', '当前并发'], ['排队任务', '7', '平均等待 14s'], ['今日完成', '3,824', '成功率 97.6%'], ['异常任务', '12', '较昨日 -18%']]
  },
  agents: {
    title: '智能体监控',
    desc: '监控智能体健康度、负载、并发与任务质量。',
    stats: [['在线智能体', '13 / 16', '健康率 96.8%'], ['活跃会话', '42', '峰值并发 58'], ['平均负载', '63%', '资源充足'], ['平均响应', '2.4s', '下降 0.3s']]
  },
  tools: {
    title: '工具调用监控',
    desc: '分析 Skill 与 MCP 的调用量、成功率和执行瀑布。',
    stats: [['今日调用', '22.3K', '较昨日 +12.4%'], ['Skill 调用', '12.9K', '占比 57.8%'], ['MCP 调用', '9.4K', '占比 42.2%'], ['失败调用', '184', '错误率 0.82%']]
  },
  models: {
    title: '模型调用监控',
    desc: '观察模型请求、延迟、错误和供应商可用性。',
    stats: [['今日请求', '38.6K', '较昨日 +9.2%'], ['首 Token', '680ms', 'P50'], ['平均响应', '1.8s', '下降 0.2s'], ['网关错误', '0.08%', '低于阈值']]
  },
  tokens: {
    title: 'Token 监控',
    desc: '统计输入、输出与缓存 Token 的趋势和分布。',
    stats: [['今日总量', '63.8M', '较昨日 +7.6%'], ['输入 Token', '41.2M', '占比 64.6%'], ['输出 Token', '18.4M', '占比 28.8%'], ['缓存命中', '4.2M', '节省 6.6%']]
  },
  exceptions: {
    title: '异常监控',
    desc: '集中发现、定位和分析各类运行异常。',
    stats: [['未解决', '12', '严重 2 个'], ['今日新增', '28', '较昨日 -14%'], ['平均恢复', '8m 24s', '下降 2m'], ['自动恢复', '71.4%', '提升 5.2%']]
  }
}

/**
 * 运行监控页面
 * 展示关键指标、趋势图表与实时任务队列，图表配色跟随主题；
 * 页面自带默认展示数据，扩展接口启用后由真实任务列表覆盖
 * @author ElizabethNiu / elizaniu18@gmail.com
 * @since 2026-12-02 17:03:53
 */
export default {
  name: 'MonitorView',

  props: {
    // 当前主题标识，用于触发图表重绘
    theme: {
      type: String,
      default: 'light'
    }
  },

  data() {
    return {
      tasks: JSON.parse(JSON.stringify(DEFAULT_TASKS)),
      monitorData: JSON.parse(JSON.stringify(DEFAULT_MONITOR)),
      lineChartInstance: null,
      pieChartInstance: null
    }
  },

  computed: {
    /**
     * 当前监控页元数据
     * @returns {object} 元数据
     */
    meta() {
      return this.monitorData[this.$route.meta.monitorKey || 'overview'] || this.monitorData.overview
    }
  },

  watch: {
    theme() {
      this.$nextTick(() => this.renderCharts())
    }
  },

  mounted() {
    this.renderCharts()
    this.loadData()
    window.addEventListener('resize', this.handleResize)
  },

  beforeUnmount() {
    window.removeEventListener('resize', this.handleResize)
    this.lineChartInstance?.dispose()
    this.pieChartInstance?.dispose()
  },

  methods: {
    /**
     * 拉取真实平台数据并刷新任务列表、统计卡片与图表
     * 接口未启用或某块数据不可用时保留页面默认展示数据
     * @returns {Promise<void>} 加载完成
     */
    async loadData() {
      const data = await loadPlatformData()
      if (!data.enabled) return

      if (data.tasks) {
        this.tasks = data.tasks
        const count = status => this.tasks.filter(item => item.status === status).length
        this.monitorData.tasks.stats = [
          ['执行中', String(count('执行中')), '当前并发'],
          ['排队任务', String(count('排队中')), '实时队列'],
          ['已完成', String(count('已完成')), '本批次'],
          ['异常任务', String(count('异常')), '需关注']
        ]
        this.monitorData.overview.stats[0] = ['执行中任务', String(count('执行中')), '当前并发']
      }
      if (data.agents) {
        this.monitorData.agents.stats[0] = ['在线智能体', String(data.agents.length), '来自智能体接口']
      }
      if (data.health) {
        this.monitorData.overview.stats[2] = ['服务状态', '已连接', '健康检查通过']
      }
      this.$nextTick(() => this.renderCharts())
    },

    /**
     * 依据当前任务状态生成饼图数据，无任务时回退默认分布
     * @param {object} palette 主题配色
     * @returns {Array} 饼图数据
     */
    buildPieData(palette) {
      const colorOf = name => {
        if (name.includes('完成') || name.includes('成功')) return palette.green
        if (name.includes('异常') || name.includes('失败')) return palette.red
        if (name.includes('执行')) return palette.accent
        return palette.blue
      }
      const counts = {}
      this.tasks.forEach(item => {
        const name = item.status || '其他'
        counts[name] = (counts[name] || 0) + 1
      })
      const entries = Object.keys(counts).length
        ? Object.entries(counts)
        : [['成功', 3824], ['执行中', 18], ['异常', 12]]
      return entries.map(([name, value]) => ({ value, name, itemStyle: { color: colorOf(name) } }))
    },

    /**
     * 从主题 CSS 变量读取图表配色
     * @returns {object} 配色集合
     */
    getChartPalette() {
      const styles = getComputedStyle(document.documentElement)
      const read = name => styles.getPropertyValue(name).trim()
      return {
        text: read('--muted'),
        line: read('--line'),
        panel: read('--panel'),
        accent: read('--accent'),
        blue: read('--blue'),
        orange: read('--orange'),
        green: read('--green'),
        red: read('--red')
      }
    },

    /**
     * 渲染两个 Echarts 图表
     * @returns {void}
     */
    renderCharts() {
      const palette = this.getChartPalette()
      if (this.$refs.lineChart) {
        if (!this.lineChartInstance) this.lineChartInstance = echarts.init(this.$refs.lineChart)
        this.lineChartInstance.setOption({
          tooltip: { trigger: 'axis' },
          legend: { data: ['成功', '排队 / 降级', '异常'], textStyle: { color: palette.text }, right: 0 },
          grid: { left: 8, right: 8, bottom: 4, top: 40, containLabel: true },
          xAxis: {
            type: 'category',
            boundaryGap: false,
            data: ['00:00', '04:00', '08:00', '12:00', '16:00', '20:00', '现在'],
            axisLine: { lineStyle: { color: palette.line } },
            axisLabel: { color: palette.text }
          },
          yAxis: {
            type: 'value',
            splitLine: { lineStyle: { color: palette.line } },
            axisLabel: { color: palette.text }
          },
          series: [
            { name: '成功', type: 'line', smooth: true, showSymbol: false, data: [320, 380, 340, 460, 420, 510, 480], lineStyle: { color: palette.accent, width: 2 }, itemStyle: { color: palette.accent }, areaStyle: { color: palette.accent, opacity: 0.12 } },
            { name: '排队 / 降级', type: 'line', smooth: true, showSymbol: false, data: [40, 52, 45, 68, 58, 72, 60], lineStyle: { color: palette.blue, width: 2 }, itemStyle: { color: palette.blue } },
            { name: '异常', type: 'line', smooth: true, showSymbol: false, data: [8, 12, 6, 14, 9, 11, 7], lineStyle: { color: palette.red, width: 2 }, itemStyle: { color: palette.red } }
          ]
        }, true)
      }

      if (this.$refs.pieChart) {
        if (!this.pieChartInstance) this.pieChartInstance = echarts.init(this.$refs.pieChart)
        this.pieChartInstance.setOption({
          tooltip: { trigger: 'item' },
          legend: { bottom: 0, textStyle: { color: palette.text } },
          series: [{
            type: 'pie',
            radius: ['46%', '68%'],
            center: ['50%', '44%'],
            avoidLabelOverlap: true,
            itemStyle: { borderColor: palette.panel, borderWidth: 2 },
            label: { show: false },
            data: this.buildPieData(palette)
          }]
        }, true)
      }
    },

    /**
     * 进度条颜色
     * @param {string} status 任务状态
     * @returns {string} 颜色
     */
    progressColor(status) {
      const styles = getComputedStyle(document.documentElement)
      const read = name => styles.getPropertyValue(name).trim()
      const map = { '执行中': '--accent', '已完成': '--green', '排队中': '--muted-2', '异常': '--red' }
      return read(map[status] || '--accent')
    },

    /**
     * 窗口变化时重绘图表
     * @returns {void}
     */
    handleResize() {
      this.lineChartInstance?.resize()
      this.pieChartInstance?.resize()
    }
  }
}
</script>

<style lang="scss" scoped>
.monitor-view { display: grid; gap: 14px; }

.panel {
  border: 1px solid var(--line);
  border-radius: 16px;
  background: var(--panel);
  box-shadow: var(--shadow);
  overflow: hidden;
}

.chart-grid {
  display: grid;
  grid-template-columns: minmax(0, 1.4fr) minmax(0, 1fr);
  gap: 12px;
}

.panel-head {
  min-height: 58px;
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 12px 16px;
  border-bottom: 1px solid var(--line);

  .panel-title { font-size: calc(14px * var(--font-scale)); font-weight: 700; }
  .panel-subtitle { margin-top: 3px; color: var(--muted); font-size: calc(11px * var(--font-scale)); }
}

.chart { height: 260px; padding: 8px; }

.table-panel { padding-bottom: 4px; }
.table-wrap { padding: 0 6px; }
</style>
