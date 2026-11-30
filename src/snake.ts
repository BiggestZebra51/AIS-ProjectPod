import { Sprite, Texture, type Application, Ticker, Point, Container, type PointData, type DestroyOptions, type SpriteOptions, ObservablePoint } from "pixi.js";
import { MiniGame } from "./mini_game";
import { Direction, type InputHandler } from "./input_handler";


export class SnakeGame extends MiniGame {
    lastUpdateTime = 0;
    gameSpeed = 150;

    head:BodyPart;
    food:GridSprite;
    
    nextDirection:Direction = Direction.LEFT;
    currentDirection:Direction = Direction.LEFT;
    paused: boolean = true;

    constructor(app:Application, input:InputHandler) {
        super(app, input);

        this.gameContainer
        input.on("directionPressed", this.onDirectionPressed, this);
        input.on("keyPressed", this.onKeyPressed, this);

        this.head = new BodyPart(this.gameContainer);
        
        this.food = new GridSprite(this.gameContainer, undefined, Texture.WHITE);
        this.food.tint = "red";
    }
    onKeyPressed(key:string) {
        if(key == "Space") {
            this.paused = !this.paused;
        }
    }

    
    start(): void {
        this.nextDirection = Direction.LEFT
        this.currentDirection = this.nextDirection;

        this.head.next?.destroy(true);
        this.head.gridPosition.set(0);
        let current = this.head;
        // Extend starting body
        for(let i = 1; i < 3; i++) {
            current.next = new BodyPart(this.gameContainer, new Point(i, 0));
            current = current.next;
        }

        this.moveFood();
    }

    onUpdate(ticker: Ticker): void {
        if(this.paused) {
            return;
        }

        let now = Date.now();
        
        if(now - this.lastUpdateTime < this.gameSpeed) {
            return;
        }
        this.lastUpdateTime = now;
        

        let step = 1;
        let position:PointData = {
            x: this.head.x,
            y: this.head.y
        }

        this.currentDirection = this.nextDirection;
        // Mirror on the axis
        // [0,2] Negative, [1,3] Positive
        if(this.currentDirection % 2 == 0) {
            step *= -1;
        }

        // Vertical axis [0-1], vs Horizontal axis [2-3]
        if(this.currentDirection < 2) {
            position.y += step;
        } else {
            position.x += step;
        }

        this.moveSnakeBody(position);
    }

    onFinished(): void {
        alert("Game Over");
        this.paused = true;
        this.start();
    }


    private onDirectionPressed(direction: Direction) {
        // Skip if new direction and current are on the same axis
        // Use a second "currentDirection" to prevent user from switching direction around this check in a single move
        if((this.currentDirection < 2) == (direction < 2)) {
            return;
        }

        // Update the input direction
        this.nextDirection = direction;
    }

    private moveSnakeBody(position:PointData) {
        // Check for collision at new position
        //  Edge
        if  (position.x < -10 || position.x > 10) {
            console.warn("Hit edge!");
            this.onFinished()
            return;
            //position.x = 9*-Math.sign(position.x)
        }
        if  (position.y < -10 || position.y > 10) {
            console.warn("Hit edge!");
            this.onFinished()
            return;
            //position.y = 9*-Math.sign(position.y)
        }
        //  Body
        if(this.head.isAtGridPoint(position)) {
            console.warn("Hit body!");
            this.onFinished()
            return;
        }

        //  Apple
        if(this.food.isAtGridPoint(position)) {
            console.log("Food");
            this.moveFood();
            this.head.moveBody(position, true);
        }

        this.head.moveBody(position);
        
        /*this.head.x %= 10;
        this.head.y %= 10;*/
    }

    private moveFood() {
        let newPosition:PointData;

        // Check if there are no spaces left

        do {
            newPosition = {
                x: Math.round(Math.random() * 20 - 10),
                y: Math.round(Math.random() * 20 - 10)
            }
        }
        while(this.head.isAtGridPoint(newPosition));

        this.food.gridPosition.copyFrom(newPosition);
    }
}

class GridSprite extends Sprite {
    gridSpacing = 32;
    _gridPosition: ObservablePoint;

    constructor(parent:Container, position?:PointData, options?: SpriteOptions | Texture){
        super(options)
        this.anchor = 0.5
        this.setSize(this.gridSpacing);

        this._gridPosition = new ObservablePoint({ _onUpdate: (p) => {
            if(p) {
                this.position.x = Math.round(p.x) * this.gridSpacing
                this.position.y = Math.round(p.y) * this.gridSpacing
            }
        }});
        
        parent.addChild(this);
        
        if(position) {
            this.gridPosition = position;
        }
    }

    get x(): number {
        return this.gridPosition.x;
    }
    set x(value: number) {
        this.gridPosition.x = value;
    }
    get y(): number {
        return this.gridPosition.y;
    }
    set y(value: number) {
        this.gridPosition.y = value;
    }


    get gridPosition():ObservablePoint {
        return this._gridPosition;
    }
    set gridPosition(value: PointData) {
        this._gridPosition.copyFrom(value);
    }

    isAtGridPoint(position: PointData, log?:boolean):boolean {
        if(log) {
            console.log(this.gridPosition, position, this.gridPosition.equals(position));
        }
        return this.gridPosition.equals(position);
    }
}

class BodyPart extends GridSprite {
    next?: BodyPart;

    constructor(parent:Container, position?:PointData, next?: BodyPart) {
        super(parent, position, Texture.WHITE);
        this.next = next;
    }

    get tail():BodyPart {
        if(!this.next) return this;

        return this.next.tail;
    }

    get length():number {
        if(!this.next) return 1;

        return this.next.length + 1;
    }

    moveBody(position: PointData, grow:boolean = false) {
        if(grow) {
            let newBody = new BodyPart(this.parent!, this.gridPosition);
            newBody.next = this.next;
            this.next = newBody;
            
            this.gridPosition.copyFrom(position);
            return;
        }

        this.next?.moveBody(this.gridPosition);
        this.gridPosition.copyFrom(position);
    }

    isAtGridPoint(position: PointData):boolean {
        return super.isAtGridPoint(position) || this.next?.isAtGridPoint(position) || false;
    }

    destroy(options?: DestroyOptions): void {
        this.next?.destroy(options);
        super.destroy(options);
    }
}