import { MiniGame } from "./mini_game";
import 'pixi.js/math-extras';
import { Application, Color, Container, ObservablePoint, Point, Sprite, Texture, Ticker } from "pixi.js";

const columns = 6;
const rows = 4;

export class MemoryMatch extends MiniGame {
    private app:Application;
    private gameContainer:Container;

    private cards:Card[] = [];
    private matchedCards:number = 0;
    
    private _SelectedCard?:Card;
    private _LastClickTime:number = -9999;

    constructor(app:Application) {
        super();
        this.app = app;
        this.gameContainer = new Container();

        // For development purposes
        if ((columns*rows) % 2 != 0) {
            alert("Grid is not even!");
            this.app.stop();
            return;
        }
        
        const uniqueCardCount = (columns*rows)/2;
        console.log(uniqueCardCount + " required unique cards");

        this.app.stage.addChild(this.gameContainer);
        this.gameContainer.scale = 2;
        this.gameContainer.position.set(this.app.screen.width / 2, this.app.screen.height / 2);

        this.app.renderer.on('resize', this.onResize, this);
        this.app.ticker.add(this.onRender, this);
        
        for(let i = 0; i < uniqueCardCount; i++) {
            // Create a card Sprite
            let color = new Color({ h: i * (360/(uniqueCardCount)), s: 100, v: 100})
            this.cards.push(this.createCard(color));
            this.cards.push(this.createCard(color));
        }
    }

    initialize(): void {
        this.matchedCards = 0;

        let availableCards = [...this.cards];
        for(let i = 0; i < columns; i++) {
            for(let j = 0; j < rows; j++) {
                let index = Math.floor(Math.random() * availableCards.length);
                let card = availableCards.splice(index, 1)[0];
                card.hide();
                let sprite = card.getSprite();
                
                // Position the sprite
                card.setPosition(sprite.width * (i - (columns-1)/2) * 1.5, 
                                sprite.height * (j - (rows-1)/2) * 1.5);
                // Add the bunny to the stage
                this.gameContainer.addChild(sprite);
            }
        }
    }
    onRender(ticker:Ticker): void {
        for (const card of this.cards) {
            card.onRender(ticker);
        }
    }
    onResize(screenWidth: number, screenHeight: number): void {
        this.gameContainer.position.set(screenWidth / 2, screenHeight / 2);
    }
    
    private createCard(id:any):Card {
        let card = new Card(id);
        card.getSprite().on('pointerdown', event=>this.cardClick(card, event.timeStamp));

        return card;
    }

    private cardClick(card:Card, clickTime:number) {
        // Have a small click timeout and only continue if the card is not locked
        if (card.isLocked() || clickTime - this._LastClickTime < 100) {
            return;
        }
        this._LastClickTime = clickTime;
        
        // Show the card
        card.reveal();
        
        // If we already have a card selected, look for a match
        if (this._SelectedCard) {
            if (card.isMatch(this._SelectedCard)) {
                // Match found, leave shown

                // If we've matched all cards go onto finish
                if(++this.matchedCards >= (this.cards.length/2)) {
                    console.log("Finish");
                    this.onFinished();
                }
            } else {
                // No match, reset cards after delay
                this.resetCards(card, this._SelectedCard);
            }
            
            // Clear selection
            this._SelectedCard = undefined;
        } else {
            // Select the card
            this._SelectedCard = card;
        }
    }

    onFinished() {
        alert("Matched all cards!");
    }

    destroy() {
        this.app.renderer.removeListener('resize', this.onResize);
        this.gameContainer.destroy(true);
        this.cards = [];
        this._SelectedCard = undefined;
    }

    private resetCards(a:Card, b:Card) {
        setTimeout(() => {
            a.hide();
            b.hide();
        }, 1500);
    }
}

const cardSize = new Point(25, 30);
class Card {
    private Sprite: Sprite;
    private locked: boolean = false;
    private id:any;

    private _hovered = false;
    
    constructor(id: any) {
        //const texture = await Assets.load("/assets/bunny.png");
        this.Sprite = new Sprite(Texture.WHITE);
        this.Sprite.setSize({width:cardSize.x,height:cardSize.y});
        
        this.Sprite.eventMode = 'static';
        this.id = id;
        
        // Center the sprite's anchor point
        this.Sprite.anchor.set(0.5);


        this.Sprite.on('pointerenter',(event) => {
            this._hovered = true;
        }, this);
        this.Sprite.on('pointerleave',(event) => {
            this._hovered = false;
        }, this);
    }
    public reveal() {
        this.Sprite.tint = this.id;
        this.locked = true;
    }

    public hide() {
        this.Sprite.tint = 'white';
        this.locked = false;
    }

    public onRender(ticker:Ticker) {
        // If hovered, the target should be x1.2
        let target = 1;
        
        if(this.locked) {
            target = 0.8;
        } 
        else if(this._hovered) {
            target = 1.2;
        }
        
        let targetScale = cardSize.multiplyScalar(target);

        lerpSmoothPoint(this.Sprite.scale, targetScale, ticker.deltaTime, 0.5);
    }
    
    public isLocked():boolean {
        return this.locked
    };

    public isMatch(other:Card):boolean {
        return this.id == other.id;
    };

    public setPosition(x?: number, y?: number): ObservablePoint {
        return this.Sprite.position.set(x,y)
    }

    public getSprite():Sprite {
        return this.Sprite;
    }
}

function lerpSmoothPoint(value:Point, target:Point, dt:number, h:number) {
    // Directly set the values instead of returning a new point
    value.set(
        lerpSmooth(value.x, target.x, dt, h),
        lerpSmooth(value.y, target.y, dt, h)
    );
}

// Smooth lerp credit Freya Holmér
function lerpSmooth(a:number, b:number, dt:number, h:number) {
    let exp = Math.pow(2, -dt/h)
    return b+(a-b)*exp;
}