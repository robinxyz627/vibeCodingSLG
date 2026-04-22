import { _decorator, Component, Node, Label, Sprite, SpriteFrame, resources } from 'cc';
import { GameManager } from '../core/GameManager';

const { ccclass, property } = _decorator;

@ccclass('StatusBar')
export class StatusBar extends Component {

    private levelLabel: Node | null = null;
    private stoneLabel: Node | null = null;
    private staminaText: Node | null = null;
    private avatarSprite: Node | null = null;

    private maleAvatarPath: string = 'images/avatar_male_100x100_100x100';
    private femaleAvatarPath: string = 'images/avatar_female_100x100_100x100';

    start() {
        this.initNodes();
        this.updateDisplay();
        this.loadAvatar();

        // 监听玩家数据变化
        const gm = GameManager.getInstance();
        gm.player.on('levelUp', this.updateDisplay, this);
        gm.player.on('expChanged', this.updateDisplay, this);
        gm.player.on('staminaChanged', this.updateDisplay, this);
    }

    onDestroy() {
        const gm = GameManager.getInstance();
        gm.player.off('levelUp', this.updateDisplay, this);
        gm.player.off('expChanged', this.updateDisplay, this);
        gm.player.off('staminaChanged', this.updateDisplay, this);
    }

    private initNodes() {
        const leftPanel = this.node.getChildByName('LeftPanel');
        if (leftPanel) {
            this.levelLabel = leftPanel.getChildByName('LevelLabel');
            this.stoneLabel = leftPanel.getChildByName('StoneLabel');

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

        // 更新境界显示
        if (this.levelLabel) {
            const label = this.levelLabel.getComponent(Label);
            if (label) {
                label.string = `${player.getLevelName()}`;
            }
        }

        // 更新灵石显示
        if (this.stoneLabel) {
            const label = this.stoneLabel.getComponent(Label);
            if (label) {
                label.string = `灵石: ${player.stone}`;
            }
        }

        // 更新精力显示
        if (this.staminaText) {
            const label = this.staminaText.getComponent(Label);
            if (label) {
                label.string = `精力: ${player.stamina}/${player.maxStamina}`;
            }
        }
    }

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
