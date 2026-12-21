//setting "world" variables so that things move around based on window size
const NETWORK_SCALE = 0.75;
const WORLD_W = 1600;
const WORLD_H = 900;
const COMMUNITY_BRANCHES = 10; //total lines leaving the cafe
const COMMUNITY_DEPTH = 4; //how many steps out
const COMMUNITY_RING_TIME = 10; // seconds between growth steps

const community = [];

const cafe = { name: 'baba roti', x: 700, y: 380 };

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
const DISTANCE = 220 * NETWORK_SCALE; //how far each person is from center / or next person
const SPREAD = 140 ;  //how wide the lines spread (angle)
const START_DIRECTION = 0; // which way the lines grow
const FIRST_LINE = 1.5; //this is when Asem's line starts
const GAP = 1.2; //seconds between one person's line and the next
const LINE_TIME = 1; //how long it takes one line to grow
const PERSON_FADE = 0.5; //how long a person takes to fade in once their line is connected
const SPIN_SPEED = 6;

const CAFE_SIZE = 240 * NETWORK_SCALE;
const PERSON_SIZE = 40 * NETWORK_SCALE;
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

function sproutCommunity(parent, direction, depth) {
  if (depth === COMMUNITY_DEPTH) {
    return;
  }

  // the café sends out many branches; everyone after that brings in 1 or 2 people
   let count = 1 + Math.floor(Math.random() * 2);
   if (depth === 0) {
     count = COMMUNITY_BRANCHES;
   }

  for (let i = 0; i < count; i++) {
    let angle = direction + (Math.random() * 70 - 35);
    if (depth === 0) {
      angle = (360 / count) * i;
    }
    let length = 90 + Math.random() * 60;
    if (depth === 0) {
      length = 160 + Math.random() * 60;
    }

    const radians = angle * Math.PI / 180;

    const node = {
      x: parent.x + Math.cos(radians) * length,
      y: parent.y + Math.sin(radians) * length,
      from: parent,
      start: 1 + depth * COMMUNITY_RING_TIME + Math.random() * 6
    };


    community.push(node);
    sproutCommunity(node, angle, depth + 1);
  }
}
function measureFromCafe(list) {
  for (let i = 0; i < list.length; i++){
    const person = list[i];
    const dx = person.x - cafe.x;
    const dy = person.y - cafe.y;

    person.distance = Math.sqrt(dx * dx + dy * dy);
    person.angle = Math.atan2(dy, dx) * 180 / Math.PI;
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
//findChildren collects everyone who matches into a list, e.g how many ppl did asem bring in
//  but find person stops at the first match and returns it
// whereas find person is about asking who they are connected to directly
function findPerson(name) {
  if (name === cafe.name) {
    return cafe;
  }
  for (let i = 0; i < people.length; i++){
    if (people[i].name === name) {
      return people[i];
    }
  }
  return null;
}

export function startNetworkSketch(frameId, skip, growCommunity) {
  const frame = document.getElementById(frameId);
  const holder = frame.querySelector('.network-sketch');
  placeChildren(cafe, START_DIRECTION);
  measureFromCafe(people);
  if (growCommunity === true) {
    sproutCommunity(cafe, 0, 0);
    for (let i = 0; i < people.length; i++) {
          sproutCommunity(people[i], people[i].angle, 1);
    }
    measureFromCafe(community);
  }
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
      p.circle(cafe.x, cafe.y, CAFE_SIZE);
    }

    //just to see them rn
    function drawPeople(t) {
      for (let i = 0; i < people.length; i++){
        const person = people[i];

        // the line starts at (FIRST_LINE + (i * GAP)) and takes LINE_TIME to grow
        const arrive = FIRST_LINE + i * GAP + LINE_TIME;
        const progress = p.constrain((t - arrive) / PERSON_FADE, 0, 1);
        const alpha = progress * 255;

        //the person circle
        p.noStroke();
        p.fill(139, 0, 0, alpha);
        p.circle(person.drawX, person.drawY, PERSON_SIZE);

        //the name centered
        if (!growCommunity === true) {
          p.fill(17, 17, 17, alpha);
          p.textSize(24);
          p.textAlign(p.CENTER, p.TOP);
          p.text(person.name, person.drawX, person.drawY + PERSON_SIZE / 2 + 8);
        }

      }



    }
    function drawLines(t) {
      for (let i = 0; i < people.length; i++){
        const person = people[i];
        const start = findPerson(person.from);

        const lineStart = FIRST_LINE + i * GAP;
        const progress = p.constrain((t - lineStart) / LINE_TIME, 0, 1);

        if (progress > 0) {
          const endX = p.lerp(start.drawX, person.drawX, progress);
          const endY = p.lerp(start.drawY, person.drawY, progress);

          p.stroke('#111');
          p.strokeWeight(3);
          p.line(start.drawX, start.drawY, endX, endY);
        }
      }
    }
    function drawCommunity(frameT) {
      for (let i = 0; i < community.length; i++) {
              const node = community[i];
              const progress = p.constrain((frameT - node.start) / 1.5, 0, 1);

              if (progress > 0) {
                const endX = p.lerp(node.from.drawX, node.drawX, progress);
                const endY = p.lerp(node.from.drawY, node.drawY, progress);

                p.stroke(17, 17, 17, 90);
                p.strokeWeight(2);
                p.line(node.from.drawX, node.from.drawY, endX, endY);
              }

              if (progress === 1) {
                p.noStroke();
                p.fill(139, 0, 0, 90);
                p.circle(node.drawX, node.drawY, 12);
              }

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
      // const t = (p.millis() - startTime) / 1000 + skip;
      // seconds since this frame appeared
      const frameT = (p.millis() - startTime) / 1000;

      // seconds in the network's story (later frames start further along)
      const t = frameT + skip;

      // p.background('#f9f9f9');
      p.clear();
      //how many times is the window wider/higher than the world
      const s = Math.min(p.width / WORLD_W, p.height / WORLD_H);
      p.push();
      //centering
      p.translate((p.width - WORLD_W * s) / 2, (p.height - WORLD_H * s) / 2);
      p.scale(s);

      //outline to see the canvas for now, delete l8r
      // p.noFill();
      // p.stroke('red');
      // p.strokeWeight(4);
      // p.rect(0, 0, WORLD_W, WORLD_H);

      //guiding lines, delete l8r
      // p.stroke('blue');
      // p.strokeWeight(4);
      // p.line(0, 720, WORLD_W, 720);

      //work out where everyone is right now, before drawing anything
      updatePositions(t);

      if (growCommunity === true) {
             drawCommunity(frameT);
           }
      drawLines(t);
      drawCafe(t);
      drawPeople(t);

      p.pop();

    }

    function updatePositions(t) {
      //network spin starts when the last person has appeared
      const lastArrive = FIRST_LINE + (people.length - 1) * GAP + LINE_TIME + PERSON_FADE;

      let spin = 0;
      if (t > lastArrive) {
        spin = (t - lastArrive) * SPIN_SPEED;
      }

      cafe.drawX = cafe.x;
      cafe.drawY = cafe.y;

      // for (let i = 0; i < people.length; i++){
      //   const person = people[i];

      //   const radians = (person.angle + spin) * Math.PI / 180;

      //   person.drawX = cafe.x + Math.cos(radians) * person.distance;
      //   person.drawY = cafe.y + Math.sin(radians) * person.distance;
      // }
      spinAroundCafe(people, spin);
      spinAroundCafe(community, spin);

    }

    function spinAroundCafe(list, spin) {
      for (let i = 0; i < list.length; i++){
             const item = list[i];
             const radians = (item.angle + spin) * Math.PI / 180;

             item.drawX = cafe.x + Math.cos(radians) * item.distance;
             item.drawY = cafe.y + Math.sin(radians) * item.distance;
           }
    }

  }
  new p5(sketch);
}
