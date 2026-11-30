import {Color, Application, Assets, Sprite, Texture } from "pixi.js";

(async () => {
  // Create a new application
  const app = new Application();

  // Initialize the application
  await app.init({ background: "#1099bb", resizeTo: window });

  // Append the application canvas to the document body
  document.getElementById("pixi-container").appendChild(app.canvas);

  // Load the bunny texture
  //const texture = await Assets.load(Texture.WHITE);
  const texture = await Assets.load("/assets/bunny.png");

  const cards = [];

  const columns = 6;
  const rows = 4;

  // For development purposes
  if ((columns*rows) % 2 != 0) {
    alert("Grid is not even!");
    app.stop()
    return;
  }
  
  const uniqueCardCount = (columns*rows)/2;
  console.log(uniqueCardCount + " required unique cards");

  for(let i = 0; i < uniqueCardCount; i++) {
    // Create a card Sprite
    let color = new Color({ h: i * (360/(uniqueCardCount)), s: 100, v: 100})
    let card = CreateCard(texture, color);
    let card2 = CreateCard(texture, color);
    cards.push(card);
    cards.push(card2);
  }

  let availableCards = [...cards];
  for(let i = 0; i < columns; i++) {
    for(let j = 0; j < rows; j++) {
      let index = Math.floor(Math.random() * availableCards.length);
      let card = availableCards.splice(index, 1)[0];
      
      // Move the sprite to the center of the screen
      card.position.set(card.width * (i - columns/2) * 1.5 + app.screen.width / 2, 
                        card.height * (j - rows/2) * 1.5 + app.screen.height / 2);
      // Add the bunny to the stage
      app.stage.addChild(card);
    }
  }

  // Listen for animate update
  app.ticker.add((time) => {
    // Just for fun, let's rotate mr rabbit a little.
    // * Delta is 1 if running at 100% performance *
    // * Creates frame-independent transformation *
    let unmatched = 0;
    cards.forEach(card => {
      if(!card.locked) {
        unmatched++;
      }
      card.rotation += 0.1 * time.deltaTime;
    });

    if (unmatched == 0) {
      alert("Matched all cards!");
    }
  });
})();

var PreviousCard = null;
var LastClick = 0;
function CreateCard(texture, alt) {
  const card = new Sprite(texture);
  card.alt = alt

  card.on('pointerdown', (event)=> {
    console.log(event.timeStamp - LastClick);
    if(card.locked || event.timeStamp - LastClick < 100) {
      return;
    }
    LastClick = event.timeStamp;
    
    //console.log("Bunny! ["+i+","+j+"]");

    card.tint = alt
    card.locked = true;

    if(PreviousCard) {
      if(card.alt != PreviousCard.alt) {
        console.log("No match!")

        let prevCard = PreviousCard;
        setTimeout(()=>{
          card.tint = 'white'
          prevCard.tint = 'white'
          card.locked = false;
          prevCard.locked = false;
        }, 1500);
      } else {
        
        console.log("Found a match!")
      }

      PreviousCard = null;
    } else {
      PreviousCard = card
    }
  });

  card.eventMode = 'static';

  // Center the sprite's anchor point
  card.anchor.set(0.5);
  return card;
}