import { _decorator, Component, Node, resources, instantiate, Prefab } from 'cc';
import { QuestPanel } from './QuestPanel';
import { CultivationPanel } from './CultivationPanel';

const { ccclass, property } = _decorator;

@ccclass('TopMenu')
export class TopMenu extends Component {

    private questPanelNode: Node | null = null;
    private cultivationPanelNode: Node | null = null;
    private cultivationLoading: boolean = false;
    private questLoading: boolean = false;

    onLoad() {
        this.setupButtons();
    }

    private setupButtons() {
        // 按钮点击事件已在编辑器中通过 clickEvents 配置
        // 此处不需要再通过代码注册 TOUCH_END 事件
        // 否则会导致重复调用（如 onQuestClick 被调用两次）
    }

    onBuildingClick() {
        console.log('=== onBuildingClick called ===');
        if (this.cultivationLoading) return;
        if (this.cultivationPanelNode && this.cultivationPanelNode.isValid) {
            this.cultivationPanelNode.active = true;
            const panel = this.cultivationPanelNode.getComponent('CultivationPanel') as CultivationPanel;
            if (panel) panel.show();
            return;
        }

        this.cultivationLoading = true;
        resources.load('prefabs/CultivationPanel', Prefab, (err, prefab) => {
            this.cultivationLoading = false;
            if (err || !prefab) {
                console.error('加载 CultivationPanel 失败', err);
                return;
            }
            console.log('CultivationPanel prefab loaded, instantiating...');
            if (this.cultivationPanelNode && this.cultivationPanelNode.isValid) {
                console.log('CultivationPanel reuse existing node');
                this.cultivationPanelNode.active = true;
                const panel = this.cultivationPanelNode.getComponent(CultivationPanel);
                if (panel) panel.show();
                return;
            }
            this.cultivationPanelNode = instantiate(prefab);
            this.cultivationPanelNode.parent = this.node.parent;
            console.log('CultivationPanel instantiated, finding component...');
            const panel = this.cultivationPanelNode.getComponent(CultivationPanel);
            console.log('CultivationPanel component:', panel);
            if (panel) panel.show();
            else console.error('CultivationPanel component not found on instantiated node');
        });
    }

    onQuestClick() {
        console.log('=== onQuestClick called ===');
        if (this.questLoading) return;
        if (this.questPanelNode && this.questPanelNode.isValid) {
            this.questPanelNode.active = true;
            const panel = this.questPanelNode.getComponent('QuestPanel') as QuestPanel;
            if (panel) panel.show();
            return;
        }

        this.questLoading = true;
        resources.load('prefabs/QuestPanel', Prefab, (err, prefab) => {
            this.questLoading = false;
            if (err || !prefab) {
                console.error('加载 QuestPanel 失败', err);
                return;
            }
            console.log('QuestPanel prefab loaded, instantiating...');
            if (this.questPanelNode && this.questPanelNode.isValid) {
                console.log('QuestPanel reuse existing node');
                this.questPanelNode.active = true;
                const panel = this.questPanelNode.getComponent(QuestPanel);
                if (panel) panel.show();
                return;
            }
            this.questPanelNode = instantiate(prefab);
            this.questPanelNode.parent = this.node.parent;
            console.log('QuestPanel instantiated, finding component...');
            const panel = this.questPanelNode.getComponent(QuestPanel);
            console.log('QuestPanel component:', panel);
            if (panel) panel.show();
            else console.error('QuestPanel component not found on instantiated node');
        });
    }

    onShopClick() {
        console.log('点击：商店');
    }

    onSettingClick() {
        console.log('点击：设置');
    }
}
