<template>
  <main class="login-page">
    <section class="login-intro">
      <div class="brand">
        <span class="brand-mark"><el-icon><Cpu /></el-icon></span>
        <span>AgentScope 智能平台</span>
      </div>
      <div class="intro-content">
        <span class="intro-eyebrow">AGENT WORKSPACE</span>
        <h1>让智能体协同<br />成为你的工作方式</h1>
        <p>统一连接智能体、技能、工具与模型，构建可追溯、可复用的智能工作空间。</p>
        <div class="intro-features">
          <span><el-icon><ChatDotRound /></el-icon>项目化对话</span>
          <span><el-icon><Connection /></el-icon>多智能体协同</span>
          <span><el-icon><Monitor /></el-icon>全链路监控</span>
        </div>
      </div>
      <p class="copyright">AgentScope · 智能体开发与协作平台</p>
    </section>

    <section class="login-panel">
      <div class="login-form-wrap">
        <div class="form-heading">
          <h2>欢迎回来</h2>
          <p>登录你的账号，进入智能工作空间</p>
        </div>

        <el-form
          ref="formRef"
          :model="form"
          :rules="rules"
          label-position="top"
          size="large"
          class="login-form"
          @submit.prevent="handleLogin"
        >
          <el-form-item label="用户名" prop="username">
            <el-input v-model="form.username" placeholder="请输入用户名" autocomplete="username" clearable>
              <template #prefix><el-icon><User /></el-icon></template>
            </el-input>
          </el-form-item>

          <el-form-item label="密码" prop="password">
            <el-input
              v-model="form.password"
              type="password"
              placeholder="请输入密码"
              autocomplete="current-password"
              show-password
            >
              <template #prefix><el-icon><Lock /></el-icon></template>
            </el-input>
          </el-form-item>

          <div class="form-options">
            <el-checkbox v-model="remember">记住登录状态</el-checkbox>
            <el-button link type="primary" @click="fillDemoAccount">使用演示账号</el-button>
          </div>

          <el-button
            native-type="submit"
            type="primary"
            class="submit-btn"
            :loading="loading"
          >
            {{ loading ? '正在登录…' : '登 录' }}
          </el-button>
        </el-form>

        <div class="demo-tip">
          <el-icon><InfoFilled /></el-icon>
          <span>演示账号：admin / 123456</span>
        </div>
        <p class="form-footer">登录即表示你同意平台的使用规范与隐私政策</p>
      </div>
    </section>
  </main>
</template>

<script>
import loginApi from '@/login/apis'
import { trimInput } from '@/login/utils'

/**
 * 登录页面
 * 提供账号密码表单校验，登录成功后进入平台总览
 * @author ElizabethNiu / elizaniu18@gmail.com
 * @since 2026-12-02 15:31:01
 */
export default {
  name: 'LoginView',

  data() {
    return {
      // 登录表单
      form: {
        username: '',
        password: ''
      },
      // 表单提交状态
      loading: false,
      // 记住登录状态；关闭时仅在当前浏览器会话内有效
      remember: true,
      // 表单校验规则
      rules: {
        username: [
          { required: true, message: '请输入用户名', trigger: 'blur' },
          { min: 2, max: 30, message: '用户名长度应为 2 到 30 个字符', trigger: 'blur' }
        ],
        password: [
          { required: true, message: '请输入密码', trigger: 'blur' },
          { min: 6, max: 32, message: '密码长度应为 6 到 32 个字符', trigger: 'blur' }
        ]
      }
    }
  },

  methods: {
    /**
     * 填充演示账号
     * @returns {void}
     */
    fillDemoAccount() {
      this.form.username = 'admin'
      this.form.password = '123456'
      this.$refs.formRef?.clearValidate()
    },

    /**
     * 提交登录表单
     * @returns {Promise<void>}
     */
    async handleLogin() {
      if (this.loading) return
      const valid = await this.$refs.formRef.validate().catch(() => false)
      if (!valid) return

      this.loading = true
      try {
        const user = await loginApi.login({
          username: trimInput(this.form.username),
          password: this.form.password
        })
        this.$store.login.setUser(user, this.remember)
        this.$message.success('登录成功，欢迎回来')
        this.$router.replace({ name: 'overview' })
      } catch (error) {
        this.$message.error(error.message || '登录失败，请稍后重试')
      } finally {
        this.loading = false
      }
    }
  }
}
</script>

<style lang="scss" scoped>
.login-page {
  min-height: 100vh;
  display: grid;
  grid-template-columns: minmax(360px, 1fr) minmax(420px, 0.85fr);
  background: var(--bg);
  color: var(--text);
}

.login-intro {
  position: relative;
  display: flex;
  flex-direction: column;
  padding: 40px 7vw;
  overflow: hidden;
  background:
    radial-gradient(circle at 15% 85%, var(--accent-soft), transparent 42%),
    linear-gradient(135deg, var(--panel), var(--bg));
  border-right: 1px solid var(--line);

  &::after {
    content: '';
    position: absolute;
    right: -120px;
    bottom: -120px;
    width: 360px;
    height: 360px;
    border: 1px solid var(--line);
    border-radius: 50%;
    box-shadow: 0 0 0 50px var(--accent-soft), 0 0 0 100px transparent;
    opacity: 0.5;
    pointer-events: none;
  }
}

.brand {
  display: flex;
  align-items: center;
  gap: 12px;
  font-size: calc(17px * var(--font-scale));
  font-weight: 700;
}

.brand-mark {
  width: 42px;
  height: 42px;
  display: grid;
  place-items: center;
  border-radius: 13px;
  background: var(--accent);
  color: var(--panel);
  font-size: 22px;
}

.intro-content {
  flex: 1;
  display: flex;
  flex-direction: column;
  justify-content: center;
  padding: 48px 0;
}

.intro-eyebrow {
  color: var(--accent);
  font-size: calc(11px * var(--font-scale));
  font-weight: 700;
  letter-spacing: 0.18em;
}

.intro-content h1 {
  margin: 20px 0;
  font-size: calc(42px * var(--font-scale));
  line-height: 1.25;
  letter-spacing: -0.04em;
}

.intro-content p {
  max-width: 480px;
  margin: 0;
  color: var(--muted);
  font-size: calc(14px * var(--font-scale));
  line-height: 1.9;
}

.intro-features {
  display: flex;
  flex-wrap: wrap;
  gap: 18px;
  margin-top: 32px;
  color: var(--muted);
  font-size: calc(12px * var(--font-scale));

  span { display: inline-flex; align-items: center; gap: 6px; }
  .el-icon { color: var(--accent); font-size: 17px; }
}

.copyright {
  margin: 0;
  color: var(--muted-2);
  font-size: calc(11px * var(--font-scale));
}

.login-panel {
  display: grid;
  place-items: center;
  padding: 48px 32px;
}

.login-form-wrap {
  width: min(100%, 380px);
}

.form-heading {
  margin-bottom: 32px;

  h2 { margin: 0 0 10px; font-size: calc(28px * var(--font-scale)); letter-spacing: -0.03em; }
  p { margin: 0; color: var(--muted); font-size: calc(13px * var(--font-scale)); }
}

.login-form {
  :deep(.el-form-item__label) { color: var(--text); font-weight: 600; }
  :deep(.el-input__wrapper) { min-height: 44px; background: var(--panel); }
}

.form-options {
  display: flex;
  align-items: center;
  justify-content: space-between;
  margin: 4px 0 24px;
}

.submit-btn {
  width: 100%;
  height: 46px;
  font-size: calc(14px * var(--font-scale));
  letter-spacing: 0.1em;
}

.demo-tip {
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 7px;
  margin-top: 22px;
  padding: 10px;
  border-radius: 10px;
  background: var(--accent-soft);
  color: var(--accent);
  font-size: calc(12px * var(--font-scale));
}

.form-footer {
  margin: 24px 0 0;
  color: var(--muted-2);
  text-align: center;
  font-size: calc(11px * var(--font-scale));
}

@media (max-width: 860px) {
  .login-page { grid-template-columns: 1fr; }
  .login-intro { display: none; }
  .login-panel { padding: 32px 24px; }
}
</style>
