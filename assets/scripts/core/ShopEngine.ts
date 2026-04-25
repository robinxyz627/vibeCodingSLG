import { EventTarget } from 'cc';
import { DataManager, ShopItemConfig } from './DataManager';
import { PlayerModel } from './PlayerModel';
import { GameEvents } from './GameEvents';

export interface BuyResult {
  success: boolean;
  message: string;
  item?: ShopItemConfig;
  reward?: { type: string; count: number };
}

export class ShopEngine extends EventTarget {
  private dataManager: DataManager;
  private player: PlayerModel;

  constructor(dataManager: DataManager, player: PlayerModel) {
    super();
    this.dataManager = dataManager;
    this.player = player;
  }

  /** 获取当前等级可购买的商店物品 */
  getAvailableItems(): ShopItemConfig[] {
    const allItems = this.dataManager.getShopItems();
    return allItems.filter(item => item.unlockLevel <= this.player.level);
  }

  /** 购买商品 */
  buy(itemId: string): BuyResult {
    // 每日重置检查
    this.player.checkDailyReset();

    const item = this.dataManager.getShopItem(itemId);
    if (!item) {
      return { success: false, message: '商品不存在' };
    }

    // 等级检查
    if (this.player.level < item.unlockLevel) {
      return { success: false, message: '境界不足，无法购买' };
    }

    // 每日限制检查
    const todayPurchases = this.player.getShopDailyPurchases(itemId);
    if (todayPurchases >= item.dailyLimit) {
      return { success: false, message: '今日购买次数已用完' };
    }

    // 灵石检查
    if (this.player.stone < item.price) {
      return { success: false, message: '灵石不足' };
    }

    // 扣除灵石
    this.player.deductStone(item.price);

    // 发放奖励
    const reward = item.reward;
    switch (reward.type) {
      case 'stone':
        this.player.addStone(reward.count);
        break;
      case 'stamina':
        this.player.restoreStamina(reward.count);
        break;
      case 'herb':
        this.player.addHerbs(reward.count);
        break;
      case 'pet_egg':
        this.player.addPetEggs(reward.count);
        break;
      case 'beast_pill':
        this.player.addBeastPills(reward.count);
        break;
    }

    // 记录购买次数
    this.player.incrementShopPurchase(itemId);

    const result: BuyResult = {
      success: true,
      message: `成功购买 ${item.name}！`,
      item,
      reward
    };

    this.emit(GameEvents.SHOP.BUY, {
      itemId: item.id,
      count: 1,
      success: true
    });

    return result;
  }

  /** 获取某商品今日剩余购买次数 */
  getRemainingPurchases(itemId: string): number {
    const item = this.dataManager.getShopItem(itemId);
    if (!item) return 0;
    const used = this.player.getShopDailyPurchases(itemId);
    return Math.max(0, item.dailyLimit - used);
  }
}
