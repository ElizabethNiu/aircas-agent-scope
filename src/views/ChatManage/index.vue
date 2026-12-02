<template>
  <div class="chat-view">
    <chat-session-sidebar class="chat-side" @new-chat="handleNewChat" />
    <chat-message-panel
      class="chat-main"
      @new-chat="handleNewChat"
      @toggle-detail="detailOpen = !detailOpen"
    />
    <chat-collaboration-panel
      v-if="detailOpen"
      class="chat-panel"
      @close="detailOpen = false"
    />
  </div>
</template>

<script>
import ChatSessionSidebar from '@/views/ChatManage/components/ChatSessionSidebar.vue'
import ChatMessagePanel from '@/views/ChatManage/components/ChatMessagePanel.vue'
import ChatCollaborationPanel from '@/views/ChatManage/components/ChatCollaborationPanel.vue'

/**
 * 对话管理页面
 * 负责三栏布局骨架、跨栏状态（协同面板显隐、新建对话）与平台数据初始化，
 * 各栏内部的数据、方法与样式内聚在对应子组件中
 * @author ElizabethNiu / elizaniu18@gmail.com
 * @since 2026-12-02 14:44:36
 */
export default {
  name: 'ChatManageIndex',

  components: {
    ChatSessionSidebar,
    ChatMessagePanel,
    ChatCollaborationPanel
  },

  data() {
    return {
      // 右侧协同面板显隐（由消息面板头部按钮切换）
      detailOpen: true
    }
  },

  computed: {
    /**
     * 对话页面 store
     * @returns {object} store 实例
     */
    chatStore() {
      return this.$store.chat
    }
  },

  mounted() {
    // 拉取真实智能体/技能/模型/会话/任务数据，覆盖本模块默认展示数据
    this.chatStore.loadPlatformData()
  },

  methods: {
    /**
     * 新建对话：统一入口，消息面板监听会话变化后自动清空草稿
     * @returns {void}
     */
    handleNewChat() {
      this.chatStore.createSession()
    }
  }
}
</script>

<style lang="scss" scoped>
.chat-view {
  display: grid;
  grid-template-columns: 226px minmax(0, 1fr) 300px;
  gap: 12px;
  height: calc(100vh - 152px);
  min-height: 620px;
}

/* 三栏公共卡片外观，通过子节点 class 自动作用到各子组件根节点 */
.chat-side,
.chat-main,
.chat-panel {
  min-width: 0;
  border: 1px solid var(--line);
  border-radius: 18px;
  background: var(--panel);
  box-shadow: var(--shadow);
  overflow: hidden;
}
</style>
