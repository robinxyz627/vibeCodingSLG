import { DialogueNode } from './DialogueEngine';
import { QuestConfig } from './QuestEngine';

// ==================== 商店商品配置类型 ====================
export interface ShopItemConfig {
  id: string;
  name: string;
  description: string;
  price: number;
  reward: { type: string; count: number };
  unlockLevel: number;
  dailyLimit: number;
  icon: string;
}

// ==================== 炼丹配方配置类型 ====================
export interface AlchemyRecipeConfig {
  id: string;
  name: string;
  materials: { herb?: number; stone?: number; beastEgg?: number };
  successRate: number;
  cultivationReward: number;
  unlockLevel: number;
  description: string;
}

// ==================== 境界配置类型 ====================
export interface LevelConfig {
  id: number;
  name: string;
  expThreshold: number;
}

interface ChapterData {
  [chapterId: string]: DialogueNode[];
}

export class DataManager {
  private chapters: ChapterData = {};
  private quests: QuestConfig[] = [];
  private levels: LevelConfig[] = [];
  private shopItems: ShopItemConfig[] = [];
  private alchemyRecipes: AlchemyRecipeConfig[] = [];

  constructor() {
    this.loadData();
  }

  private loadData() {
    // ==================== 对话数据 ====================
    this.chapters = {
      chapter1: [
        { id: 'node_001', character: '老者', expression: 'normal', text: '少年，你终于来了。', next: 'node_002' },
        { id: 'node_002', character: '老者', expression: 'smile', text: '我看你根骨不错，可愿拜入我门下？', next: 'node_003' },
        { id: 'node_003', character: '老者', expression: 'normal', text: '修仙之路漫漫，但你有缘踏入此门。', options: [
          { text: '弟子愿意', next: 'node_004a' },
          { text: '容我考虑', next: 'node_004b' }
        ]},
        { id: 'node_004a', character: '老者', expression: 'happy', text: '好！从今日起，你便是我青云宗弟子。', next: 'node_005' },
        { id: 'node_004b', character: '老者', expression: 'normal', text: '也好，三日内给我答复便是。', next: 'node_end' },
        { id: 'node_005', character: '老者', expression: 'normal', text: '这是你的入门物资，拿去吧。', next: 'node_end' },
        { id: 'node_end', character: '旁白', expression: 'normal', text: '第一章完。' }
      ]
    };

    // ==================== 任务数据 ====================
    this.quests = [
      {
        id: 'quest_001', name: '采集灵草', description: '前往山脚采集灵草', type: 'daily',
        staminaCost: 10, stoneCost: 0, minLevel: 1,
        rewards: [{ type: 'stone', count: 50 }, { type: 'herb', count: 3 }],
        successRate: 1.0
      },
      {
        id: 'quest_002', name: '挑战野猪', description: '后山有野猪作乱，去教训它一顿', type: 'daily',
        staminaCost: 20, stoneCost: 0, minLevel: 1,
        rewards: [{ type: 'stone', count: 100 }, { type: 'herb', count: 5 }],
        successRate: 0.9
      },
      {
        id: 'quest_003', name: '宗门委托', description: '完成宗门发布的委托任务', type: 'daily',
        staminaCost: 30, stoneCost: 20, minLevel: 2,
        rewards: [{ type: 'stone', count: 200 }, { type: 'herb', count: 10 }, { type: 'pet_egg', count: 1 }],
        successRate: 0.8
      },
      {
        id: 'quest_004', name: '妖兽森林', description: '深入妖兽森林探索', type: 'daily',
        staminaCost: 50, stoneCost: 50, minLevel: 5,
        rewards: [{ type: 'stone', count: 500 }, { type: 'herb', count: 20 }, { type: 'beast_pill', count: 2 }],
        successRate: 0.7
      },
      {
        id: 'quest_005', name: '炼制丹药', description: '为宗门炼制聚气丹', type: 'daily',
        staminaCost: 10, stoneCost: 30, minLevel: 3,
        rewards: [{ type: 'stone', count: 150 }, { type: 'exp', count: 100 }],
        successRate: 1.0
      }
    ];

    // ==================== 境界数据 ====================
    this.levels = [
      { id: 1, name: '练气期', expThreshold: 0 },
      { id: 2, name: '筑基期', expThreshold: 100 },
      { id: 3, name: '金丹期', expThreshold: 500 },
      { id: 4, name: '元婴期', expThreshold: 1500 },
      { id: 5, name: '化神期', expThreshold: 5000 }
    ];

    // ==================== 商店数据 ====================
    this.shopItems = [
      {
        id: 'shop_stamina_30', name: '小瓶聚气散', description: '恢复30点精力',
        price: 100, reward: { type: 'stamina', count: 30 },
        unlockLevel: 1, dailyLimit: 5, icon: 'item_stamina'
      },
      {
        id: 'shop_stamina_60', name: '大瓶聚气散', description: '恢复60点精力',
        price: 180, reward: { type: 'stamina', count: 60 },
        unlockLevel: 3, dailyLimit: 3, icon: 'item_stamina'
      },
      {
        id: 'shop_herb_10', name: '灵草包', description: '获得10株灵草',
        price: 200, reward: { type: 'herb', count: 10 },
        unlockLevel: 1, dailyLimit: 3, icon: 'item_herb'
      },
      {
        id: 'shop_herb_30', name: '灵草大包', description: '获得30株灵草',
        price: 500, reward: { type: 'herb', count: 30 },
        unlockLevel: 5, dailyLimit: 2, icon: 'item_herb'
      },
      {
        id: 'shop_beast_egg', name: '灵兽蛋', description: '孵化后可获得灵兽',
        price: 500, reward: { type: 'pet_egg', count: 1 },
        unlockLevel: 5, dailyLimit: 2, icon: 'item_pet_egg'
      },
      {
        id: 'shop_beast_pill_5', name: '灵兽丹包', description: '获得5颗灵兽丹',
        price: 300, reward: { type: 'beast_pill', count: 5 },
        unlockLevel: 3, dailyLimit: 3, icon: 'item_beast_pill'
      },
      {
        id: 'shop_stone_500', name: '灵石袋', description: '直接获得500灵石（净赚300）',
        price: 200, reward: { type: 'stone', count: 500 },
        unlockLevel: 2, dailyLimit: 3, icon: 'item_stone'
      }
    ];

    // ==================== 炼丹配方数据 ====================
    this.alchemyRecipes = [
      {
        id: 'recipe_juqi', name: '聚气丹',
        materials: { herb: 5, stone: 10 },
        successRate: 100, cultivationReward: 100,
        unlockLevel: 1, description: '入门丹药，增加少量修为'
      },
      {
        id: 'recipe_ningshen', name: '凝神丹',
        materials: { herb: 10, stone: 20 },
        successRate: 90, cultivationReward: 300,
        unlockLevel: 2, description: '中级丹药，有一定失败风险'
      },
      {
        id: 'recipe_zhuji', name: '筑基丹',
        materials: { herb: 20, stone: 50, beastEgg: 1 },
        successRate: 70, cultivationReward: 1000,
        unlockLevel: 5, description: '突破筑基期的关键丹药，失败率较高'
      }
    ];
  }

  // ==================== 查询接口 ====================
  getChapter(chapterId: string): DialogueNode[] {
    return this.chapters[chapterId] || [];
  }

  getQuests(): QuestConfig[] {
    return this.quests;
  }

  getLevels(): LevelConfig[] {
    return this.levels;
  }

  getShopItems(): ShopItemConfig[] {
    return this.shopItems;
  }

  getShopItem(itemId: string): ShopItemConfig | undefined {
    return this.shopItems.find(item => item.id === itemId);
  }

  getAlchemyRecipes(): AlchemyRecipeConfig[] {
    return this.alchemyRecipes;
  }

  getAlchemyRecipe(recipeId: string): AlchemyRecipeConfig | undefined {
    return this.alchemyRecipes.find(r => r.id === recipeId);
  }

  /** 获取指定等级可解锁的配方 */
  getAvailableRecipes(level: number): AlchemyRecipeConfig[] {
    return this.alchemyRecipes.filter(r => r.unlockLevel <= level);
  }
}
