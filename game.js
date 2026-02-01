const canvas = document.getElementById("game");
const ctx = canvas.getContext("2d");

canvas.width = Math.min(420, window.innerWidth);
canvas.height = window.innerHeight

/* ===== GÖRSELLER ===== */
const birdImg = new Image();
birdImg.src = "resimler/bird.png";

/* ===== SES ===== */
const music = new Audio("sesler/music.mp3");
music.loop = true;
music.volume = 0.5;
music.play(); // 🔥 uygulama açılır açılmaz başlar

const deathSound = new Audio("sesler/death.mp3");
deathSound.volume = 0.7;

/* ===== KUŞ ===== */
let bird = {
  x: 90,
  y: 200,
  w: 46,
  h: 46,
  v: 0,
  frame: 0
};

const gravity = 0.28;
const jump = -6.2;

/* ===== BORULAR ===== */
let pipes = [];
const gap = 190;
let speed = 1.6;

/* ===== OYUN ===== */
let love = 0;
let playing = true;

/* ===== YILDIZLAR ===== */
let stars = [];
for (let i = 0; i < 90; i++) {
  stars.push({
    x: Math.random() * canvas.width,
    y: Math.random() * canvas.height,
    r: Math.random() * 1.5 + 0.5,
    a: Math.random() * 0.6 + 0.2,
    v: Math.random() * 0.25 + 0.05
  });
}

/* ===== KONTROL ===== */
document.addEventListener("click", flap);
heartBtn.onclick = flap;

musicBtn.onclick = () => {
  music.paused ? music.play() : music.pause();
};

/* ===== ZIPLA ===== */
function flap() {
  if (!playing) return;

  if (music.paused) music.play(); // 👈 SADECE BU SATIR EKLENDİ
  bird.v = jump;
  document.getElementById("start")?.remove();
}

/* ===== ARKA PLAN ===== */
function drawBackground() {
  const warmth = Math.min(love * 3, 35);

  const grad = ctx.createLinearGradient(0, 0, 0, canvas.height);
  grad.addColorStop(0, `hsl(${250 - warmth}, 45%, 16%)`);
  grad.addColorStop(1, `hsl(${280 - warmth}, 55%, 10%)`);

  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, canvas.width, canvas.height);
}

/* ===== YILDIZ ===== */
function drawStars() {
  stars.forEach(s => {
    s.y += s.v;
    if (s.y > canvas.height) s.y = 0;

    ctx.fillStyle = `rgba(255,220,240,${s.a})`;
    ctx.beginPath();
    ctx.arc(s.x, s.y, s.r, 0, Math.PI * 2);
    ctx.fill();
  });
}

/* ===== KUŞ ÇİZ ===== */
function drawBird() {
  bird.frame += 0.15;
  const flap = Math.sin(bird.frame) * 6;

  ctx.save();
  ctx.translate(bird.x + bird.w / 2, bird.y + bird.h / 2);
  ctx.rotate(bird.v * 0.03);
  ctx.drawImage(birdImg, -bird.w / 2, -bird.h / 2 + flap, bird.w, bird.h);
  ctx.restore();
}

/* ===== BORU (KALP) ===== */
function drawPipe(p) {
  ctx.fillStyle = `hsl(${330 + love * 4},70%,60%)`;

  for (let y = 0; y < p.top; y += 48)
    drawHeart(p.x + 34, y, 14);

  for (let y = p.top + gap; y < canvas.height; y += 48)
    drawHeart(p.x + 34, y, 14);
}

function drawHeart(x, y, s) {
  ctx.beginPath();
  ctx.moveTo(x, y);
  ctx.bezierCurveTo(x - s, y - s, x - 2*s, y + s/2, x, y + s);
  ctx.bezierCurveTo(x + 2*s, y + s/2, x + s, y - s, x, y);
  ctx.fill();
}

/* ===== LOOP ===== */
function loop() {
  if (!playing) return;

  bird.v += gravity;
  bird.y += bird.v;

  if (bird.y < 0) {
    bird.y = 0;
    bird.v = 0;
  }

  drawBackground();
  drawStars();

  pipes.forEach(p => {
    p.x -= speed;
    drawPipe(p);

    if (!p.pass && p.x < bird.x) {
      love++;
      p.pass = true;
      speed += 0.03; // ÇOK yavaş hızlanma
    }

    if (
      bird.x < p.x + 68 &&
      bird.x + bird.w > p.x &&
      (bird.y < p.top || bird.y + bird.h > p.top + gap)
    ) endGame();
  });

  if (pipes.length === 0 || pipes[pipes.length - 1].x < 240) {
    pipes.push({
      x: canvas.width,
      top: Math.random() * 220 + 80,
      pass: false
    });
  }

  if (bird.y + bird.h > canvas.height) endGame();

  drawBird();

  ctx.fillStyle = "white";
  ctx.font = "22px Arial";
  ctx.fillText("Aşk İlerlemesi 💕 " + love, 20, 40);

  requestAnimationFrame(loop);
}

/* ===== OYUN BİTİŞ ===== */
function endGame() {
  playing = false;
  deathSound.play(); // ❗ müzik DURMUYOR

  setTimeout(() => {
    document.body.innerHTML = `
      <div style="
        height:100vh;
        background:linear-gradient(135deg,#2b0033,#120018);
        color:white;
        display:flex;
        flex-direction:column;
        justify-content:center;
        align-items:center;
        font-size:26px;
        text-align:center">
        Aşk İlerlemesi 💕 ${love}<br><br>
        <button onclick="location.reload()" style="
          padding:14px 28px;
          border:none;
          border-radius:30px;
          font-size:20px;
          background:white;
          color:#c2185b">
          ❤️ Tekrar Oyna ❤️
        </button>
      </div>`;
  }, 700);
}

loop();
