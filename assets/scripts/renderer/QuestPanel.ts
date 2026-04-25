import { _decorator, Component, Node, Label, Sprite, Color, instantiate } from 'cc';
import { GameManager } from '../core/GameManager';
import { QuestConfig, QuestReward } from '../core/QuestEngine';

const { ccclass, property } = _decorator;

@ccclass('QuestPanel')
export class QuestPanel extends Component {

  private questListContainer: Node | null = null;
  private closeBtn: Node | null = null;

  private currentQuests: QuestConfig[] = [];
  private questItemTemplate: Node | null = null;

  onLoad() {
    const panel = this.node.getChildByName('Panel');
    const buttonGroup = panel?.getChildByName('ButtonGroup');
    this.closeBtn = buttonGroup?.getChildByName('CloseBtn') ?? null;

    if (this.closeBtn) {
      this.closeBtn.on(Node.EventType.TOUCH_END, this.hide, this);
    }

    const content = panel?.getChildByName('Content');
    const view = content?.getChildByName('view');
    this.questListContainer = view?.getChildByName('QuestList') ?? null;

    const templateNode = this.questListContainer?.getChildByName('QuestItemTemplate') ?? null;
    this.questItemTemplate = templateNode;
  }

  show() {
    this.node.active = true;
    this.refreshQuestList();
  }

  hide() {
    this.node.active = false;
    this.scheduleOnce(() => {
      if (this.node && this.node.isValid) {
        this.node.destroy();
      }
    }, 0.1);
  }

  private refreshQuestList() {
    if (!this.questListContainer) {
      console.error('[QuestPanel] questListContainer is null!');
      return;
    }

    // 保留模板，删除其余子节点
    const children = this.questListContainer.children.slice();
    for (const child of children) {
      if (child !== this.questItemTemplate) {
        child.destroy();
      }
    }

    const gm = GameManager.getInstance();
    this.currentQuests = gm.questEngine.getAvailableQuests(gm.player);

    for (const quest of this.currentQuests) {
      this.createQuestItem(quest);
    }
  }

  private createQuestItem(quest: QuestConfig) {
    if (!this.questListContainer || !this.questItemTemplate) return;

    const item = instantiate(this.questItemTemplate);
    item.parent = this.questListContainer;
    item.active = true;

    const nameLabel = item.getChildByName('NameLabel')?.getComponent(Label);
    if (nameLabel) nameLabel.string = quest.name;

    const descLabel = item.getChildByName('DescLabel')?.getComponent(Label);
    if (descLabel) descLabel.string = quest.description;

    const costLabel = item.getChildByName('CostLabel')?.getComponent(Label);
    if (costLabel) {
      let costText = `消耗精力:${quest.staminaCost}`;
      if (quest.stoneCost > 0) {
        costText += ` 灵石:${quest.stoneCost}`;
      }
      costLabel.string = costText;
    }

    const rewardLabel = item.getChildByName('RewardLabel')?.getComponent(Label);
    if (rewardLabel) {
      rewardLabel.string = this.formatRewards(quest.rewards);
    }

    const levelLabel = item.getChildByName('LevelLabel')?.getComponent(Label);
    if (levelLabel) {
      levelLabel.string = `需要境界:${quest.minLevel}`;
    }

    const executeBtn = item.getChildByName('ExecuteBtn');
    if (executeBtn) {
      executeBtn.on(Node.EventType.TOUCH_END, () => {
        this.onExecuteQuest(quest);
      });
    }
  }

  private onExecuteQuest(quest: QuestConfig) {
    const gm = GameManager.getInstance();
    const result = gm.questEngine.executeQuest(quest.id, gm.player);

    console.log(`[QuestPanel] ${result.message}`);
    gm.save();
    this.refreshQuestList();
  }

  private formatRewards(rewards: QuestReward[]): string {
    return rewards.map(r => `${r.count}${this.getRewardName(r.type)}`).join('、');
  }

  private getRewardName(type: string): string {
    const names: Record<string, string> = {
      stone: '灵石', herb: '灵草', pet_egg: '灵兽蛋',
      beast_pill: '灵兽丹', exp: '修为'
    };
    return names[type] || type;
  }
}
