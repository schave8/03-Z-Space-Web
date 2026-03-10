const modeBtn = document.querySelector('#modeBtn');
const ring = document.querySelector("#ring");
const ringWrap = document.querySelector("#ringWrap");
const panels = document.querySelectorAll(".panel");
const clickSound = new Audio("./Sound/pop.mp3");
clickSound.preload = "auto"; 

let Dark=false;
let rotation = -18; // starting angle so it feels like the reference
let isDragging = false;
let startX = 0;
let lastX = 0;
let velocity = 0;
let dragMoved = 0;
let animationRunning = false;


modeBtn.addEventListener("click", () => {

  document.body.classList.toggle("dark");

  if(document.body.classList.contains("dark")){
    modeBtn.textContent = "Light Mode";
  } else {
    modeBtn.textContent = "Dark Mode";
  }

});

// -----------

// document.querySelectorAll(".panel").forEach(img => {
//     img.onclick = () => window.open(img.dataset.link, "_blank");
// });

// const world = document.getElementById("world");
// let dragging = false;
// let lastX = 0, lastY = 0;
// let rx = -10, ry = 20;

// world.style.setProperty("--rx", rx + "deg");
// world.style.setProperty("--ry", ry + "deg");

// window.onmousedown = (e) => {dragging = true; lastX = e.clientX; lastY = e.clientY;};
// window.onmouseup = () => {dragging = false};

// window.onmousemove = (e) => {
//     if (!dragging) return;
//     const dx = e.clientX - lastX;
//     const dy = e.clientY - lastY;
//     lastX = e.clientX; lastY = e.clientY;

//     ry += dx * 0.3;
//     rx -= dy * 0.3;
    
//     world.style.setProperty("--rx", rx + "deg");
//      world.style.setProperty("--ry", ry + "deg");
// }

// ---------

// click each image
// click each image
panels.forEach(panel => {
  panel.addEventListener("click", async () => {
    if (Math.abs(dragMoved) > 6) return;

    try {
      clickSound.pause();
      clickSound.currentTime = 0;
      clickSound.volume = 0.4;
      await clickSound.play();
    } catch (err) {
      console.log("Sound did not play:", err);
    }

    setTimeout(() => {
      window.location.href = panel.dataset.link;
    }, 180);
  });
});

// place images in ring
function placePanels() {
  const total = panels.length;
  const size = ringWrap.offsetWidth;
  const center = size / 2;
  const radius = size * 0.40;

  panels.forEach((panel, i) => {
    const angle = (i / total) * 360 - 90;
    const rad = angle * (Math.PI / 180);

    const x = center + radius * Math.cos(rad);
    const y = center + radius * Math.sin(rad);

    panel.style.left = `${x}px`;
    panel.style.top = `${y}px`;

    // upright:
    // panel.style.transform = `translate(-50%, -50%)`;

    // follows ring:
    panel.style.setProperty("--panel-rotate", `${angle + 90}deg`);
  });

  updateRingRotation();
}

function updateRingRotation() {
  ring.style.transform = `rotate(${rotation}deg)`;
}

placePanels();
window.addEventListener("resize", placePanels);

// smooth momentum animation
function animateSpin() {
  if (isDragging) {
    animationRunning = false;
    return;
  }

  rotation += velocity;
  velocity *= 0.95; // friction, lower = stops faster

  if (Math.abs(velocity) < 0.02) {
    velocity = 0;
    animationRunning = false;
    updateRingRotation();
    return;
  }

  updateRingRotation();
  requestAnimationFrame(animateSpin);
}

function startMomentum() {
  if (!animationRunning) {
    animationRunning = true;
    requestAnimationFrame(animateSpin);
  }
}

// drag helpers
function startDrag(clientX) {
  isDragging = true;
  dragMoved = 0;
  startX = clientX;
  lastX = clientX;
  velocity = 0;
  ring.classList.add("dragging");
}

function moveDrag(clientX) {
  if (!isDragging) return;

  const dx = clientX - lastX;
  dragMoved += Math.abs(dx);
  lastX = clientX;

  rotation += dx * 0.28;   // drag sensitivity
  velocity = dx * 0.15;    // throw strength after release

  updateRingRotation();
}

function endDrag() {
  if (!isDragging) return;
  isDragging = false;
  ring.classList.remove("dragging");
  startMomentum();
}

// mouse
ring.addEventListener("mousedown", (e) => {
  e.preventDefault();
  startDrag(e.clientX);
});

window.addEventListener("mousemove", (e) => {
  moveDrag(e.clientX);
});

window.addEventListener("mouseup", endDrag);

// touch
ring.addEventListener("touchstart", (e) => {
  startDrag(e.touches[0].clientX);
}, { passive: true });

window.addEventListener("touchmove", (e) => {
  moveDrag(e.touches[0].clientX);
}, { passive: true });

window.addEventListener("touchend", endDrag);

