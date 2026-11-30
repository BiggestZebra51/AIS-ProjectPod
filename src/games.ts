import { Application } from "pixi.js";
import { SnakeGame } from "./snake.ts";
import { InputHandler } from "./input_handler.ts";
import type { MiniGame } from "./mini_game.ts";

const LOCATION_HASH = "#games"

class GameHandler {
    app:Application;
    input:InputHandler;
    currentGame:MiniGame | undefined;

    constructor() {
        this.app = new Application();
        this.input = new InputHandler();

        this.setupApp();
    }

    private async setupApp() {
        const container = document.getElementById("pixi-container");

        // Initialize the application
        await this.app.init({ background: "#1099bb", resizeTo: container||window });
        // Append the application canvas to the document body
        container!.appendChild(this.app.canvas);
        
        if(window.location.hash != LOCATION_HASH) {
            this.stop();
        }
    
        window.addEventListener('hashchange', this.onLocationHashChanged.bind(this));
    }

    async loadGame() {
        // TODO: Have game clean up
        // TODO: Return static instance of a game if already created
        // TODO: Have menu to pick game
        await SnakeGame.loadAssets();
        this.currentGame = new SnakeGame(this.app, this.input);
        this.currentGame.start();
    }

    async onGameFinished() {
        if(this.currentGame) {
            await this.currentGame.destroy();
            this.currentGame = undefined;
        }
        this.pause();
    }

    private onLocationHashChanged(ev: HashChangeEvent) {
        const url = new URL(ev.newURL);
        
        if(url.hash == LOCATION_HASH) {
            this.start();
        } else {
            this.stop();
        }
    }

    private stop() {
        this.app.ticker.stop();
        this.input.pause();
    }
    private start() {
        this.app.ticker.start();
        this.input.unpause();
    }
}



declare global {
    var Games:GameHandler 
}


globalThis.Games = new GameHandler();
globalThis.Games.loadGame();