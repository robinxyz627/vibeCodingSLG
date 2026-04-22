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

*文档版本：v1.0 | 创建时间：2026-04-22*
