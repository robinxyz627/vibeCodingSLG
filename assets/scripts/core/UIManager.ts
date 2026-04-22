import { _decorator, Component, Node, instantiate, Prefab, SpriteFrame, resources } from 'cc';

const { ccclass, property } = _decorator;

@ccclass('UIManager')
export class UIManager extends Component {

    private static instance: UIManager | null = null;

    // 当前激活的UI节点
    private genderSelectNode: Node | null = null;
    private dialogueBoxNode: Node | null = null;

    onLoad() {
        UIManager.instance = this;
    }

    static getInstance(): UIManager | null {
        return UIManager.instance;
    }

    /**
     * 异步加载预制体
     */
    private loadPrefab(path: string): Promise<Prefab | null> {
        return new Promise((resolve) => {
            resources.load(path, Prefab, (err, prefab) => {
                if (err) {
                    console.error(`加载预制体失败 ${path}:`, err);
                    resolve(null);
                    return;
                }
                resolve(prefab as Prefab);
            });
        });
    }

    /**
     * 显示性别选择界面（预制体方式）
     * @param onSelect 回调：参数为 'male' | 'female'
     */
    async showGenderSelect(onSelect: (gender: 'male' | 'female') => void) {
        const prefab = await this.loadPrefab('prefabs/GenderSelect');
        if (!prefab) return;

        this.genderSelectNode = instantiate(prefab);
        this.genderSelectNode.parent = this.node;

        // 获取GenderSelect脚本并设置回调
        // @ts-ignore
        const genderSelect = this.genderSelectNode.getComponent('GenderSelect');
        if (genderSelect) {
            genderSelect.onSelect = onSelect;
        }
    }

    /**
     * 隐藏性别选择界面并销毁
     */
    hideGenderSelect() {
        if (this.genderSelectNode) {
            this.genderSelectNode.destroy();
            this.genderSelectNode = null;
        }
    }

    /**
     * 显示对话框（预制体方式）
     * @param dialogueId 对话数据ID
     */
    async showDialogueBox(dialogueId: string) {
        const prefab = await this.loadPrefab('prefabs/DialogueBox');
        if (!prefab) return;

        this.dialogueBoxNode = instantiate(prefab);
        this.dialogueBoxNode.parent = this.node;

        // 获取DialogueUI脚本并初始化
        // @ts-ignore
        const dialogueUI = this.dialogueBoxNode.getComponent('DialogueUI');
        if (dialogueUI) {
            dialogueUI.init && dialogueUI.init(dialogueId);
        }
    }

    /**
     * 隐藏对话框并销毁
     */
    hideDialogueBox() {
        if (this.dialogueBoxNode) {
            this.dialogueBoxNode.destroy();
            this.dialogueBoxNode = null;
        }
    }
}
