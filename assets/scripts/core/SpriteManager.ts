import { SpriteFrame, resources } from 'cc';

/**
 * 立绘资源管理器 - 统一管理所有角色立绘的加载
 * 使用同步方式访问已缓存的立绘
 */
export class SpriteManager {
    private static instance: SpriteManager | null = null;

    // 预加载路径列表
    private static SPRITE_PATHS = [
        'images/char_elder_256x512_nobg',
        'images/char_male_256x512_nobg',
        'images/char_female_256x512_nobg',
    ];

    // 已加载的立绘缓存
    private spriteCache: Map<string, SpriteFrame> = new Map();

    // 加载状态
    private isLoaded: boolean = false;
    private loadCallbacks: (() => void)[] = [];

    private constructor() {}

    static getInstance(): SpriteManager {
        if (!SpriteManager.instance) {
            SpriteManager.instance = new SpriteManager();
        }
        return SpriteManager.instance;
    }

    /**
     * 预加载所有立绘资源
     */
    preload(onComplete?: () => void) {
        if (this.isLoaded) {
            onComplete && onComplete();
            return;
        }

        if (onComplete) {
            this.loadCallbacks.push(onComplete);
        }

        let loadedCount = 0;
        const totalCount = SpriteManager.SPRITE_PATHS.length;

        SpriteManager.SPRITE_PATHS.forEach((path) => {
            resources.load(path + '/spriteFrame', SpriteFrame, (err, spriteFrame) => {
                if (!err && spriteFrame) {
                    // 使用完整路径作为key（不含/spriteFrame后缀）
                    this.spriteCache.set(path, spriteFrame);
                }
                loadedCount++;

                if (loadedCount === totalCount) {
                    this.isLoaded = true;
                    this.loadCallbacks.forEach(cb => cb());
                    this.loadCallbacks = [];
                }
            });
        });
    }

    /**
     * 获取已缓存的立绘（同步访问）
     */
    getSprite(path: string): SpriteFrame | null {
        return this.spriteCache.get(path) || null;
    }

    /**
     * 根据角色名获取立绘
     */
    getCharacterSprite(characterName: string): SpriteFrame | null {
        const pathMap: { [key: string]: string } = {
            '老者': 'images/char_elder_256x512_nobg',
            '男性': 'images/char_male_256x512_nobg',
            '女性': 'images/char_female_256x512_nobg',
        };
        const path = pathMap[characterName];
        return path ? this.getSprite(path) : null;
    }

    /**
     * 是否已加载完成
     */
    isReady(): boolean {
        return this.isLoaded;
    }
}
