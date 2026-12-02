<template>
  <div class="resource-view">
    <page-header :title="config.title" :description="config.description">
      <template #actions>
        <el-button v-if="config.addText" type="primary" @click="handleAdd">
          <el-icon><Plus /></el-icon>{{ config.addText }}
        </el-button>
      </template>
    </page-header>

    <stat-cards :stats="config.stats" />

    <div class="resource-layout" :class="{ 'no-directory': !config.directoryField }">
      <aside v-if="config.directoryField" class="catalog-directory">
        <div class="catalog-directory-title">{{ config.directoryTitle }}</div>
        <div class="catalog-tree">
          <button
            v-for="item in directoryItems"
            :key="item.name"
            type="button"
            class="catalog-tree-item"
            :class="{ active: activeCategory === item.name }"
            @click="activeCategory = item.name"
          >
            <span>{{ item.name }}</span><em>{{ item.count }}</em>
          </button>
        </div>
      </aside>

      <section class="panel table-panel">
        <div class="table-toolbar">
          <div class="table-toolbar-left">
            <div class="panel-title">{{ config.tableTitle || config.title }}</div>
            <div class="panel-subtitle">共 {{ filteredRows.length }} 条记录</div>
          </div>
          <div class="table-toolbar-right">
            <el-input v-model="keyword" placeholder="搜索名称或描述" clearable :prefix-icon="Search" style="width: 210px" />
            <el-select v-model="statusFilter" placeholder="全部状态" clearable style="width: 130px">
              <el-option v-for="status in statusOptions" :key="status" :label="status" :value="status" />
            </el-select>
          </div>
        </div>

        <div class="table-wrap">
          <el-table :data="pagedRows" stripe style="width: 100%" @row-click="handleRowClick">
            <el-table-column
              v-for="column in config.columns"
              :key="column.prop"
              :prop="column.prop"
              :label="column.label"
              :min-width="column.width || 110"
              :show-overflow-tooltip="column.ellipsis !== false"
            >
              <template #default="{ row }">
                <template v-if="column.type === 'name'">
                  <div class="cell-name">
                    <span class="cell-avatar">{{ row[column.prop]?.slice(0, 1) }}</span>
                    <div>
                      <strong>{{ row[column.prop] }}</strong>
                      <small v-if="column.sub">{{ row[column.sub] }}</small>
                    </div>
                  </div>
                </template>
                <template v-else-if="column.type === 'status'">
                  <status-tag :text="row[column.prop]" />
                </template>
                <template v-else-if="column.type === 'resource'">
                  <span class="cell-sub">{{ formatCell(row[column.prop], column, row) }}</span>
                </template>
                <template v-else>
                  {{ row[column.prop] }}
                </template>
              </template>
            </el-table-column>
            <el-table-column label="操作" width="150" fixed="right">
              <template #default="{ row }">
                <el-button link type="primary" size="small" @click.stop="handleDetail(row)">详情</el-button>
                <el-button link size="small" @click.stop="handleTest(row)">测试</el-button>
              </template>
            </el-table-column>
          </el-table>
          <div v-if="!filteredRows.length" class="table-empty">当前筛选条件下暂无记录</div>
        </div>

        <div class="pagination">
          <span>共 {{ filteredRows.length }} 条记录 · 第 {{ currentPage }} / {{ totalPages }} 页</span>
          <el-pagination
            v-model:current-page="currentPage"
            :page-size="pageSize"
            :total="filteredRows.length"
            layout="prev, pager, next"
            background
          />
        </div>
      </section>
    </div>

    <!-- 详情抽屉 -->
    <el-drawer v-model="detailVisible" :title="detailTitle" size="420px">
      <div v-if="detailRow" class="detail-content">
        <div v-for="field in detailFields" :key="field.prop" class="detail-field">
          <span>{{ field.label }}</span>
          <div v-if="field.type === 'status'"><status-tag :text="detailRow[field.prop]" /></div>
          <div v-else>{{ detailRow[field.prop] || '—' }}</div>
        </div>
        <p v-if="detailRow.intro" class="detail-intro">{{ detailRow.intro }}</p>
      </div>
    </el-drawer>
  </div>
</template>

<script>
import { agents, orchestrations, skills, mcps, models, tasks } from '../data/mock'

/**
 * 资源管理通用页
 * 通过配置驱动目录树、统计卡片与表格，供智能体/技能/MCP/模型/监控页复用
 * @author ElizabethNiu / elizaniu18@gmail.com
 * @since 2026-12-02 11:30:21
 */
export default {
  name: 'ResourceView',

  data() {
    return {
      keyword: '',
      activeCategory: '全部',
      statusFilter: '',
      currentPage: 1,
      pageSize: 8,
      detailVisible: false,
      detailRow: null,
      configs: {
        agents: {
          title: '智能体资产',
          description: '管理智能体角色、资源组合和运行状态，覆盖单智能体与多智能体团队。',
          tableTitle: '单智能体列表',
          directoryTitle: '智能体角色',
          directoryField: 'role',
          addText: '注册智能体',
          rows: agents,
          stats: [['智能体总数', '16', '较上周 +2'], ['在线智能体', '13', '81.3%'], ['今日任务', '3,842', '较昨日 +11.6%'], ['平均成功率', '97.1%', '提升 0.8%']],
          columns: [
            { prop: 'name', label: '智能体', type: 'name', sub: 'role', width: 180 },
            { prop: 'role', label: '角色', width: 100 },
            { prop: 'model', label: '模型', width: 140 },
            { prop: 'skillIds', label: '资源', type: 'resource', width: 150 },
            { prop: 'status', label: '状态', type: 'status', width: 100 }
          ],
          detailFields: [
            { prop: 'name', label: '名称' }, { prop: 'role', label: '角色' }, { prop: 'model', label: '模型' },
            { prop: 'status', label: '状态', type: 'status' }, { prop: 'success', label: '成功率' }
          ]
        },
        orchestrations: {
          title: '多智能体管理',
          description: '统一管理多智能体团队的协作模式、成员规模与运行表现。',
          tableTitle: '多智能体列表',
          directoryTitle: '团队类别',
          directoryField: 'category',
          addText: '注册团队',
          rows: orchestrations,
          stats: [['团队总数', '9', '覆盖 4 类场景'], ['运行中', '6', '可对外服务'], ['累计执行', '3,090', '较上周 +8.2%'], ['平均成功率', '96.4%', '提升 0.6%']],
          columns: [
            { prop: 'name', label: '团队', type: 'name', sub: 'mode', width: 180 },
            { prop: 'category', label: '类别', width: 100 },
            { prop: 'agents', label: '成员数', width: 90 },
            { prop: 'topology', label: '拓扑', width: 120 },
            { prop: 'status', label: '状态', type: 'status', width: 100 },
            { prop: 'success', label: '成功率', width: 100 },
            { prop: 'latency', label: '平均耗时', width: 100 }
          ],
          detailFields: [
            { prop: 'name', label: '名称' }, { prop: 'mode', label: '协作模式' }, { prop: 'topology', label: '拓扑结构' },
            { prop: 'agents', label: '成员数' }, { prop: 'status', label: '状态', type: 'status' },
            { prop: 'success', label: '成功率' }, { prop: 'latency', label: '平均耗时' }, { prop: 'runs', label: '累计运行' }
          ]
        },
        skills: {
          title: 'Skill 管理',
          description: '统一管理能力、类别与运行状态，支撑智能体工具调用。',
          tableTitle: 'Skill 列表',
          directoryTitle: 'Skill 类别',
          directoryField: 'category',
          addText: '注册 Skill',
          rows: skills,
          stats: [['Skill 总数', String(skills.length), '全部已登记资产'], ['平均成功率', '97.8%', '近 24 小时'], ['运行中', '4', '可被团队绑定'], ['调试中', '1', '等待验证']],
          columns: [
            { prop: 'name', label: 'Skill', type: 'name', sub: 'desc', width: 200 },
            { prop: 'category', label: '类别', width: 100 },
            { prop: 'status', label: '状态', type: 'status', width: 100 },
            { prop: 'latency', label: '平均耗时', width: 110 },
            { prop: 'calls', label: '调用量', width: 100 },
            { prop: 'updated', label: '更新时间', width: 120 }
          ],
          detailFields: [
            { prop: 'name', label: '名称' }, { prop: 'desc', label: '描述' }, { prop: 'category', label: '类别' },
            { prop: 'version', label: '版本' }, { prop: 'status', label: '状态', type: 'status' },
            { prop: 'owner', label: '负责人' }, { prop: 'success', label: '成功率' }, { prop: 'latency', label: '平均耗时' }
          ]
        },
        mcps: {
          title: 'MCP 管理',
          description: '集中查看服务类别、连接方式与运行状态，管理外部工具接入。',
          tableTitle: 'MCP 服务列表',
          directoryTitle: 'MCP 类别',
          directoryField: 'category',
          addText: '注册 MCP',
          rows: mcps,
          stats: [['MCP 服务', String(mcps.length), '已登记连接器'], ['工具总数', '18', '按服务实时汇总'], ['运行中', '2', '健康服务'], ['调试中', '1', '需继续验证']],
          columns: [
            { prop: 'name', label: '服务', type: 'name', sub: 'desc', width: 200 },
            { prop: 'category', label: '类别', width: 130 },
            { prop: 'transport', label: '传输协议', width: 110 },
            { prop: 'endpoint', label: '服务地址', type: 'resource', width: 220 },
            { prop: 'status', label: '状态', type: 'status', width: 100 }
          ],
          detailFields: [
            { prop: 'name', label: '名称' }, { prop: 'desc', label: '描述' }, { prop: 'category', label: '类别' },
            { prop: 'transport', label: '传输协议' }, { prop: 'endpoint', label: '服务地址' },
            { prop: 'auth', label: '鉴权方式' }, { prop: 'tools', label: '工具数' }, { prop: 'status', label: '状态', type: 'status' }
          ]
        },
        models: {
          title: '模型管理',
          description: '统一查看各模型的能力、限流与调用表现，管理模型 API 配置。',
          tableTitle: '模型列表',
          directoryTitle: '供应商',
          directoryField: 'provider',
          addText: '配置模型 API',
          rows: models,
          stats: [['模型总数', '12', '来自 6 家供应商'], ['今日调用', '38.6K', '较昨日 +9.2%'], ['可用率', '99.92%', '近 24 小时'], ['平均延迟', '1.8s', '下降 0.2s']],
          columns: [
            { prop: 'name', label: '模型', type: 'name', sub: 'provider', width: 160 },
            { prop: 'provider', label: '供应商', width: 120 },
            { prop: 'modality', label: '模态', width: 130 },
            { prop: 'context', label: '上下文', width: 100 },
            { prop: 'limit', label: '限流', width: 110 },
            { prop: 'status', label: '状态', type: 'status', width: 100 },
            { prop: 'calls', label: '调用量', width: 100 },
            { prop: 'latency', label: '平均耗时', width: 100 }
          ],
          detailFields: [
            { prop: 'name', label: '名称' }, { prop: 'provider', label: '供应商' }, { prop: 'modality', label: '模态' },
            { prop: 'context', label: '上下文' }, { prop: 'limit', label: '限流' }, { prop: 'status', label: '状态', type: 'status' },
            { prop: 'calls', label: '调用量' }, { prop: 'latency', label: '平均耗时' }
          ]
        },
        tasks: {
          title: '任务监控',
          description: '实时查看任务队列、执行进度与完整调用链。',
          tableTitle: '任务列表',
          directoryTitle: '执行模式',
          directoryField: 'mode',
          rows: tasks,
          stats: [['执行中', '18', '当前并发'], ['排队任务', '7', '平均等待 14s'], ['今日完成', '3,824', '成功率 97.6%'], ['异常任务', '12', '较昨日 -18%']],
          columns: [
            { prop: 'name', label: '任务', type: 'name', sub: 'id', width: 180 },
            { prop: 'agent', label: '执行智能体', width: 160 },
            { prop: 'mode', label: '模式', width: 100 },
            { prop: 'status', label: '状态', type: 'status', width: 100 },
            { prop: 'progress', label: '进度(%)', width: 100 },
            { prop: 'start', label: '开始时间', width: 110 },
            { prop: 'duration', label: '耗时', width: 90 }
          ],
          detailFields: [
            { prop: 'id', label: '任务 ID' }, { prop: 'name', label: '任务名称' }, { prop: 'agent', label: '执行智能体' },
            { prop: 'status', label: '状态', type: 'status' }, { prop: 'progress', label: '进度' },
            { prop: 'start', label: '开始时间' }, { prop: 'duration', label: '耗时' }
          ]
        }
      }
    }
  },

  computed: {
    /**
     * 当前资源 key（取自路由 meta）
     * @returns {string} 资源 key
     */
    resourceKey() {
      return this.$route.meta.resource || 'agents'
    },

    /**
     * 当前页面配置
     * @returns {object} 配置对象
     */
    config() {
      return this.configs[this.resourceKey] || this.configs.agents
    },

    /**
     * 目录项及计数
     * @returns {Array} 目录项
     */
    directoryItems() {
      if (!this.config.directoryField) return []
      const counts = {}
      this.config.rows.forEach(row => {
        const name = row[this.config.directoryField] || '其他'
        counts[name] = (counts[name] || 0) + 1
      })
      return [{ name: '全部', count: this.config.rows.length }].concat(
        Object.keys(counts).map(name => ({ name, count: counts[name] }))
      )
    },

    /**
     * 状态筛选选项
     * @returns {Array} 状态列表
     */
    statusOptions() {
      return Array.from(new Set(this.config.rows.map(row => row.status).filter(Boolean)))
    },

    /**
     * 筛选后的数据
     * @returns {Array} 数据行
     */
    filteredRows() {
      const keyword = this.keyword.trim().toLowerCase()
      return this.config.rows.filter(row => {
        const matchCategory = this.activeCategory === '全部' || row[this.config.directoryField] === this.activeCategory
        const matchStatus = !this.statusFilter || row.status === this.statusFilter
        const matchKeyword = !keyword || JSON.stringify(row).toLowerCase().includes(keyword)
        return matchCategory && matchStatus && matchKeyword
      })
    },

    /**
     * 总页数
     * @returns {number} 页数
     */
    totalPages() {
      return Math.max(1, Math.ceil(this.filteredRows.length / this.pageSize))
    },

    /**
     * 当前页数据
     * @returns {Array} 数据行
     */
    pagedRows() {
      const start = (this.currentPage - 1) * this.pageSize
      return this.filteredRows.slice(start, start + this.pageSize)
    },

    /**
     * 详情标题
     * @returns {string} 标题
     */
    detailTitle() {
      if (!this.detailRow) return '详情'
      return this.detailRow.name || this.detailRow.title || '详情'
    }
  },

  watch: {
    resourceKey() {
      this.activeCategory = '全部'
      this.statusFilter = ''
      this.keyword = ''
      this.currentPage = 1
    },
    keyword() { this.currentPage = 1 },
    activeCategory() { this.currentPage = 1 },
    statusFilter() { this.currentPage = 1 }
  },

  methods: {
    /**
     * 格式化单元格显示值
     * 数组显示为「N 项 · 首项」，其余原样返回
     * @param {*} value 单元格原值
     * @param {object} column 列配置
     * @param {object} row 数据行
     * @returns {string} 显示文本
     */
    formatCell(value, column, row) {
      if (Array.isArray(value)) {
        if (column.prop === 'skillIds') {
          const mcpCount = Array.isArray(row.mcpIds) ? row.mcpIds.length : 0
          return `${value.length} Skills · ${mcpCount} MCP`
        }
        return value.length ? `${value.length} 项 · ${value[0]}` : '—'
      }
      return value == null || value === '' ? '—' : String(value)
    },

    /**
     * 查看详情
     * @param {object} row 数据行
     * @returns {void}
     */
    handleDetail(row) {
      this.detailRow = row
      this.detailVisible = true
    },

    /**
     * 点击行查看详情
     * @param {object} row 数据行
     * @returns {void}
     */
    handleRowClick(row) {
      this.handleDetail(row)
    },

    /**
     * 测试操作（演示提示）
     * @param {object} row 数据行
     * @returns {void}
     */
    handleTest(row) {
      this.$message.info(`已触发「${row.name}」的测试操作（演示）`)
    },

    /**
     * 新增操作（演示提示）
     * @returns {void}
     */
    handleAdd() {
      this.$message.info(`${this.config.addText}功能将在接入 AgentScope API 后开放`)
    }
  }
}
</script>

<style lang="scss" scoped>
.resource-view {
  min-width: 0;
}

.resource-layout {
  display: grid;
  grid-template-columns: 188px minmax(0, 1fr);
  gap: 14px;
  align-items: start;

  &.no-directory { grid-template-columns: minmax(0, 1fr); }
}

.catalog-directory {
  position: sticky;
  top: 18px;
  padding: 14px 10px;
  border: 1px solid var(--line);
  border-radius: 14px;
  background: var(--panel);
  box-shadow: var(--shadow);
}

.catalog-directory-title {
  padding: 2px 10px 11px;
  color: var(--muted);
  font-size: calc(12px * var(--font-scale));
  font-weight: 700;
  letter-spacing: 0.04em;
}

.catalog-tree {
  display: grid;
  gap: 4px;
}

.catalog-tree-item {
  min-height: 38px;
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 8px;
  padding: 0 10px;
  border: 0;
  border-radius: 9px;
  color: var(--muted);
  background: transparent;
  cursor: pointer;
  text-align: left;
  font-size: calc(12px * var(--font-scale));

  &:hover { background: var(--panel-soft); color: var(--text); }

  &.active {
    color: var(--accent);
    background: var(--accent-soft);
    font-weight: 700;
  }

  em {
    min-width: 24px;
    padding: 2px 6px;
    border-radius: 999px;
    background: var(--panel-soft);
    font-size: calc(11px * var(--font-scale));
    font-style: normal;
    text-align: center;
  }

  &.active em { background: var(--panel); }
}

.table-panel {
  min-width: 0;
  border: 1px solid var(--line);
  border-radius: 16px;
  background: var(--panel);
  box-shadow: var(--shadow);
  overflow: hidden;
}

.table-toolbar {
  min-height: 64px;
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 14px;
  padding: 12px 16px;
  border-bottom: 1px solid var(--line);
  flex-wrap: wrap;
}

.table-toolbar-left .panel-title { font-size: calc(15px * var(--font-scale)); font-weight: 700; }
.table-toolbar-left .panel-subtitle { margin-top: 3px; color: var(--muted); font-size: calc(11px * var(--font-scale)); }
.table-toolbar-right { display: flex; gap: 8px; flex-wrap: wrap; }

.table-wrap { padding: 0 6px; }

.cell-name {
  display: flex;
  align-items: center;
  gap: 9px;

  .cell-avatar {
    width: 30px;
    height: 30px;
    flex: 0 0 auto;
    display: grid;
    place-items: center;
    border-radius: 10px;
    background: var(--accent-soft);
    color: var(--accent);
    font-size: calc(12px * var(--font-scale));
    font-weight: 700;
  }

  strong { display: block; font-size: calc(12px * var(--font-scale)); }
  small { display: block; color: var(--muted); font-size: calc(10px * var(--font-scale)); }
}

.cell-sub { color: var(--muted); font-size: calc(11px * var(--font-scale)); }

.table-empty {
  padding: 28px;
  color: var(--muted-2);
  font-size: calc(12px * var(--font-scale));
  text-align: center;
}

.pagination {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 12px;
  padding: 12px 16px;
  border-top: 1px solid var(--line);
  color: var(--muted);
  font-size: calc(11px * var(--font-scale));
}

.detail-content { display: grid; gap: 0; }

.detail-field {
  display: grid;
  grid-template-columns: 90px minmax(0, 1fr);
  gap: 12px;
  padding: 11px 0;
  border-bottom: 1px solid var(--line);
  font-size: calc(12px * var(--font-scale));

  > span { color: var(--muted); }
  > div { color: var(--text); word-break: break-word; }
}

.detail-intro {
  margin: 16px 0 0;
  padding: 12px;
  border-radius: 10px;
  background: var(--panel-soft);
  color: var(--muted);
  font-size: calc(12px * var(--font-scale));
  line-height: 1.7;
}
</style>
