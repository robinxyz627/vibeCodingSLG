#!/usr/bin/env node

import * as readline from 'readline';
import { DataManager } from '../core/DataManager';
import { PlayerModel } from '../core/PlayerModel';
import { DialogueEngine } from '../core/DialogueEngine';
import { QuestEngine } from '../core/QuestEngine';

export class DebugCLI {
  player: PlayerModel;
  dialogueEngine: DialogueEngine;
  questEngine: QuestEngine;
  private rl: readline.Interface;

  constructor() {
    const dm = new DataManager();
    this.player = new PlayerModel();
    this.dialogueEngine = new DialogueEngine(dm);
    this.questEngine = new QuestEngine(dm);

    this.dialogueEngine.on('text', (node) => {
      console.log(`\n【${node.character || '旁白'}】${node.text}`);
    });

    this.dialogueEngine.on('choice', (options) => {
      console.log('\n请选择:');
      options.forEach((opt, i) => console.log(`  ${i + 1}. ${opt.text}`));
    });

    this.rl = readline.createInterface({
      input: process.stdin,
      output: process.stdout
    });
  }

  private prompt(question: string): Promise<string> {
    return new Promise((resolve) => {
      this.rl.question(question, resolve);
    });
  }

  async showStatus() {
    console.log('\n=== 状态 ===');
    console.log(`境界: ${this.player.getLevelName()} (Lv.${this.player.level})`);
    console.log(`经验: ${this.player.exp}/${this.player.getExpForNextLevel()}`);
    console.log(`灵石: ${this.player.stone}`);
    console.log(`精力: ${this.player.stamina}/${this.player.maxStamina}`);
  }

  async showQuests() {
    console.log('\n=== 可接任务 ===');
    const quests = this.questEngine.getAvailableQuests(this.player);
    if (quests.length === 0) {
      console.log('无可用任务');
      return;
    }
    quests.forEach(q => {
      const rate = this.questEngine.calculateSuccessRate(q, this.player);
      console.log(`[${q.id}] ${q.name} - 消耗${q.staminaCost}精力，成功率${(rate * 100).toFixed(0)}%`);
    });
  }

  async executeQuest() {
    const quests = this.questEngine.getAvailableQuests(this.player);
    if (quests.length === 0) {
      console.log('无可用任务');
      return;
    }
    console.log('选择任务ID:');
    quests.forEach(q => console.log(`  ${q.id}`));
    const id = await this.prompt('> ');
    const result = this.questEngine.executeQuest(id.trim(), this.player);
    console.log(result.message);
  }

  async runDialogue() {
    const id = await this.prompt('对话ID (例如 chapter1): ');
    try {
      this.dialogueEngine.loadDialogue(id.trim());
      while (true) {
        const node = this.dialogueEngine.step();
        if (!node) {
          console.log('\n对话结束');
          break;
        }

        const node2 = this.dialogueEngine.getCurrentNode();
        if (node2?.options) {
          const choice = await this.prompt('选择: ');
          const idx = parseInt(choice.trim()) - 1;
          if (idx >= 0 && idx < node2.options.length) {
            this.dialogueEngine.choose(idx);
          }
        } else {
          await this.prompt('按回车继续...');
          this.dialogueEngine.continue();
        }
      }
    } catch (e) {
      console.log(`错误: ${e}`);
    }
  }

  async main() {
    console.log('╔═══════════════════════════════════════╗');
    console.log('║      仙侠SLG CLI 调试器 v1.0           ║');
    console.log('╠═══════════════════════════════════════╣');
    console.log('║ 命令: status | quests | quest          ║');
    console.log('║       dialogue | quit                  ║');
    console.log('╚═══════════════════════════════════════╝\n');

    while (true) {
      const input = await this.prompt('\n> ');
      const [cmd, ...args] = input.trim().split(' ');

      switch (cmd) {
        case 'status':
          await this.showStatus();
          break;
        case 'quests':
          await this.showQuests();
          break;
        case 'quest':
          await this.executeQuest();
          break;
        case 'dialogue':
          await this.runDialogue();
          break;
        case 'quit':
        case 'exit':
          console.log('再见!');
          process.exit(0);
        default:
          if (cmd) console.log('未知命令');
      }
    }
  }
}

new DebugCLI().main().catch(console.error);