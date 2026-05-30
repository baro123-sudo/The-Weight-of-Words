let words = [];
let inputText = "";
let shakeAmount = 0;

let heavyWords = [
  // Emotions
  "death","grief","loss","pain","fear",
  "hate","broken","silence","dark","void",
  "hollow","empty","cold","alone","war",
  "rage","shame","guilt","regret","despair",
  "numb","trapped","worthless","forgotten","tired",
  "ugly","weak","failed","hopeless","abandoned",
  
  // Concepts
  "violence","poverty","hunger","trauma","abuse",
  "collapse","destroy","corrupt","decay","suffer",
  "prison","disease","disaster","toxic","crisis"
];

let lightWords = [
  // Emotions
  "love","hope","joy","dream","laugh",
  "soft","free","play","warm","peace",
  "light","float","bloom","gentle","rise",
  "bliss","grace","tender","serene","wonder",
  "glow","calm","pure","alive","sacred",
  "sweet","bright","kind","brave","heal",
  
  // Concepts
  "harmony","freedom","nature","create","inspire",
  "breathe","dance","sing","grow","imagine",
  "sunrise","wonder","magic","radiant","flourish"
];

function setup() {
  createCanvas(500, 500);
  textFont("Georgia");
}

function draw() {
  background(10, 10, 20, 40);
  
  drawVignette();
  
  if (shakeAmount > 0) {
    translate(random(-shakeAmount, shakeAmount),
              random(-shakeAmount, shakeAmount));
    shakeAmount *= 0.9;
  }
  
  for (let w of words) {
    w.update();
    w.show();
  }
  
  // Input box
  fill(20, 20, 35);
  noStroke();
  rect(0, height - 50, width, 50);
  
  stroke(80, 80, 120);
  strokeWeight(1);
  line(0, height - 50, width, height - 50);
  
  fill(200);
  noStroke();
  textSize(16);
  textAlign(LEFT);
  textFont("Georgia");
  text("→ " + inputText + "|", 20, height - 18);
  fill(80);
  textSize(11);
  textAlign(RIGHT);
  text("Enter to drop", width - 15, height - 18);
}

function drawVignette() {
  noFill();
  for (let i = 0; i < 80; i++) {
    let alpha = map(i, 0, 80, 60, 0);
    stroke(0, 0, 0, alpha);
    strokeWeight(2);
    rect(i, i, width - i*2, height - i*2);
  }
}

function keyPressed() {
  if (key === "Enter" && inputText.trim() !== "") {
    let x = random(120, width - 120);
    words.push(new Word(inputText.trim(), x));
    inputText = "";
  } else if (keyCode === BACKSPACE) {
    inputText = inputText.slice(0, -1);
  } else if (key.length === 1) {
    inputText += key;
  }
}

class Word {
  constructor(txt, x) {
    this.txt = txt;
    this.x = x;
    this.startX = x;
    this.sway = random(0.015, 0.03);
    this.swayAmount = random(15, 30);
    this.y = -20;
    this.weight = getWeight(txt);
    
    if (this.weight <= 2) {
      this.speed = random(0.3, 0.6);
    } else if (this.weight >= 8) {
      this.speed = random(4, 6);
    } else {
      this.speed = random(1.5, 2.5);
    }
    
    // Reversed — light = big, heavy = small
    this.size = map(this.weight, 1, 10, 38, 13);
    this.col = getColor(this.weight);
    this.landed = false;
    this.landY = height - 60;
    
    // More lanes = less overlap
    this.lane = floor(random(0, 8));
  }
  
  update() {
    if (!this.landed) {
      this.y += this.speed;
      
      // Feather sway for light words
      if (this.weight <= 2) {
        this.x = this.startX +
                 sin(frameCount * this.sway) * this.swayAmount;
      }
      
      // Stack within lanes
      for (let other of words) {
        if (other !== this && other.landed &&
            other.lane === this.lane) {
          if (abs(this.x - other.x) < 100 &&
              this.y >= other.landY - 25) {
            this.landed = true;
            this.landY = other.landY - this.size - 8;
            if (this.weight > other.weight) {
              other.landY += 6;
              if (this.weight >= 8) shakeAmount = 7;
            }
            return;
          }
        }
      }
      
      if (this.y >= height - 60) {
        this.landed = true;
        this.landY = height - 60;
        if (this.weight >= 8) shakeAmount = 10;
      }
    }
  }
  
  show() {
    // Glow effect
    if (this.weight >= 8) {
      drawingContext.shadowBlur = 15;
      drawingContext.shadowColor = "rgba(255, 100, 100, 0.8)";
    } else if (this.weight <= 2) {
      drawingContext.shadowBlur = 10;
      drawingContext.shadowColor = "rgba(150, 200, 255, 0.6)";
    } else {
      drawingContext.shadowBlur = 0;
    }
    
    fill(this.col);
    noStroke();
    textSize(this.size);
    textAlign(CENTER);
    textFont("Georgia");
    text(this.txt, this.x, this.landed ? this.landY : this.y);
    
    drawingContext.shadowBlur = 0;
  }
}

function getWeight(word) {
  word = word.toLowerCase().trim();
  if (heavyWords.includes(word)) return 10;
  if (lightWords.includes(word)) return 1;
  return 5;
}

function getColor(weight) {
  // Heavy = bright red with slight transparency
  if (weight >= 8) return color(255, 100, 100, 180);
  // Light = soft blue
  if (weight <= 2) return color(160, 210, 255);
  // Medium = white
  return color(210, 210, 210);
}