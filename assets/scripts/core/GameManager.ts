import { _decorator, Component } from 'cc';
import { DataManager } from './DataManager';
import { PlayerModel } from './PlayerModel';
import { DialogueEngine } from './DialogueEngine';
import { QuestEngine } from './QuestEngine';
import { ShopEngine } from './ShopEngine';
import { AlchemyEngine } from './AlchemyEngine';
import { SpriteManager } from './SpriteManager';

/** 存档数据结构 */
export interface SaveData {
  player: {
    gender: string;
    level: number;
    exp: number;
    stone: number;
    stamina: number;
    maxStamina: number;
    herbs: number;
    petEggs: number;
    beastPills: number;
    cultivationLevel: number;
    lastLoginTime: number;
    dailyShopPurchases: Record<string, number>;
    dailyResetDate: string;
  };
  timestamp: number;
}

const SAVE_KEY = 'xianxia_save';

export class GameManager {
  static instance: GameManager;

  dataManager: DataManager;
  player: PlayerModel;
  dialogueEngine: DialogueEngine;
  questEngine: QuestEngine;
  shopEngine: ShopEngine;
  alchemyEngine: AlchemyEngine;
  spriteManager: SpriteManager;

  private staminaTimer: any = null;
  private readonly staminaRecoveryInterval = 300;
  private readonly staminaPerTick = 1;

  private cultivationTimer: any = null;
  private readonly cultivationTickInterval = 1;

  private constructor() {
    console.log('Game Started');
    this.dataManager = new DataManager();
    this.player = new PlayerModel();
    this.dialogueEngine = new DialogueEngine(this.dataManager);
    this.questEngine = new QuestEngine(this.dataManager);
    this.shopEngine = new ShopEngine(this.dataManager, this.player);
    this.alchemyEngine = new AlchemyEngine(this.dataManager, this.player);
    this.spriteManager = SpriteManager.getInstance();

    // 尝试加载存档
    this.load();

    // 启动精力自动恢复
    this.startStaminaRecovery();

    // 启动实时修炼（每秒增加修为）
    this.startCultivation();

    // 预加载立绘资源
    this.spriteManager.preload(() => {
      console.log('[GameManager] 角色立绘加载完成');
    });
  }

  static getInstance(): GameManager {
    if (!GameManager.instance) {
      GameManager.instance = new GameManager();
    }
    return GameManager.instance;
  }

  init() {
    console.log('[GameManager] Initialized');
    this.startStaminaRecovery();
    this.spriteManager.preload(() => {
      console.log('[GameManager] 角色立绘加载完成');
    });
  }

  // ==================== 存档系统 ====================

  save(): boolean {
    try {
      const saveData: SaveData = {
        player: {
          gender: this.player.gender,
          level: this.player.level,
          exp: this.player.exp,
          stone: this.player.stone,
          stamina: this.player.stamina,
          maxStamina: this.player.maxStamina,
          herbs: this.player.herbs,
          petEggs: this.player.petEggs,
          beastPills: this.player.beastPills,
          cultivationLevel: this.player.cultivationLevel,
          lastLoginTime: this.player.lastLoginTime,
          dailyShopPurchases: this.player.dailyShopPurchases,
          dailyResetDate: this.player.dailyResetDate,
        },
        timestamp: Date.now()
      };

      const jsonStr = JSON.stringify(saveData);
      if (jsonStr.length > 4 * 1024 * 1024) {
        console.warn('[GameManager] 存档数据过大:', (jsonStr.length / 1024).toFixed(2), 'KB');
      }

      localStorage.setItem(SAVE_KEY, jsonStr);
      console.log('[GameManager] 存档成功');
      return true;
    } catch (error) {
      console.error('[GameManager] 存档失败:', error);
      return false;
    }
  }

  load(): boolean {
    try {
      const raw = localStorage.getItem(SAVE_KEY);
      if (!raw) {
        console.log('[GameManager] 无存档数据，使用默认值');
        return false;
      }

      const saveData: SaveData = JSON.parse(raw);
      const p = saveData.player;

      this.player.gender = p.gender || 'male';
      this.player.level = p.level || 1;
      this.player.exp = p.exp || 0;
      this.player.stone = p.stone || 50;
      this.player.stamina = p.stamina ?? 100;
      this.player.maxStamina = p.maxStamina || 100;
      this.player.herbs = p.herbs || 0;
      this.player.petEggs = p.petEggs || 0;
      this.player.beastPills = p.beastPills || 0;
      this.player.cultivationLevel = p.cultivationLevel || 1;
      this.player.lastLoginTime = p.lastLoginTime || Date.now();
      this.player.dailyShopPurchases = p.dailyShopPurchases || {};
      this.player.dailyResetDate = p.dailyResetDate || new Date().toDateString();

      // 计算离线收益
      const offlineExp = this.player.calculateOfflineEarnings();
      if (offlineExp > 0) {
        const result = this.player.addExp(offlineExp);
        console.log(`[GameManager] 离线收益: ${offlineExp}修为`);
        if (result.leveledUp) {
          console.log(`[GameManager] 离线期间突破至${this.player.getLevelName()}！`);
        }
      }
      this.player.updateLoginTime();

      // 检查每日重置
      this.player.checkDailyReset();

      console.log('[GameManager] 读档成功');
      return true;
    } catch (error) {
      console.error('[GameManager] 读档失败:', error);
      return false;
    }
  }

  /** 手动清除存档 */
  clearSave(): void {
    localStorage.removeItem(SAVE_KEY);
    console.log('[GameManager] 存档已清除');
  }

  // ==================== 精力自动恢复 ====================

  private startStaminaRecovery(): void {
    if (this.staminaTimer) return;

    const tickMs = this.staminaRecoveryInterval * 1000;
    this.staminaTimer = setInterval(() => {
      if (this.player.stamina < this.player.maxStamina) {
        this.player.restoreStamina(this.staminaPerTick);
        this.save();
      }
    }, tickMs);

    console.log(`[GameManager] 精力自动恢复已启动（每${this.staminaRecoveryInterval}秒恢复${this.staminaPerTick}点）`);
  }

  private stopStaminaRecovery(): void {
    if (this.staminaTimer) {
      clearInterval(this.staminaTimer);
      this.staminaTimer = null;
    }
  }

  // ==================== 实时修炼系统 ====================

  startCultivation(): void {
    if (this.cultivationTimer) return;

    const tickMs = this.cultivationTickInterval * 1000;
    this.cultivationTimer = setInterval(() => {
      const config = this.player.getCultivationConfig();
      const expGain = config.currentExpPerSecond;
      if (expGain > 0) {
        this.player.addExp(expGain);
        this.player.emit('cultivationTick', expGain);
        this.save();
      }
    }, tickMs);

    console.log(`[GameManager] 实时修炼已启动（每${this.cultivationTickInterval}秒结算）`);
  }

  stopCultivation(): void {
    if (this.cultivationTimer) {
      clearInterval(this.cultivationTimer);
      this.cultivationTimer = null;
    }
  }

  // ==================== 退出时自动存档 ====================

  /** 游戏退出/暂停时调用 */
  onGamePause(): void {
    this.player.updateLoginTime();
    this.save();
    this.stopStaminaRecovery();
    this.stopCultivation();
  }

  onGameResume(): void {
    const offlineExp = this.player.calculateOfflineEarnings();
    if (offlineExp > 0) {
      this.player.addExp(offlineExp);
      console.log(`[GameManager] 离线收益: ${offlineExp}修为`);
    }
    this.player.updateLoginTime();
    this.player.checkDailyReset();
    this.startStaminaRecovery();
    this.startCultivation();
  }
}
