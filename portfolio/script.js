const intro = document.querySelector("#intro");
const compass = document.querySelector("#compass");
const light = document.querySelector("#light");
const portfolio = document.querySelector("#portfolio");

const starfield = document.querySelector("#starfield");
const starContext = starfield?.getContext("2d");

const environmentCanvas = document.querySelector("#environmentFX");
const environmentContext = environmentCanvas?.getContext("2d");

const backgroundMusic = document.querySelector("#backgroundMusic");

let stars = [];
let starAnimationFrame;
let environmentAnimationFrame;

let started = false;

let width;
let height;
let ratio;

let environmentWidth;
let environmentHeight;
let environmentRatio;

const waterMarks = [];
const willowStrands = [];


/* =========================================================
   BACKGROUND MUSIC
   ========================================================= */

if (backgroundMusic) {
    backgroundMusic.volume = 0.28;
}

/* =========================================================
   GAME MENU
   ========================================================= */

const gameMenu = document.querySelector(".game-menu");
const menuToggle = document.querySelector(".menu-toggle");

if (gameMenu && menuToggle) {
    menuToggle.addEventListener("click", () => {
        const isOpen = gameMenu.classList.toggle("open");

        menuToggle.setAttribute(
            "aria-expanded",
            String(isOpen)
        );
    });

    document.addEventListener("click", (event) => {
        if (!gameMenu.contains(event.target)) {
            gameMenu.classList.remove("open");
            menuToggle.setAttribute("aria-expanded", "false");
        }
    });
}


/* =========================================================
   STARFIELD
   ========================================================= */

function createStars() {
    if (!starfield || !starContext) return;

    width = window.innerWidth;
    height = window.innerHeight;
    ratio = Math.min(window.devicePixelRatio || 1, 2);

    starfield.width = width * ratio;
    starfield.height = height * ratio;

    starfield.style.width = `${width}px`;
    starfield.style.height = `${height}px`;

    starContext.setTransform(ratio, 0, 0, ratio, 0, 0);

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
    if (!starContext) return;

    const length = 4;

    starContext.save();

    starContext.translate(star.x, star.y);
    starContext.strokeStyle = colour;
    starContext.lineWidth = 0.45;
    starContext.shadowBlur = 3;
    starContext.shadowColor = colour;

    starContext.beginPath();
    starContext.moveTo(0, -length);
    starContext.lineTo(0, length);
    starContext.moveTo(-length, 0);
    starContext.lineTo(length, 0);
    starContext.stroke();

    starContext.restore();
}

function drawStars(time) {
    if (!starContext) return;

    starContext.clearRect(0, 0, width, height);

    stars.forEach((star) => {
        const pulse =
            Math.sin(time * star.twinkle + star.offset) * 0.16;

        const opacity = Math.max(
            0.12,
            Math.min(1, star.opacity + pulse)
        );

        const colour = star.warm
            ? `rgba(255, 222, 159, ${opacity})`
            : `rgba(235, 244, 255, ${opacity})`;

        starContext.beginPath();
        starContext.fillStyle = colour;

        starContext.arc(
            star.x,
            star.y,
            star.radius,
            0,
            Math.PI * 2
        );

        starContext.fill();

        if (star.bright) {
            drawBrightStar(star, colour);
        }

        star.x -= star.speed;

        if (star.x < -5) {
            star.x = width + 5;
            star.y = Math.random() * height;
        }
    });

    starAnimationFrame = requestAnimationFrame(drawStars);
}


/* =========================================================
   ENVIRONMENT CANVAS
   ========================================================= */

function setupEnvironmentCanvas() {
    if (!environmentCanvas || !environmentContext) return;

    environmentWidth = window.innerWidth;
    environmentHeight = window.innerHeight;
    environmentRatio = Math.min(window.devicePixelRatio || 1, 2);

    environmentCanvas.width =
        environmentWidth * environmentRatio;

    environmentCanvas.height =
        environmentHeight * environmentRatio;

    environmentCanvas.style.width =
        `${environmentWidth}px`;

    environmentCanvas.style.height =
        `${environmentHeight}px`;

    environmentContext.setTransform(
        environmentRatio,
        0,
        0,
        environmentRatio,
        0,
        0
    );

    createWaterMarks();
    createWillowStrands();
}


/* =========================================================
   WATER ANIMATION
   ========================================================= */

function createWaterMarks() {
    waterMarks.length = 0;

    for (let i = 0; i < 95; i++) {
        waterMarks.push({
            x: 56 + Math.random() * 35,
            y: 50 + Math.random() * 12,
            width: 8 + Math.random() * 26,
            speed: 0.012 + Math.random() * 0.025,
            phase: Math.random() * Math.PI * 2,
            alpha: 0.16 + Math.random() * 0.22,
            colour: Math.random() > 0.5
                ? "235, 247, 216"
                : "161, 211, 194"
        });
    }
}

function drawPixelWater(time) {
    if (!environmentContext) return;

    environmentContext.save();

    /*
      Water animation is clipped to the lake area
      above the wooden fence.
    */
    environmentContext.beginPath();

    environmentContext.moveTo(
        environmentWidth * 0.56,
        environmentHeight * 0.54
    );

    environmentContext.lineTo(
        environmentWidth * 0.76,
        environmentHeight * 0.49
    );

    environmentContext.lineTo(
        environmentWidth * 0.91,
        environmentHeight * 0.61
    );

    environmentContext.lineTo(
        environmentWidth * 0.91,
        environmentHeight * 0.65
    );

    environmentContext.lineTo(
        environmentWidth * 0.78,
        environmentHeight * 0.64
    );

    environmentContext.lineTo(
        environmentWidth * 0.66,
        environmentHeight * 0.61
    );

    environmentContext.lineTo(
        environmentWidth * 0.56,
        environmentHeight * 0.58
    );

    environmentContext.closePath();
    environmentContext.clip();

    waterMarks.forEach((mark) => {
        const waveMovement =
            Math.sin(time * mark.speed + mark.phase) * 7;

        mark.x += mark.speed * 0.18;

        if (mark.x > 91) {
            mark.x = 56;
        }

        const x =
            (mark.x / 100) * environmentWidth +
            waveMovement;

        const y =
            (mark.y / 100) * environmentHeight;

        environmentContext.fillStyle =
            `rgba(${mark.colour}, ${mark.alpha})`;

        environmentContext.fillRect(
            Math.round(x),
            Math.round(y),
            Math.round(mark.width),
            3
        );

        environmentContext.fillRect(
            Math.round(x + mark.width * 0.35),
            Math.round(y + 6),
            Math.round(mark.width * 0.5),
            2
        );
    });

    environmentContext.restore();
}


/* =========================================================
   WILLOW ANIMATION
   ========================================================= */

function createWillowStrands() {
    willowStrands.length = 0;

    for (let i = 0; i < 65; i++) {
        willowStrands.push({
            x: 50 + Math.random() * 20,
            y: 3 + Math.random() * 8,
            length: 18 + Math.random() * 30,
            sway: 2 + Math.random() * 4,
            speed: 0.0007 + Math.random() * 0.0012,
            phase: Math.random() * Math.PI * 2,
            alpha: 0.16 + Math.random() * 0.18
        });
    }
}

function drawWillowStrands(time) {
    if (!environmentContext) return;

    environmentContext.save();

    /*
      Willow is restricted to the upper window area.
    */
    environmentContext.beginPath();

    environmentContext.rect(
        environmentWidth * 0.49,
        environmentHeight * 0.04,
        environmentWidth * 0.25,
        environmentHeight * 0.62
    );

    environmentContext.clip();

    willowStrands.forEach((strand) => {
        const breeze =
            Math.sin(time * strand.speed + strand.phase) *
            strand.sway;

        const secondaryBreeze =
            Math.sin(time * 0.0013 + strand.phase) * 5;

        const startX =
            (strand.x / 100) * environmentWidth;

        const startY =
            (strand.y / 100) * environmentHeight;

        const endX =
            startX +
            breeze * 14 +
            secondaryBreeze;

        const endY =
            startY +
            (strand.length / 100) * environmentHeight;

        const middleX =
            startX +
            breeze * 8 +
            Math.sin(time * 0.001 + strand.phase) * 4;

        const middleY =
            startY +
            (endY - startY) * 0.48;

        // Willow stem
        environmentContext.beginPath();

        environmentContext.moveTo(
            Math.round(startX),
            Math.round(startY)
        );

        environmentContext.quadraticCurveTo(
            Math.round(middleX),
            Math.round(middleY),
            Math.round(endX),
            Math.round(endY)
        );

        environmentContext.strokeStyle =
            `rgba(126, 157, 69, ${strand.alpha})`;

        environmentContext.lineWidth = 2.5;
        environmentContext.stroke();

        // Willow leaves
        for (let i = 1; i < 9; i++) {
            const progress = i / 9;

            const leafX =
                startX +
                (endX - startX) * progress +
                Math.sin(time * 0.001 + strand.phase + i) * 4;

            const leafY =
                startY +
                (endY - startY) * progress;

            const leafAngle =
                Math.sin(time * 0.001 + strand.phase + i) * 0.4;

            environmentContext.save();

            environmentContext.translate(
                Math.round(leafX),
                Math.round(leafY)
            );

            environmentContext.rotate(leafAngle);

            environmentContext.fillStyle =
                i % 2 === 0
                    ? `rgba(177, 202, 100, ${strand.alpha * 1.5})`
                    : `rgba(125, 166, 70, ${strand.alpha * 1.35})`;

            environmentContext.fillRect(-6, -1, 6, 3);
            environmentContext.fillRect(1, 1, 6, 3);

            environmentContext.restore();
        }
    });

    environmentContext.restore();
}


/* =========================================================
   ENVIRONMENT ANIMATION LOOP
   ========================================================= */

function animateEnvironment(time) {
    if (!environmentContext) return;

    environmentContext.clearRect(
        0,
        0,
        environmentWidth,
        environmentHeight
    );

    drawPixelWater(time);
    drawWillowStrands(time);

    environmentAnimationFrame =
        requestAnimationFrame(animateEnvironment);
}


/* =========================================================
   COMPASS SEQUENCE
   ========================================================= */

if (compass) {
    compass.addEventListener("click", () => {
        if (started) return;

        started = true;
        compass.disabled = true;

        // Start music after the user's click
        if (backgroundMusic) {
            backgroundMusic.volume = 0.28;

            backgroundMusic.play().catch((error) => {
                console.warn("Music could not play:", error);
            });
        }

        // Hide the instruction
        const instruction =
            document.querySelector(".instruction");

        if (instruction) {
            instruction.style.opacity = "0";
            instruction.style.visibility = "hidden";
            instruction.style.pointerEvents = "none";
        }

        // Start the compass animation
        compass.classList.add("lid-opening");

        // Start the light transition
        setTimeout(() => {
            intro?.classList.add("compass-opened");
            light?.classList.add("expand");
        }, 1500);

        // Finish transition, then open the study room
        setTimeout(() => {
            light?.classList.add("finished");

            window.location.href = "./study.html";
        }, 5100);
    });
}

/* =========================================================
   RESIZE
   ========================================================= */

window.addEventListener("resize", () => {
    cancelAnimationFrame(starAnimationFrame);
    cancelAnimationFrame(environmentAnimationFrame);

    createStars();
    setupEnvironmentCanvas();

    starAnimationFrame =
        requestAnimationFrame(drawStars);

    environmentAnimationFrame =
        requestAnimationFrame(animateEnvironment);
});


/* =========================================================
   START
   ========================================================= */

createStars();
setupEnvironmentCanvas();

starAnimationFrame =
    requestAnimationFrame(drawStars);

environmentAnimationFrame =
    requestAnimationFrame(animateEnvironment);

/* =========================================================
   RESET COMPASS WHEN RETURNING TO LANDING PAGE
   ========================================================= */

window.addEventListener("pageshow", () => {
  if (!intro || !compass) return;

  intro.classList.remove("compass-opened", "hide");
  compass.classList.remove("lid-opening");

  if (light) {
    light.classList.remove("expand", "finished");
  }

  const instruction =
    document.querySelector(".instruction");

  if (instruction) {
    instruction.style.opacity = "1";
    instruction.style.visibility = "visible";
    instruction.style.pointerEvents = "auto";
  }

  compass.disabled = false;
  started = false;
  document.body.style.overflow = "hidden";
});

const contactOrb = document.getElementById("contactOrb");
const contactPopup = document.getElementById("contactPopup");
const closeContact = document.getElementById("closeContact");

contactOrb?.addEventListener("click", () => {
    contactPopup.classList.add("open");
    contactPopup.setAttribute("aria-hidden", "false");
});

closeContact?.addEventListener("click", () => {
    contactPopup.classList.remove("open");
    contactPopup.setAttribute("aria-hidden", "true");
});

document.querySelectorAll(".achievement-orb").forEach((orb) => {
    orb.addEventListener("click", () => {
        const popupId = orb.dataset.popup;
        const popup = document.getElementById(popupId);

        popup?.classList.add("open");
        popup?.setAttribute("aria-hidden", "false");
    });
});

document.querySelectorAll(".close-popup").forEach((button) => {
    button.addEventListener("click", () => {
        const popup = button.closest(".achievement-popup");

        popup?.classList.remove("open");
        popup?.setAttribute("aria-hidden", "true");
    });
});
