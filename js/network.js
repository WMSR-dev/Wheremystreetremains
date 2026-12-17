//setting "world" variables so that things move around based on window size
const WORLD_W = 1600;
const WORLD_H = 900;

const cafe = { name: 'baba roti', x: 800, y: 420 };

const people = [
  { name: 'Asem', from: 'baba roti'},
  { name: 'Mayasa', from: 'Asem'},
  { name: "Mayasa's sister", from: 'Mayasa'},
  { name: 'Ibrahim', from: 'Asem'},
  { name: 'Aya', from: 'Asem' },
  { name: 'Hussein', from: 'Asem' },
  { name: 'Joud', from: 'Hussein' },
  { name: 'Huda', from: 'Hussein'},
]

//kinda like a clock
const DISTANCE = 220; //how far each person is from center / or next person
const SPREAD = 120;  //how wide the lines spread (angle)
const START_DIRECTION = 0; // which way the lines grow

function placeChildren(parent, direction) {
  const children = findChildren(parent.name);

  for (let i = 0; i < children.length; i++){
    const child = children[i];

    //one child just a line straight ahead
    let angle = direction;
    if (children.length > 1) {
    angle = direction - SPREAD / 2 + (SPREAD * i) / (children.length - 1);
    }
    const radians = angle * Math.PI / 180;

    child.x = parent.x + Math.cos(radians) * DISTANCE;
    child.y = parent.y + Math.sin(radians) * DISTANCE;

    placeChildren(child, angle);



  }
}

//outside the sketch bc it's not drawing anything
function findChildren(name) {
  const children = [];
  for (let i = 0; i < people.length; i++){
    if (people[i].from === name) {
      children.push(people[i]);
    }
  }
  return children;
}



export function startNetworkSketch(frameId) {
  const frame = document.getElementById(frameId);
  const holder = frame.querySelector('.network-sketch');
  placeChildren(cafe, START_DIRECTION);
//now the  sketch to be handed to p5 here

  function sketch(p) {
    //global vars
    let wasActive = false;
    let startTime = 0;

    //we will use instance mode so it doesnt conflict w js modules
    p.setup = function () {
      const canvas = p.createCanvas(p.windowWidth, p.windowHeight);
      canvas.parent(holder);
    };

    //whenever the browser window changes size
    p.windowResized = function () {
      p.resizeCanvas(p.windowWidth, p.windowHeight);
    };

    function drawCafe(t) {
      //going from time into "how much of this animation is finished"
      const progress = p.constrain(t / 1.5, 0, 1);

      p.noStroke();
      p.fill(139, 0, 0, progress * 255);
      p.circle(cafe.x, cafe.y, 300);
    }

    function drawDebugPeople() {
      for (let i = 0; i < people.length; i++){
        const person = people[i];

        p.noStroke();
        p.fill('#111');
        p.circle(person.x, person.y, 20);

        p.textSize(24);
        p.text(person.name, person.x + 15, person.y - 15);
      }
    }
    p.draw = function () {
      const isActive = frame.classList.contains('active');

      if (isActive === false) {
        wasActive = false;
        return
      }



      // starting the clock
      if (wasActive === false) {
        startTime = p.millis();
        wasActive = true;
      }

      //each animation timed against t, which converts form ms to s
      const t = (p.millis() - startTime) / 1000;
      p.background('#f9f9f9');

      //how many times is the window wider/higher than the world
      const s = Math.min(p.width / WORLD_W, p.height / WORLD_H);
      p.push();
      //centering
      p.translate((p.width - WORLD_W * s) / 2, (p.height - WORLD_H * s) / 2);
      p.scale(s);

      //outline to see the canvas for now, delete l8r
      p.noFill();
      p.stroke('red');
      p.strokeWeight(4);
      p.rect(0, 0, WORLD_W, WORLD_H);

      drawCafe(t);
      drawDebugPeople();

      p.pop();

    }

  }
  new p5(sketch);
}
