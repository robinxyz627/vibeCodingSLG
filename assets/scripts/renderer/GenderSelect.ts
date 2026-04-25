import { _decorator, Component, Node, Sprite, Color, Graphics, tween, Vec3, resources, instantiate, Prefab, SpriteFrame } from 'cc';
import { GameManager } from '../core/GameManager';
import { DIALOGUE_PREFAB_PATH } from '../config/GameConfig';

const { ccclass, property } = _decorator;

@ccclass('GenderSelect')
export class GenderSelect extends Component {

    private maleChar: Node | null = null;
    private femaleChar: Node | null = null;
    private maleOutline: Node | null = null;
    private femaleOutline: Node | null = null;
    private confirmBtn: Node | null = null;

    private selectedGender: 'male' | 'female' | null = null;
    private maleBreathTween: any = null;
    private femaleBreathTween: any = null;

    private maleSpritePath: string = 'images/char_male_256x512_nobg';
    private femaleSpritePath: string = 'images/char_female_256x512_nobg';

    start() {
        this.initNodes();
        this.loadSprites();
        this.startBreathAnimation();
        this.setupClickEvents();
    }

    onDestroy() {
        this.stopBreathAnimation();
    }

    private initNodes() {
        this.maleChar = this.node.getChildByName('MaleChar');
        this.femaleChar = this.node.getChildByName('FemaleChar');
        this.maleOutline = this.maleChar?.getChildByName('Outline') ?? null;
        this.femaleOutline = this.femaleChar?.getChildByName('Outline') ?? null;
        this.confirmBtn = this.node.getChildByName('ConfirmBtn');

        // 初始状态下隐藏描边
        if (this.maleOutline) this.maleOutline.active = false;
        if (this.femaleOutline) this.femaleOutline.active = false;
    }

    private loadSprites() {
        // 加载男性立绘
        resources.load(this.maleSpritePath + '/spriteFrame', SpriteFrame, (err, sf) => {
            if (!err && sf && this.maleChar) {
                const sprite = this.maleChar.getComponent(Sprite);
                if (sprite) sprite.spriteFrame = sf;
            }
        });

        // 加载女性立绘
        resources.load(this.femaleSpritePath + '/spriteFrame', SpriteFrame, (err, sf) => {
            if (!err && sf && this.femaleChar) {
                const sprite = this.femaleChar.getComponent(Sprite);
                if (sprite) sprite.spriteFrame = sf;
            }
        });
    }

    private startBreathAnimation() {
        // 男性呼吸动画 - 轻微缩放
        if (this.maleChar) {
            const maleScale = this.maleChar.scale.clone();
            this.maleBreathTween = tween(this.maleChar)
                .to(2, { scale: new Vec3(maleScale.x * 1.02, maleScale.y * 1.02, maleScale.z) })
                .to(2, { scale: new Vec3(maleScale.x * 0.98, maleScale.y * 0.98, maleScale.z) })
                .union()
                .repeatForever()
                .start();
        }

        // 女性呼吸动画 - 轻微缩放
        if (this.femaleChar) {
            const femaleScale = this.femaleChar.scale.clone();
            this.femaleBreathTween = tween(this.femaleChar)
                .to(2, { scale: new Vec3(femaleScale.x * 1.02, femaleScale.y * 1.02, femaleScale.z) })
                .to(2, { scale: new Vec3(femaleScale.x * 0.98, femaleScale.y * 0.98, femaleScale.z) })
                .union()
                .repeatForever()
                .start();
        }
    }

    private stopBreathAnimation() {
        if (this.maleChar) tween(this.maleChar).stop();
        if (this.femaleChar) tween(this.femaleChar).stop();
    }

    private setupClickEvents() {
        // 男性立绘点击
        if (this.maleChar) {
            this.maleChar.on(Node.EventType.TOUCH_END, () => this.onCharSelected('male'));
        }

        // 女性立绘点击
        if (this.femaleChar) {
            this.femaleChar.on(Node.EventType.TOUCH_END, () => this.onCharSelected('female'));
        }

        // 确认按钮点击
        if (this.confirmBtn) {
            const btn = this.confirmBtn.getComponent('cc.Button');
            if (btn) {
                // @ts-ignore
                btn.clickEvents.push();
            }
            this.confirmBtn.on(Node.EventType.TOUCH_END, () => this.onConfirmClick());
        }
    }

    private onCharSelected(gender: 'male' | 'female') {
        this.selectedGender = gender;

        // 绘制选中描边
        this.drawOutline(gender);

        // 选中的放大一点
        const selectedChar = gender === 'male' ? this.maleChar : this.femaleChar;
        const unselectedChar = gender === 'male' ? this.femaleChar : this.maleChar;

        if (selectedChar) {
            tween(selectedChar).stop();
            tween(selectedChar)
                .to(0.15, { scale: new Vec3(1.05, 1.05, 1) })
                .start();
        }

        if (unselectedChar) {
            tween(unselectedChar).stop();
            tween(unselectedChar)
                .to(0.15, { scale: new Vec3(0.95, 0.95, 1) })
                .start();
        }
    }

    private drawOutline(gender: 'male' | 'female') {
        const outlineNode = gender === 'male' ? this.maleOutline : this.femaleOutline;
        const otherOutline = gender === 'male' ? this.femaleOutline : this.maleOutline;

        if (!outlineNode) return;

        // 显示描边
        outlineNode.active = true;
        if (otherOutline) otherOutline.active = false;

        // 绘制金色边框
        const graphics = outlineNode.getComponent(Graphics);
        if (graphics) {
            graphics.clear();
            // 0xFFD700 金色
            graphics.strokeColor = Color.fromHEX(new Color(), '#FFD700');
            graphics.lineWidth = 6;
            // 稍微小于立绘大小，形成内嵌效果
            graphics.rect(-120, -245, 240, 490);
            graphics.stroke();
        }
    }

    private onConfirmClick() {
        if (!this.selectedGender) {
            console.log('请先选择角色');
            return;
        }

        console.log('确认选择:', this.selectedGender);
        const gm = GameManager.getInstance();
        gm.player.gender = this.selectedGender;

        // 停止呼吸动画
        this.stopBreathAnimation();

        // 隐藏选择界面，显示对话
        this.onGenderSelected();
    }

    private onGenderSelected() {
        console.log('性别选择完成，开始对话');

        // 隐藏角色选择界面
        this.node.active = false;

        const parent = this.node.parent;

        // 加载并实例化 DialogueBox 预制体
        resources.load(DIALOGUE_PREFAB_PATH, Prefab, (err, prefab) => {
            if (err) {
                console.error('[GenderSelect] 加载 DialogueBox 预制体失败:', err);
                return;
            }
            if (prefab) {
                const dialogueBox = instantiate(prefab);
                dialogueBox.parent = parent;

                // 监听对话结束事件
                const dialogueUI = dialogueBox.getComponent('DialogueUI');
                if (dialogueUI) {
                    dialogueUI.node.on('dialogueEnd', this.onDialogueEnd, this);
                }

                // 等一帧后再开始对话
                this.scheduleOnce(() => {
                    const gm = GameManager.getInstance();
                    gm.dialogueEngine.loadDialogue('chapter1');
                    gm.dialogueEngine.step();
                }, 0);
            }
        });
    }

    private onDialogueEnd() {
        console.log('对话结束');
        const parent = this.node.parent;

        // 显示状态栏和菜单栏
        const statusBar = parent.getChildByName('StatusBar');
        if (statusBar) {
            statusBar.active = true;
        }

        const menuBar = parent.getChildByName('MenuBar');
        if (menuBar) {
            menuBar.active = true;
        }

        // 立即隐藏对话框（不等延迟销毁）
        const dialogueBox = parent.getChildByName('DialogueBox');
        if (dialogueBox) {
            dialogueBox.active = false;
            dialogueBox.destroy();
        }
    }
}
