import { _decorator, Component, Node, Label, tween, Vec3, Color, UIOpacity, instantiate, Prefab } from 'cc';
import { GameManager } from '../core/GameManager';

const { ccclass, property } = _decorator;

@ccclass('ExpToastManager')
export class ExpToastManager extends Component {

  @property({ type: Prefab, tooltip: 'ExpToast预制体(必须)' })
  toastPrefab: Prefab | null = null;

  @property({ tooltip: 'Toast显示位置偏移X' })
  offsetX: number = 120;

  @property({ tooltip: 'Toast起始Y偏移' })
  offsetY: number = 30;

  @property({ tooltip: '上浮距离' })
  floatDistance: number = 60;

  @property({ tooltip: '动画持续时间(秒)' })
  duration: number = 1.2;

  private static readonly COLORS: Color[] = [
    new Color(255, 215, 0),
    new Color(0, 255, 200),
    new Color(255, 100, 130),
    new Color(180, 120, 255),
    new Color(255, 160, 50),
    new Color(100, 220, 255),
    new Color(255, 80, 80),
    new Color(150, 255, 150)
  ];

  private pool: Node[] = [];
  private container: Node | null = null;
  private _running = false;

  start() {
    this.container = this.node.getChildByName('ToastContainer') || this.node;

    const gm = GameManager.getInstance();
    gm.player.on('cultivationTick', this.showToast, this);
    this._running = true;
  }

  onDestroy() {
    this._running = false;
    const gm = GameManager.getInstance();
    gm.player.off('cultivationTick', this.showToast, this);
    this.pool.forEach(n => { if (n && n.isValid) n.destroy(); });
    this.pool.length = 0;
  }

  showToast(expGain: number) {
    if (expGain <= 0 || !this._running) return;

    const toast = this.acquire();
    if (!toast) return;

    const label = toast.getComponent(Label);
    if (label) {
      label.string = `+${expGain}`;
      label.color = this.randomColor();
    }

    const opacity = toast.getComponent(UIOpacity);
    if (opacity) opacity.opacity = 255;

    toast.setPosition(this.offsetX + (Math.random() - 0.5) * 30, this.offsetY, 0);
    toast.setScale(0.5, 0.5, 1);
    this.container?.addChild(toast);
    toast.active = true;

    const self = this;
    tween(toast)
      .to(0.15, { scale: new Vec3(1.2, 1.2, 1) }, { easing: 'backOut' })
      .to(0.1, { scale: new Vec3(1, 1, 1) })
      .to(this.duration * 0.6, { position: new Vec3(toast.position.x, toast.position.y + this.floatDistance, 0) }, { easing: 'sineOut' })
      .to(this.duration * 0.4, { position: new Vec3(toast.position.x, toast.position.y + this.floatDistance * 0.3, 0) }, { easing: 'sineIn' })
      .call(() => {
        if (opacity && opacity.isValid) {
          tween(opacity).to(0.3, { opacity: 0 }).start();
        }
      })
      .delay(0.3)
      .call(() => {
        self.release(toast);
      })
      .start();
  }

  private randomColor(): Color {
    return ExpToastManager.COLORS[Math.floor(Math.random() * ExpToastManager.COLORS.length)];
  }

  private acquire(): Node | null {
    if (this.pool.length > 0) {
      return this.pool.pop()!;
    }
    if (!this.toastPrefab) {
      console.warn('[ExpToastManager] 缺少toastPrefab');
      return null;
    }
    const node = instantiate(this.toastPrefab);
    node.active = false;
    return node;
  }

  private release(toast: Node) {
    if (!toast || !toast.isValid) return;

    toast.removeFromParent();
    toast.active = false;
    toast.setPosition(0, 0, 0);
    toast.setScale(1, 1, 1);

    const opacity = toast.getComponent(UIOpacity);
    if (opacity) opacity.opacity = 255;

    this.pool.push(toast);
  }
}
