import { _decorator, Component, Node, Label, Button } from 'cc';
import { GameManager } from '../core/GameManager';

const { ccclass, property } = _decorator;

@ccclass('SettingsPanel')
export class SettingsPanel extends Component {

  private closeBtn: Node | null = null;
  private levelLabel: Node | null = null;
  private expLabel: Node | null = null;
  private stoneLabel: Node | null = null;
  private staminaLabel: Node | null = null;
  private cultLevelLabel: Node | null = null;

  onLoad() {
    const panel = this.node.getChildByName('Panel');
    if (!panel) return;

    this.closeBtn = panel.getChildByName('ButtonGroup')?.getChildByName('CloseBtn') ?? null;
    if (this.closeBtn) {
      this.closeBtn.on(Node.EventType.TOUCH_END, this.close, this);
    }

    const infoArea = panel.getChildByName('InfoArea');
    if (infoArea) {
      this.levelLabel = infoArea.getChildByName('LevelInfo');
      this.expLabel = infoArea.getChildByName('ExpInfo');
      this.stoneLabel = infoArea.getChildByName('StoneInfo');
      this.staminaLabel = infoArea.getChildByName('StaminaInfo');
      this.cultLevelLabel = infoArea.getChildByName('CultLevelInfo');
    }

    const btnArea = panel.getChildByName('ButtonArea');
    if (btnArea) {
      const addExpBtn = btnArea.getChildByName('AddExpBtn');
      const addStoneBtn = btnArea.getChildByName('AddStoneBtn');
      const fullStaminaBtn = btnArea.getChildByName('FullStaminaBtn');

      if (addExpBtn) addExpBtn.on(Node.EventType.TOUCH_END, this.onAddExp, this);
      if (addStoneBtn) addStoneBtn.on(Node.EventType.TOUCH_END, this.onAddStone, this);
      if (fullStaminaBtn) fullStaminaBtn.on(Node.EventType.TOUCH_END, this.onFullStamina, this);
    }
  }

  show() {
    this.node.active = true;
    this.refreshDisplay();
  }

  close() {
    this.node.destroy();
  }

  private refreshDisplay() {
    const gm = GameManager.getInstance();
    const p = gm.player;

    if (this.levelLabel) {
      const lbl = this.levelLabel.getComponent(Label);
      if (lbl) lbl.string = `境界: Lv.${p.level} ${p.getLevelName()}`;
    }
    if (this.expLabel) {
      const lbl = this.expLabel.getComponent(Label);
      if (lbl) lbl.string = `修为: ${p.exp}`;
    }
    if (this.stoneLabel) {
      const lbl = this.stoneLabel.getComponent(Label);
      if (lbl) lbl.string = `灵石: ${p.stone}`;
    }
    if (this.staminaLabel) {
      const lbl = this.staminaLabel.getComponent(Label);
      if (lbl) lbl.string = `精力: ${p.stamina}/${p.maxStamina}`;
    }
    if (this.cultLevelLabel) {
      const lbl = this.cultLevelLabel.getComponent(Label);
      if (lbl) lbl.string = `修炼场等级: ${p.cultivationLevel}`;
    }
  }

  onAddExp() {
    const gm = GameManager.getInstance();
    gm.player.addExp(100);
    console.log('[Settings] +100修为');
    gm.save();
    this.refreshDisplay();
  }

  onAddStone() {
    const gm = GameManager.getInstance();
    gm.player.addStone(1000);
    console.log('[Settings] +1000灵石');
    gm.save();
    this.refreshDisplay();
  }

  onFullStamina() {
    const gm = GameManager.getInstance();
    gm.player.restoreStamina(gm.player.maxStamina);
    console.log('[Settings] 精力已恢复至满值');
    gm.save();
    this.refreshDisplay();
  }
}
