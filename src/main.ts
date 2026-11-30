import { Application } from "pixi.js";
import { MemoryMatch } from "./memory_match.ts";

(async () => {
  // Create a new application
  const app = new Application();

  // Initialize the application
  await app.init({ background: "#1099bb", resizeTo: window });
  // Append the application canvas to the document body
  document.getElementById("pixi-container")!.appendChild(app.canvas);

  let game = new MemoryMatch(app);
  game.initialize();

  // TODO: Remove testing variable
  // Store game for testing
  //@ts-expect-error
  globalThis.GAME = game;
})();

// Create a gamestate class
// Initialize board method
// Start menu and end menu

