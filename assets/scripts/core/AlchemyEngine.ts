import { EventTarget } from 'cc';
import { DataManager, AlchemyRecipeConfig } from './DataManager';
import { PlayerModel } from './PlayerModel';
import { GameEvents } from './GameEvents';

export interface CraftResult {
  success: boolean;
  message: string;
  recipe?: AlchemyRecipeConfig;
  cultivationReward?: number;
  reason?: string;
}

export class AlchemyEngine extends EventTarget {
  private dataManager: DataManager;
  private player: PlayerModel;

  constructor(dataManager: DataManager, player: PlayerModel) {
    super();
    this.dataManager = dataManager;
    this.player = player;
  }

  /** 获取当前等级可用的配方 */
  getAvailableRecipes(): AlchemyRecipeConfig[] {
    return this.dataManager.getAvailableRecipes(this.player.level);
  }

  /** 检查材料是否足够 */
  canCraft(recipeId: string): { can: boolean; reason?: string } {
    const recipe = this.dataManager.getAlchemyRecipe(recipeId);
    if (!recipe) return { can: false, reason: '配方不存在' };

    if (this.player.level < recipe.unlockLevel) {
      return { can: false, reason: '境界不足' };
    }

    const materials = recipe.materials;
    if (materials.herb && this.player.herbs < materials.herb) {
      return { can: false, reason: '灵草不足' };
    }
    if (materials.stone && this.player.stone < materials.stone) {
      return { can: false, reason: '灵石不足' };
    }
    if (materials.beastEgg && this.player.petEggs < materials.beastEgg) {
      return { can: false, reason: '灵兽蛋不足' };
    }

    return { can: true };
  }

  /** 炼制丹药 */
  craft(recipeId: string): CraftResult {
    const recipe = this.dataManager.getAlchemyRecipe(recipeId);
    if (!recipe) {
      return { success: false, message: '配方不存在', reason: 'RECIPE_NOT_FOUND' };
    }

    // 等级检查
    if (this.player.level < recipe.unlockLevel) {
      return { success: false, message: '境界不足，无法炼制', reason: 'LEVEL_LOCKED' };
    }

    // 材料检查
    const canCraft = this.canCraft(recipeId);
    if (!canCraft.can) {
      return { success: false, message: '材料不足', reason: canCraft.reason };
    }

    // 消耗材料（无论成功失败都消耗）
    const materials = recipe.materials;
    if (materials.herb) this.player.deductHerbs(materials.herb);
    if (materials.stone) this.player.deductStone(materials.stone);
    if (materials.beastEgg) {
      this.player.petEggs -= materials.beastEgg;
      this.player.emit('petEggChanged', this.player.petEggs);
    }

    // 成功率判定
    const roll = Math.random() * 100;
    const isSuccess = roll < recipe.successRate;

    if (isSuccess) {
      this.player.addExp(recipe.cultivationReward);
      this.emit(GameEvents.ALCHEMY.RESULT, {
        recipeId,
        success: true,
        reward: recipe.cultivationReward
      });
      return {
        success: true,
        message: `炼制成功！获得${recipe.name}，增加${recipe.cultivationReward}修为`,
        recipe,
        cultivationReward: recipe.cultivationReward
      };
    } else {
      this.emit(GameEvents.ALCHEMY.RESULT, {
        recipeId,
        success: false,
        reason: 'CRAFT_FAILED'
      });
      return {
        success: false,
        message: '炼制失败，材料已消耗',
        reason: 'CRAFT_FAILED'
      };
    }
  }
}
