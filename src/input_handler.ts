import { EventEmitter } from "pixi.js";

export class InputHandler extends EventEmitter<{
    keyPressed: String;
    directionPressed: Direction;
}> {
    activeKeys: {[id: string] : boolean} = {};

    constructor() {
        super();

        document.addEventListener('keydown', this.onKeyDown.bind(this));
        document.addEventListener('keyup', this.onKeyUp.bind(this));
    }

    private onKeyDown(event: KeyboardEvent) {
        if(!this.activeKeys[event.code]) {
            this.activeKeys[event.code] = true;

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
}

const Direction = {
    UP: 0,
    DOWN: 1,
    LEFT: 2,
    RIGHT: 3,
} as const;

type Direction = (typeof Direction)[keyof typeof Direction];

export { Direction };