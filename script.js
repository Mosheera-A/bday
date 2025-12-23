const introOverlay = document.getElementById("introOverlay");
const introBtn = document.getElementById("introBtn");

const meterBar = document.getElementById("meterBar");
const statusText = document.getElementById("statusText");
const candles = Array.from(document.querySelectorAll(".candle"));

let audioCtx, analyser, dataArray;

// 🔥 Sensitivity tuning
const BLOW_THRESHOLD = 0.15;
const REQUIRED_HITS = 4;

let hitCount = 0;

function computeVolume(data) {
  let sum = 0;
  for (let i = 0; i < data.length; i++) {
    const v = (data[i] - 128) / 128;
    sum += v * v;
  }
  return Math.sqrt(sum / data.length);
}

function extinguishOne() {
  const lit = candles.filter(c => c.dataset.lit === "1");
  if (!lit.length) return;
  lit[Math.floor(Math.random() * lit.length)].dataset.lit = "0";

  if (!candles.some(c => c.dataset.lit === "1")) {
    statusText.textContent = "YUHHH😇";
  }
}

function loop() {
  analyser.getByteTimeDomainData(dataArray);
  const volume = computeVolume(dataArray);

  meterBar.style.width = `${Math.min(volume * 250, 100)}%`;

  if (volume > BLOW_THRESHOLD) {
    hitCount++;
    if (hitCount >= REQUIRED_HITS) {
      extinguishOne();
      hitCount = 0;
    }
  } else {
    hitCount = Math.max(0, hitCount - 0.5);
  }

  requestAnimationFrame(loop);
}

async function startMic() {
  try {
    const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
    audioCtx = new AudioContext();
    analyser = audioCtx.createAnalyser();
    analyser.fftSize = 2048;
    dataArray = new Uint8Array(analyser.fftSize);

    const source = audioCtx.createMediaStreamSource(stream);
    source.connect(analyser);

    statusText.textContent = "blow em upp";
    loop();
  } catch {
    statusText.textContent = "mic access denied 😐";
  }
}
function launchConfetti() {
  const duration = 3500;
  const end = Date.now() + duration;

  const colors = [
    "#ff0000",
    "#ff69b4",
    "#ffd700",
    "#00e5ff",
    "#7cff00",
    "#ffffff"
  ];

  (function frame() {
    confetti({
      particleCount: 6,
      spread: 120,
      startVelocity: 25,
      gravity: 1.2,
      ticks: 300,
      colors,
      origin: { x: Math.random(), y: 0 }
    });

    if (Date.now() < end) {
      requestAnimationFrame(frame);
    }
  })();
}



introBtn.addEventListener("click", () => {
  introOverlay.style.display = "none";
  startMic();
});
const endBtn = document.getElementById("endBtn");
const finalOverlay = document.getElementById("finalOverlay");

endBtn.addEventListener("click", () => {
  launchConfetti();
  finalOverlay.style.display = "grid";
});
