import { Color, Point, type ColorSource } from "pixi.js";

export function lerpSmoothPoint(value:Point, target:Point, dt:number, h:number) {
    // Directly set the values instead of returning a new point
    value.set(
        lerpSmooth(value.x, target.x, dt, h),
        lerpSmooth(value.y, target.y, dt, h)
    );
}

export function lerpSmoothColor(currentColor: ColorSource, targetColor: Color, dt: number, h: number): Color {
    Color.shared.setValue(currentColor);
    Color.shared.setValue([
        lerpSmooth(Color.shared.red, targetColor.red, dt, h),
        lerpSmooth(Color.shared.green, targetColor.green, dt, h),
        lerpSmooth(Color.shared.blue, targetColor.blue, dt, h)
    ])
    return Color.shared;
}

// Smooth lerp credit Freya Holmér
export function lerpSmooth(a:number, b:number, dt:number, h:number) {
    let exp = Math.pow(2, -dt/h)
    return b+(a-b)*exp;
}

