# 仙侠 SLG + VN 游戏

## 项目简介

这是一个基于 **Cocos Creator 3.8.7** 开发的仙侠题材混合游戏项目，融合了 SLG（策略游戏）与 VN（视觉小说）玩法。

本项目为 **AI 全流程开发自学项目**，从游戏设计文档、架构规划到代码实现，全程借助 AI 工具辅助开发，适合游戏开发初学者参考学习。

## 工具链

| 用途 | 工具 |
|------|------|
| 游戏引擎 | Cocos Creator 3.8.7 |
| 代码生成 | Claude Code |
| 文案生成 | Minimax 2.7 |
| 场景搭建 | Cocos MCP |
| 运行环境 | Node.js 18+ |

## 游戏类型

- **修仙养成**：境界突破、功法修炼
- **宗门模拟**：资源管理、弟子培养
- **视觉小说**：剧情体验、分支选择
- **轻量SLG**：任务系统、数值驱动

## 项目结构

```
vibeCodingSLG/
├── assets/                 # 游戏资源
│   └── mian.scene         # 主场景
├── doc/                   # 开发文档
│   └── demo.md            # 设计文档
├── extensions/            # Cocos 扩展
│   └── cocos-mcp-server/  # MCP 服务器
├── mcp/                   # MCP 工具脚本
├── settings/              # 项目配置
└── package.json           # 项目依赖
```

## 核心系统

1. **数据驱动系统** - JSON 配置 + TypeScript 接口
2. **视觉小说引擎** - 剧情播放 + 分支选择
3. **数值养成循环** - 精力管理 + 任务系统

## 快速开始

1. 安装 [Cocos Creator 3.8.7](https://www.cocos.com/)
2. 克隆本仓库
3. 用 Cocos Creator 打开项目
4. 运行 `mian.scene`

## 学习资源

- [Cocos Creator 官方文档](https://docs.cocos.com/creator/manual/zh/)
- [Cocos MCP 使用指南](https://github.com/cocos/cocos-mcp)

## 免责声明

本项目仅供学习交流，部分文案和资源由 AI 生成，如有侵权请联系删除。

---

*这是一个 AI 时代的小白练手项目，在实践中学习游戏开发 :)*
