import { Application } from "pixi.js";
import { SnakeGame } from "./snake.ts";
import { InputHandler } from "./input_handler.ts";

(async () => {
  // Create a new application
  const app = new Application();

  // Initialize the application
  await app.init({ background: "#1099bb", resizeTo: window });
  // Append the application canvas to the document body
  document.getElementById("pixi-container")!.appendChild(app.canvas);

  
  const input = new InputHandler();

  await SnakeGame.loadAssets();
  let game = new SnakeGame(app,input);
  game.start();

  // TODO: Remove testing variable
  // Store game for testing
  //@ts-expect-error
  globalThis.GAME = game;
  //@ts-expect-error
  globalThis.InputHandler = input

})();

// Create a gamestate class
// Initialize board method
// Start menu and end menu

