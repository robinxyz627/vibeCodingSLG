export interface QuestReward {
  type: 'stone' | 'herb' | 'pet_egg' | 'beast_pill' | 'exp';
  count: number;
}

export interface QuestConfig {
  id: string;
  name: string;
  description: string;
  type: 'daily' | 'achievement';
  staminaCost: number;
  stoneCost: number;
  minLevel: number;
  rewards: QuestReward[];
  successRate: number;
}

export interface QuestResult {
  success: boolean;
  rewards: QuestReward[];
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
      return { success: false, rewards: [], message: '任务不存在' };
    }

    if (player.level < quest.minLevel) {
      return { success: false, rewards: [], message: '境界不足' };
    }

    if (!player.consumeStamina(quest.staminaCost)) {
      return { success: false, rewards: [], message: '精力不足' };
    }

    if (quest.stoneCost > 0 && player.stone < quest.stoneCost) {
      player.restoreStamina(quest.staminaCost);
      return { success: false, rewards: [], message: '灵石不足' };
    }

    if (quest.stoneCost > 0) {
      player.stone -= quest.stoneCost;
    }

    const successRate = this.calculateSuccessRate(quest, player);
    const success = Math.random() < successRate;

    if (success) {
      const earnedRewards: QuestReward[] = [];

      for (const reward of quest.rewards) {
        switch (reward.type) {
          case 'stone':
            player.stone += reward.count;
            break;
          case 'exp':
            player.addExp(reward.count);
            break;
          case 'herb':
            player.herbs += reward.count;
            break;
          case 'pet_egg':
            player.petEggs += reward.count;
            break;
          case 'beast_pill':
            player.beastPills += reward.count;
            break;
        }
        earnedRewards.push({ type: reward.type, count: reward.count });
      }

      let message = `任务成功！获得${this.formatRewards(earnedRewards)}`;

      return { success: true, rewards: earnedRewards, message };
    } else {
      return { success: false, rewards: [], message: '任务失败，未获得奖励' };
    }
  }

  private formatRewards(rewards: QuestReward[]): string {
    return rewards.map(r => `${r.count}个${this.getRewardName(r.type)}`).join('、');
  }

  private getRewardName(type: string): string {
    const names: Record<string, string> = {
      stone: '灵石',
      herb: '灵草',
      pet_egg: '灵兽蛋',
      beast_pill: '灵兽丹',
      exp: '修为'
    };
    return names[type] || type;
  }
}
