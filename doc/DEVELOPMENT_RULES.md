# 开发规则文档

> 本文档旨在记录项目开发过程中的规则和规范，确保代码质量和一致性。

---

## 一、场景与资源操作规则

### 1.1 MCP 工具使用原则

**必须使用 MCP 工具进行以下操作：**
- 创建/删除/修改节点（`cocos_node`）
- 添加/删除/修改组件（`cocos_component`）
- 设置节点属性（`cocos_node(action:"modify" / "batch_modify")`）
- 创建 UI 组件（`cocos_composite`）
- 动画操作（`cocos_animation``）
- 场景操作（`cocos_scene`）

**禁止使用文件编辑工具进行以下操作：**
- ❌ `.scene` 文件
- ❌ `.prefab` 文件
- ❌ `.anim` 文件
- ❌ `.meta` 文件

### 1.2 节点命名规范

| 节点类型 | 命名格式 | 示例 |
|---------|---------|------|
| UI 节点 | PascalCase | `GenderSelect`, `ConfirmBtn` |
| 角色立绘 | `Char` + 角色名 | `MaleChar`, `FemaleChar`, `ElderChar` |
| 描边节点 | `Outline` | `MaleChar/Outline` |
| 状态栏 | `StatusBar` | `StatusBar`, `StaminaBar` |
| 对话框 | `DialogueBox` | `DialogueBox` |
| 选项按钮 | `OptionBtn` + 序号 | `OptionBtn0`, `OptionBtn1` |

### 1.3 节点层级结构

```
UILayer
├── GenderSelect (性别选择)
├── StatusBar (状态栏) - 待实现
├── QuestPanel (任务面板) - 待实现
├── DialogueBox (对话框) - 运行时实例化
│   └── DialoguePanel
│       └── PanelContent
│           ├── NameLabel
│           ├── TextLabel
│           └── Options
└── SecludedPanel (闭关面板) - 待实现
```

---

## 二、资源命名规范

### 2.1 立绘资源

| 资源类型 | 命名格式 | 示例 |
|---------|---------|------|
| 角色立绘（无背景） | `char_{name}_{width}x{height}_nobg` | `char_male_256x512_nobg.png` |
| 头像 | `avatar_{name}_{width}x{height}` | `avatar_male_100x100.png` |
| 背景图 | `bg_{scene}_{width}x{height}` | `bg_start_1280x720.png` |

### 2.2 预制体

| 资源类型 | 命名格式 | 示例 |
|---------|---------|------|
| 对话框 | `DialogueBox.prefab` | `DialogueBox.prefab` |
| 选项按钮 | `OptionButton.prefab` | `OptionButton.prefab` |
| 状态栏项 | `StatusItem.prefab` | `StatusItem.prefab` |

### 2.3 脚本文件

| 脚本类型 | 存放目录 | 命名规范 |
|---------|---------|---------|
| 核心逻辑 | `assets/scripts/core/` | `GameManager.ts`, `DataManager.ts` |
| 渲染层 | `assets/scripts/renderer/` | `DialogueUI.ts`, `GenderSelect.ts` |
| 配置 | `assets/scripts/config/` | `GameConfig.ts` |
| CLI 调试 | `assets/scripts/cli/` | `debug-cli.ts` |

---

## 三、UI 设计规范

### 3.1 文本颜色规则

**根据背景颜色自动判断文本颜色：**

| 背景类型 | 文本颜色 | 描边颜色 |
|---------|---------|---------|
| 浅色/白色背景 | 深色 (#1E1E1E) | 白色 (#FFFFFF) |
| 深色背景 | 白色 (#FFFFFF) | 深色 (#1E1E1E) |
| 中等颜色背景 | 根据对比度调整 | 根据对比度调整 |

**添加描边规则：**
- 所有文本必须添加 `cc.LabelOutline` 组件
- 描边宽度：2px
- 描边颜色：与背景形成对比

### 3.2 按钮设计规则

**创建按钮时：**
1. ⚠️ **重要**：如果按钮不需要背景图片，**必须移除 Sprite 组件**
   - ❌ 不要设置 `Sprite.color.a = 0` - 这会让按钮点击失效
   - ✅ 直接移除 `cc.Sprite` 组件，按钮的 `cc.Button` 组件仍可正常工作
2. 使用 `cc.LabelOutline` 增强文字可读性
3. 确保按钮有合适的 size（通过 UITransform 设置）

### 3.3 UI 尺寸规范

| 元素 | 推荐尺寸 |
|-----|---------|
| 头像 | 100x100 |
| 确认按钮 | 200x60 |
| 立绘（选择界面） | 250x500 |
| 立绘（对话界面） | 300x600 |
| 状态栏高度 | 80 |
| 经验/精力条 | 200x20 |

---

## 四、代码编写规范

### 4.1 核心逻辑与渲染分离

**原则：** `core/` 目录下的模块禁止 import `cc` 或任何 Cocos API

```
# 允许的导入
import { EventTarget } from 'cc';  // 仅当需要事件时
import { DataManager } from './DataManager';

# 禁止的导入（在 core/ 目录下）
import { Component, Node } from 'cc';  // ❌
```

**分离示例：**

```typescript
// core/DialogueEngine.ts - 纯逻辑
export class DialogueEngine extends EventTarget {
  step(): DialogueNode | null { ... }
  choose(index: number): void { ... }
}

// renderer/DialogueUI.ts - 渲染层
import { DialogueEngine } from '../core/DialogueEngine';
export class DialogueUI extends Component {
  private engine: DialogueEngine;
  // 调用 engine 的方法，更新 UI
}
```

### 4.2 事件通信规范

**使用 Cocos 的 EventTarget 或 Node.emit/on 进行通信：**

```typescript
// 发送事件
this.emit('levelUp', this.level);
this.node.emit('dialogueEnd');

// 监听事件
this.dialogueEngine.on('text', this.onText.bind(this));
dialogueUI.node.on('dialogueEnd', this.onDialogueEnd, this);
```

### 4.3 节点查找规范

**优先使用路径查找，避免频繁遍历：**

```typescript
// ✅ 推荐
this.textLabel = this.node.getChildByName('DialoguePanel')
  .getChildByName('PanelContent')
  .getChildByName('TextLabel');

// ⚠️ 避免（除非必要）
const allNodes = find('', this.node);
```

---

## 五、Git 提交规范

### 5.1 提交信息格式

```
<类型>: <简短描述>

[可选的详细描述]
```

### 5.2 提交类型

| 类型 | 说明 | 示例 |
|-----|------|------|
| `feat` | 新功能 | `feat: 添加性别选择界面` |
| `fix` | 修复 bug | `fix: 修复 DialogueEngine continue 逻辑` |
| `refactor` | 重构 | `refactor: 重构 GenderSelect 交互逻辑` |
| `style` | 样式调整 | `style: 调整文本颜色配合背景` |
| `docs` | 文档更新 | `docs: 更新开发进度文档` |

### 5.3 分支命名

```
feature/<功能名>    # 新功能分支
fix/<问题描述>      # 修复分支
hotfix/<紧急修复>   # 紧急修复分支
```

---

## 六、资源导入规则

### 6.1 图片导入流程

1. 将图片放入 `assets/images/` 目录
2. 在 Cocos Creator 中等待自动导入
3. 使用 `resources.load()` 加载

### 6.2 资源路径格式

| 资源类型 | 路径格式 | 示例 |
|---------|---------|------|
| 代码 | 相对路径 | `./core/GameManager` |
| 资源 | `resources/` + 路径 | `resources/images/char_male_256x512_nobg` |
| Prefab | `db://` 路径 | `db://assets/resources/prefabs/DialogueBox.prefab` |

---

## 七、调试规范

### 7.1 日志输出

```typescript
// 使用统一的日志格式
console.log('[GenderSelect] 性别选择完成');
console.log('[DialogueEngine] 加载对话:', dialogueId);
console.error('[QuestEngine] 任务不存在:', questId);
```

### 7.2 CLI 调试

```bash
npx ts-node assets/scripts/cli/debug-cli.ts
```

---

## 八、MVP 开发工作流

### 8.1 新功能开发 Checklist

开发任何新功能前，**必须**按以下顺序执行：

```
□ Step 1: 需求确认
   - 功能目标是什么？属于哪个优先级（P0/P1/P2）？
   - 需要哪些数据字段？（更新 PlayerModel 或新建配置）
   - 前置依赖是否满足？（如：炼丹依赖商店提供材料）
   
□ Step 2: 数据层准备
   - 创建/更新 JSON 配置文件（如 Shop.json、AlchemyRecipes.json）
   - 更新 PlayerModel 接口（新增字段）
   - 编写 DataManager 加载逻辑
   
□ Step 3: 核心逻辑实现（core/ 目录）
   - 创建 Engine/Manager 类（纯逻辑，不依赖 cc）
   - 实现业务方法（购买、炼制、孵化等）
   - 定义事件发射点（使用 GameEvents 常量）
   
□ Step 4: UI 层实现（renderer/ 目录）
   - 使用 MCP 工具创建预制体节点结构（参考本章 8.3 UI 设计规范）
   - 编写 Component 脚本绑定节点引用
   - 实现事件监听与 UI 更新
   - 在 onEnable/onDisable 中配对注册/移除事件监听
   
□ Step 5: 集成测试
   - 在 GameManager 中注册新面板的打开/关闭
   - 测试完整交互流程（正常流程 + 边界情况）
   - 检查数据持久化是否正常
   - 控制台检查是否有内存泄漏警告
```

### 8.2 开发顺序决策树

```
开始新功能开发
    │
    ▼
需要新的数据类型吗？ ──是──▶ 先写 JSON 配置 + TypeScript 接口定义
    │                              │
    │否                            ▼
    │                        数据层测试通过？
    │                              │
    │                         是 ──┘
    │                              │
    ▼                              ▼
需要复杂业务逻辑吗？ ──是──▶ 先写 core/Engine（纯逻辑单元测试）
    │否（简单CRUD）                 │
    ▼                              ▼
直接写 renderer/UI ──────────▶ 调用已有 Model 方法
    │
    ▼
UI 需要动态列表吗？ ──是──▶ 准备 Item Prefab + Layout 组件 + ScrollView
    │否
    ▼
静态 UI → 直接绑定节点引用即可（使用 @property 装饰器）
```

### 8.3 各系统 UI 设计规范详解

#### 商店面板 (ShopPanel)
```
推荐尺寸：400x512（与现有 QuestPanel 一致）
布局结构：
┌─────────────────────────────┐
│  Title: "宗门商店"     [X]   │  ← 标题栏 + 关闭按钮
├─────────────────────────────┤
│  💎 当前灵石: 1,234         │  ← 灵石显示区
├─────────────────────────────┤
│  ┌─────────────────────┐    │
│  │ 商品1: 小瓶聚气散    │    │
│  │ 恢复50点精力         │    │
│  │ 价格: 100 💎  [购买] │    │  ← 商品列表项
│  ├─────────────────────┤    │
│  │ 商品2: 灵草包        │    │
│  │ 获得10株灵草         │    │
│  │ 价格: 200 💎  [购买] │    │
│  └─────────────────────┘    │
│           ...               │
└─────────────────────────────┘

设计要点：
- 商品项高度：80px
- 商品名称：22px，加粗
- 描述文字：18px，灰色
- 价格标签：20px，橙色 (#FF9500)
- 购买按钮：120x40，圆角矩形
- 已达上限的商品项：半透明 + "已售罄"文字
```

#### 炼丹面板 (AlchemyPanel)
```
推荐尺寸：500x550（左右分栏布局）
布局结构：
┌──────────────────────────────────┐
│  Title: "炼丹房"           [X]   │
├────────────────┬─────────────────┤
│  丹方列表      │  配方详情        │
│  ┌──────────┐  │  ┌───────────┐  │
│  │●聚气丹   │  │  │名称:聚气丹│  │
│  │ 凝神丹   │  │  │描述:...   │  │
│  │ 筑基丹   │  │  │成功率:100%│  │
│  └──────────┘  │  │修为:+100  │  │
│                 │  │材料:✅充足 │  │
│                 │  │[开始炼制] │  │
│                 │  └───────────┘  │
├────────────────┴─────────────────┤
│  [炼制结果弹窗 - 初始隐藏]       │
└──────────────────────────────────┘

设计要点：
- 左侧配方列表宽度：200px
- 右侧详情区宽度：280px
- 选中配方高亮：背景色变化 + 左边框
- 材料不足提示：红色文字 + ❌图标
- 成功率颜色：≥90%绿色, 70-89%黄色, <70%红色
- 炼制结果弹窗：居中显示，300x200
```

#### 通用面板组件规范
```
所有面板必须包含：
✅ Background（半透明黑色背景 #000000AA）
✅ CloseBtn（右上角关闭按钮，30x30）
✅ TitleLabel（标题，24-28px，白色+深色描边）

动态列表规范：
✅ 使用 Layout 组件自动排列
✅ Item Prefab 必须有唯一标识（data-id 或组件属性）
✅ 列表超过5项时使用 ScrollView
✅ 空状态提示："暂无数据"

按钮状态：
✅ Normal: 正常显示
✅ Disabled: 半透明 + 不可点击（button.interactable = false）
✅ Pressed: 缩放至0.95（可选动画效果）
```

---

## 九、事件通信标准

### 9.1 全局事件常量定义

**必须使用统一的事件名称**，禁止硬编码字符串。

创建文件：`assets/scripts/core/GameEvents.ts`

```typescript
export const GameEvents = {
  // ==================== 玩家资源变化 ====================
  PLAYER: {
    STONE_UPDATE: 'player:stone:update',        // 灵石变化 { delta, current }
    STAMINA_UPDATE: 'player:stamina:update',    // 精力变化 { delta, current }
    LEVEL_UP: 'player:levelup',                  // 升级 { newLevel, oldLevel }
    CULTIVATION_UPDATE: 'player:cultivation:update', // 修为变化
    HERB_UPDATE: 'player:herb:update',          // 灵草变化
    EXP_UPDATE: 'player:exp:update',             // 经验变化
  },
  
  // ==================== 任务系统 ====================
  QUEST: {
    ACCEPT: 'quest:accept',           // 接取任务 { questId }
    COMPLETE: 'quest:complete',       //完成任务 { questId, rewards }
    CLAIM_REWARD: 'quest:claim_reward', // 领取奖励 { questId }
    DAILY_RESET: 'quest:daily_reset', // 每日重置
  },
  
  // ==================== 商店系统 ====================
  SHOP: {
    BUY: 'shop:buy',                 // 购买商品 { itemId, count }
    UPDATE: 'shop:update',           // 刷新商店UI
    DAILY_LIMIT: 'shop:daily_limit', // 达到每日上限 { itemId }
  },
  
  // ==================== 炼丹系统 ====================
  ALCHEMY: {
    CRAFT: 'alchemy:craft',          // 开始炼制 { recipeId }
    RESULT: 'alchemy:result',        // 炼制结果 { recipeId, success, reward? }
  },
  
  // ==================== 灵兽系统 ====================
  PET: {
    HATCH: 'pet:hatch',              // 孵化灵兽 { petType }
    LEVEL_UP: 'pet:level_up',        // 灵兽升级 { petId, newLevel }
  },
  
  // ==================== UI 面板管理 ====================
  UI: {
    PANEL_OPEN: 'ui:panel_open',     // 打开面板 { panelName }
    PANEL_CLOSE: 'ui:panel_close',   // 关闭面板 { panelName }
    TOGGLE_PANEL: 'ui:toggle_panel',// 切换面板显隐 { panelName }
  },
  
  // ==================== 游戏生命周期 ====================
  GAME: {
    READY: 'game:ready',             // 游戏初始化完成
    SAVE: 'game:save',               // 手动存档
    LOAD: 'game:load',               // 读档完成
    LOGIN: 'game:login',             // 玩家登录（含离线收益计算）
  },
} as const;

export type GameEventName = typeof GameEvents[keyof typeof GameEvents][keyof typeof GameEvents.PLAYER];
```

### 9.2 事件参数类型规范

每个事件的 payload 必须明确定义：

```typescript
interface EventPayloads {
  // 玩家资源
  [GameEvents.PLAYER.STONE_UPDATE]: { 
    delta: number;      // 变化量（正=增加，负=减少）
    current: number;    // 当前值
  };
  [GameEvents.PLAYER.LEVEL_UP]: { 
    newLevel: number; 
    oldLevel: number;
  };
  
  // 任务
  [GameEvents.QUEST.COMPLETE]: { 
    questId: string; 
    rewards: Array<{ type: string; count: number }>;
  };
  
  // 商店
  [GameEvents.SHOP.BUY]: { 
    itemId: string; 
    count: number;
    success: boolean;
    reason?: string;  // 失败原因
  };
  
  // 炼丹
  [GameEvents.ALCHEMY.RESULT]: { 
    recipeId: string; 
    success: boolean; 
    reward?: number;
    reason?: string;
  };
}
```

### 9.3 事件监听最佳实践

```typescript
// ✅ 正确做法：在 Component 生命周期中配对使用
export class ShopPanel extends Component {
  private shopEngine: ShopEngine;
  
  onEnable() {
    // 注册监听
    this.shopEngine.on(GameEvents.SHOP.BUY, this.onBuyResult, this);
    this.playerModel.on(GameEvents.PLAYER.STONE_UPDATE, this.updateStoneDisplay, this);
  }
  
  onDisable() {
    // 移除监听（防止内存泄漏！）
    this.shopEngine.off(GameEvents.SHOP.BUY, this.onBuyResult, this);
    this.playerModel.off(GameEvents.PLAYER.STONE_UPDATE, this.updateStoneDisplay, this);
  }
  
  private onBuyResult(payload: EventPayloads[GameEvents.SHOP.BUY]) {
    if (payload.success) {
      console.log('[ShopPanel] 购买成功:', payload.itemId);
      this.showSuccessAnimation();
    } else {
      console.warn('[ShopPanel] 购买失败:', payload.reason);
      this.showErrorToast(payload.reason);
    }
  }
}

// ❌ 错误做法：在 onLoad 中 on，但从未 off
onLoad() {
  this.shopEngine.on('shop:buy', this.onBuy, this); // 内存泄漏！
}
```

### 9.4 事件触发规范

```typescript
// core/ 层的事件触发示例
export class ShopEngine extends EventTarget {
  buy(itemId: string): BuyResult {
    // ... 业务逻辑 ...
    
    // 触发事件（必须在数据修改后）
    this.emit(GameEvents.SHOP.BUY, {
      itemId,
      count: 1,
      success: true,
    });
    
    // 触发通用资源更新事件（供 StatusBar 等监听）
    this.emit(GameEvents.PLAYER.STONE_UPDATE, {
      delta: -item.price,
      current: this.player.stone,
    });
  }
}
```

---

## 十、数据流架构图

### 10.1 核心数据流向

```
┌─────────────────────────────────────────────────────────────┐
│                      数据配置层                              │
│  ┌──────────────┐  ┌──────────────┐  ┌──────────────┐      │
│  │ Quests.json  │  │  Shop.json   │  │ AlchemyRecipes│      │
│  │  (任务配置)   │  │  (商店配置)  │  │  .json(配方)  │      │
│  └──────┬───────┘  └──────┬───────┘  └──────┬───────┘      │
└─────────┼─────────────────┼─────────────────┼───────────────┘
          │                 │                 │
          ▼                 ▼                 ▼
┌─────────────────────────────────────────────────────────────┐
│                    DataManager (单例)                        │
│  功能：加载JSON → 解析 → 提供查询接口                         │
│  方法：getQuests(), getShopItems(), getRecipes()            │
└─────────────────────────┬───────────────────────────────────┘
                          │
                          ▼
┌─────────────────────────────────────────────────────────────┐
│                   PlayerModel (数据持有者)                    │
│  字段：stone, stamina, exp, level, cultivation, herbs...    │
│  方法：addStone(), deductStamina(), addCultivation()...     │
│  持久化：localStorage 自动保存                                │
└────┬────────────────────────────┬──────────────────────────┘
     │                            │
     ▼                            ▼
┌──────────┐              ┌──────────────┐
│QuestEngine│              │ ShopEngine   │
│(任务逻辑) │              │ AlchemyEngine│
└────┬─────┘              │(炼丹逻辑)    │
     │                    └──────┬───────┘
     ▼                           ▼
┌──────────┐              ┌──────────────┐
│QuestPanel│              │ ShopPanel    │
│(任务UI)  │              │ AlchemyPanel │
└──────────┘              │(炼丹UI)      │
                          └──────────────┘
```

### 10.2 数据修改规范（重要！）

```typescript
// ✅ 正确做法：通过 Model 方法修改数据（会触发事件+自动保存）
this.playerModel.addStone(-price);   // 触发 STONE_UPDATE 事件
this.playerModel.deductStamina(cost); // 触发 STAMINA_UPDATE 事件
this.playerModel.addCultivation(reward); // 触发 CULTIVATION_UPDATE

// ❌ 错误做法：直接修改属性（不会触发UI更新，不会自动保存）
this.playerModel.stone -= price;       // UI不会刷新！
this.playerModel.stamina -= cost;      // 数据可能丢失！
```

### 10.3 模块间依赖关系

```
GameManager (入口)
  ├── DataManager (数据加载)
  ├── PlayerModel (数据持有) ← 所有 Engine 依赖此模块
  │     ├── QuestEngine (任务逻辑)
  │     │     └── QuestPanel (任务UI)
  │     ├── ShopEngine (商店逻辑)
  │     │     └── ShopPanel (商店UI)
  │     └── AlchemyEngine (炼丹逻辑)
  │           └── AlchemyPanel (炼丹UI)
  ├── DialogueEngine (对话逻辑)
  │     └── DialogueUI (对话UI)
  └── UIManager (面板管理)
        ├── TopMenu (菜单栏)
        ├── StatusBar (状态栏)
        └── GenderSelect (性别选择)

规则：
1. Engine 层可以依赖 PlayerModel 和 DataManager
2. Renderer 层可以依赖对应的 Engine 和 PlayerModel
3. Renderer 层禁止直接操作数据（必须通过 Engine 或 Model 方法）
4. 不同 Engine 之间禁止相互依赖（通过事件通信）
```

---

## 十一、常见陷阱与解决方案

### 11.1 预制体实例化陷阱

**问题**：实例化后忘记设置 parent，导致节点不可见

```typescript
// ❌ 错误代码
async openShopPanel() {
  const prefab = await this.loadPrefab('ShopPanel');
  const panel = instantiate(prefab);
  // 忘记设置 parent！panel虽然在内存中但不可见
  this.shopPanel = panel.getComponent(ShopPanel);
  this.shopPanel.init(); // 可能报错因为节点未激活
}

// ✅ 正确代码
async openShopPanel() {
  const prefab = await this.loadPrefab('ShopPanel');
  const panel = instantiate(prefab);
  panel.parent = this.uiLayer; // 必须！
  this.shopPanel = panel.getComponent(ShopPanel);
  this.shopPanel.init();
}
```

### 11.2 事件监听内存泄漏

**问题**：组件销毁时未移除事件监听器

```typescript
// ❌ 错误：只在 onEnable 中 on
onEnable() {
  this.playerModel.on(GameEvents.PLAYER.STONE_UPDATE, this.updateUI, this);
}
// 组件 disable/destroy 时，监听器仍在内存中！

// ✅ 正确：配对使用
private bindEvents() {
  this.playerModel.on(GameEvents.PLAYER.STONE_UPDATE, this.updateUI, this);
  this.shopEngine.on(GameEvents.SHOP.UPDATE, this.refreshList, this);
}

private unbindEvents() {
  this.playerModel.off(GameEvents.PLAYER.STONE_UPDATE, this.updateUI, this);
  this.shopEngine.off(GameEvents.SHOP.UPDATE, this.refreshList, this);
}

onEnable() { this.bindEvents(); }
onDisable() { this.unbindEvents(); }
```

### 11.3 异步加载时序问题

**问题**：资源未加载完成就尝试使用

```typescript
// ❌ 错误：同步调用异步加载
loadAndShow() {
  resources.load('prefabs/ShopPanel', Prefab, (err, prefab) => {
    const node = instantiate(prefab);
    node.parent = this.node;
  });
  this.shopPanel.show(); // shopPanel 还是 null！
}

// ✅ 正确方案1：async/await
async loadAndShow() {
  const prefab = await new Promise<Prefab>((resolve, reject) => {
    resources.load('prefabs/ShopPanel', Prefab, (err, prefab) => {
      err ? reject(err) : resolve(prefab);
    });
  });
  const node = instantiate(prefab);
  node.parent = this.node;
  this.shopPanel = node.getComponent(ShopPanel);
  this.shopPanel.show(); // 安全调用
}

// ✅ 正确方案2：回调模式
loadAndShow(onComplete: () => void) {
  resources.load('prefabs/ShopPanel', Prefab, (err, prefab) => {
    if (err) {
      console.error('[UIManager] 加载失败:', err);
      return;
    }
    const node = instantiate(prefab);
    node.parent = this.node;
    this.shopPanel = node.getComponent(ShopPanel);
    onComplete(); // 加载完成后回调
  });
}
```

### 11.4 动态列表性能陷阱

**问题**：频繁创建/销毁列表项导致卡顿

```typescript
// ❌ 错误：每次刷新都重建所有Item
refreshList(items: ShopItem[]) {
  this.listContainer.removeAllChildren(); // 销毁所有子节点
  items.forEach(item => {
    const node = instantiate(this.itemPrefab); // 频繁实例化
    node.parent = this.listContainer;
    // ... 设置数据 ...
  });
}

// ✅ 正确：对象池复用
private itemPool: Node[] = [];

refreshList(items: ShopItem[]) {
  // 1. 回收旧节点到对象池
  this.listContainer.children.forEach(child => {
    child.active = false;
    this.itemPool.push(child);
  });
  this.listContainer.removeAllChildren();
  
  // 2. 从对象池取出或新建
  items.forEach((item, index) => {
    let node: Node;
    if (this.itemPool.length > 0) {
      node = this.itemPool.pop(); // 复用
      node.active = true;
    } else {
      node = instantiate(this.itemPrefab); // 新建
    }
    node.parent = this.listContainer;
    // ... 设置数据 ...
  });
}
```

### 11.5 数值精度问题

**问题**：JavaScript 浮点数运算精度丢失

```typescript
// ❌ 错误：直接浮点运算
const result = 0.1 + 0.2; // 0.30000000000000004

// ✅ 正确：使用整数运算或toFixed
calculateOfflineEarnings(seconds: number): number {
  const earningsPerSecond = this.cultivationLevel * 1; // 整数
  const totalEarnings = Math.floor(seconds * earningsPerSecond); // 向下取整
  return totalEarnings;
}

displayStone(stone: number): string {
  return stone.toLocaleString(); // 1234 → "1,234"
}
```

### 11.6 本地存储容量限制

**问题**：localStorage 通常限制 5MB

```typescript
// ❌ 错误：保存完整对象（可能包含循环引用或过大）
save() {
  localStorage.setItem('saveData', JSON.stringify(this.player));
}

// ✅ 正确：只保存必要字段 + 异常处理
save(): boolean {
  try {
    const saveData = {
      player: {
        gender: this.player.gender,
        level: this.player.level,
        exp: this.player.exp,
        stone: this.player.stone,
        stamina: this.player.stamina,
        herbs: this.player.herbs || 0,
        beastPills: this.player.beastPills || 0,
        beastEggs: this.player.beastEggs || 0,
        lastLoginTime: Date.now(),
      },
      cultivation: {
        level: this.cultivationLevel,
      },
      quests: {
        completed: this.completedQuestIds,
        dailyReset: this.dailyResetDate,
      },
      timestamp: Date.now(),
    };
    
    const jsonStr = JSON.stringify(saveData);
    if (jsonStr.length > 4 * 1024 * 1024) { // 超过4MB预警
      console.warn('[DataManager] 存档数据过大:', (jsonStr.length / 1024).toFixed(2), 'KB');
    }
    
    localStorage.setItem('xianxia_save', jsonStr);
    return true;
  } catch (error) {
    console.error('[DataManager] 存档失败:', error);
    return false;
  }
}
```

### 11.7 MCP 工具使用注意事项

**问题**：场景编辑操作的常见错误

```typescript
// ❌ 错误：频繁调用MCP工具导致性能问题
for (let i = 0; i < 100; i++) {
  mcp.createNode({ name: `Item${i}`, parent: listId }); // 100次RPC调用
}

// ✅ 正确：批量操作
mcp.batchCreateNodes({
  parent: listId,
  children: Array.from({length: 100}, (_, i) => ({
    name: `Item${i}`,
    components: [...]
  }))
});

// ⚠️ 注意事项：
// 1. 修改 .scene/.prefab 文件必须使用 MCP 工具，禁止手动编辑
// 2. 节点创建后需要等待一帧再访问组件（start 生命周期）
// 3. 批量修改属性时优先使用 batch_modify 而非多次 modify
```

---

## 十二、快速参考卡片

### 12.1 开发新功能时的文件清单

| 步骤 | 文件类型 | 示例 | 说明 |
|------|---------|------|------|
| 1 | JSON配置 | `Shop.json` | 定义数据结构 |
| 2 | TypeScript接口 | `types.ts` | 定义类型 |
| 3 | Core逻辑 | `ShopEngine.ts` | 纯业务逻辑 |
| 4 | Renderer脚本 | `ShopPanel.ts` | UI渲染+交互 |
| 5 | Prefab预制体 | `ShopPanel.prefab` | 节点结构（MCP创建）|
| 6 | 注册入口 | `GameManager.ts` | 初始化+注册 |

### 12.2 常用代码片段

#### 创建面板的标准模板
```typescript
const { ccclass, property } from cc.decorator;
import { _decorator, Component, Node, Button, Label } from 'cc';

@ccclass('ShopPanel')
export class ShopPanel extends Component {
  @property(Node) closeBtn: Node;
  @property(Node) listContainer: Node;
  @property(Label) stoneLabel: Label;
  
  private shopEngine: ShopEngine;
  private playerModel: PlayerModel;
  
  start() {
    this.shopEngine = GameManager.instance.shopEngine;
    this.playerModel = GameManager.instance.playerModel;
    
    this.closeBtn.getComponent(Button).node.on(Button.EventType.CLICK, this.close, this);
    this.bindEvents();
    this.refreshList();
  }
  
  private bindEvents() {
    this.shopEngine.on(GameEvents.SHOP.BUY, this.onBuyResult, this);
    this.playerModel.on(GameEvents.PLAYER.STONE_UPDATE, this.updateStone, this);
  }
  
  private unbindEvents() {
    this.shopEngine.off(GameEvents.SHOP.BUY, this.onBuyResult, this);
    this.playerModel.off(GameEvents.PLAYER.STONE_UPDATE, this.updateStone, this);
  }
  
  onEnable() { this.bindEvents(); }
  onDisable() { this.unbindEvents(); }
  
  private close() {
    this.node.destroy();
    this.emit(GameEvents.UI.PANEL_CLOSE, { panelName: 'ShopPanel' });
  }
  
  // ... 其他方法 ...
}
```

#### 事件触发的标准模式
```typescript
// Core 层
export class SomeEngine extends EventTarget {
  doSomething(params: Params): Result {
    // 1. 前置检查
    if (!this.validate(params)) {
      return { success: false, reason: 'INVALID_PARAMS' };
    }
    
    // 2. 修改数据（通过 Model）
    this.model.modifyData(params);
    
    // 3. 触发事件（通知 UI 更新）
    this.emit(GameEvents.SOME_EVENT, {
      success: true,
      data: resultData,
    });
    
    return { success: true };
  }
}
```

---

*文档版本：v2.0 | 最后更新：2026-04-25 | 优化内容：新增第8-12章（MVP工作流、事件标准、数据流、避坑指南）*
