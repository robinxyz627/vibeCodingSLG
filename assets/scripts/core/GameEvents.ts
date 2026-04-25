export const GameEvents = {
  PLAYER: {
    STONE_UPDATE: 'player:stone:update',
    STAMINA_UPDATE: 'player:stamina:update',
    LEVEL_UP: 'player:levelup',
    CULTIVATION_UPDATE: 'player:cultivation:update',
    HERB_UPDATE: 'player:herb:update',
    EXP_UPDATE: 'player:exp:update',
  },
  QUEST: {
    ACCEPT: 'quest:accept',
    COMPLETE: 'quest:complete',
    CLAIM_REWARD: 'quest:claim_reward',
    DAILY_RESET: 'quest:daily_reset',
  },
  SHOP: {
    BUY: 'shop:buy',
    UPDATE: 'shop:update',
    DAILY_LIMIT: 'shop:daily_limit',
  },
  ALCHEMY: {
    CRAFT: 'alchemy:craft',
    RESULT: 'alchemy:result',
  },
  PET: {
    HATCH: 'pet:hatch',
    LEVEL_UP: 'pet:level_up',
  },
  UI: {
    PANEL_OPEN: 'ui:panel_open',
    PANEL_CLOSE: 'ui:panel_close',
    TOGGLE_PANEL: 'ui:toggle_panel',
  },
  GAME: {
    READY: 'game:ready',
    SAVE: 'game:save',
    LOAD: 'game:load',
    LOGIN: 'game:login',
  },
} as const;

export type GameEventValues<T> = T[keyof T];

export type GameEventName = GameEventValues<GameEventValues<typeof GameEvents>>;

export interface IPlayerStoneUpdatePayload {
  delta: number;
  current: number;
}

export interface IPlayerLevelUpPayload {
  newLevel: number;
  oldLevel: number;
}

export interface IQuestCompletePayload {
  questId: string;
  rewards: Array<{ type: string; count: number }>;
}

export interface IShopBuyPayload {
  itemId: string;
  count: number;
  success: boolean;
  reason?: string;
}

export interface IAlchemyResultPayload {
  recipeId: string;
  success: boolean;
  reward?: number;
  reason?: string;
}

export interface EventPayloads {
  [GameEvents.PLAYER.STONE_UPDATE]: IPlayerStoneUpdatePayload;
  [GameEvents.PLAYER.LEVEL_UP]: IPlayerLevelUpPayload;
  [GameEvents.QUEST.COMPLETE]: IQuestCompletePayload;
  [GameEvents.SHOP.BUY]: IShopBuyPayload;
  [GameEvents.ALCHEMY.RESULT]: IAlchemyResultPayload;
}
