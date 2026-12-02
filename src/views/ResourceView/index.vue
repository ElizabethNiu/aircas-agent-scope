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
            <el-button circle title="刷新数据" @click="refreshData"><el-icon><Refresh /></el-icon></el-button>
          </div>
        </div>

        <div class="table-wrap">
          <el-table v-loading="loading" :data="pagedRows" stripe style="width: 100%" @row-click="handleRowClick">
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
import { clearPlatformDataCache, loadPlatformData } from '@/views/ResourceView/apis'

/**
 * 页面默认展示数据
 * 接口未启用、请求失败或该数据块暂无对应真实接口时展示，保证页面不空白；
 * 接口可用时由 loadData() 拉取真实数据按块覆盖（多智能体团队暂无官方端点，保留默认数据）。
 */
const DEFAULT_ROWS = {
  agents: [
    { id: 'ag-301', name: '需求解析专家', role: '产品', model: 'GPT-6', skillIds: ['sk-101'], mcpIds: [], status: '运行中', success: '98.4%' },
    { id: 'ag-302', name: '数据库工程师', role: '开发', model: 'GPT-5', skillIds: ['sk-db-001'], mcpIds: ['mcp-db'], status: '运行中', success: '99.1%' },
    { id: 'ag-303', name: '报告撰写员', role: '内容', model: 'Qwen-Max', skillIds: ['sk-103'], mcpIds: [], status: '运行中', success: '97.8%' },
    { id: 'ag-304', name: '安全审查员', role: '安全', model: 'Claude Sonnet', skillIds: ['sk-104'], mcpIds: [], status: '调试中', success: '95.2%' }
  ],
  orchestrations: [
    { id: 'or-401', name: '深度研究团队', category: '科研', mode: '主管-专家', agents: 4, topology: '分层协作', version: 'v2.3', status: '运行中', runs: '1,286', success: '97.6%', latency: '42s' },
    { id: 'or-402', name: '软件交付流水线', category: '开发', mode: '流水线', agents: 5, topology: '串并行', version: 'v1.9', status: '运行中', runs: '742', success: '96.3%', latency: '68s' },
    { id: 'or-403', name: '多源数据核验', category: '安全', mode: '辩论-裁决', agents: 3, topology: '扇入', version: 'v1.4', status: '调试中', runs: '438', success: '93.8%', latency: '31s' }
  ],
  skills: [
    { id: 'sk-101', name: '文档结构化解析', desc: '识别 PDF、Word 与图片中的结构化内容', category: '文件', version: 'v2.4.1', status: '运行中', calls: '12,860', success: '99.2%', latency: '1.2s', owner: '李昊', updated: '09-20 10:32' },
    { id: 'sk-102', name: '企业知识检索', desc: '面向企业知识库的混合检索与答案重排', category: '科研', version: 'v1.8.0', status: '运行中', calls: '8,432', success: '98.7%', latency: '820ms', owner: '周晓宁', updated: '09-19 18:20' },
    { id: 'sk-103', name: '数据分析报告', desc: '从表格数据生成洞察与可视化摘要', category: '开发', version: 'v3.1.2', status: '调试中', calls: '3,106', success: '94.8%', latency: '3.6s', owner: '陈宇', updated: '09-16 14:08' },
    { id: 'sk-104', name: '风险内容审查', desc: '识别敏感信息、越权请求与潜在合规风险', category: '安全', version: 'v1.3.5', status: '运行中', calls: '1,928', success: '97.4%', latency: '2.1s', owner: '赵明哲', updated: '09-12 09:41' },
    { id: 'sk-105', name: '数据库编程', desc: '连接关系型数据库并生成 SQL 查询', category: '开发', version: 'v1.2.0', status: '运行中', calls: '8,642', success: '99.1%', latency: '0.9s', owner: '陈曦', updated: '09-23 09:12' }
  ],
  mcps: [
    { id: 'mcp-db', name: '数据库连接服务', desc: '连接关系型数据库，执行只读查询与表结构读取', category: '数据与数据库', transport: 'HTTP', endpoint: 'https://mcp.internal/db-query', tools: 6, auth: 'Token', status: '运行中', success: '99.2%', latency: '142ms', owner: '平台组' },
    { id: 'mcp-search', name: '企业知识检索 MCP', desc: '统一检索企业知识库与文档中心', category: '检索与知识', transport: 'SSE', endpoint: 'https://mcp.internal/knowledge', tools: 4, auth: 'API Key', status: '运行中', success: '98.6%', latency: '210ms', owner: '知识组' },
    { id: 'mcp-file', name: '文件读写服务', desc: '读取和写入项目工作空间中的文件', category: '文件系统', transport: 'STDIO', endpoint: 'local://filesystem', tools: 8, auth: '本地', status: '调试中', success: '96.8%', latency: '68ms', owner: '平台组' }
  ],
  models: [
    { id: 'md-505', name: 'GPT-6', provider: 'OpenAI', modality: '文本 / 图像', context: '800K', limit: '800 RPM', status: '可用', calls: '6,240', latency: '1.1s', intro: '旗舰模型，擅长长链路推理、工具编排与多模态理解。' },
    { id: 'md-501', name: 'GPT-5', provider: 'OpenAI', modality: '文本 / 图像', context: '400K', limit: '600 RPM', status: '可用', calls: '24,680', latency: '1.9s', intro: '兼顾推理质量与调用成本，适合中等复杂度节点。' },
    { id: 'md-502', name: 'Claude Sonnet', provider: 'Anthropic', modality: '文本 / 图像', context: '200K', limit: '400 RPM', status: '可用', calls: '18,420', latency: '2.1s', intro: '遵循指令能力强、输出风格克制，适合长文档归纳。' },
    { id: 'md-503', name: 'Qwen-Max', provider: 'DashScope', modality: '文本 / 图像', context: '128K', limit: '800 RPM', status: '可用', calls: '12,760', latency: '1.3s', intro: '中文语义理解与本地化表达表现突出。' },
    { id: 'md-504', name: 'DeepSeek-V3', provider: 'DeepSeek', modality: '文本', context: '128K', limit: '500 RPM', status: '降级', calls: '9,882', latency: '2.8s', intro: '代码与数学能力强，当前因供应商限流处于降级状态。' }
  ],
  tasks: [
    { id: 'TASK-8941', name: '竞品能力分析', agent: '深度研究团队', mode: 'multi', status: '执行中', progress: 72, start: '10:28:04', duration: '01:42' },
    { id: 'TASK-8938', name: '发布风险评估', agent: '研发协作智能体', mode: 'single', status: '已完成', progress: 100, start: '10:18:32', duration: '03:16' },
    { id: 'TASK-8936', name: '周度经营报告', agent: '经营分析团队', mode: 'multi', status: '排队中', progress: 8, start: '10:12:09', duration: '--' },
    { id: 'TASK-8930', name: '异常日志归因', agent: '运维助手', mode: 'single', status: '异常', progress: 46, start: '09:58:21', duration: '02:08' }
  ]
}

/**
 * 深拷贝默认数据，避免组件复用时共享同一份引用
 * @returns {object} 各数据块的副本
 */
function cloneDefaultRows() {
  return JSON.parse(JSON.stringify(DEFAULT_ROWS))
}

/**
 * 资源管理通用页
 * 通过配置驱动目录树、统计卡片与表格，供智能体/技能/MCP/模型/监控页复用；
 * 页面自带默认展示数据，扩展接口启用后按数据块拉取真实数据覆盖
 * @author ElizabethNiu / elizaniu18@gmail.com
 * @since 2026-12-02 17:03:53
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
      // 当前展示的数据，初始为页面默认数据
      rows: cloneDefaultRows(),
      loading: false,
      configs: {
        agents: {
          title: '智能体资产',
          description: '管理智能体角色、资源组合和运行状态，覆盖单智能体与多智能体团队。',
          tableTitle: '单智能体列表',
          directoryTitle: '智能体角色',
          directoryField: 'role',
          addText: '注册智能体',
          stats: [['智能体总数', '4', '已登记资产'], ['在线智能体', '3', '81.3%'], ['今日任务', '3,842', '较昨日 +11.6%'], ['平均成功率', '97.1%', '提升 0.8%']],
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
          stats: [['团队总数', '3', '覆盖 4 类场景'], ['运行中', '6', '可对外服务'], ['累计执行', '3,090', '较上周 +8.2%'], ['平均成功率', '96.4%', '提升 0.6%']],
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
          stats: [['Skill 总数', '5', '全部已登记资产'], ['平均成功率', '97.8%', '近 24 小时'], ['运行中', '4', '可被团队绑定'], ['调试中', '1', '等待验证']],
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
          stats: [['MCP 服务', '3', '已登记连接器'], ['工具总数', '18', '按服务实时汇总'], ['运行中', '2', '健康服务'], ['调试中', '1', '需继续验证']],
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
          stats: [['模型总数', '5', '来自 6 家供应商'], ['今日调用', '38.6K', '较昨日 +9.2%'], ['可用率', '99.92%', '近 24 小时'], ['平均延迟', '1.8s', '下降 0.2s']],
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
          rows: [],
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
     * 当前页面配置，注入当前数据块与随数据量变化的统计值
     * @returns {object} 配置对象
     */
    config() {
      const base = this.configs[this.resourceKey] || this.configs.agents
      const rows = this.rows[this.resourceKey] || []
      const stats = base.stats.map((item, index) => {
        if (index === 0 && (this.resourceKey === 'skills' || this.resourceKey === 'mcps' || this.resourceKey === 'agents' || this.resourceKey === 'models')) {
          return [item[0], String(rows.length), item[2]]
        }
        return item
      })
      return { ...base, rows, stats }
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
      // 同一组件被多个资源路由复用时 mounted 不会重复触发，
      // 切换资源页时重新加载，命中数据层缓存则不会产生额外请求
      this.loadData()
    },
    keyword() { this.currentPage = 1 },
    activeCategory() { this.currentPage = 1 },
    statusFilter() { this.currentPage = 1 }
  },

  mounted() {
    this.loadData()
  },

  methods: {
    /**
     * 刷新数据：清除缓存后强制重新拉取，适用于后端数据或配置发生变化
     * @returns {Promise<void>} 刷新完成
     */
    async refreshData() {
      clearPlatformDataCache()
      await this.loadData(true)
    },

    /**
     * 拉取真实平台数据并覆盖可用数据块
     * 接口未启用或某块请求失败时保留页面默认数据
     * @param {boolean} force 是否忽略缓存强制刷新
     * @returns {Promise<void>} 加载完成
     */
    async loadData(force = false) {
      this.loading = true
      try {
        const data = await loadPlatformData({ force })
        if (!data.enabled) return
        const incoming = {
          agents: data.agents,
          skills: data.skills,
          mcps: data.mcps,
          models: data.models,
          tasks: data.tasks
        }
        Object.keys(incoming).forEach(key => {
          if (incoming[key]) this.rows[key] = incoming[key]
        })
      } finally {
        this.loading = false
      }
    },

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
      this.$message.info(`${this.config.addText}功能将在提供表单后对接 AgentScope 写入接口`)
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
