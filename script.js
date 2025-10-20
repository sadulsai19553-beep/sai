const videoElement = document.getElementById('inputVideo');
const canvasElement = document.getElementById('outputCanvas');
const canvasCtx = canvasElement.getContext('2d');
const log = document.getElementById('log');

// Start camera
async function startCamera() {
  try {
    const stream = await navigator.mediaDevices.getUserMedia({ video: true });
    videoElement.srcObject = stream;
    log.textContent = '📷 Camera started successfully';
  } catch (err) {
    log.textContent = '❌ Error accessing camera: ' + err.message;
  }
}
startCamera();

// Initialize FaceMesh
const faceMesh = new FaceMesh.FaceMesh({
  locateFile: (file) => https//cdn.jsdelivr.net/npm/@mediapipe/face_mesh/${file},
});

faceMesh.setOptions({
  maxNumFaces: 1,
  minDetectionConfidence: 0.5,
  minTrackingConfidence: 0.5,
});

faceMesh.onResults((results) => {
  canvasCtx.save();
  canvasCtx.clearRect(0, 0, canvasElement.width, canvasElement.height);
  canvasCtx.drawImage(results.image, 0, 0, canvasElement.width, canvasElement.height);

  if (results.multiFaceLandmarks && results.multiFaceLandmarks.length > 0) {
    const landmarks = results.multiFaceLandmarks[0];
    const nose = landmarks[1];
    const leftEye = landmarks[33];
    const rightEye = landmarks[263];
    const eyeCenter = { x: (leftEye.x + rightEye.x) / 2, y: (leftEye.y + rightEye.y) / 2 };
    const angle = Math.atan2(nose.y - eyeCenter.y, nose.x - eyeCenter.x) * 180 / Math.PI;

    if (Math.abs(angle) > 30) {
      log.textContent = '⚠️ Potential copying detected: Head turned significantly.';
    } else {
      log.textContent = '✅ Normal head position.';
    }
  }
  canvasCtx.restore();
});

// Run detection
async function detect() {
  const camera = new Camera(videoElement, {
    onFrame: async () => { await faceMesh.send({ image: videoElement }); },
    width: 640,
    height: 480
  });
  camera.start();
}
detect();