import { EventTarget } from 'cc';

export interface LevelConfig {
  id: number;
  name: string;
  expThreshold: number;
}

export class PlayerModel extends EventTarget {
  level: number = 1;
  exp: number = 0;
  stone: number = 50;
  stamina: number = 100;
  maxStamina: number = 100;
  gender: string = 'male';  // 'male' or 'female'

  private levels: LevelConfig[] = [
    { id: 1, name: '练气期', expThreshold: 0 },
    { id: 2, name: '筑基期', expThreshold: 100 },
    { id: 3, name: '金丹期', expThreshold: 500 },
    { id: 4, name: '元婴期', expThreshold: 1500 },
    { id: 5, name: '化神期', expThreshold: 5000 }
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
}