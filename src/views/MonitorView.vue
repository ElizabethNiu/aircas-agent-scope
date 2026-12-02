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
import { monitor, tasks } from '../data/mock'

/**
 * 运行监控页面
 * 展示关键指标、趋势图表与实时任务队列，图表配色跟随主题
 * @author ElizabethNiu / elizaniu18@gmail.com
 * @since 2026-12-02 11:30:21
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
      tasks,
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
      return monitor[this.$route.meta.monitorKey || 'overview'] || monitor.overview
    }
  },

  watch: {
    theme() {
      this.$nextTick(() => this.renderCharts())
    }
  },

  mounted() {
    this.renderCharts()
    window.addEventListener('resize', this.handleResize)
  },

  beforeUnmount() {
    window.removeEventListener('resize', this.handleResize)
    this.lineChartInstance?.dispose()
    this.pieChartInstance?.dispose()
  },

  methods: {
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
            data: [
              { value: 3824, name: '成功', itemStyle: { color: palette.green } },
              { value: 18, name: '执行中', itemStyle: { color: palette.accent } },
              { value: 12, name: '异常', itemStyle: { color: palette.red } }
            ]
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
