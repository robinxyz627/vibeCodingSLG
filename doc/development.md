# 仙侠SLG开发细化方案

> 本文档是 `demo.md` 的细化补充，用于指导具体开发

---

## 核心架构：逻辑与渲染分离

```
assets/scripts/
├── core/                    # 纯TS，可CLI测试
│   ├── GameManager.ts       # 全局单例，状态机入口
│   ├── DataManager.ts       # JSON加载/存档
│   ├── PlayerModel.ts       # 玩家数据模型
│   ├── DialogueEngine.ts    # 对话引擎（无渲染）
│   └── QuestEngine.ts       # 任务引擎（数值计算）
├── renderer/                # Cocos渲染层
│   ├── DialogueUI.ts        # 对话系统UI
│   ├── QuestUI.ts           # 任务界面UI
│   └── MainUI.ts            # 主界面底栏
└── cli/
    └── debug-cli.ts         # Node.js调试入口
```

**分离原则：**
- `core/` 目录下的模块禁止 import `cc` 或任何 Cocos API
- 所有外部依赖通过接口/事件回调注入
- `renderer/` 层调用 `core/` 的逻辑，自身处理UI渲染

---

## 模块接口设计

### 1. DialogueEngine（对话引擎）

```typescript
// DialogueEngine.ts
interface DialogueOption {
  text: string;        // 选项显示文本
  nextNode: string;     // 跳转节点ID
  condition?: string;  // 触发条件（可选）
}

interface DialogueNode {
  character?: string;       // 立绘ID
  expression?: string;      // 表情
  text: string;            // 台词
  bg?: string;             // 背景图
  options?: DialogueOption[]; // 分支选项
}

class DialogueEngine extends EventEmitter {
  constructor(dataManager: DataManager);

  // 加载对话数据
  loadDialogue(dialogueId: string): void;

  // 前进到下一节点
  step(): DialogueNode | null;

  // 选择分支
  choose(optionIndex: number): void;

  // 获取当前状态（用于CLI调试）
  getState(): { currentNode: string; history: string[] };
}
```

**使用方式：**
```typescript
const engine = new DialogueEngine(dataManager);

engine.on('text', (node: DialogueNode) => {
  console.log(`【${node.character}】${node.text}`);
});

engine.on('choice', (options: DialogueOption[]) => {
  options.forEach((opt, i) => console.log(`${i + 1}. ${opt.text}`));
});

engine.step(); // 输出第一句
```

### 2. QuestEngine（任务引擎）

```typescript
// QuestEngine.ts
interface QuestConfig {
  id: string;
  name: string;
  description: string;
  staminaCost: number;      // 精力消耗
  stoneCost?: number;       // 灵石消耗
  expReward: number;        // 经验奖励
  stoneReward: number;      // 灵石奖励
  successRate: number;     // 基础成功率 0-1
  minLevel: number;         // 最低境界要求
}

interface QuestResult {
  success: boolean;
  expGained: number;
  stoneGained: number;
  message: string;
}

class QuestEngine {
  constructor(dataManager: DataManager);

  // 获取当前等级可接任务
  getAvailableQuests(player: PlayerModel): QuestConfig[];

  // 执行任务，返回结果
  executeQuest(questId: string, player: PlayerModel): QuestResult;

  // 计算成功率（含等级差修正）
  calculateSuccessRate(quest: QuestConfig, player: PlayerModel): number;
}
```

### 3. PlayerModel（玩家数据）

```typescript
// PlayerModel.ts
interface PlayerModel {
  level: number;        // 境界等级（1=练气期, 2=筑基期, ...）
  exp: number;          // 当前经验
  stone: number;        // 灵石
  stamina: number;      // 精力
  maxStamina: number;   // 精力上限
}

class PlayerModel {
  // 加经验，等级够了自动突破
  addExp(amount: number): { leveledUp: boolean; newLevel?: number };

  // 消耗精力，返回是否成功
  consumeStamina(amount: number): boolean;

  // 回复精力（闭关/时间流逝）
  restoreStamina(amount: number): void;

  // 获取当前境界名称
  getLevelName(): string;

  // 获取升级所需经验
  getExpForNextLevel(): number;
}
```

---

## CLI调试方案

### debug-cli.ts 入口

```typescript
// cli/debug-cli.ts
#!/usr/bin/env node
import * as readline from 'readline';
import { DataManager } from '../core/DataManager';
import { PlayerModel } from '../core/PlayerModel';
import { DialogueEngine } from '../core/DialogueEngine';
import { QuestEngine } from '../core/QuestEngine';

class DebugCLI {
  private player: PlayerModel;
  private dialogueEngine: DialogueEngine;
  private questEngine: QuestEngine;
  private rl: readline.Interface;

  constructor() {
    this.player = new PlayerModel();
    const dm = new DataManager();
    this.dialogueEngine = new DialogueEngine(dm);
    this.questEngine = new QuestEngine(dm);
    this.rl = readline.createInterface({ input: process.stdin });
  }

  async main() {
    console.log('=== 仙侠SLG CLI 调试器 ===\n');
    console.log('命令: status | quest | dialogue <id> | quit\n');

    this.rl.on('line', (input) => {
      const [cmd, ...args] = input.trim().split(' ');
      switch (cmd) {
        case 'status': this.showStatus(); break;
        case 'quest': this.showQuests(); break;
        case 'dialogue': this.runDialogue(args[0]); break;
        case 'quit': process.exit(0);
        default: console.log('未知命令');
      }
    });
  }

  showStatus() {
    console.log(`境界: ${this.player.getLevelName()}`);
    console.log(`经验: ${this.player.exp}/${this.player.getExpForNextLevel()}`);
    console.log(`灵石: ${this.player.stone}`);
    console.log(`精力: ${this.player.stamina}/${this.player.maxStamina}`);
  }

  showQuests() {
    const quests = this.questEngine.getAvailableQuests(this.player);
    quests.forEach(q => {
      console.log(`[${q.id}] ${q.name} - 消耗${q.staminaCost}精力，成功率${q.successRate}`);
    });
  }

  async runDialogue(id: string) {
    this.dialogueEngine.loadDialogue(id);
    while (true) {
      const node = this.dialogueEngine.step();
      if (!node) break;

      console.log(`\n【${node.character || '旁白'}】${node.text}`);

      if (node.options) {
        node.options.forEach((opt, i) => console.log(`  ${i + 1}. ${opt.text}`));
        const choice = await this.promptChoice(node.options.length);
        this.dialogueEngine.choose(choice);
      } else {
        console.log('  (按回车继续...)');
        await this.promptEnter();
      }
    }
  }
}

new DebugCLI().main();
```

### 数值验证脚本

```typescript
// cli/verify-numbers.ts
// 专门用于验证数值平衡

import { PlayerModel } from '../core/PlayerModel';
import { QuestEngine } from '../core/QuestEngine';
import { DataManager } from '../core/DataManager';

function verifyLevelProgression() {
  const player = new PlayerModel();
  console.log('=== 等级成长验证 ===');

  for (let i = 0; i < 10; i++) {
    const expNeeded = player.getExpForNextLevel();
    player.addExp(expNeeded);
    console.log(`Lv${player.level} ${player.getLevelName()} - 升级需要${expNeeded}经验`);
  }
}

function verifyQuestBalance() {
  const dm = new DataManager();
  const engine = new QuestEngine(dm);
  const player = new PlayerModel();

  console.log('\n=== 任务收益验证 ===');

  const quests = engine.getAvailableQuests(player);
  quests.forEach(q => {
    const result = engine.executeQuest(q.id, player);
    console.log(`${q.name}: 期望${q.expReward}经验, 实际${result.expGained} (${result.success ? '成功' : '失败'})`);
  });
}
```

---

## 阶段任务细化

### 第一阶段A：项目骨架（无数据层）

**目标：** 确认工具链正常

- [ ] 创建 `GameManager.ts` 单例，构造时打印 `Game Started`
- [ ] 创建 `assets/scripts/core/` 目录结构
- [ ] 创建 `assets/scripts/renderer/` 目录结构
- [ ] 确认 `debug-cli.ts` 可以 `node` 执行

**验收：** 运行 `npx ts-node cli/debug-cli.ts` 输出 `Game Started`

### 第一阶段B：数据层

**目标：** JSON可加载存档

- [ ] 编写 `DataManager.ts` 支持 `resources.load()` JSON
- [ ] 编写 `Levels.json`（练气期、筑基期...境界数据）
- [ ] 编写 `Quests.json`（任务模板）
- [ ] 编写 `Dialogs.json`（第一章对话）

**验收：** CLI 读取JSON无报错

### 第二阶段：VN引擎

**目标：** 对话系统可运行

- [ ] 实现 `DialogueEngine.ts` 核心逻辑
- [ ] 实现 `DialogueUI.ts` Cocos渲染层
- [ ] 实现打字机效果（逐字显示）
- [ ] 实现分支选择（选项点击）

**验收：** CLI播放完整对话，支持选项分支

### 第三阶段：数值养成

**目标：** 资源可消耗/获取

- [ ] 实现 `PlayerModel.ts`
- [ ] 实现 `QuestEngine.ts`
- [ ] 实现主界面底栏（等级条、灵石、精力显示）
- [ ] 实现闭关系统（进度条倒计时）

**验收：** 完成任务后数值正确变化

### 第四阶段：内容填充

**目标：** 可玩的完整流程

- [ ] 编写第一章完整剧情（约20个节点）
- [ ] 制作3-5个任务配置
- [ ] 接入Minimax润色文案

---

## 数据文件格式

### Levels.json

```json
{
  "levels": [
    { "id": 1, "name": "练气期", "expThreshold": 0 },
    { "id": 2, "name": "筑基期", "expThreshold": 100 },
    { "id": 3, "name": "金丹期", "expThreshold": 500 }
  ]
}
```

### Quests.json

```json
{
  "quests": [
    {
      "id": "quest_001",
      "name": "采集灵草",
      "description": "前往山脚采集灵草",
      "staminaCost": 10,
      "stoneCost": 0,
      "expReward": 20,
      "stoneReward": 5,
      "successRate": 0.8,
      "minLevel": 1
    }
  ]
}
```

### Dialogs.json

```json
{
  "chapters": {
    "chapter1": [
      {
        "id": "node_001",
        "character": "老者",
        "expression": "normal",
        "text": "少年，你终于来了。",
        "next": "node_002"
      },
      {
        "id": "node_002",
        "character": "老者",
        "expression": "smile",
        "text": "我看你根骨不错，可愿拜入我门下？",
        "options": [
          { "text": "弟子愿意", "next": "node_003a" },
          { "text": "容我考虑", "next": "node_003b" }
        ]
      }
    ]
  }
}
```

---

*文档版本：v1.1 | 最后更新：2026-04-22*