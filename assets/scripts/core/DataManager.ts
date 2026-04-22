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
        staminaCost: 10,
        stoneCost: 0,
        expReward: 20,
        stoneReward: 5,
        successRate: 0.8,
        minLevel: 1
      },
      {
        id: 'quest_002',
        name: '挑战野猪',
        description: '后山有野猪作乱',
        staminaCost: 20,
        stoneCost: 0,
        expReward: 50,
        stoneReward: 15,
        successRate: 0.7,
        minLevel: 1
      },
      {
        id: 'quest_003',
        name: '宗门任务',
        description: '完成宗门委托',
        staminaCost: 30,
        stoneCost: 10,
        expReward: 100,
        stoneReward: 30,
        successRate: 0.6,
        minLevel: 2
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