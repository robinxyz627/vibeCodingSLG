import { EventTarget } from 'cc';
import { DataManager } from './DataManager';

export interface DialogueOption {
  text: string;
  next: string;
  condition?: string;
}

export interface DialogueNode {
  id: string;
  character?: string;
  expression?: string;
  text: string;
  bg?: string;
  options?: DialogueOption[];
  next?: string;
}

export class DialogueEngine extends EventTarget {
  private dataManager: DataManager;
  private dialogueId: string = '';
  private currentNodeId: string = '';
  private history: string[] = [];
  private nodes: Map<string, DialogueNode> = new Map();

  constructor(dataManager: DataManager) {
    super();
    this.dataManager = dataManager;
  }

  loadDialogue(dialogueId: string): void {
    this.dialogueId = dialogueId;
    this.history = [];
    this.nodes.clear();

    const chapter = this.dataManager.getChapter(dialogueId);
    if (!chapter) {
      this.emit('error', `Dialogue ${dialogueId} not found`);
      return;
    }

    chapter.forEach((node: DialogueNode) => {
      this.nodes.set(node.id, node);
    });

    const firstNode = chapter[0];
    if (firstNode) {
      this.currentNodeId = firstNode.id;
    }
  }

  step(): DialogueNode | null {
    const node = this.nodes.get(this.currentNodeId);
    if (!node) return null;

    this.history.push(this.currentNodeId);

    if (node.options && node.options.length > 0) {
      this.emit('choice', node);
    } else {
      this.emit('text', node);
    }

    return node;
  }

  choose(optionIndex: number): void {
    const node = this.nodes.get(this.currentNodeId);
    if (!node || !node.options) return;

    const option = node.options[optionIndex];
    if (option && option.next) {
      this.currentNodeId = option.next;
    }
  }

  continue(): void {
    const node = this.nodes.get(this.currentNodeId);
    if (node && node.next) {
      this.currentNodeId = node.next;
    } else if (!node?.options?.length) {
      // No next and no options = end
      this.currentNodeId = '';
    }
  }

  getState(): { currentNode: string; history: string[] } {
    return {
      currentNode: this.currentNodeId,
      history: [...this.history]
    };
  }

  getCurrentNode(): DialogueNode | null {
    return this.nodes.get(this.currentNodeId) || null;
  }
}