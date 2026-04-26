import { _decorator, Component, Node, Label, Sprite, SpriteFrame, resources } from 'cc';
import { GameManager } from '../core/GameManager';

const { ccclass, property } = _decorator;

@ccclass('StatusBar')
export class StatusBar extends Component {

  private levelLabel: Node | null = null;
  private expLabel: Node | null = null;
  private stoneLabel: Node | null = null;
  private staminaText: Node | null = null;
  private herbsLabel: Node | null = null;
  private avatarSprite: Node | null = null;

  private maleAvatarPath: string = 'images/avatar_male_100x100_100x100';
  private femaleAvatarPath: string = 'images/avatar_female_100x100_100x100';

  start() {
    this.initNodes();
    this.updateDisplay();
    this.loadAvatar();

    const gm = GameManager.getInstance();
    gm.player.on('levelUp', this.updateDisplay, this);
    gm.player.on('expChanged', this.updateExpDisplay, this);
    gm.player.on('staminaChanged', this.updateStaminaDisplay, this);
    gm.player.on('stoneChanged', this.updateStoneDisplay, this);
    gm.player.on('herbChanged', this.updateHerbsDisplay, this);
    gm.player.on('cultivationTick', this.onCultivationTick, this);
  }

  onDestroy() {
    const gm = GameManager.getInstance();
    gm.player.off('levelUp', this.updateDisplay, this);
    gm.player.off('expChanged', this.updateExpDisplay, this);
    gm.player.off('staminaChanged', this.updateStaminaDisplay, this);
    gm.player.off('stoneChanged', this.updateStoneDisplay, this);
    gm.player.off('herbChanged', this.updateHerbsDisplay, this);
    gm.player.off('cultivationTick', this.onCultivationTick, this);
  }

  private initNodes() {
    const leftPanel = this.node.getChildByName('LeftPanel');
    if (leftPanel) {
      this.levelLabel = leftPanel.getChildByName('LevelLabel');
      this.expLabel = leftPanel.getChildByName('ExpLabel');
      this.stoneLabel = leftPanel.getChildByName('StoneLabel');
      this.herbsLabel = leftPanel.getChildByName('HerbsLabel');

      const staminaBar = leftPanel.getChildByName('StaminaBar');
      if (staminaBar) {
        this.staminaText = staminaBar.getChildByName('StaminaText');
      }
    }

    this.avatarSprite = this.node.getChildByName('Avatar');
  }

  private updateDisplay() {
    const gm = GameManager.getInstance();
    const player = gm.player;

    if (this.levelLabel) {
      const label = this.levelLabel.getComponent(Label);
      if (label) {
        label.string = `Lv.${player.level} ${player.getLevelName()}`;
      }
    }

    this.updateExpDisplay();
    this.updateStoneDisplay();
    this.updateStaminaDisplay();
    this.updateHerbsDisplay();
  }

  private updateExpDisplay = () => {
    if (this.expLabel) {
      const label = this.expLabel.getComponent(Label);
      if (label) {
        const gm = GameManager.getInstance();
        label.string = `修为: ${gm.player.exp}`;
      }
    }
  };

  private onCultivationTick = (expGain: number) => {
    this.updateExpDisplay();
  };

  private updateStoneDisplay = () => {
    if (this.stoneLabel) {
      const label = this.stoneLabel.getComponent(Label);
      if (label) {
        const gm = GameManager.getInstance();
        label.string = `灵石: ${gm.player.stone}`;
      }
    }
  };

  private updateStaminaDisplay = () => {
    if (this.staminaText) {
      const label = this.staminaText.getComponent(Label);
      if (label) {
        const gm = GameManager.getInstance();
        label.string = `精力: ${gm.player.stamina}/${gm.player.maxStamina}`;
      }
    }
  };

  private updateHerbsDisplay = () => {
    if (this.herbsLabel) {
      const label = this.herbsLabel.getComponent(Label);
      if (label) {
        const gm = GameManager.getInstance();
        label.string = `灵草: ${gm.player.herbs}`;
      }
    }
  };

  private loadAvatar() {
    const gm = GameManager.getInstance();
    const avatarPath = gm.player.gender === 'female'
      ? this.femaleAvatarPath
      : this.maleAvatarPath;

    if (this.avatarSprite) {
      resources.load(avatarPath + '/spriteFrame', SpriteFrame, (err, sf) => {
        if (!err && sf && this.avatarSprite) {
          const sprite = this.avatarSprite.getComponent(Sprite);
          if (sprite) {
            sprite.spriteFrame = sf;
          }
        }
      });
    }
  }
}
