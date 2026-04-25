import { _decorator, Component, Node, Label, Button, Color, instantiate, Prefab, Layout } from 'cc';
import { GameManager } from '../core/GameManager';
import { ShopItemConfig } from '../core/DataManager';
import { GameEvents } from '../core/GameEvents';

const { ccclass, property } = _decorator;

@ccclass('ShopPanel')
export class ShopPanel extends Component {

  private closeBtn: Node | null = null;
  private stoneLabel: Node | null = null;
  private shopList: Node | null = null;
  private itemTemplate: Node | null = null;

  onLoad() {
    const panel = this.node.getChildByName('Panel');
    if (!panel) return;

    // 关闭按钮
    const buttonGroup = panel.getChildByName('ButtonGroup');
    this.closeBtn = buttonGroup?.getChildByName('CloseBtn') ?? null;
    if (this.closeBtn) {
      this.closeBtn.on(Node.EventType.TOUCH_END, this.close, this);
    }

    // 灵石显示
    this.stoneLabel = panel.getChildByName('StoneDisplay')?.getChildByName('StoneCount') ?? null;

    // 商品列表
    const content = panel.getChildByName('Content');
    const view = content?.getChildByName('view');
    this.shopList = view?.getChildByName('ShopList') ?? null;
    this.itemTemplate = this.shopList?.getChildByName('ShopItemTemplate') ?? null;
  }

  show() {
    this.node.active = true;
    this.refreshList();
    this.bindEvents();
  }

  private bindEvents() {
    const gm = GameManager.getInstance();
    gm.player.on('stoneChanged', this.updateStoneDisplay, this);
  }

  private unbindEvents() {
    const gm = GameManager.getInstance();
    gm.player.off('stoneChanged', this.updateStoneDisplay, this);
  }

  onEnable() {
    this.bindEvents();
  }

  onDisable() {
    this.unbindEvents();
  }

  close() {
    this.unbindEvents();
    this.node.destroy();
  }

  private updateStoneDisplay() {
    if (this.stoneLabel) {
      const label = this.stoneLabel.getComponent(Label);
      if (label) {
        const gm = GameManager.getInstance();
        label.string = `${gm.player.stone}`;
      }
    }
  }

  private refreshList() {
    if (!this.shopList) return;

    // 清除现有列表项（保留模板）
    const children = this.shopList.children.slice();
    for (const child of children) {
      if (child !== this.itemTemplate) {
        child.destroy();
      }
    }

    const gm = GameManager.getInstance();
    const items = gm.shopEngine.getAvailableItems();

    if (items.length === 0) {
      if (this.itemTemplate) this.itemTemplate.active = false;
      return;
    }

    for (const item of items) {
      this.createShopItem(item);
    }

    // 隐藏模板
    if (this.itemTemplate) this.itemTemplate.active = false;

    this.updateStoneDisplay();
  }

  private createShopItem(item: ShopItemConfig) {
    if (!this.shopList || !this.itemTemplate) return;

    const node = instantiate(this.itemTemplate);
    node.parent = this.shopList;
    node.active = true;

    // 商品名称
    const nameLabel = node.getChildByName('ItemName')?.getComponent(Label);
    if (nameLabel) nameLabel.string = item.name;

    // 商品描述
    const descLabel = node.getChildByName('ItemDesc')?.getComponent(Label);
    if (descLabel) descLabel.string = item.description;

    // 价格
    const priceLabel = node.getChildByName('PriceLabel')?.getComponent(Label);
    if (priceLabel) priceLabel.string = `${item.price} 灵石`;

    // 每日限制
    const limitLabel = node.getChildByName('LimitLabel')?.getComponent(Label);
    if (limitLabel) {
      const gm = GameManager.getInstance();
      const remaining = gm.shopEngine.getRemainingPurchases(item.id);
      limitLabel.string = `今日剩余: ${remaining}/${item.dailyLimit}`;
    }

    // 购买按钮
    const buyBtn = node.getChildByName('BuyBtn');
    if (buyBtn) {
      const button = buyBtn.getComponent(Button);
      if (button) {
        buyBtn.on(Node.EventType.TOUCH_END, () => {
          this.onBuyItem(item);
        });
      }
    }
  }

  private onBuyItem(item: ShopItemConfig) {
    const gm = GameManager.getInstance();
    const result = gm.shopEngine.buy(item.id);

    console.log(`[ShopPanel] ${result.message}`);
    gm.save();
    this.refreshList();
  }
}
