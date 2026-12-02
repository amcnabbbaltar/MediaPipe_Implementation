// MediaPipe Hand Landmarker -> RNBO parameter, barebones.
// MediaPipe docs: https://ai.google.dev/edge/mediapipe/solutions/vision/hand_landmarker/web_js
// RNBO docs:      https://rnbo.cycling74.com/learn/getting-and-setting-parameters-js
import { FilesetResolver, HandLandmarker }
  from "https://cdn.jsdelivr.net/npm/@mediapipe/tasks-vision/vision_bundle.mjs";

const PARAM_ID = "pitch"; // must match [param pitch] in your RNBO patch
const MODEL_URL =
  "https://storage.googleapis.com/mediapipe-models/hand_landmarker/hand_landmarker/float16/1/hand_landmarker.task";

const video = document.getElementById("webcam");
const status = document.getElementById("status");

// ---------- 1. RNBO: load the exported patch as a Web Audio device ----------
async function setupRNBO(context) {
  const patcher = await (await fetch("export/patch.export.json")).json();
  const device = await RNBO.createDevice({ context, patcher });
  device.node.connect(context.destination);

  const param = device.parametersById.get(PARAM_ID);
  if (!param) throw new Error(`No [param ${PARAM_ID}] found in the RNBO patch`);
  return param;
}

// ---------- 2. MediaPipe: load the hand model ----------
async function setupHands() {
  const vision = await FilesetResolver.forVisionTasks(
    "https://cdn.jsdelivr.net/npm/@mediapipe/tasks-vision/wasm"
  );
  return HandLandmarker.createFromOptions(vision, {
    baseOptions: { modelAssetPath: MODEL_URL, delegate: "GPU" },
    runningMode: "VIDEO",
    numHands: 1
  });
}

// ---------- 3. Webcam ----------
async function startCamera() {
  video.srcObject = await navigator.mediaDevices.getUserMedia({ video: true });
  await new Promise(resolve => (video.onloadeddata = resolve));
}

// ---------- 4. Every frame: landmark -> parameter ----------
function run(hands, param) {
  let lastTime = -1;
  let smoothed = 0;

  function loop() {
    if (video.currentTime !== lastTime) {          // only new frames
      lastTime = video.currentTime;
      const result = hands.detectForVideo(video, performance.now());

      if (result.landmarks.length) {
        const tip = result.landmarks[0][8];        // 8 = index fingertip
        const target = 1 - tip.y;                  // 0 = bottom, 1 = top
        smoothed += (target - smoothed) * 0.3;     // simple smoothing
        param.normalizedValue = smoothed;          // maps 0–1 to the param's min–max
        status.textContent = `${PARAM_ID}: ${param.value.toFixed(3)}`;
      } else {
        status.textContent = "No hand";
      }
    }
    requestAnimationFrame(loop);
  }
  loop();
}

// ---------- Start on click (browsers block audio + camera until a gesture) ----------
document.getElementById("start").addEventListener("click", async () => {
  try {
    status.textContent = "Loading…";
    const context = new AudioContext();
    await context.resume();
    const [param, hands] = await Promise.all([setupRNBO(context), setupHands()]);
    await startCamera();
    run(hands, param);
  } catch (err) {
    status.textContent = "Error: " + err.message;
    console.error(err);
  }
}, { once: true });
