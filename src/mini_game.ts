import { Container, Texture, TilingSprite, UPDATE_PRIORITY, type Application, type Ticker } from "pixi.js";
import type { InputHandler } from "./input_handler";

export abstract class MiniGame {
    protected app:Application;
    protected input:InputHandler;
    protected gameContainer:Container;
    protected background: TilingSprite;
    private _targetResolution = 512;

    protected set targetResolution(value : number) {
        this._targetResolution = value;
        this.onResize(this.app.screen.width, this.app.screen.height);
    }

    constructor(app:Application, input: InputHandler) {
        this.app = app;
        this.input = input;
        this.gameContainer = new Container();
        this.app.stage.addChildAt(this.gameContainer, 0);
        
        this.background = new TilingSprite({
            texture: Texture.WHITE,
            width: this._targetResolution,
            height: this._targetResolution,
            anchor: 0.5
        });

        this.app.renderer.on('resize', this.onResize, this);
        this.app.ticker.add(this.onUpdate, this, UPDATE_PRIORITY.HIGH);
        this.app.ticker.add(this.onRender, this, UPDATE_PRIORITY.LOW);

        this.onResize(this.app.screen.width, this.app.screen.height)
    }

    // Start
    abstract start() : void;
    // Update
    onUpdate(ticker: Ticker): void {};
    // Render
    onRender(ticker: Ticker): void {};

    onResize(width: number, height: number): void {
        this.gameContainer.scale.set(width / this._targetResolution); 

        this.gameContainer.position.set(width / 2, height / 2);
    }
    // OnFinished
    onFinished() : void {
        this.app.onGameFinished();
    }

    async destroy(): Promise<void> {
        this.app.renderer.removeListener('resize', this.onResize);
        this.app.ticker.remove(this.onUpdate, this);
        this.app.ticker.remove(this.onRender, this);
        this.gameContainer.destroy({children:true});
    }
}