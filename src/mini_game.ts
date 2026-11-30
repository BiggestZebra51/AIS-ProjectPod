import type { Ticker } from "pixi.js";

export abstract class MiniGame {
    // Initialize
    abstract initialize() : void;
    // Start
    // Render
    abstract onRender(ticker:Ticker) : void;
    // OnFinished
    abstract onFinished() : void;
}