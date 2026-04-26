import { _decorator, Component, Node, resources, instantiate, Prefab } from 'cc';
import { QuestPanel } from './QuestPanel';
import { CultivationPanel } from './CultivationPanel';
import { ShopPanel } from './ShopPanel';
import { AlchemyPanel } from './AlchemyPanel';
import { SettingsPanel } from './SettingsPanel';
import { GameManager } from '../core/GameManager';

const { ccclass, property } = _decorator;

@ccclass('TopMenu')
export class TopMenu extends Component {

  private cultivationPanelNode: Node | null = null;
  private questPanelNode: Node | null = null;
  private shopPanelNode: Node | null = null;
  private alchemyPanelNode: Node | null = null;
  private settingsPanelNode: Node | null = null;

  private cultivationLoading: boolean = false;
  private questLoading: boolean = false;
  private shopLoading: boolean = false;
  private alchemyLoading: boolean = false;
  private settingsLoading: boolean = false;

  onLoad() {
    // 按钮点击事件在编辑器中配置
  }

  // ==================== 宗门（修炼场 + 炼丹房） ====================

  onBuildingClick() {
    console.log('[TopMenu] 宗门');
    if (this.cultivationLoading) return;

    // 如果修炼场面板已存在，直接显示
    if (this.cultivationPanelNode && this.cultivationPanelNode.isValid) {
      this.cultivationPanelNode.active = true;
      const panel = this.cultivationPanelNode.getComponent(CultivationPanel);
      if (panel) panel.show();
      return;
    }

    this.cultivationLoading = true;
    resources.load('prefabs/CultivationPanel', Prefab, (err, prefab) => {
      this.cultivationLoading = false;
      if (err || !prefab) {
        console.error('[TopMenu] 加载 CultivationPanel 失败', err);
        return;
      }
      console.log('[TopMenu] CultivationPanel prefab loaded');
      if (this.cultivationPanelNode && this.cultivationPanelNode.isValid) {
        this.cultivationPanelNode.active = true;
        const panel = this.cultivationPanelNode.getComponent(CultivationPanel);
        if (panel) panel.show();
        return;
      }
      this.cultivationPanelNode = instantiate(prefab);
      this.cultivationPanelNode.parent = this.node.parent;
      const panel = this.cultivationPanelNode.getComponent(CultivationPanel);
      if (panel) panel.show();
      else console.error('[TopMenu] CultivationPanel component not found');
    });
  }

  // ==================== 任务 ====================

  onQuestClick() {
    console.log('[TopMenu] 任务');
    if (this.questLoading) return;

    if (this.questPanelNode && this.questPanelNode.isValid) {
      this.questPanelNode.active = true;
      const panel = this.questPanelNode.getComponent(QuestPanel);
      if (panel) panel.show();
      return;
    }

    this.questLoading = true;
    resources.load('prefabs/QuestPanel', Prefab, (err, prefab) => {
      this.questLoading = false;
      if (err || !prefab) {
        console.error('[TopMenu] 加载 QuestPanel 失败', err);
        return;
      }
      console.log('[TopMenu] QuestPanel prefab loaded');
      if (this.questPanelNode && this.questPanelNode.isValid) {
        this.questPanelNode.active = true;
        const panel = this.questPanelNode.getComponent(QuestPanel);
        if (panel) panel.show();
        return;
      }
      this.questPanelNode = instantiate(prefab);
      this.questPanelNode.parent = this.node.parent;
      const panel = this.questPanelNode.getComponent(QuestPanel);
      if (panel) panel.show();
      else console.error('[TopMenu] QuestPanel component not found');
    });
  }

  // ==================== 商店 ====================

  onShopClick() {
    console.log('[TopMenu] 商店');
    if (this.shopLoading) return;

    if (this.shopPanelNode && this.shopPanelNode.isValid) {
      this.shopPanelNode.active = true;
      const panel = this.shopPanelNode.getComponent(ShopPanel);
      if (panel) panel.show();
      return;
    }

    this.shopLoading = true;
    resources.load('prefabs/ShopPanel', Prefab, (err, prefab) => {
      this.shopLoading = false;
      if (err || !prefab) {
        console.error('[TopMenu] 加载 ShopPanel 失败', err);
        return;
      }
      console.log('[TopMenu] ShopPanel prefab loaded');
      if (this.shopPanelNode && this.shopPanelNode.isValid) {
        this.shopPanelNode.active = true;
        const panel = this.shopPanelNode.getComponent(ShopPanel);
        if (panel) panel.show();
        return;
      }
      this.shopPanelNode = instantiate(prefab);
      this.shopPanelNode.parent = this.node.parent;
      const panel = this.shopPanelNode.getComponent(ShopPanel);
      if (panel) panel.show();
      else console.error('[TopMenu] ShopPanel component not found');
    });
  }

  // ==================== 炼丹 ====================

  onAlchemyClick() {
    console.log('[TopMenu] 炼丹');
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
        console.error('[TopMenu] 加载 AlchemyPanel 失败', err);
        return;
      }
      console.log('[TopMenu] AlchemyPanel prefab loaded');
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
      else console.error('[TopMenu] AlchemyPanel component not found');
    });
  }

  // ==================== 设置 ====================

  onSettingClick() {
    console.log('[TopMenu] 设置');
    if (this.settingsLoading) return;

    if (this.settingsPanelNode && this.settingsPanelNode.isValid) {
      this.settingsPanelNode.active = true;
      const panel = this.settingsPanelNode.getComponent(SettingsPanel);
      if (panel) panel.show();
      return;
    }

    this.settingsLoading = true;
    resources.load('prefabs/SettingsPanel', Prefab, (err, prefab) => {
      this.settingsLoading = false;
      if (err || !prefab) {
        console.error('[TopMenu] 加载 SettingsPanel 失败', err);
        return;
      }
      console.log('[TopMenu] SettingsPanel prefab loaded');
      if (this.settingsPanelNode && this.settingsPanelNode.isValid) {
        this.settingsPanelNode.active = true;
        const panel = this.settingsPanelNode.getComponent(SettingsPanel);
        if (panel) panel.show();
        return;
      }
      this.settingsPanelNode = instantiate(prefab);
      this.settingsPanelNode.parent = this.node.parent;
      const panel = this.settingsPanelNode.getComponent(SettingsPanel);
      if (panel) panel.show();
      else console.error('[TopMenu] SettingsPanel component not found');
    });
  }
}
