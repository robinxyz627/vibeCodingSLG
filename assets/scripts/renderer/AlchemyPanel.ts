import { _decorator, Component, Node, Label, Button, Sprite, Color, instantiate, tween, Vec3, UIOpacity } from 'cc';
import { GameManager } from '../core/GameManager';
import { AlchemyRecipeConfig } from '../core/DataManager';

const { ccclass, property } = _decorator;

@ccclass('AlchemyPanel')
export class AlchemyPanel extends Component {

  private closeBtn: Node | null = null;
  private recipeList: Node | null = null;
  private recipeTemplate: Node | null = null;

  // 详情区
  private detailName: Node | null = null;
  private detailDesc: Node | null = null;
  private detailRate: Node | null = null;
  private detailReward: Node | null = null;
  private detailMaterials: Node | null = null;
  private craftBtn: Node | null = null;

  // 结果动画
  private resultPopup: Node | null = null;
  private resultIcon: Node | null = null;
  private resultGlow: Node | null = null;
  private resultLabel: Node | null = null;

  private selectedRecipe: AlchemyRecipeConfig | null = null;
  private isCrafting: boolean = false;

  onLoad() {
    const panel = this.node.getChildByName('Panel');
    if (!panel) return;

    // 关闭按钮
    const buttonGroup = panel.getChildByName('ButtonGroup');
    this.closeBtn = buttonGroup?.getChildByName('CloseBtn') ?? null;
    if (this.closeBtn) {
      this.closeBtn.on(Node.EventType.TOUCH_END, this.close, this);
    }

    // 左侧配方列表
    const content = panel.getChildByName('Content');
    const leftPanel = content?.getChildByName('LeftPanel');
    this.recipeList = leftPanel?.getChildByName('RecipeList') ?? null;
    this.recipeTemplate = this.recipeList?.getChildByName('RecipeTemplate') ?? null;

    // 右侧详情区
    const rightPanel = content?.getChildByName('RightPanel');
    this.detailName = rightPanel?.getChildByName('DetailName') ?? null;
    this.detailDesc = rightPanel?.getChildByName('DetailDesc') ?? null;
    this.detailRate = rightPanel?.getChildByName('DetailRate') ?? null;
    this.detailReward = rightPanel?.getChildByName('DetailReward') ?? null;
    this.detailMaterials = rightPanel?.getChildByName('DetailMaterials') ?? null;
    this.craftBtn = rightPanel?.getChildByName('CraftBtn') ?? null;

    if (this.craftBtn) {
      this.craftBtn.on(Node.EventType.TOUCH_END, this.onCraft, this);
    }

    // 结果弹窗
    this.resultPopup = panel.getChildByName('ResultPopup') ?? null;
    this.resultIcon = this.resultPopup?.getChildByName('ResultIcon') ?? null;
    this.resultGlow = this.resultPopup?.getChildByName('ResultGlow') ?? null;
    this.resultLabel = this.resultPopup?.getChildByName('ResultLabel') ?? null;

    if (this.resultPopup) this.resultPopup.active = false;
    if (this.resultGlow) this.resultGlow.active = false;
  }

  show() {
    this.node.active = true;
    this.selectedRecipe = null;
    this.isCrafting = false;
    if (this.resultPopup) this.resultPopup.active = false;
    this.refreshRecipeList();
    this.clearDetail();
    this.bindEvents();
  }

  private bindEvents() {
    const gm = GameManager.getInstance();
    gm.player.on('stoneChanged', this.onResourceChanged, this);
    gm.player.on('herbChanged', this.onResourceChanged, this);
    gm.player.on('petEggChanged', this.onResourceChanged, this);
  }

  private unbindEvents() {
    const gm = GameManager.getInstance();
    gm.player.off('stoneChanged', this.onResourceChanged, this);
    gm.player.off('herbChanged', this.onResourceChanged, this);
    gm.player.off('petEggChanged', this.onResourceChanged, this);
  }

  onEnable() { this.bindEvents(); }
  onDisable() { this.unbindEvents(); }

  close() {
    this.unbindEvents();
    this.node.destroy();
  }

  private onResourceChanged = () => {
    if (this.selectedRecipe) {
      this.showDetail(this.selectedRecipe);
    }
  };

  private refreshRecipeList() {
    if (!this.recipeList) return;

    const children = this.recipeList.children.slice();
    for (const child of children) {
      if (child !== this.recipeTemplate) {
        child.destroy();
      }
    }

    const gm = GameManager.getInstance();
    const recipes = gm.alchemyEngine.getAvailableRecipes();

    for (const recipe of recipes) {
      this.createRecipeItem(recipe);
    }

    if (this.recipeTemplate) this.recipeTemplate.active = false;
  }

  private createRecipeItem(recipe: AlchemyRecipeConfig) {
    if (!this.recipeList || !this.recipeTemplate) return;

    const node = instantiate(this.recipeTemplate);
    node.parent = this.recipeList;
    node.active = true;

    const nameLabel = node.getChildByName('NameLabel')?.getComponent(Label);
    if (nameLabel) nameLabel.string = recipe.name;

    node.on(Node.EventType.TOUCH_END, () => {
      this.selectedRecipe = recipe;
      this.showDetail(recipe);
      // 高亮选中
      this.highlightSelected(node);
    });
  }

  private highlightSelected(selected: Node) {
    if (!this.recipeList) return;
    const children = this.recipeList.children;
    for (const child of children) {
      const sprite = child.getComponent(Sprite);
      if (sprite) {
        sprite.color = child === selected
          ? new Color(100, 80, 40, 200)
          : new Color(50, 50, 50, 150);
      }
    }
  }

  private showDetail(recipe: AlchemyRecipeConfig) {
    if (this.detailName) {
      const label = this.detailName.getComponent(Label);
      if (label) label.string = recipe.name;
    }
    if (this.detailDesc) {
      const label = this.detailDesc.getComponent(Label);
      if (label) label.string = recipe.description;
    }
    if (this.detailRate) {
      const label = this.detailRate.getComponent(Label);
      if (label) {
        const colorTag = recipe.successRate >= 90 ? '绿' : recipe.successRate >= 70 ? '黄' : '红';
        label.string = `成功率: ${recipe.successRate}%`;
      }
    }
    if (this.detailReward) {
      const label = this.detailReward.getComponent(Label);
      if (label) label.string = `修为奖励: +${recipe.cultivationReward}`;
    }
    if (this.detailMaterials) {
      const label = this.detailMaterials.getComponent(Label);
      if (label) {
        const gm = GameManager.getInstance();
        const mats = recipe.materials;
        const parts: string[] = [];
        if (mats.herb) {
          const ok = gm.player.herbs >= mats.herb;
          parts.push(`${ok ? '✅' : '❌'} 灵草: ${gm.player.herbs}/${mats.herb}`);
        }
        if (mats.stone) {
          const ok = gm.player.stone >= mats.stone;
          parts.push(`${ok ? '✅' : '❌'} 灵石: ${gm.player.stone}/${mats.stone}`);
        }
        if (mats.beastEgg) {
          const ok = gm.player.petEggs >= mats.beastEgg;
          parts.push(`${ok ? '✅' : '❌'} 灵兽蛋: ${gm.player.petEggs}/${mats.beastEgg}`);
        }
        label.string = parts.join('\n');
      }
    }

    if (this.craftBtn) {
      const canCraft = GameManager.getInstance().alchemyEngine.canCraft(recipe.id);
      const button = this.craftBtn.getComponent(Button);
      if (button) {
        button.interactable = canCraft.can;
      }
    }
  }

  private clearDetail() {
    if (this.detailName) { const l = this.detailName.getComponent(Label); if (l) l.string = ''; }
    if (this.detailDesc) { const l = this.detailDesc.getComponent(Label); if (l) l.string = ''; }
    if (this.detailRate) { const l = this.detailRate.getComponent(Label); if (l) l.string = ''; }
    if (this.detailReward) { const l = this.detailReward.getComponent(Label); if (l) l.string = ''; }
    if (this.detailMaterials) { const l = this.detailMaterials.getComponent(Label); if (l) l.string = ''; }
    if (this.craftBtn) {
      const button = this.craftBtn.getComponent(Button);
      if (button) button.interactable = false;
    }
  }

  private onCraft() {
    if (!this.selectedRecipe || this.isCrafting) return;

    const gm = GameManager.getInstance();
    this.isCrafting = true;

    // 禁用按钮防止重复点击
    if (this.craftBtn) {
      const button = this.craftBtn.getComponent(Button);
      if (button) button.interactable = false;
    }

    const result = gm.alchemyEngine.craft(this.selectedRecipe.id);

    if (result.success) {
      this.showSuccessResult(result.message, result.cultivationReward || 0);
    } else {
      this.showFailResult(result.message);
    }

    gm.save();

    // 延迟刷新列表（等动画结束后）
    this.scheduleOnce(() => {
      this.isCrafting = false;
      this.refreshRecipeList();
      if (this.selectedRecipe) {
        this.showDetail(this.selectedRecipe);
      }
    }, 2.5);
  }

  // ==================== 成功结果动画 ====================

  private showSuccessResult(text: string, reward: number) {
    if (!this.resultPopup) return;

    // 停止之前的动画
    this.stopGlowAnimation();

    this.resultPopup.active = true;

    // 弹窗半透明暗色背景
    const popupSprite = this.resultPopup.getComponent(Sprite);
    if (popupSprite) {
      popupSprite.color = new Color(0, 0, 0, 180);
    }

    // 设置文本
    if (this.resultLabel) {
      const label = this.resultLabel.getComponent(Label);
      if (label) {
        label.string = text;
        label.color = new Color(255, 220, 100, 255); // 金色文字
      }
    }

    // 显示丹药图标（金色）
    if (this.resultIcon) {
      const sprite = this.resultIcon.getComponent(Sprite);
      if (sprite) {
        sprite.color = new Color(255, 255, 255, 255); // 原色显示丹药贴图
      }
      this.resultIcon.active = true;
      this.resultIcon.setScale(new Vec3(0, 0, 1));

      // 弹出动画
      tween(this.resultIcon)
        .to(0.3, { scale: new Vec3(1.3, 1.3, 1) })
        .to(0.15, { scale: new Vec3(1, 1, 1) })
        .start();
    }

    // 显示旋转金光
    if (this.resultGlow) {
      const glowSprite = this.resultGlow.getComponent(Sprite);
      if (glowSprite) {
        glowSprite.color = new Color(255, 220, 50, 255); // 金色光芒
      }
      this.resultGlow.active = true;
      this.resultGlow.setScale(new Vec3(0.5, 0.5, 1));

      // 缩放呼吸 + 旋转
      tween(this.resultGlow)
        .to(0.3, { scale: new Vec3(1.5, 1.5, 1) })
        .start();

      // 持续旋转
      this.startGlowRotation();
    }

    // 自动隐藏
    this.scheduleOnce(() => {
      this.hideResult();
    }, 2.2);
  }

  // ==================== 失败结果动画 ====================

  private showFailResult(text: string) {
    if (!this.resultPopup) return;

    this.stopGlowAnimation();

    this.resultPopup.active = true;

    // 弹窗半透明暗色背景
    const popupSprite = this.resultPopup.getComponent(Sprite);
    if (popupSprite) {
      popupSprite.color = new Color(20, 20, 20, 180);
    }

    if (this.resultLabel) {
      const label = this.resultLabel.getComponent(Label);
      if (label) {
        label.string = text;
        label.color = new Color(180, 180, 180, 255); // 灰色文字
      }
    }

    // 显示灰色碎裂图标
    if (this.resultIcon) {
      const sprite = this.resultIcon.getComponent(Sprite);
      if (sprite) {
        sprite.color = new Color(100, 100, 100, 200); // 灰色残渣
      }
      this.resultIcon.active = true;
      this.resultIcon.setScale(new Vec3(0, 0, 1));

      // 掉落晃动动画
      tween(this.resultIcon)
        .to(0.2, { scale: new Vec3(1.1, 1.1, 1) })
        .to(0.1, { scale: new Vec3(0.9, 0.9, 1) })
        .to(0.1, { scale: new Vec3(1, 1, 1) })
        .start();
    }

    // 暗色光晕
    if (this.resultGlow) {
      this.resultGlow.active = true;
      const sprite = this.resultGlow.getComponent(Sprite);
      if (sprite) {
        sprite.color = new Color(60, 60, 60, 150);
      }
      tween(this.resultGlow)
        .to(0.2, { scale: new Vec3(1.2, 1.2, 1) })
        .to(0.3, { scale: new Vec3(0.8, 0.8, 1) })
        .start();
    }

    // 自动隐藏
    this.scheduleOnce(() => {
      this.hideResult();
    }, 2.0);
  }

  // ==================== 金光旋转动画 ====================

  private glowRotationTween: any = null;

  private startGlowRotation() {
    if (!this.resultGlow) return;
    this.stopGlowRotation();
    this.glowRotationTween = tween(this.resultGlow)
      .by(0.5, { eulerAngles: new Vec3(0, 0, 60) })
      .repeatForever()
      .start();
  }

  private stopGlowRotation() {
    if (this.glowRotationTween) {
      this.glowRotationTween.stop();
      this.glowRotationTween = null;
    }
  }

  private stopGlowAnimation() {
    this.stopGlowRotation();
    if (this.resultGlow) {
      tween(this.resultGlow).stop();
    }
    if (this.resultIcon) {
      tween(this.resultIcon).stop();
    }
  }

  // ==================== 隐藏结果 ====================

  private hideResult() {
    this.stopGlowAnimation();
    if (this.resultPopup) {
      this.resultPopup.active = false;
    }
    if (this.resultGlow) {
      this.resultGlow.active = false;
    }
  }
}
