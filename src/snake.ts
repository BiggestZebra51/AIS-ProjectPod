import { Sprite, Texture, type Application, Ticker, Point, Container, type PointData, type DestroyOptions, type SpriteOptions, ObservablePoint, Assets } from "pixi.js";
import { MiniGame } from "./mini_game";
import { Direction, type InputHandler } from "./input_handler";



type SnakeAssets = keyof typeof snakeAssetSources;

const snakeAssetSources = {
    "snake_head": "public/assets/snake/head.png",
    "snake_body": "public/assets/snake/body.png",
    "snake_curve": "public/assets/snake/curve.png",

    /* Kenney Game Assets - Platformer Pack Remastered */
    "fish":"public/assets/snake/fishPink.png",
    /* Kenney Game Assets - Platformer Assets Base */
    "water":"public/assets/snake/liquidWater.png",
}

// @ts-expect-error
const LoadedSnakeAssets:{[key in keyof typeof snakeAssetSources]: Texture} = {}


const CELL_SIZE = 32;
const GRID_SIZE = 12;
const GRID_SIZE_HALF = GRID_SIZE / 2;

export class SnakeGame extends MiniGame {
    lastUpdateTime = 0;
    gameSpeed = 150;
    targetResolution = (GRID_SIZE + 1) * CELL_SIZE

    head:BodyPart;
    food:GridSprite;
    
    nextDirection:Direction = Direction.LEFT;
    currentDirection:Direction = Direction.LEFT;
    paused: boolean = true;

    static async loadAssets() {
        for (const source in snakeAssetSources) {
            LoadedSnakeAssets[source as keyof typeof snakeAssetSources] = await Assets.load<Texture>({"alias": source, "src": snakeAssetSources[source as keyof typeof snakeAssetSources]});
        }
    }

    constructor(app:Application, input:InputHandler) {
        super(app, input);
        this.background.texture = LoadedSnakeAssets['water'];

        this.onResize(this.app.screen.width, this.app.screen.height);

        input.on("directionPressed", this.onDirectionPressed, this);
        input.on("keyPressed", this.onKeyPressed, this);


        this.gameContainer.addChild(this.background);

        this.head = new BodyPart(this.gameContainer);
        this.head.setTexture("snake_head");
        
        this.food = new GridSprite(this.gameContainer, undefined, LoadedSnakeAssets["fish"]);

    }

    onKeyPressed(key:string) {
        if(key == "Space") {
            this.paused = !this.paused;
        }
    }

    
    start(): void {
        this.nextDirection = Direction.LEFT
        this.currentDirection = this.nextDirection;

        this.head.next = undefined;
        this.head.gridPosition.set(0);
        this.head.direction = Direction.LEFT;

        let current = this.head;
        // Extend starting body
        for(let i = 1; i < 3; i++) {
            current.next = new BodyPart(this.gameContainer, new Point(i, 0));
            current = current.next;
            current.direction = Direction.LEFT;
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
        
        // Mirror when negative
        if(Direction.isNegative(this.currentDirection)) {
            step *= -1;
        }

        if(Direction.isVertical(this.currentDirection)) {
            position.y += step;
        } else {
            position.x += step;
        }

        this.moveSnakeBody(position, this.currentDirection);
    }

    onFinished(): void {
        alert("Game Over");
        this.paused = true;
        this.start();
    }


    private onDirectionPressed(direction: Direction) {
        // Skip if new direction and current are on the same axis
        // Use a second "currentDirection" to prevent user from switching direction around this check in a single move
        if((Direction.isVertical(this.currentDirection) == Direction.isVertical(direction))) {
            return;
        }

        // Update the input direction
        this.nextDirection = direction;
    }

    private moveSnakeBody(position: PointData, direction: Direction) {
        // Check for collision at new position
        //  Edge - End game

        if  (position.x < -GRID_SIZE_HALF || position.x > GRID_SIZE_HALF
          || position.y < -GRID_SIZE_HALF || position.y > GRID_SIZE_HALF)
        {
            return this.onFinished()
        }

        //  Body - End game
        else if(this.head.isAtGridPoint(position)) {
            return this.onFinished()
        }

        //  Food - Grow and move
        else if(this.food.isAtGridPoint(position)) {
            // Move the food somewhere else
            this.moveFood();
            // Grow the body and move
            this.head.moveBody(position, direction, true);
        }
        else {
            // Move the body
            this.head.moveBody(position, direction);
        }
    }

    /**
     * Moves the food sprite to a random available grid cell
     */
    private moveFood() {
        let newPosition:PointData;

        // TODO: Check if there are no spaces left

        // This is pretty inefficient and can get in bad loops once the snake covers most the board
        do {
            newPosition = {
                x: Math.round(Math.random() * GRID_SIZE - GRID_SIZE_HALF),
                y: Math.round(Math.random() * GRID_SIZE - GRID_SIZE_HALF)
            }
        }
        while(this.head.isAtGridPoint(newPosition));

        this.food.angle =  Math.round(Math.random() * 3) * 90;
        this.food.gridPosition.copyFrom(newPosition);
    }
}

class GridSprite extends Sprite {
    /** The size of a cell on the grid */
    //gridCellSize = 32;
    _gridPosition: ObservablePoint;

    constructor(parent:Container, position?:PointData, options?: SpriteOptions | Texture){
        super(options)
        this.anchor = 0.5
        this.setSize(CELL_SIZE);
        
        parent.addChild(this);

        // Initialize grid position with an observer to update the internal position
        this._gridPosition = new ObservablePoint({ _onUpdate: (p) => {
            if(p) {
                this.position.x = Math.round(p.x) * CELL_SIZE
                this.position.y = Math.round(p.y) * CELL_SIZE
            }
        }});
        
        // Update the grid position with the given position
        // Initializing ObservablePoint with the position does not seem to trigger the _onUpdate event
        if(position) {
            this.gridPosition = position;
        }
    }

    /**
     * The position of the container on the x axis relative to the grid.
     *
     * An alias to gridPosition.x
     */
    get x(): number {
        return this.gridPosition.x;
    }
    /**
     * The position of the container on the x axis relative to the grid.
     *
     * An alias to gridPosition.x
     */
    set x(value: number) {
        this.gridPosition.x = value;
    }
    /**
     * The position of the container on the y axis relative to the grid.
     *
     * An alias to gridPosition.y
     */
    get y(): number {
        return this.gridPosition.y;
    }
    /**
     * The position of the container on the y axis relative to the grid.
     *
     * An alias to gridPosition.y
     */
    set y(value: number) {
        this.gridPosition.y = value;
    }

    /**
     * The grid point of this sprite
     * 
     * Handles transforming the grid position to and from the local coordinates
     */
    get gridPosition():ObservablePoint {
        return this._gridPosition;
    }
    set gridPosition(value: PointData) {
        this._gridPosition.copyFrom(value);
    }

    /**
     * Checks if the sprite is at point `p`
     * 
     * An alias to gridPosition.equals(p)
     * @param p The point to check
     * @returns 
     */
    isAtGridPoint(p: PointData):boolean {
        return this.gridPosition.equals(p);
    }

    setTexture(asset: SnakeAssets) {
        this.texture = LoadedSnakeAssets[asset];
        this.setSize(CELL_SIZE);
    }
}

class BodyPart extends GridSprite {
    private _next?: BodyPart;
    private _direction: Direction = Direction.UP;

    constructor(parent:Container, position?:PointData, next?: BodyPart) {
        super(parent, position, LoadedSnakeAssets["snake_body"]);
        this._next = next;
    }

    /**
      * Get the last body part
      */
    get tail():BodyPart {
        if(!this.next) return this;

        return this.next.tail;
    }

    /**
     * Get the length of the body from *this* segment to the end
     */
    get length():number {
        if(!this.next) return 1;

        return this.next.length + 1;
    }

    /**
     * The next connected body part
     */
    get next(): BodyPart | undefined {
        return this._next;
    }

    /**
     * The next connected body part
     * 
     * Setting to undefined will delete the connected chain
     * 
     * Changing to a different body part will update the new body part to have the old one as it's own next
     */
    set next(value: BodyPart | undefined) {
        // If next is cleared, destroy the following body parts
        if(!value) {
            this._next?.destroy();
            this._next = undefined;
            return;
        }

        // If next is already set, insert the new one in between
        if(this.next) {
            value._next = this.next;
        }
        this._next = value;
    }

    /**
     * The direction this part is facing
     */
    get direction() {
        return this._direction;
    }

    /**
     * The direction this part is facing
     * 
     * Sets the rotation
     */
    set direction(value: Direction) {
        this._direction = value
        // Update the angle of the sprite
        switch (value) {
            case Direction.LEFT:
                this.angle = -90
                break;
            case Direction.RIGHT:
                this.angle = 90
                break;
            case Direction.DOWN:
                this.angle = 180
                break;
            default:
                this.angle = 0
                break;
        }
    }

    /**
     * Recursively pulls the body chain to a new position
     * @param position The position to move to
     * @param direction The new direction to face
     * @param grow Add a new body part instead of moving the chain
     */
    moveBody(position: PointData, direction:Direction, grow:boolean = false) {
        // If we are growing we can skip moving the entire body and just insert the new part at the old location
        if(grow) {
            // Create a new body part at the old location
            this.next = new BodyPart(this.parent!, this.gridPosition);
        } else {
            // Move the rest body to the old location
            this.next?.moveBody(this.gridPosition, this.direction);
        }

        // Update the next's direction and variant
        if(this.next) {
            this.next.direction = this.direction;
            this.next.updateVariant(direction);
        }

        // Update this position and direction
        this.gridPosition.copyFrom(position);
        this.direction = direction;
    }

    /**
     * Update the body variant between normal and curved based on the previous and current orientation if needed
     * @param previousDirection Direction of the previous body part
     */
    updateVariant(previousDirection:Direction) {
        // If the previous location and this one are the same then the body part is straight
        if(previousDirection == this.direction) {
            this.setTexture("snake_body");
        } else {
            // Otherwise it must be curved (forward and backwards or up and down should be impossible states)
            this.setTexture("snake_curve");

            // Check the orientation of the turn, 1 and -3 are counter clockwise, while -1 and 3 are clockwise
            let direction = this.direction - previousDirection;
            if(direction == -1 || direction == 3) {
                // If we are clockwise, rotate -90 degrees to offset the curve sprite to match
                this.angle -= 90;
            }
        }
    }

    isAtGridPoint(position: PointData):boolean {
        // Also check the rest of the body parts that follow
        return super.isAtGridPoint(position) || this.next?.isAtGridPoint(position) || false;
    }

    destroy(options?: DestroyOptions): void {
        // Destroy the following body parts as well
        this.next?.destroy(options);
        this._next = undefined;
        super.destroy(options);
    }
}

