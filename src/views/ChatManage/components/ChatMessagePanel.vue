<template>
  <section class="message-panel">
    <div class="chat-main-head">
      <div class="chat-main-title">
        <el-icon><ChatLineSquare /></el-icon>
        <div>
          <strong>{{ currentSession?.title || '新对话' }}</strong>
          <small
            >{{ currentProject ? currentProject.name : '独立对话' }} ·
            {{ chatStore.selectedAgentName }}</small
          >
        </div>
      </div>
      <div class="chat-main-actions">
        <el-tooltip content="对话详情" placement="bottom">
          <el-button circle text @click="$emit('toggle-detail')"
            ><el-icon><Tickets /></el-icon
          ></el-button>
        </el-tooltip>
        <el-tooltip content="新建对话" placement="bottom">
          <el-button circle text @click="$emit('new-chat')"
            ><el-icon><Plus /></el-icon
          ></el-button>
        </el-tooltip>
      </div>
    </div>

    <div ref="messageList" class="messages">
      <div v-if="!currentMessages.length" class="welcome">
        <div class="welcome-mark">
          <el-icon><ChatDotRound /></el-icon>
        </div>
        <h2>从一个新任务开始</h2>
        <p>选择智能体、技能、模型和项目目录，然后描述你希望完成的目标。</p>
        <div class="suggestions">
          <button
            v-for="prompt in suggestions"
            :key="prompt"
            type="button"
            class="suggestion"
            @click="sendPrompt(prompt)"
          >
            {{ prompt }}
          </button>
        </div>
      </div>

      <template v-else>
        <div
          v-for="(message, index) in currentMessages"
          :key="index"
          class="message"
          :class="message.role"
        >
          <template v-if="message.role === 'assistant'">
            <div class="msg-meta">协同助手 · {{ message.time || '刚刚' }}</div>
            <div class="msg-body">
              <div class="msg-text">{{ message.text }}</div>
              <div v-if="message.steps?.length" class="msg-steps">
                <div
                  v-for="(step, stepIndex) in message.steps"
                  :key="stepIndex"
                  class="msg-step"
                >
                  <span class="step-index">0{{ stepIndex + 1 }}</span>
                  <div class="step-copy">
                    <strong>{{ step.name }}</strong>
                    <span>{{ step.detail }}</span>
                  </div>
                  <status-tag :text="step.status" />
                </div>
              </div>
            </div>
          </template>
          <template v-else>
            <div class="user-bubble">{{ message.text }}</div>
          </template>
        </div>
      </template>
    </div>

    <div class="chat-input">
      <div class="composer-tools">
        <el-dropdown trigger="click" @command="handleAgentCommand">
          <button class="composer-tool" type="button">
            <el-icon><User /></el-icon
            ><span>{{ chatStore.selectedAgentName }}</span
            ><el-icon><ArrowDown /></el-icon>
          </button>
          <template #dropdown>
            <el-dropdown-menu>
              <template
                v-for="(option, groupName) in agentOptionGroups"
                :key="groupName"
              >
                <div class="dropdown-group-title">{{ groupName }}</div>
                <el-dropdown-item
                  v-for="item in option"
                  :key="item.kind + item.id"
                  :command="item"
                  :class="{ 'is-selected': isAgentSelected(item) }"
                >
                  {{ item.name
                  }}<span class="dropdown-item-desc">{{ item.desc }}</span>
                </el-dropdown-item>
              </template>
            </el-dropdown-menu>
          </template>
        </el-dropdown>

        <el-popover placement="top-start" :width="260" trigger="click">
          <template #reference>
            <button class="composer-tool" type="button">
              <el-icon><MagicStick /></el-icon
              ><span>技能 {{ chatStore.selectedSkills.length }}</span
              ><el-icon><ArrowDown /></el-icon>
            </button>
          </template>
          <div class="picker-title">添加技能</div>
          <div class="picker-list">
            <button
              v-for="item in chatStore.skillOptions"
              :key="item.id"
              type="button"
              class="picker-item"
              :class="{ active: chatStore.selectedSkills.includes(item.id) }"
              @click="toggleSkill(item.id)"
            >
              <span
                ><strong>{{ item.name }}</strong
                ><small>{{ item.desc }}</small></span
              >
              <el-icon v-if="chatStore.selectedSkills.includes(item.id)"
                ><Check
              /></el-icon>
              <el-icon v-else><Plus /></el-icon>
            </button>
          </div>
        </el-popover>

        <el-dropdown
          trigger="click"
          @command="chatStore.selectedModel = $event"
        >
          <button class="composer-tool" type="button">
            <el-icon><Cpu /></el-icon
            ><span>{{ chatStore.selectedModelName }}</span
            ><el-icon><ArrowDown /></el-icon>
          </button>
          <template #dropdown>
            <el-dropdown-menu>
              <el-dropdown-item
                v-for="item in chatStore.modelOptions"
                :key="item.id"
                :command="item.id"
                :class="{
                  'is-selected': chatStore.selectedModel === item.id,
                }"
              >
                {{ item.name
                }}<span class="dropdown-item-desc">{{ item.desc }}</span>
              </el-dropdown-item>
            </el-dropdown-menu>
          </template>
        </el-dropdown>

        <span v-if="currentProject" class="project-path-chip">
          <el-icon><FolderOpened /></el-icon>{{ currentProject.name }}
        </span>
      </div>

      <div class="composer">
        <el-input
          v-model="draft"
          type="textarea"
          :rows="2"
          resize="none"
          placeholder="输入任务，按 Enter 发送…"
          @keydown.enter.exact.prevent="handleSend"
        />
        <el-button
          v-if="chatStore.generating && chatStore.apiEnabled"
          class="send-btn stop-btn"
          circle
          title="停止生成"
          @click="handleStop"
        >
          <el-icon><Close /></el-icon>
        </el-button>
        <el-button
          v-else
          class="send-btn"
          type="primary"
          circle
          :loading="chatStore.generating"
          :disabled="!draft.trim()"
          @click="handleSend"
        >
          <el-icon v-if="!chatStore.generating"><Promotion /></el-icon>
        </el-button>
      </div>
      <div class="composer-hint">
        Enter 发送 · Shift + Enter 换行 ·
        <span :class="chatStore.apiEnabled ? 'mode-online' : 'mode-mock'">
          {{
            chatStore.apiEnabled
              ? '已连接 AgentScope AG-UI 接口'
              : '演示数据模式（未接入 AgentScope API）'
          }}
        </span>
        <span v-if="chatStore.lastError" class="mode-error">
          · {{ chatStore.lastError }}</span
        >
      </div>
    </div>
  </section>
</template>

<script>
/**
 * 对话管理 - 消息面板
 * 负责欢迎页、消息流、资源选择器与输入框；发送消息交由页面 store 处理
 * @author ElizabethNiu / elizaniu18@gmail.com
 * @since 2026-12-02 14:44:36
 */
export default {
  name: 'ChatMessagePanel',

  emits: ['new-chat', 'toggle-detail'],

  data() {
    return {
      // 输入框草稿
      draft: '',
      // 欢迎页建议提示词
      suggestions: [
        '调研三家主流智能体平台并输出对比报告',
        '分析本周异常任务并给出优化建议',
        '检索企业知识库中关于 MCP 的设计文档',
        '统计各模型调用量并生成趋势摘要',
      ]
    }
  },

  computed: {
    /**
     * 对话页面 store
     * @returns {object} store 实例
     */
    chatStore() {
      return this.$store.chat
    },

    /**
     * 当前会话
     * @returns {object|null} 会话
     */
    currentSession() {
      return this.chatStore.currentSession
    },

    /**
     * 当前项目
     * @returns {object|null} 项目
     */
    currentProject() {
      return this.chatStore.currentProject
    },

    /**
     * 当前会话消息
     * @returns {Array} 消息列表
     */
    currentMessages() {
      return this.currentSession?.messages || []
    },

    /**
     * 按分组整理智能体选项
     * @returns {object} 分组映射
     */
    agentOptionGroups() {
      return this.chatStore.agentOptions.reduce((groups, item) => {
        ;(groups[item.group] = groups[item.group] || []).push(item)
        return groups
      }, {})
    }
  },

  watch: {
    /**
     * 切换会话时清空草稿并滚动到底部
     * @returns {void}
     */
    'chatStore.activeSessionId'() {
      this.draft = ''
      this.$nextTick(() => this.scrollToBottom())
    }
  },

  mounted() {
    this.scrollToBottom()
  },

  methods: {
    /**
     * 滚动消息列表到底部
     * @returns {void}
     */
    scrollToBottom() {
      const list = this.$refs.messageList
      if (list) list.scrollTop = list.scrollHeight
    },

    /**
     * 判断智能体是否被选中
     * @param {object} option 智能体选项
     * @returns {boolean} 是否选中
     */
    isAgentSelected(option) {
      const selected = this.chatStore.selectedAgent
      return selected.kind === option.kind && selected.id === option.id
    },

    /**
     * 选择智能体
     * @param {object} option 智能体选项
     * @returns {void}
     */
    handleAgentCommand(option) {
      this.chatStore.selectedAgent = { kind: option.kind, id: option.id }
    },

    /**
     * 切换技能选择
     * @param {string} id 技能 ID
     * @returns {void}
     */
    toggleSkill(id) {
      const list = this.chatStore.selectedSkills
      const index = list.indexOf(id)
      if (index === -1) list.push(id)
      else list.splice(index, 1)
    },

    /**
     * 点击建议提示词直接发送
     * @param {string} prompt 提示词
     * @returns {void}
     */
    sendPrompt(prompt) {
      this.draft = prompt
      this.handleSend()
    },

    /**
     * 发送消息，交由页面 store 按配置走 AG-UI 流式接口或演示数据
     * @returns {void}
     */
    handleSend() {
      const text = this.draft.trim()
      if (!text || this.chatStore.generating) return

      this.draft = ''
      this.scrollToBottom()
      this.chatStore.sendMessage(text)
    },

    /**
     * 停止当前流式生成
     * @returns {void}
     */
    handleStop() {
      this.chatStore.cancelStream()
    }
  }
}
</script>

<style lang="scss" scoped>
.message-panel {
  display: flex;
  flex-direction: column;
}

.chat-main-head {
  min-height: 62px;
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 12px;
  padding: 10px 16px;
  border-bottom: 1px solid var(--line);
}

.chat-main-title {
  display: flex;
  align-items: center;
  gap: 10px;
  min-width: 0;

  > .el-icon {
    color: var(--accent);
    font-size: 18px;
  }

  strong {
    display: block;
    font-size: calc(14px * var(--font-scale));
  }

  small {
    display: block;
    margin-top: 2px;
    color: var(--muted);
    font-size: calc(11px * var(--font-scale));
  }
}

.chat-main-actions {
  display: flex;
  gap: 4px;
}

.messages {
  flex: 1;
  min-height: 0;
  overflow-y: auto;
  padding: 20px;
  display: flex;
  flex-direction: column;
  gap: 16px;
}

.welcome {
  margin: auto;
  max-width: 440px;
  text-align: center;

  .welcome-mark {
    width: 52px;
    height: 52px;
    margin: 0 auto 16px;
    display: grid;
    place-items: center;
    border-radius: 16px;
    background: var(--accent-soft);
    color: var(--accent);
    font-size: 24px;
  }

  h2 {
    margin: 0;
    font-size: calc(26px * var(--font-scale));
    letter-spacing: -0.04em;
  }

  p {
    margin: 8px 0 0;
    color: var(--muted);
    font-size: calc(12px * var(--font-scale));
    line-height: 1.7;
  }
}

.suggestions {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 8px;
  margin-top: 18px;
}

.suggestion {
  padding: 10px;
  border: 1px solid var(--line);
  border-radius: 12px;
  background: var(--panel-soft);
  color: var(--text);
  cursor: pointer;
  text-align: left;
  font-size: calc(11px * var(--font-scale));
  line-height: 1.5;

  &:hover {
    border-color: var(--accent);
    color: var(--accent);
    background: var(--accent-soft);
  }
}

.message {
  max-width: 86%;
  font-size: calc(12px * var(--font-scale));
  line-height: 1.7;

  &.user {
    align-self: flex-end;
  }
  &.assistant {
    align-self: flex-start;
    width: 100%;
  }
}

.user-bubble {
  padding: 10px 14px;
  border-radius: 15px 15px 4px 15px;
  background: var(--accent);
  color: var(--panel);
}

.msg-meta {
  margin-bottom: 5px;
  color: var(--muted);
  font-size: calc(10px * var(--font-scale));
}

.msg-body {
  padding: 12px 14px;
  border-radius: 4px 15px 15px 15px;
  background: var(--panel-soft);
  border: 1px solid var(--line);
}

.msg-steps {
  display: grid;
  gap: 6px;
  margin-top: 12px;
}

.msg-step {
  display: flex;
  align-items: center;
  gap: 10px;
  padding: 8px 10px;
  border-radius: 10px;
  background: var(--panel);

  .step-index {
    color: var(--muted-2);
    font-size: calc(11px * var(--font-scale));
    font-weight: 700;
  }

  .step-copy {
    flex: 1;
    min-width: 0;
  }
  strong {
    display: block;
    font-size: calc(12px * var(--font-scale));
  }
  span {
    display: block;
    color: var(--muted);
    font-size: calc(11px * var(--font-scale));
  }
}

.chat-input {
  padding: 12px;
  border-top: 1px solid var(--line);
}

.composer-tools {
  display: flex;
  align-items: center;
  gap: 7px;
  margin-bottom: 8px;
  flex-wrap: wrap;
}

.composer-tool {
  display: inline-flex;
  align-items: center;
  gap: 5px;
  min-height: 30px;
  padding: 5px 9px;
  border: 1px solid var(--line);
  border-radius: 9px;
  background: var(--panel-soft);
  color: var(--text);
  cursor: pointer;
  font-size: calc(11px * var(--font-scale));
  white-space: nowrap;

  &:hover {
    border-color: var(--accent);
    color: var(--accent);
  }
}

.project-path-chip {
  display: inline-flex;
  align-items: center;
  gap: 5px;
  margin-left: auto;
  color: var(--muted);
  font-size: calc(11px * var(--font-scale));
}

.composer {
  display: flex;
  align-items: flex-end;
  gap: 8px;
  padding: 8px 8px 8px 12px;
  border: 1px solid var(--line-strong);
  border-radius: 15px;
  background: var(--panel);

  :deep(.el-textarea__inner) {
    box-shadow: none;
    background: transparent;
    color: var(--text);
    font-size: calc(13px * var(--font-scale));
    line-height: 1.6;
  }
}

.send-btn {
  flex: 0 0 auto;
  width: 38px;
  height: 38px;
  background: var(--accent);
  border-color: var(--accent);
}

.stop-btn {
  color: var(--red);
  border-color: var(--line);
  background: var(--panel);
}

.composer-hint {
  margin-top: 6px;
  color: var(--muted-2);
  font-size: calc(10px * var(--font-scale));

  .mode-online {
    color: var(--green);
  }
  .mode-error {
    color: var(--red);
  }
}

.dropdown-group-title {
  padding: 8px 12px 4px;
  color: var(--muted);
  font-size: calc(10px * var(--font-scale));
  font-weight: 700;
  letter-spacing: 0.05em;
}

.dropdown-item-desc {
  margin-left: 8px;
  color: var(--muted);
  font-size: calc(10px * var(--font-scale));
}

.picker-title {
  margin-bottom: 8px;
  font-size: calc(13px * var(--font-scale));
  font-weight: 700;
}

.picker-list {
  display: grid;
  gap: 4px;
}

.picker-item {
  width: 100%;
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 8px;
  padding: 7px 9px;
  border: 0;
  border-radius: 8px;
  background: transparent;
  color: var(--text);
  cursor: pointer;
  text-align: left;

  strong {
    display: block;
    font-size: calc(12px * var(--font-scale));
  }
  small {
    display: block;
    color: var(--muted);
    font-size: calc(10px * var(--font-scale));
  }
  &:hover {
    background: var(--panel-soft);
  }
  &.active {
    color: var(--accent);
    background: var(--accent-soft);
  }
}
</style>
