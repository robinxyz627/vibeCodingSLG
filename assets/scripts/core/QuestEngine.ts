export interface QuestConfig {
  id: string;
  name: string;
  description: string;
  staminaCost: number;
  stoneCost: number;
  expReward: number;
  stoneReward: number;
  successRate: number;
  minLevel: number;
}

export interface QuestResult {
  success: boolean;
  expGained: number;
  stoneGained: number;
  message: string;
}

import { DataManager } from './DataManager';
import { PlayerModel } from './PlayerModel';

export class QuestEngine {
  private dataManager: DataManager;

  constructor(dataManager: DataManager) {
    this.dataManager = dataManager;
  }

  getAvailableQuests(player: PlayerModel): QuestConfig[] {
    const quests = this.dataManager.getQuests();
    return quests.filter(q => q.minLevel <= player.level);
  }

  calculateSuccessRate(quest: QuestConfig, player: PlayerModel): number {
    const levelBonus = (player.level - quest.minLevel) * 0.05;
    return Math.min(0.95, Math.max(0.1, quest.successRate + levelBonus));
  }

  executeQuest(questId: string, player: PlayerModel): QuestResult {
    const quests = this.dataManager.getQuests();
    const quest = quests.find(q => q.id === questId);

    if (!quest) {
      return { success: false, expGained: 0, stoneGained: 0, message: '任务不存在' };
    }

    if (player.level < quest.minLevel) {
      return { success: false, expGained: 0, stoneGained: 0, message: '境界不足' };
    }

    if (!player.consumeStamina(quest.staminaCost)) {
      return { success: false, expGained: 0, stoneGained: 0, message: '精力不足' };
    }

    if (quest.stoneCost > 0 && player.stone < quest.stoneCost) {
      player.restoreStamina(quest.staminaCost);
      return { success: false, expGained: 0, stoneGained: 0, message: '灵石不足' };
    }

    if (quest.stoneCost > 0) {
      player.stone -= quest.stoneCost;
    }

    const successRate = this.calculateSuccessRate(quest, player);
    const success = Math.random() < successRate;

    if (success) {
      const result = player.addExp(quest.expReward);
      player.stone += quest.stoneReward;

      let message = `任务成功！获得${quest.expReward}经验，${quest.stoneReward}灵石`;
      if (result.leveledUp) {
        message += ` 境界突破至${result.newLevel}级！`;
      }

      return { success: true, expGained: quest.expReward, stoneGained: quest.stoneReward, message };
    } else {
      return { success: false, expGained: 0, stoneGained: 0, message: '任务失败，未获得奖励' };
    }
  }
}