import { _decorator, Component, Node, Label, Sprite, Color, SpriteFrame, resources, instantiate, Prefab, LabelOutline } from 'cc';
import { DialogueEngine, DialogueNode, DialogueOption } from '../core/DialogueEngine';
import { GameManager } from '../core/GameManager';
import { CHARACTER_SPRITE_PATHS, OPTION_BUTTON_PREFAB_PATH } from '../config/GameConfig';

const { ccclass, property } = _decorator;

@ccclass('DialogueUI')
export class DialogueUI extends Component {

    private dialogueEngine: DialogueEngine | null = null;
    private textLabel: Node | null = null;
    private nameLabel: Node | null = null;
    private optionsContainer: Node | null = null;
    private continueIndicator: Node | null = null;
    private speakerSlot: Node | null = null;
    private dialoguePanel: Node | null = null;

    private currentText: string = '';
    private charIndex: number = 0;
    private charSpeed: number = 30;
    private isTyping: boolean = false;
    private currentNode: DialogueNode | null = null;
    private isWaitingForChoice: boolean = false;

    private optionButtonPrefab: Prefab | null = null;

    onLoad() {
        const panelContent = this.node.getChildByName('DialoguePanel').getChildByName('PanelContent');
        this.textLabel = panelContent.getChildByName('TextLabel');
        this.nameLabel = panelContent.getChildByName('NameLabel');
        this.optionsContainer = panelContent.getChildByName('Options');
        this.continueIndicator = panelContent.getChildByName('ContinueIndicator');
        this.speakerSlot = this.node.getChildByName('CharacterLayer')?.getChildByName('SpeakerSlot') ?? null;
        this.dialoguePanel = this.node.getChildByName('DialoguePanel');

        if (this.optionsContainer) {
            this.optionsContainer.active = false;
        }
        if (this.continueIndicator) {
            this.continueIndicator.active = false;
        }
        if (this.speakerSlot) {
            this.speakerSlot.active = false;
        }

        // 在 DialoguePanel 上监听触摸事件（BlockInputEvents 会拦截点击）
        if (this.dialoguePanel) {
            this.dialoguePanel.on(Node.EventType.TOUCH_END, this.onPanelTouched, this);
        }

        // 预加载选项按钮预制体
        resources.load(OPTION_BUTTON_PREFAB_PATH, Prefab, (err, prefab) => {
            if (!err && prefab) {
                this.optionButtonPrefab = prefab;
            }
        });
    }

    onDestroy() {
        try {
            if (this.dialoguePanel && this.dialoguePanel.isValid) {
                this.dialoguePanel.off(Node.EventType.TOUCH_END, this.onPanelTouched, this);
            }
        } catch (e) {
            console.warn('DialogueUI onDestroy error:', e);
        }
    }

    private onPanelTouched() {
        this.onContinue();
    }

    start() {
        const gm = GameManager.getInstance();
        this.dialogueEngine = gm.dialogueEngine;

        this.dialogueEngine.on('text', this.onText.bind(this));
        this.dialogueEngine.on('choice', this.onChoice.bind(this));
    }

    private onText(node: DialogueNode) {
        const dialogueNode = typeof node === 'object' && node !== null ? node : null;
        if (!dialogueNode) {
            console.error('[DialogueUI] onText: invalid node', node);
            return;
        }

        this.currentNode = dialogueNode;
        this.isWaitingForChoice = false;
        this.showName(dialogueNode.character || '旁白');
        this.showCharacter(dialogueNode.character);
        this.startTyping(dialogueNode.text);

        if (this.continueIndicator) {
            this.continueIndicator.active = false;
        }
    }

    private onChoice(node: DialogueNode) {
        const dialogueNode = typeof node === 'object' && node !== null ? node : null;
        if (!dialogueNode) {
            console.error('[DialogueUI] onChoice: invalid node', node);
            return;
        }

        this.currentNode = dialogueNode;
        this.isWaitingForChoice = true;
        this.showName(dialogueNode.character || '旁白');
        this.showCharacter(dialogueNode.character);
        this.startTyping(dialogueNode.text);
        if (dialogueNode.options) {
            this.showOptions(dialogueNode.options);
        }
    }

    private showName(name: string) {
        if (this.nameLabel) {
            const label = this.nameLabel.getComponent(Label);
            if (label) {
                label.string = name;
            }
        }
    }

    private showCharacter(characterName?: string) {
        if (!this.speakerSlot || !characterName) {
            if (this.speakerSlot) this.speakerSlot.active = false;
            return;
        }

        const spritePath = CHARACTER_SPRITE_PATHS[characterName];
        if (!spritePath) {
            this.speakerSlot.active = false;
            return;
        }

        resources.load(spritePath + '/spriteFrame', SpriteFrame, (err, spriteFrame) => {
            if (err) {
                console.error(`[DialogueUI] 加载立绘失败: ${spritePath}`, err);
                if (this.speakerSlot) this.speakerSlot.active = false;
                return;
            }
            if (spriteFrame && this.speakerSlot) {
                this.speakerSlot.active = true;
                const sprite = this.speakerSlot.getComponent(Sprite);
                if (sprite) {
                    sprite.spriteFrame = spriteFrame;
                }
            }
        });
    }

    private startTyping(text: string) {
        if (typeof text !== 'string') {
            console.warn('[DialogueUI] startTyping: text is not a string, skipping');
            return;
        }

        this.currentText = text;
        this.charIndex = 0;
        this.isTyping = true;

        if (this.textLabel) {
            const label = this.textLabel.getComponent(Label);
            if (label) {
                label.string = '';
            }
        }

        this.schedule(this.updateTyping, 1 / this.charSpeed);
    }

    private updateTyping() {
        if (!this.isTyping) {
            this.unschedule(this.updateTyping);
            return;
        }

        if (typeof this.currentText !== 'string') {
            console.error('[DialogueUI] updateTyping: currentText is not a string');
            this.isTyping = false;
            this.unschedule(this.updateTyping);
            return;
        }

        if (this.charIndex < this.currentText.length) {
            const label = this.textLabel?.getComponent(Label);
            if (label) {
                label.string += this.currentText[this.charIndex];
            }
            this.charIndex++;
        } else {
            this.isTyping = false;
            this.unschedule(this.updateTyping);
            this.onTypingComplete();
        }
    }

    private onTypingComplete() {
        this.isTyping = false;

        if (this.isWaitingForChoice) {
            return;
        }

        if (this.continueIndicator) {
            this.continueIndicator.active = true;
        }
    }

    private showOptions(options: DialogueOption[]) {
        if (!this.optionsContainer) return;

        this.optionsContainer.active = true;
        this.optionsContainer.removeAllChildren();

        if (!this.optionButtonPrefab) {
            console.error('[DialogueUI] OptionButton prefab not loaded');
            return;
        }

        options.forEach((opt, index) => {
            const optNode = instantiate(this.optionButtonPrefab);
            optNode.parent = this.optionsContainer!;
            optNode.active = true;

            // 设置选项文本并添加描边增强可读性
            const labelNode = optNode.getChildByName('Label');
            const label = labelNode?.getComponent(Label);
            if (label) {
                label.string = `${index + 1}. ${opt.text}`;
                label.fontSize = 28;
                label.lineHeight = 40;
                label.isBold = true;
                // 添加描边效果
                // 使用 Label 的 outline 属性设置描边
                if (label) {
                    label.enableOutline = true;
                    label.outlineColor = new Color(0, 0, 0, 255);
                    label.outlineWidth = 3;
                }
            }

            // 监听触摸事件
            optNode.on(Node.EventType.TOUCH_END, () => {
                this.onOptionSelected(index);
            });
        });
    }

    private onOptionSelected(index: number) {
        if (this.dialogueEngine) {
            this.dialogueEngine.choose(index);
        }
        if (this.optionsContainer) {
            this.optionsContainer.active = false;
        }

        // 选择后重置等待状态
        this.isWaitingForChoice = false;

        // 选择后立即显示当前节点内容（node_004b 或 node_005）
        if (this.dialogueEngine) {
            const nextNode = this.dialogueEngine.step();
            if (!nextNode) {
                this.node.emit('dialogueEnd');
            }
        }
    }

    onContinue() {
        if (this.isTyping) {
            this.isTyping = false;
            this.unschedule(this.updateTyping);
            const label = this.textLabel?.getComponent(Label);
            if (label) {
                label.string = this.currentText;
            }
            this.onTypingComplete();
            // 打字完成且没有选项时，立即继续
            if (!this.isWaitingForChoice) {
                this.dialogueEngine?.continue();
                const nextNode = this.dialogueEngine?.step();
                if (!nextNode) {
                    this.node.emit('dialogueEnd');
                }
            }
            return;
        }

        if (this.dialogueEngine && !this.isWaitingForChoice) {
            this.dialogueEngine.continue();
            const nextNode = this.dialogueEngine.step();
            if (!nextNode) {
                this.node.emit('dialogueEnd');
            }
        }
    }

    hide() {
        this.node.active = false;
    }

    show() {
        this.node.active = true;
    }
}
