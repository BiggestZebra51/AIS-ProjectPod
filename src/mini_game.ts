import { Container, UPDATE_PRIORITY, type Application, type Ticker } from "pixi.js";
import type { InputHandler } from "./input_handler";

export abstract class MiniGame {
    protected app:Application;
    protected input:InputHandler;
    protected gameContainer:Container;

    constructor(app:Application, input: InputHandler) {
        this.app = app;
        this.input = input;
        this.gameContainer = new Container();
        this.app.stage.addChild(this.gameContainer);
        
        this.gameContainer.position.set(this.app.screen.width / 2, this.app.screen.height / 2);

        this.app.renderer.on('resize', this.onResize, this);
        this.app.ticker.add(this.onUpdate, this, UPDATE_PRIORITY.HIGH);
        this.app.ticker.add(this.onRender, this, UPDATE_PRIORITY.LOW);
    }

    // Start
    abstract start() : void;
    // Update
    onUpdate(ticker: Ticker): void {};
    // Render
    onRender(ticker: Ticker): void {};

    onResize(screenWidth: number, screenHeight: number): void {
        this.gameContainer.position.set(screenWidth / 2, screenHeight / 2);
    }
    // OnFinished
    abstract onFinished() : void;

    destroy():void {
        this.app.renderer.removeListener('resize', this.onResize);
        this.gameContainer.destroy(true);
    }
}