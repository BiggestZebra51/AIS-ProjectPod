import { Application, Assets, Color, Container, Point, Sprite, Text, Texture, Ticker, UPDATE_PRIORITY} from "pixi.js";
import { SnakeGame } from "./snake.ts";
import { InputHandler } from "./input_handler.ts";
import type { MiniGame } from "./mini_game.ts";
import { MemoryMatchGame } from "./memory_match.ts";

import * as Utility from './utility'

const LOCATION_HASH = "#games"

export class GameHandler extends Application {
    input:InputHandler;
    currentGame:MiniGame | undefined;
    menu:MenuPanel = new MenuPanel(this);

    gameTicker:Ticker = new Ticker();

    private _paused = true;

    constructor() {
        super();
        this.input = new InputHandler();
    }

    public async setupApp() {
        const container = document.getElementById("pixi-container");

        // Initialize the application
        await this.init({ background: "#1099bb", resizeTo: container||window });
        // Append the application canvas to the document body
        container!.appendChild(this.canvas);
        
        if(window.location.hash != LOCATION_HASH) {
            this.halt();
        }
    
        window.addEventListener('hashchange', this.onLocationHashChanged.bind(this));

        this.menu.initialize();

        this.input.on("keyPressed", this.onKeyPressed, this);
    }

    onKeyPressed(key:string) {
        if(!this.currentGame) return;

        if(key == "Space" || key == "Escape") {
            if(this._paused) {
                this.play();
            } else {
                this.pause();
            }
        }
    }


    async loadGame(game:"snake"|"memory") {
        if(this.currentGame) {
            await this.currentGame.destroy();
        }
        this.play();

        switch (game) {
            case "snake":
                await Assets.loadBundle('game-snake');
                this.currentGame = new SnakeGame(this, this.input);
                this.currentGame.start();
                break;
            case "memory":
                await Assets.loadBundle('game-memory');
                this.currentGame = new MemoryMatchGame(this, this.input);
                this.currentGame.start();
                break;
        }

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
            this.resume();
            this.renderer.resize(this.canvas.parentElement!.clientWidth, this.canvas.parentElement!.clientHeight);
        } else {
            this.halt();
        }
    }

    private halt() {
        this.ticker.stop();
        this.input.pause();
    }
    private resume() {
        this.ticker.start();
        this.input.unpause();
    }

    public pause() {
        this.gameTicker.stop();
        this.menu?.show();
        this._paused = true;
    }
    public play() {
        this.gameTicker.start();
        this.input.unpause();

        this.menu?.hide();
        this._paused = false
    }
}

class MenuPanel extends Container {
    private games: GameHandler;
    private buttons: MenuButton[] = [];

    constructor(app: GameHandler) {
        super();

        this.games = app;

        const sprite = new Sprite(Texture.WHITE);
        sprite.setSize(256);
        sprite.alpha = 0.7;
        sprite.anchor = 0.5
        this.addChild(sprite);

        this.addButton('snake', 'Snake', this.gameButtonPressed.bind(this));
        this.addButton('memory', 'Memory matching', this.gameButtonPressed.bind(this));
        this.addButton('continue', 'Resume', app.play.bind(app), () => app.currentGame != undefined);
    }

    initialize() {
        this.games.stage.addChild(this);
        this.games.renderer.on('resize', this.onResize, this);
        this.onResize(this.games.screen.width, this.games.screen.height);
     
        this.games.ticker.add(this.renderTick, this, UPDATE_PRIORITY.LOW);
    }

    private renderTick(ticker:Ticker) {
        for (const btn of this.buttons) {
            btn.render(ticker);
        }
        this.alignButtons();
    }

    private addButton(id:string, label:string, onPressed: (btn: MenuButton)=>void, shouldRender?: (btn: MenuButton)=>boolean):MenuButton {
        if(this.buttons.find(btn=>btn.id == id)) throw new Error("Button of id '" + id + "' already exists!");
        
        const button = new MenuButton(id, label, onPressed, shouldRender);
        this.buttons.push(button);
        this.addChild(button);
        //this.alignButtons();
        return button;
    }

    private alignButtons() {
        const visibleCount = this.buttons.filter(btn => btn.shouldRender).length;
        const padding = 12;
        for (let index = 0; index < this.buttons.length; index++) {
            const button = this.buttons[index];
            button.y = (button.height + padding) * (index - (visibleCount-1)/2);
        }
    }
    
    private onResize(width: number, height: number): void {
        this.scale.set(width / 512);
        this.position.set(width / 2, height / 2);
    }
    
    private async gameButtonPressed(btn: MenuButton) {
        switch (btn.id) {
            case 'snake':
                await this.games.loadGame('snake');
                break;
            case 'memory':
                await this.games.loadGame('memory');
                break
            default:
                console.warn('Unknown button id ' + btn.id);
                break;
        }
    }

    public show() {
        this.visible = true;
    }

    public hide() {
        this.visible = false;
    }
}

class MenuButton extends Container {
    private _background:Sprite;
    private _id:string;
    private _labelText:Text;

    private _hovered:boolean = false;
    private _pressed:boolean = false;

    private _baseColor = new Color('white');
    private _hoverColor = new Color(0xa8a8a8);
    private _pressColor = new Color(0xeaeaea);

    private _pressCallback:(btn: MenuButton)=>void;
    private _shouldRender?: (btn: MenuButton)=>boolean

    public get shouldRender(): boolean {
        if(!this._shouldRender) return true;
        return this._shouldRender(this);
    }
    
    public get id() : string {
        return this._id;
    }

    
    public get text() : string {
        return this._labelText.text;
    }
    public set text(value : string) {
        this._labelText.text = value;
    }
    
    constructor(id:string, label:string, onPressed: (btn: MenuButton)=>void, shouldRender?: (btn: MenuButton)=>boolean) {
        super(Texture.WHITE);
        this._id = id;

        this._background = new Sprite({
            texture:Texture.WHITE,
            scale: {x: 200, y:50},
            anchor: 0.5
        })

        this._labelText = new Text({
            text: label,
            style: {
                fontSize: 24,
                // /fill: 0xff1010,
            }  
        })
        this._labelText.anchor = 0.5;

        this.addChild(this._background);
        this.addChild(this._labelText);

        this._pressCallback = onPressed;
        this._shouldRender = shouldRender;

        this.eventMode = 'static'
        this.onpointerenter = this.onHoverEnter;
        this.onpointerleave = this.onHoverExit;
        this.onpointerdown = this.onPointerDown;
        this.onpointerup = this.onPointerUp;
        this.onclick = this.onClicked;
    }

    private onPointerDown() {
        this._pressed = true;
    }
    private onPointerUp() {
        this._pressed = false;
    }

    private onClicked() {
        this._pressCallback(this);
    }

    private onHoverExit() {
        this._hovered = false;
    }
    private onHoverEnter() {
        this._hovered = true;
    }

    render(ticker: Ticker) {
        if(!this.shouldRender) {
            if(this.visible) this.visible = false;
            return;
        } else if(!this.visible) {
            this.visible = true;
        }
        // If hovered, the target should be x1.2
        let targetScale = 1;
        let targetColor = this._baseColor;
        
        if(this._pressed) {
            targetScale = 0.95;
            targetColor = this._pressColor;
        } else if(this._hovered) {
            targetScale = 1.05;
            targetColor = this._hoverColor;
        }
        
        let targetScalePoint = new Point(targetScale, targetScale);

        Utility.lerpSmoothPoint(this.scale, targetScalePoint, ticker.deltaTime, 0.5);
        this.tint = Utility.lerpSmoothColor(this.tint, targetColor, ticker.deltaTime, 0.5);
    }
}

declare global {
    var Games:GameHandler 
}


globalThis.Games = new GameHandler();
await globalThis.Games.setupApp();