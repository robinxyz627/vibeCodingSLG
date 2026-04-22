# 对话系统测试用例 v3 (VN风格)

## 测试环境
- Cocos Creator 3.8.7
- 项目：`vibeCodingSLG`

---

## 功能1：性别选择 → 对话流程

### 前置条件
1. 打开 Cocos Creator 编辑器
2. 运行预览（Play）

### 测试步骤

**Step 1.** 确认初始界面
- [ ] 背景显示宗门场景
- [ ] SpeakerSlot（左侧空槽位）
- [ ] 显示"选择你的性别"标题
- [ ] 两个按钮："男性"、"女性"

**Step 2.** 点击"男性"或"女性"按钮
- [ ] 控制台输出：`选择男性/女性`
- [ ] 控制台输出：`性别选择完成，开始对话`
- [ ] 按钮界面隐藏
- [ ] 对话框显示（带半透明底色）

**Step 3.** 对话显示
- [ ] NameLabel 显示：`老者`（根据对话数据）
- [ ] SpeakerSlot 显示老者立绘
- [ ] TextLabel 逐字显示台词（打字机效果）
- [ ] ContinueIndicator 文字显示完毕后闪烁

**Step 4.** 点击对话框继续
- [ ] 打字中：文字瞬间显示完成
- [ ] 非打字中：继续到下一句

**Step 5.** 出现选项
- [ ] 当有选项时，Options 区域显示选项
- [ ] 点击选项后，对话继续

---

## 角色立绘映射

| 角色名 | 立绘文件 |
|--------|----------|
| 老者 | char_elder_256x512_nobg.png |
| 男性 | char_male_256x512_nobg.png |
| 女性 | char_female_256x512_nobg.png |

---

## 场景结构

```
Canvas
├── BackgroundLayer/BG (背景图)
├── CharacterLayer/SpeakerSlot (当前说话角色)
└── UILayer
    ├── GenderSelect (初始显示，选择后隐藏)
    │   ├── TitleLabel
    │   ├── MaleBtn
    │   └── FemaleBtn
    └── DialogueBox (初始隐藏，选择后显示)
        └── DialoguePanel (半透明底 + 点击事件)
            ├── PanelContent
            │   ├── NameLabel (角色名)
            │   ├── TextLabel (台词)
            │   ├── ContinueIndicator (▼)
            │   └── Options (选项)
            └── BlockInputEvents + Button
```

---

## VN风格设计要点

1. **单立绘槽位** - SpeakerSlot 固定在左侧，根据对话数据动态加载角色立绘
2. **打字机效果** - 文字逐字显示
3. **点击继续** - 点击对话框区域触发 onContinue
4. **选项分支** - 支持对话选项选择
5. **半透明底色** - 对话框有半透明背景

---

## 回滚测试
如需回滚，点击编辑器菜单 `Edit → Undo`。