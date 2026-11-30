import { Container, type Application, type Ticker } from "pixi.js";

export abstract class MiniGame {
    protected app:Application;
    protected gameContainer:Container;

    constructor(app:Application) {
        this.app = app;
        this.gameContainer = new Container();
        this.app.stage.addChild(this.gameContainer);
        
        this.gameContainer.position.set(this.app.screen.width / 2, this.app.screen.height / 2);

        this.app.renderer.on('resize', this.onResize, this);
        this.app.ticker.add(this.onRender, this);
    }

    // Initialize
    abstract initialize() : void;
    // Start
    // Render
    abstract onRender(ticker:Ticker) : void;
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