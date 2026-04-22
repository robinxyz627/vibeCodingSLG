import { DataManager } from './DataManager';
import { PlayerModel } from './PlayerModel';
import { DialogueEngine } from './DialogueEngine';
import { QuestEngine } from './QuestEngine';
import { SpriteManager } from './SpriteManager';

export class GameManager {
  static instance: GameManager;

  dataManager: DataManager;
  player: PlayerModel;
  dialogueEngine: DialogueEngine;
  questEngine: QuestEngine;
  spriteManager: SpriteManager;

  private constructor() {
    console.log('Game Started');
    this.dataManager = new DataManager();
    this.player = new PlayerModel();
    this.dialogueEngine = new DialogueEngine(this.dataManager);
    this.questEngine = new QuestEngine(this.dataManager);
    this.spriteManager = SpriteManager.getInstance();

    // 自动预加载立绘资源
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

  /**
   * 游戏初始化 - 预加载资源
   */
  init() {
    console.log('[GameManager] Initialized');
    // 预加载立绘资源
    this.spriteManager.preload(() => {
      console.log('[GameManager] 角色立绘加载完成');
    });
  }

  save() {
    const data = {
      player: this.player,
      timestamp: Date.now()
    };
    localStorage.setItem('save', JSON.stringify(data));
  }

  load() {
    const raw = localStorage.getItem('save');
    if (raw) {
      const data = JSON.parse(raw);
      this.player.level = data.player.level;
      this.player.exp = data.player.exp;
      this.player.stone = data.player.stone;
      this.player.stamina = data.player.stamina;
    }
  }
}