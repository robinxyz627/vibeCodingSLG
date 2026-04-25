import { DialogueNode } from './DialogueEngine';

interface ChapterData {
  [chapterId: string]: DialogueNode[];
}

interface QuestData {
  quests: any[];
}

export class DataManager {
  private chapters: ChapterData = {};
  private quests: any[] = [];

  constructor() {
    this.loadData();
  }

  private loadData() {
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

    this.quests = [
      {
        id: 'quest_001',
        name: '采集灵草',
        description: '前往山脚采集灵草',
        type: 'daily',
        staminaCost: 10,
        stoneCost: 0,
        minLevel: 1,
        rewards: [
          { type: 'stone', count: 50 },
          { type: 'herb', count: 3 }
        ],
        successRate: 1.0
      },
      {
        id: 'quest_002',
        name: '挑战野猪',
        description: '后山有野猪作乱，去教训它一顿',
        type: 'daily',
        staminaCost: 20,
        stoneCost: 0,
        minLevel: 1,
        rewards: [
          { type: 'stone', count: 100 },
          { type: 'herb', count: 5 }
        ],
        successRate: 0.9
      },
      {
        id: 'quest_003',
        name: '宗门委托',
        description: '完成宗门发布的委托任务',
        type: 'daily',
        staminaCost: 30,
        stoneCost: 20,
        minLevel: 2,
        rewards: [
          { type: 'stone', count: 200 },
          { type: 'herb', count: 10 },
          { type: 'pet_egg', count: 1 }
        ],
        successRate: 0.8
      },
      {
        id: 'quest_004',
        name: '妖兽森林',
        description: '深入妖兽森林探索',
        type: 'daily',
        staminaCost: 50,
        stoneCost: 50,
        minLevel: 5,
        rewards: [
          { type: 'stone', count: 500 },
          { type: 'herb', count: 20 },
          { type: 'beast_pill', count: 2 }
        ],
        successRate: 0.7
      },
      {
        id: 'quest_005',
        name: '炼制丹药',
        description: '为宗门炼制聚气丹',
        type: 'daily',
        staminaCost: 10,
        stoneCost: 30,
        minLevel: 3,
        rewards: [
          { type: 'stone', count: 150 },
          { type: 'exp', count: 100 }
        ],
        successRate: 1.0
      }
    ];
  }

  getChapter(chapterId: string): DialogueNode[] {
    return this.chapters[chapterId] || [];
  }

  getQuests(): any[] {
    return this.quests;
  }

  getLevels(): any[] {
    return [
      { id: 1, name: '练气期', expThreshold: 0 },
      { id: 2, name: '筑基期', expThreshold: 100 },
      { id: 3, name: '金丹期', expThreshold: 500 },
      { id: 4, name: '元婴期', expThreshold: 1500 },
      { id: 5, name: '化神期', expThreshold: 5000 }
    ];
  }
}