import { _decorator, Component, instantiate, resources, Prefab } from 'cc';
import { GameManager } from '../core/GameManager';
import { DIALOGUE_PREFAB_PATH } from '../config/GameConfig';

const { ccclass, property } = _decorator;

@ccclass('GenderSelect')
export class GenderSelect extends Component {

    onMaleClick() {
        console.log('选择男性');
        const gm = GameManager.getInstance();
        gm.player.gender = 'male';
        gm.dialogueEngine.loadDialogue('chapter1');
        this.onGenderSelected();
    }

    onFemaleClick() {
        console.log('选择女性');
        const gm = GameManager.getInstance();
        gm.player.gender = 'female';
        gm.dialogueEngine.loadDialogue('chapter1');
        this.onGenderSelected();
    }

    onGenderSelected() {
        console.log('性别选择完成，开始对话');

        // 隐藏角色选择界面
        this.node.active = false;
        const parent = this.node.parent;
        const maleBtn = parent.getChildByName('MaleBtn');
        if (maleBtn) maleBtn.active = false;
        const femaleBtn = parent.getChildByName('FemaleBtn');
        if (femaleBtn) femaleBtn.active = false;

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

                // 等一帧后再开始对话，确保 DialogueUI.start() 已执行
                this.scheduleOnce(() => {
                    const gm = GameManager.getInstance();
                    gm.dialogueEngine.step();
                }, 0);
            }
        });
    }

    private onDialogueEnd() {
        console.log('对话结束，销毁 DialogueBox');
        const parent = this.node.parent;
        const dialogueBox = parent.getChildByName('DialogueBox');
        if (dialogueBox) {
            dialogueBox.destroy();
        }
    }
}
