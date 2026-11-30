import { EventEmitter } from "pixi.js";

export class InputHandler extends EventEmitter<{
    keyPressed: String;
    directionPressed: Direction;
}> {
    activeKeys: {[id: string] : boolean} = {};

    /**
     * Stops any events being emitted from this class
     * 
     * `activeKeys` is still handled when paused
     */
    private _paused:boolean = false;

    constructor() {
        super();

        document.addEventListener('keydown', this.onKeyDown.bind(this));
        document.addEventListener('keyup', this.onKeyUp.bind(this));
    }

    private onKeyDown(event: KeyboardEvent) {
        if(!this.activeKeys[event.code]) {
            this.activeKeys[event.code] = true;

            if(this._paused) return;
            this.emit('keyPressed', event.code);
            this.handleDirectionPressed(event.code)
        }
    }
    private onKeyUp(event: KeyboardEvent) {
        if(this.activeKeys[event.code]) {
            delete this.activeKeys[event.code];
        }
    }

    
    private handleDirectionPressed(keyCode: string) {
        let direction:Direction;

        switch (keyCode) {
            case "KeyW":
            case "ArrowUp":
                direction = Direction.UP;
                break;
            case "KeyS":
            case "ArrowDown":
                direction = Direction.DOWN;
                break;
            case "KeyA":
            case "ArrowLeft":
                direction =  Direction.LEFT;
                break;
            case "KeyD":
            case "ArrowRight":
                direction = Direction.RIGHT;
                break;
            default:
                return;
        }

        this.emit('directionPressed', direction);
    }

    get isUpPressed(): boolean {
        return this.activeKeys["KeyW"] || this.activeKeys["ArrowUp"];
    }
    get isDownPressed(): boolean {
        return this.activeKeys["KeyS"] || this.activeKeys["ArrowDown"];
    }
    get isLeftPressed(): boolean {
        return this.activeKeys["KeyA"] || this.activeKeys["ArrowLeft"];
    }
    get isRightPressed(): boolean {
        return this.activeKeys["KeyD"] || this.activeKeys["ArrowRight"];
    }

    /**
     * Stops any events being emitted from this class
     * 
     * `activeKeys` is still handled when paused
     */
    public pause() {
        this._paused = true;
    }
    /**
     * Continues events being emitted from this class
     * 
     * `activeKeys` is still handled when paused
     */
    public unpause() {
        this._paused = false;
    }
}

/// Clockwise
const Direction = {
    UP: 0,
    RIGHT: 1,
    DOWN: 2,
    LEFT: 3,
    isVertical(value:number) {
        return value % 2 == 0;
    },
    isHorizontal(value:number) {
        return !this.isVertical(value);
    },
    isNegative(value:number) {
        return value == Direction.UP || value == Direction.LEFT;
    },
    isPositive(value:number) {
        return !this.isNegative(value);
    }
} as const;

// https://stackoverflow.com/a/61276004
type ExcludeFunctionPropertyNames<T> = {[K in keyof T]: T[K] extends Function ? never : K}[keyof T];
type Direction = (typeof Direction)[ExcludeFunctionPropertyNames<typeof Direction>]

export { Direction };