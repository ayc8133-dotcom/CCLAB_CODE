// weather data
var httpW = "https://api.openweathermap.org/data/2.5/weather?q=";
var httpG = "https://api.openweathermap.org/geo/1.0/direct?q=";

// air pollution
var httpAP = "https://api.openweathermap.org/data/2.5/air_pollution?";
var latitude;
var longitude;
var aqi;
var pm25;

// particles
var targetParticles = 150;
var initialParticles = 150;
var particleChangeSpeed = 2;

var city;
var connect = "&appid=";
var apiKey = "fedac442416cac01baa40f8d36e9dd65";
var unit = "&units=metric";

var url;
var weather;
var rainfall = 0;
var temp;

let windSpeed = 0;
let windDirection = 0;

let windX = 0;
let windY = 0;

let windSound;
let rainSound;

// flower and particle variables
let particles = [];
let seeds = [];
let flowerRemovedParticles = 0;

function setup() {
  createCanvas(1000, 600);

  describe("An interactive environment with floating pollution particles and growing sunflowers.");

  // input text box
  cityInput = createInput("location");
  cityInput.position(width/2 + 180, 750);

  submitButton = createButton("Submit");
  submitButton.position(width/2 + 330, 750);
  submitButton.mousePressed(submitCity);

  // create initial pollution particles
  for (let i = 0; i < initialParticles; i++) {
    particles.push(
      new Particle(random(width), random(height), random(3, 20))
    );
  }

  updateWind();
}

function draw() {
  drawSkyGradient();

  // growing seeds
  for (let i = 0; i < seeds.length; i++) {
    let s = seeds[i];

    s.grow();
    s.display();

    // remove particles when the sunflower blooms
    if (s.bloomed && !s.particleRemoved) {
      let removed = Math.min(5, particles.length);

      particles.splice(0, removed);
      flowerRemovedParticles += removed;

      s.particleRemoved = true;
    }
  }

  // adjusted particle target
  let adjustedTarget = Math.max(
    0,
    targetParticles - flowerRemovedParticles
  );

  // adjust particle quantity
  if (particles.length < adjustedTarget) {

    for (let i = 0; i < particleChangeSpeed; i++) {
      if (particles.length < adjustedTarget) {
        particles.push(
          new Particle(random(width), random(height), random(3,20))
        );
      }
    }

  } else if (particles.length > adjustedTarget) {

    for (let i = 0; i < particleChangeSpeed; i++) {
      if (particles.length > adjustedTarget) {
        particles.pop();
      }
    }
  }

  // floating particles
  for (let i = 0; i < particles.length; i++) {
    let p = particles[i];

    p.move();
    p.display();
    p.reappear();
  }

  // display information
  fill(21, 61, 17)
  rect(0,0,250,150)
  
  fill(123, 221, 135);
  noStroke();
  textSize(16);

  text("Wind Speed: " + windSpeed + " m/s", 20, 25);
  text("Rainfall: " + rainfall + " mm/h", 20, 50);
  text("Temperature: " + temp + "°C", 20, 75);
  text("Air Quality Index: " + aqi, 20, 100);
  text("Pollution Particles: " + particles.length, 20, 125);
}

// wind speed and direction
function updateWind() {
  let angle = radians(windDirection + 180);
  let strength = windSpeed * 0.25;

  windX = sin(angle) * strength;
  windY = -cos(angle) * strength;
}

// particle class
class Particle {
  constructor(x, y, rad) {
    this.x = x;
    this.y = y;
    this.xSpd = random(-0.2, 0.2);
    this.ySpd = random(-0.2, 0.2);
    this.rad = rad;
  }

  display() {
    push();
    noStroke();
    fill(21, 21, 46, 180);
    circle(this.x, this.y, this.rad * 2);
    pop();
  }

  move() {
    this.x += this.xSpd + windX;
    this.y += this.ySpd + windY;
  }

  reappear() {
    if (this.x < 0) {
      this.x = width;
    } else if (this.x > width) {
      this.x = 0;
    }

    if (this.y < 0) {
      this.y = height;
    } else if (this.y > height) {
      this.y = 0;
    }
  }
}

// seed class
class Seed {
  constructor(x, y, rad) {
    this.x = x;
    this.y = y;
// growth parameters
    this.growth = 0;
    this.growthSpeed = 0.005;
// stem height and flower size
    this.stemHeight = random(35, 55);
    this.flowerSize = random(15, 25);
// bloom state
    this.bloomed = false;
    this.particleRemoved = false;
// sway effect
    this.swayOffset = random(TWO_PI);
  }

  grow() {

  // adjust growth speed based on rainfall
  let rainEffect = map(rainfall, 0, 2, 0.5, 2);
  rainEffect = constrain(rainEffect, 0.5, 2);

  let currentGrowthSpeed = this.growthSpeed * rainEffect;

  this.growth += currentGrowthSpeed;
  this.growth = constrain(this.growth, 0, 1);

  // bloom
  if (this.growth >= 0.65 && !this.bloomed) {
    this.bloomed = true;
  }
}

  display() {
    push();
    translate(this.x, this.y);
    noStroke();
    
    let sway = sin(frameCount * 0.04 + this.swayOffset)
           * windSpeed * 0.02;
    
    // stage 1: seed
    if (this.growth < 0.25) {
      fill(36, 30, 30);
      ellipse(0, 0, 20, 10);
    }

    // stage 2: growing stem
    else if (this.growth < 0.65) {
      let stemHeight = map(
        this.growth, 0.25, 0.65, 0, this.stemHeight
      );

      // stem
      stroke(50, 130, 60);
      strokeWeight(3);
      line(0, 0, 0, -stemHeight);

      // leaves
      noStroke();
      fill(70, 160, 80);
      ellipse(-6, -stemHeight * 0.5, 13, 6);
      ellipse(6, -stemHeight * 0.75, 13, 6);
    }

    // stage 3: blooming sunflower
    else {
      let flowerSize = map(
        this.growth, 0.65, 1, 5, this.flowerSize
      );

      push();
      rotate(sway);

      // stem
      stroke(50, 130, 60);
      strokeWeight(3);
      line(0, 0, 0, -this.stemHeight);

      // leaves
      noStroke();
      fill(70, 160, 80);
      ellipse(-7, -18, 15, 7);
      ellipse(7, -27, 15, 7);

      // flower petals
      push();
      translate(0, -this.stemHeight);
      rotate(sway);
      fill(255, 190, 30);

      for (let i = 0; i < 8; i++) {
        ellipse(0,-flowerSize * 0.65,flowerSize * 0.5,flowerSize);
        rotate(PI / 4);
      }

      // flower centre
      fill(100, 65, 30);
      circle(0, 0, flowerSize * 0.75);

      pop();

      pop()
    }

    pop();
  }
}

// plant seeds
function mousePressed() {
  
  let insideCanvas =
  mouseX >= 0 && mouseX <= width &&
  mouseY >= 0 && mouseY <= height;

  let clickedDisplay =
  mouseX >= 0 && mouseX <= 250 &&
  mouseY >= 0 && mouseY <= 200;

  let minDistance = 40;
  let tooClose = false;

  for (let i = 0; i < seeds.length; i++) {
    let d = dist(mouseX, mouseY, seeds[i].x, seeds[i].y);

    if (d < minDistance) {
      tooClose = true;
    }
  }
    
  if (insideCanvas && !clickedDisplay && !tooClose) {
    seeds.push(
      new Seed(mouseX, mouseY, 10)
    );
  }
}

// map temperature to gragient colour
function drawSkyGradient() {

  let skyColor;

  if (temp <= 0) {
    skyColor = color(38, 227, 237);       // cool blue
  } else if (
    temp <= 10) {
    skyColor = color(111, 40, 166);      // cold violet
  } else if (
    temp <= 20) {
    skyColor = color(207, 66, 125);     // light pink
  } else if (
    temp <= 30) {
    skyColor = color(235, 106, 47);     // warm orange
  } else {
    skyColor = color(245, 32, 32);       // hot red
  }

  for (let y = 0; y < height; y++) {
    let inter = map(y, 0, height, 0, 1);

    let c = lerpColor(
      skyColor,
      color(220, 220, 220),
      inter
    );

    stroke(c);
    line(0, y, width, y);
  }
}

// load sound files
function preload() {
  windSound = loadSound("assets/wind.mp3");
  rainSound = loadSound("assets/rain.mp3");
}

// start ambient sound
function startAmbientSound() {
  userStartAudio();

  if (windSound && windSound.isLoaded() && !windSound.isPlaying()) {
    windSound.loop();
  }

  if (rainSound && rainSound.isLoaded() && !rainSound.isPlaying()) {
    rainSound.loop();
  }

  updateAmbientSound();
}

// update ambient sound
function updateAmbientSound() {

  let windVolume = map(windSpeed, 0, 15, 0, 0.6);
  windVolume = constrain(windVolume, 0, 0.6);

  let rainVolume = map(rainfall, 0, 5, 0, 0.6);
  rainVolume = constrain(rainVolume, 0, 0.6);

  windSound.setVolume(windVolume, 0.5);
  rainSound.setVolume(rainVolume, 0.5);
}

// submit city name
function submitCity() {
  // startAmbientSound();
  queryWeather();
  queryGeocoding();
}

// retrieve weather data
function drawData(data) {
  console.log(data);
  weather = data;
  windSpeed = data.wind.speed;
  windDirection = data.wind.deg;
  temp = data.main.temp;
  updateWind();
  // updateAmbientSound();
  
// retrieve rainfall data
  rainfall = 0;

  if (data.rain && data.rain["1h"]) {
    rainfall = data.rain["1h"];
  }
  console.log("Rainfall:", rainfall);
}

// request weather data
function queryWeather() {
  city = cityInput.value().trim();
  url = httpW + city + connect + apiKey + unit;
  loadJSON(url, drawData);
}

// request city coordinates
function queryGeocoding() {
  city = cityInput.value().trim();
  url2 = httpG + city + "&limit=1" + connect + apiKey;
  loadJSON(url2, getCoordinates);
}

// retrieve coordinates
function getCoordinates(data) {

  if (!data || data.length === 0) {
    console.log("City not found");
    return;
  }

  latitude = data[0].lat;
  longitude = data[0].lon;

  console.log("Latitude:", latitude);
  console.log("Longitude:", longitude);

  queryAirPollution();
}

// request air pollution data
function queryAirPollution() {
  url3 = httpAP + "lat=" + latitude +"&lon=" + longitude +
  connect + apiKey;
  console.log("Air Pollution URL:", url3);
  loadJSON(url3, drawPollutionData);
}

// retrieve and process air pollution data
function drawPollutionData(data) {

  if (!data || !data.list || data.list.length === 0) {
    console.log("No air pollution data received.");
    return;
  }

  aqi = data.list[0].main.aqi;
  pm25 = data.list[0].components.pm2_5;

  // map PM2.5 to the target particle count
  if (pm25 <= 10) {
    targetParticles = 150;
  } else if (
    pm25 <= 25) {
    targetParticles = 250;
  } else if (
    pm25 <= 50) {
    targetParticles = 350;
  } else if (
    pm25 <= 150) {
    targetParticles = 450;
  } else {
    targetParticles = 550;
  }

  // display API data in the console
  console.log("City:", city);
  console.log("AQI:", aqi);
  console.log("PM2.5:", pm25);
  console.log("Target particles:", targetParticles);
}