# 仙侠 SLG + VN 游戏开发设计文档

## 1. 项目愿景

| 项目 | 内容 |
|------|------|
| **题材** | 修仙、养成、宗门模拟 |
| **目标** | 低美术成本、高叙事逻辑、数值驱动的轻量级 SLG |
| **工具链** | Cocos Creator 3.8.7 + Claude Code (逻辑) + Minimax 2.7 (文本/文案/图片效果审核) + Cocos MCP (场景操作) + 图片生成mcp + 图片处理mcp |

---

## 2. 核心系统架构

### 2.1 数据驱动设计 (Core Data)

**设计原则**：所有逻辑必须与表现层分离，实现最大复用。

#### 状态管理 (PlayerModel)

```typescript
interface PlayerModel {
    level: number;      // 境界
    exp: number;        // 经验
    stone: number;      // 灵石
    stamina: number;    // 精力
}
```

#### 静态配置 (JSON)

| 文件 | 用途 |
|------|------|
| `Levels.json` | 境界名称（练气、筑基等）及对应数值阈值 |
| `Quests.json` | 随机任务模板，包含成功率、奖励倍率 |
| `Dialogs.json` | VN 剧情脚本 |

---

### 2.2 视觉小说模块 (VN Module)

**核心组件**：`DialogueSystem`

#### 复用方案

| 要素 | 实现方式 |
|------|----------|
| 舞台管理 | 固定左/中/右三个立绘槽位 |
| 背景切换 | 同一 Prefab，仅更换图片路径 |
| 指令集 | 简易 DSL：`[Character:A, Expression:Happy, Text:你好]` |

---

### 2.3 养成与任务循环 (SLG Loop)

#### 数值曲线设计

| 阶段 | 策略 | 说明 |
|------|------|------|
| **前期（线性）** | 剧情引导 | 专注叙事，快速获得灵石，确立目标 |
| **中期（循环）** | 宗门看板 | 解锁后，玩家在「练功(耗精力+经验)」与「任务(耗精力+灵石)」间抉择 |

#### 复用策略

所有任务界面共用同一布局，通过动态读取 JSON 渲染任务内容。

---

## 3. 阶段性开发路线图

### 第一阶段：基础设施 (The Foundation)

- [ ] 建立 `GameManager` 全局单例
- [ ] 编写 `DataManager` 负责 JSON 加载与存档
- [ ] 使用 Cocos MCP 搭建基础 UI 层级：`Background Layer > Character Layer > UI Layer`

**验收标准**：控制台打印 `Game Started`，界面可正常切换场景

---

### 第二阶段：VN 剧情引擎 (Narrative Engine)

- [ ] 实现打字机文字效果
- [ ] 实现剧情分支跳转（基于 A/B 选项切换不同 JSON 节点）
- [ ] 集成立绘渐隐渐现动效

**验收标准**：可播放完整第一章剧情，支持至少 2 种分支选择

---

### 第三阶段：数值养成系统 (Progression)

- [ ] 制作主界面底栏：等级条、灵石显示
- [ ] 实现「闭关/执行任务」的进度条倒计时逻辑
- [ ] 编写随机任务生成器，根据等级区间筛选 `Quests.json`

**验收标准**：
- 玩家可消耗精力进行练功或任务
- 数值随时间/操作正确变化

---

### 第四阶段：资源打磨与结局 (Polish)

- [ ] 接入 Minimax 2.7 生成的润色文案
- [ ] 设计最终战「魔尊」的特殊数值校验（战力达标触发胜利剧情）

**验收标准**：存在完整结局流程，文案经过 AI 润色

---

## 4. 素材复用规范 (Efficiency Rules)

### UI 统一
- 所有按钮、边框使用九宫格 (9-Slicing) 拉伸
- 仅使用一套「古风」UI 资源

### 氛围调色
- 环境变化不换图，通过 Cocos 内置滤镜或调整 Sprite 的 `Color` 属性实现
- 示例：夜晚调蓝 (`color: #1a1a3e`)，魔界调红 (`color: #3e1a1a`)

---

## 5. 技术备注

### Cocos Creator 3.8.7 关键 API

| 功能 | API |
|------|-----|
| 节点层级 | `node.addChild()`, `node.setSiblingIndex()` |
| 动画 | `Tween.create()` 或 Animation Component |
| 颜色调整 | `sprite.color = new Color(r, g, b, a)` |
| JSON 加载 | `resources.load()` + `JSON.parse()` |
| 定时器 | `schedule()`, `unschedule()` |

### 文件结构建议

```
assets/
├── prefabs/
│   ├── DialogueSystem.prefab
│   ├── Background.prefab
│   └── CharacterSlot.prefab
├── scripts/
│   ├── core/
│   │   ├── GameManager.ts
│   │   └── DataManager.ts
│   ├── vn/
│   │   └── DialogueSystem.ts
│   └── slg/
│       └── PlayerModel.ts
├── resources/
│   ├── data/
│   │   ├── Levels.json
│   │   ├── Quests.json
│   │   └── Dialogs.json
│   └── textures/
└── audio/
```

---

*文档版本：v1.0 | 最后更新：2026-04-22*
