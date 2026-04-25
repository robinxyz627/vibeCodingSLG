import { _decorator, Component, Node, Label } from 'cc';
import { GameManager } from '../core/GameManager';

const { ccclass, property } = _decorator;

@ccclass('CultivationPanel')
export class CultivationPanel extends Component {

    private levelLabel: Node | null = null;
    private incomeLabel: Node | null = null;
    private upgradeBtn: Node | null = null;
    private closeBtn: Node | null = null;

    onLoad() {
        // TitleLabel 在 Panel/Title
        const panel = this.node.getChildByName('Panel');
        this.levelLabel = panel?.getChildByName('Title') ?? null;

        // IncomeLabel 和 UpgradeBtn 在 Panel/Content
        const content = panel?.getChildByName('Content');
        this.incomeLabel = content?.getChildByName('IncomeLabel') ?? null;
        this.upgradeBtn = content?.getChildByName('UpgradeBtn') ?? null;

        // CloseBtn 在 Panel/ButtonGroup/CloseBtn
        const buttonGroup = panel?.getChildByName('ButtonGroup');
        this.closeBtn = buttonGroup?.getChildByName('CloseBtn') ?? null;

        if (this.upgradeBtn) {
            this.upgradeBtn.on(Node.EventType.TOUCH_END, this.onUpgradeClick, this);
        }
        if (this.closeBtn) {
            this.closeBtn.on(Node.EventType.TOUCH_END, this.hide, this);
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
            this.node.destroy();
        }, 0.1);
    }

    private updateDisplay() {
        const gm = GameManager.getInstance();
        const config = gm.player.getCultivationConfig();

        // 更新等级显示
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

        // 更新收益显示
        if (this.incomeLabel) {
            const label = this.incomeLabel.getComponent(Label);
            if (label) {
                label.string = `当前收益：${config.currentExpPerSecond} 修为/秒\n下一级：${config.nextExpPerSecond} 修为/秒\n升级费用：${config.nextCost} 灵石`;
            }
        }
    }

    private onUpgradeClick() {
        const gm = GameManager.getInstance();
        const result = gm.player.upgradeCultivation();

        if (result.success) {
            this.updateDisplay();
            gm.player.emit('stoneChanged', gm.player.stone);
            console.log(result.message);
        } else {
            console.log(result.message);
        }
    }
}
