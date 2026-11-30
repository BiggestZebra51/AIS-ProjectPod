import { Container, Texture, TilingSprite, UPDATE_PRIORITY, type Application, type Ticker } from "pixi.js";
import type { InputHandler } from "./input_handler";

export abstract class MiniGame {
    protected app:Application;
    protected input:InputHandler;
    protected gameContainer:Container;
    protected background: TilingSprite;
    protected targetResolution = 512;

    constructor(app:Application, input: InputHandler) {
        this.app = app;
        this.input = input;
        this.gameContainer = new Container();
        this.app.stage.addChild(this.gameContainer);
        
        this.background = new TilingSprite({
            texture: Texture.WHITE,
            width: app.screen.width,
            height: app.screen.height,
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
        this.gameContainer.scale.set(width / this.targetResolution); 

        this.gameContainer.position.set(width / 2, height / 2);
    }
    // OnFinished
    abstract onFinished() : void;

    destroy():void {
        this.app.renderer.removeListener('resize', this.onResize);
        this.gameContainer.destroy(true);
    }
}