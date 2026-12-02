# Agent 命令响应契约（接口约定）

> 本文档定义**后台 Agent / MCP tool 将自然语言转为命令 IR 后返回的统一 JSON 结构**，供前端解析与校验。
>
> - **权威 Schema**：`src/commands/command.schema.json`（JSON Schema，可作后台接口文档、MCP tool 的 outputSchema）。
> - **运行时校验**：`src/commands/ir.js` 的 `validateCommand`（与 schema 规则一致）。
> - **前端调用**：`src/commands/parser.js` 的 `callAgent`。
>
> 分工边界：**前端只约定接口结构，不实现后台**。后台 Agent 由后台同事负责，前端通过环境变量 `VITE_AGENT_ENABLED=true` 开启，失败自动降级本地规则解析。

---

## 一、整体结构（三层信封）

Agent 每次调用返回一个「信封」，内部承载「命令」：

```
信封 envelope ── ok / message / clarify / error
   └── command ── op / type / preset / points / targetId ...
```

- **信封层**：表达调用结果（成功 / 需要澄清 / 失败），每次调用都返回。
- **命令层**：命令 IR，是标绘动作的结构化描述。
- **校验层**：前端 `validateCommand` 对命令做白名单拦截，防幻觉。

---

## 二、信封字段定义

| 字段 | 类型 | 必填 | 说明 |
|------|------|------|------|
| `ok` | boolean | ✅ | 是否成功识别指令 |
| `message` | string \| null | 否 | 给人看的回复文案（如「已生成警戒区」） |
| `clarify` | string \| null | 否 | 需要澄清时返回追问文本，此时 `command` 为 null |
| `clarifyOptions` | string[] | 否 | 澄清时的候选选项（可选） |
| `command` | object \| null | 条件 | 命令 IR，`ok=true` 时必填 |
| `error` | string \| null | 否 | 失败原因，`ok=false` 时返回 |

---

## 三、命令 IR 字段定义

| 字段 | 类型 | 必填 | 说明 |
|------|------|------|------|
| `op` | string | ✅ | 操作类型：`draw` / `setStyle` / `focus` / `clear` / `list` |
| `id` | string | 否 | 标绘要素唯一 ID（缺省由前端生成） |
| `type` | string | 条件 | 几何类型：`point` / `polyline` / `polygon`（`draw` 时必填） |
| `preset` | string | 否 | 样式预设 ID（白名单引用，见下文） |
| `points` | array | 条件 | 坐标点集（`draw` 时必填） |
| `targetId` | string | 条件 | 目标设备 ID（`focus` / `setStyle` 时必填） |
| `range` | number | 否 | 相机距目标距离（米，`focus` 可选） |

### 坐标点（lonlat）

```json
{ "lon": 112, "lat": 12, "height": 0 }
```

- `lon`：经度（WGS84，-180 ~ 180）
- `lat`：纬度（WGS84，-90 ~ 90）
- `height`：高度（米，可选，默认 0）

---

## 四、样式预设白名单（preset）

LLM **只能引用以下预设 ID**，禁止编造样式值（颜色、材质、GLSL 等），由前端 StyleResolver 翻译为 Cesium 渲染参数。

```
friendly  hostile  neutral
alertZone  warningZone
sat-lean  sat-alert  sat-offline
radar-friendly  radar-hostile  radar-neutral
rocket-friendly  rocket-hostile
air-hostile  ship-hostile  station-friendly
default
```

---

## 五、响应示例

### 1. 成功：画警戒区

```json
{
  "ok": true,
  "message": "已在南海海域生成红色警戒区",
  "clarify": null,
  "command": {
    "op": "draw",
    "id": "alert-zone-1",
    "type": "polygon",
    "preset": "alertZone",
    "points": [
      { "lon": 112, "lat": 12 },
      { "lon": 118, "lat": 12 },
      { "lon": 118, "lat": 16 },
      { "lon": 114, "lat": 18 },
      { "lon": 112, "lat": 16 }
    ]
  },
  "error": null
}
```

### 2. 成功：聚焦卫星

```json
{
  "ok": true,
  "message": "已定位到国际空间站",
  "clarify": null,
  "command": {
    "op": "focus",
    "targetId": "SAT-ISS",
    "range": 500000
  },
  "error": null
}
```

### 3. 需要澄清（多候选，不硬猜）

```json
{
  "ok": false,
  "message": null,
  "clarify": "你指的是哪个空间站？",
  "clarifyOptions": ["国际空间站", "天宫空间站"],
  "command": null,
  "error": null
}
```

### 4. 识别失败

```json
{
  "ok": false,
  "message": null,
  "clarify": null,
  "command": null,
  "error": "无法识别该指令"
}
```

---

## 六、HTTP 接口约定

前端 `callAgent` 按以下约定调用后台：

```
POST {VITE_AGENT_URL || '/api/agent/parse'}
Content-Type: application/json

请求体：
{
  "text": "在南海海域画一个红色警戒区",
  "context": {              // 可选，供 Agent 实体消歧
    "targets": [ /* TargetData[] 设备列表 */ ]
  }
}

响应体：即上文「信封」结构
```

---

## 七、前端处理流程

```
用户输入
  → parseCommand(text, context)
      ├─ VITE_AGENT_ENABLED=true → callAgent() 调后台
      │     ├─ 成功 → validateCommand 校验 → 执行
      │     ├─ 需澄清 → 展示 clarify 追问
      │     └─ 失败/不可达 → 降级本地规则解析
      └─ 缺省 → 本地规则解析 parseNaturalLanguage()
```

---

## 八、MCP 使用说明

本契约可直接作为 MCP tool 的输出结构：

- **`command.schema.json`** 可作为 MCP tool 的 `outputSchema`（或内嵌进 tool 描述），让 LLM 明确该输出什么字段。
- **`preset` 白名单**在 MCP 场景下尤其重要：LLM 只做参数选择（引用预设），不做样式创作，从而避免幻觉。
- 建议 MCP tool 的 `inputSchema` 只暴露 `text`（+ 可选 `context`），输出严格约束为本契约的「信封」结构。
