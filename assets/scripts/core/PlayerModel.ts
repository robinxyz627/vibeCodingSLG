import { EventTarget } from 'cc';

export interface LevelConfig {
  id: number;
  name: string;
  expThreshold: number;
}

export class PlayerModel extends EventTarget {
  // 基础属性
  level: number = 1;
  exp: number = 0;
  stone: number = 50;
  stamina: number = 100;
  maxStamina: number = 100;
  gender: string = 'male';

  // 资源
  herbs: number = 0;       // 灵草（炼丹材料）
  petEggs: number = 0;     // 灵兽蛋
  beastPills: number = 0;  // 灵兽丹

  // 修炼场
  cultivationLevel: number = 1;  // 修炼场等级
  lastLoginTime: number = Date.now();  // 上次登录时间（用于离线挂机）

  private levels: LevelConfig[] = [
    { id: 1, name: '练气期', expThreshold: 0 },
    { id: 2, name: '筑基期', expThreshold: 100 },
    { id: 3, name: '金丹期', expThreshold: 500 },
    { id: 4, name: '元婴期', expThreshold: 1500 },
    { id: 5, name: '化神期', expThreshold: 5000 }
  ];

  // 修炼场配置
  private cultivationConfig: { cost: number; expPerSecond: number }[] = [
    { cost: 100, expPerSecond: 1 },
    { cost: 200, expPerSecond: 2 },
    { cost: 500, expPerSecond: 4 },
    { cost: 1200, expPerSecond: 8 },
    { cost: 3000, expPerSecond: 16 },
    { cost: 8000, expPerSecond: 32 },
    { cost: 20000, expPerSecond: 64 },
    { cost: 50000, expPerSecond: 128 },
    { cost: 100000, expPerSecond: 256 },
    { cost: 200000, expPerSecond: 512 }
  ];

  addExp(amount: number): { leveledUp: boolean; newLevel?: number } {
    this.exp += amount;
    let result: { leveledUp: boolean; newLevel?: number } = { leveledUp: false };

    while (this.canLevelUp()) {
      this.level++;
      this.exp -= this.getExpForNextLevel();
      this.maxStamina += 10;
      this.stamina = this.maxStamina;
      result = { leveledUp: true, newLevel: this.level };
      this.emit('levelUp', this.level);
    }

    this.emit('expChanged', this.exp);
    return result;
  }

  private canLevelUp(): boolean {
    const nextLevel = this.levels.find(l => l.id === this.level + 1);
    return nextLevel !== undefined && this.exp >= nextLevel.expThreshold;
  }

  consumeStamina(amount: number): boolean {
    if (this.stamina >= amount) {
      this.stamina -= amount;
      this.emit('staminaChanged', this.stamina);
      return true;
    }
    return false;
  }

  restoreStamina(amount: number): void {
    this.stamina = Math.min(this.maxStamina, this.stamina + amount);
    this.emit('staminaChanged', this.stamina);
  }

  getLevelName(): string {
    const level = this.levels.find(l => l.id === this.level);
    return level ? level.name : '凡人';
  }

  getExpForNextLevel(): number {
    const nextLevel = this.levels.find(l => l.id === this.level + 1);
    return nextLevel ? nextLevel.expThreshold : 999999;
  }

  // 修炼场升级
  upgradeCultivation(): { success: boolean; message: string } {
    const config = this.cultivationConfig[this.cultivationLevel];
    if (!config) {
      return { success: false, message: '修炼场已满级' };
    }

    if (this.stone < config.cost) {
      return { success: false, message: '灵石不足' };
    }

    this.stone -= config.cost;
    this.cultivationLevel++;
    this.emit('stoneChanged', this.stone);

    return { success: true, message: `修炼场升级成功！当前等级${this.cultivationLevel}` };
  }

  getCultivationConfig() {
    const current = this.cultivationConfig[this.cultivationLevel - 1];
    const next = this.cultivationConfig[this.cultivationLevel];
    return {
      level: this.cultivationLevel,
      currentExpPerSecond: current?.expPerSecond || 0,
      nextCost: next?.cost || 0,
      nextExpPerSecond: next?.expPerSecond || 0,
      isMaxLevel: !next
    };
  }

  // 计算离线收益
  calculateOfflineEarnings(): number {
    const now = Date.now();
    const elapsedSeconds = Math.floor((now - this.lastLoginTime) / 1000);
    const maxSeconds = 24 * 60 * 60; // 最多24小时
    const cappedSeconds = Math.min(elapsedSeconds, maxSeconds);

    const config = this.cultivationConfig[this.cultivationLevel - 1];
    const expPerSecond = config?.expPerSecond || 1;

    return cappedSeconds * expPerSecond;
  }

  // 领取离线收益
  claimOfflineEarnings(): { exp: number; message: string } {
    const exp = this.calculateOfflineEarnings();
    if (exp > 0) {
      this.addExp(exp);
      this.lastLoginTime = Date.now();
      return { exp, message: `获得${exp}修为` };
    }
    return { exp: 0, message: '无离线收益' };
  }

  // 更新登录时间（每次登录调用）
  updateLoginTime(): void {
    this.lastLoginTime = Date.now();
  }
}
