const intro = document.querySelector("#intro");
const compass = document.querySelector("#compass");
const light = document.querySelector("#light");
const portfolio = document.querySelector("#portfolio");
const canvas = document.querySelector("#starfield");

const ctx = canvas.getContext("2d");

let stars = [];
let animationFrame;
let width;
let height;
let ratio;
let started = false;


/* STARFIELD */

function createStars() {
  width = window.innerWidth;
  height = window.innerHeight;
  ratio = Math.min(window.devicePixelRatio || 1, 2);

  canvas.width = width * ratio;
  canvas.height = height * ratio;
  canvas.style.width = `${width}px`;
  canvas.style.height = `${height}px`;

  ctx.setTransform(ratio, 0, 0, ratio, 0, 0);

  const amount = Math.floor((width * height) / 1050);

  stars = Array.from({ length: amount }, () => ({
    x: Math.random() * width,
    y: Math.random() * height,
    radius: Math.random() * 0.5 + 0.15,
    opacity: Math.random() * 0.55 + 0.25,
    speed: Math.random() * 0.012 + 0.002,
    twinkle: Math.random() * 0.0012 + 0.0003,
    offset: Math.random() * Math.PI * 2,
    bright: Math.random() < 0.012,
    warm: Math.random() < 0.12
  }));
}

function drawBrightStar(star, colour) {
  const length = 4;

  ctx.save();
  ctx.translate(star.x, star.y);
  ctx.strokeStyle = colour;
  ctx.lineWidth = 0.45;
  ctx.shadowBlur = 3;
  ctx.shadowColor = colour;

  ctx.beginPath();
  ctx.moveTo(0, -length);
  ctx.lineTo(0, length);
  ctx.moveTo(-length, 0);
  ctx.lineTo(length, 0);
  ctx.stroke();

  ctx.restore();
}

function drawStars(time) {
  ctx.clearRect(0, 0, width, height);

  stars.forEach(star => {
    const pulse =
      Math.sin(time * star.twinkle + star.offset) * 0.16;

    const opacity = Math.max(
      0.12,
      Math.min(1, star.opacity + pulse)
    );

    const colour = star.warm
      ? `rgba(255, 222, 159, ${opacity})`
      : `rgba(235, 244, 255, ${opacity})`;

    ctx.beginPath();
    ctx.fillStyle = colour;
    ctx.arc(star.x, star.y, star.radius, 0, Math.PI * 2);
    ctx.fill();

    if (star.bright) {
      drawBrightStar(star, colour);
    }

    star.x -= star.speed;

    if (star.x < -5) {
      star.x = width + 5;
      star.y = Math.random() * height;
    }
  });

  animationFrame = requestAnimationFrame(drawStars);
}


/* COMPASS SEQUENCE */

compass.addEventListener("click", () => {
  if (started) return;

  started = true;
  compass.disabled = true;

  // The miniature compass spins and zooms forward
  compass.classList.add("lid-opening");

  // Reveal the large celestial compass
  setTimeout(() => {
    intro.classList.add("compass-opened");
    light.classList.add("expand");
  }, 1500);

  // Finish transition and reveal portfolio
  setTimeout(() => {
    intro.classList.add("hide");
    light.classList.add("finished");
    portfolio.classList.add("visible");
    document.body.style.overflow = "auto";
  }, 5100);
});


/* RESIZE */

window.addEventListener("resize", () => {
  cancelAnimationFrame(animationFrame);
  createStars();
  animationFrame = requestAnimationFrame(drawStars);
});


/* START */

createStars();
animationFrame = requestAnimationFrame(drawStars);