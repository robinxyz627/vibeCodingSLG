import { _decorator, Component, Node, Label, Button, resources, instantiate, Prefab } from 'cc';
import { GameManager } from '../core/GameManager';
import { AlchemyPanel } from './AlchemyPanel';

const { ccclass, property } = _decorator;

@ccclass('CultivationPanel')
export class CultivationPanel extends Component {

  private levelLabel: Node | null = null;
  private incomeLabel: Node | null = null;
  private upgradeBtn: Node | null = null;
  private closeBtn: Node | null = null;
  private alchemyBtn: Node | null = null;
  private alchemyPanelNode: Node | null = null;
  private alchemyLoading: boolean = false;

  onLoad() {
    const panel = this.node.getChildByName('Panel');
    this.levelLabel = panel?.getChildByName('Title') ?? null;

    const content = panel?.getChildByName('Content');
    this.incomeLabel = content?.getChildByName('IncomeLabel') ?? null;
    this.upgradeBtn = content?.getChildByName('UpgradeBtn') ?? null;
    this.alchemyBtn = content?.getChildByName('AlchemyBtn') ?? null;

    const buttonGroup = panel?.getChildByName('ButtonGroup');
    this.closeBtn = buttonGroup?.getChildByName('CloseBtn') ?? null;

    if (this.upgradeBtn) {
      this.upgradeBtn.on(Node.EventType.TOUCH_END, this.onUpgradeClick, this);
    }
    if (this.closeBtn) {
      this.closeBtn.on(Node.EventType.TOUCH_END, this.hide, this);
    }
    if (this.alchemyBtn) {
      this.alchemyBtn.on(Node.EventType.TOUCH_END, this.onAlchemyClick, this);
    }

    this.node.active = false;
  }

  show() {
    this.node.active = true;
    this.updateDisplay();
  }

  hide() {
    this.node.active = false;
    this.scheduleOnce(() => {
      if (this.node && this.node.isValid) {
        this.node.destroy();
      }
    }, 0.1);
  }

  private updateDisplay() {
    const gm = GameManager.getInstance();
    const config = gm.player.getCultivationConfig();

    if (this.levelLabel) {
      const label = this.levelLabel.getComponent(Label);
      if (label) {
        if (config.isMaxLevel) {
          label.string = `修炼场 等级${config.level}（满级）`;
        } else {
          label.string = `修炼场 等级${config.level}`;
        }
      }
    }

    if (this.incomeLabel) {
      const label = this.incomeLabel.getComponent(Label);
      if (label) {
        label.string = `当前收益：${config.currentExpPerSecond} 修为/秒\n下一级：${config.nextExpPerSecond} 修为/秒\n升级费用：${config.nextCost} 灵石`;
      }
    }

    // 控制炼丹按钮显示（境界>=1且配方可用）
    if (this.alchemyBtn) {
      const recipes = gm.alchemyEngine.getAvailableRecipes();
      this.alchemyBtn.active = recipes.length > 0;
    }
  }

  private onUpgradeClick() {
    const gm = GameManager.getInstance();
    const result = gm.player.upgradeCultivation();

    if (result.success) {
      this.updateDisplay();
      gm.save();
      console.log(result.message);
    } else {
      console.log(result.message);
    }
  }

  private onAlchemyClick() {
    if (this.alchemyLoading) return;

    if (this.alchemyPanelNode && this.alchemyPanelNode.isValid) {
      this.alchemyPanelNode.active = true;
      const panel = this.alchemyPanelNode.getComponent(AlchemyPanel);
      if (panel) panel.show();
      return;
    }

    this.alchemyLoading = true;
    resources.load('prefabs/AlchemyPanel', Prefab, (err, prefab) => {
      this.alchemyLoading = false;
      if (err || !prefab) {
        console.error('[CultivationPanel] 加载 AlchemyPanel 失败', err);
        return;
      }
      if (this.alchemyPanelNode && this.alchemyPanelNode.isValid) {
        this.alchemyPanelNode.active = true;
        const panel = this.alchemyPanelNode.getComponent(AlchemyPanel);
        if (panel) panel.show();
        return;
      }
      this.alchemyPanelNode = instantiate(prefab);
      this.alchemyPanelNode.parent = this.node.parent;
      const panel = this.alchemyPanelNode.getComponent(AlchemyPanel);
      if (panel) panel.show();
      else console.error('[CultivationPanel] AlchemyPanel component not found');
    });
  }
}
