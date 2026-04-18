/**
 * Face Detection Utility using face-api.js
 * Loads models and provides a detectFaces() function for webcam monitoring.
 */

import * as faceapi from 'face-api.js';

const MODEL_URL = 'https://justadudewhohacks.github.io/face-api.js/models';

let modelsLoaded = false;

export async function loadFaceModels() {
  if (modelsLoaded) return;
  try {
    await Promise.all([
      faceapi.nets.tinyFaceDetector.loadFromUri(MODEL_URL),
      faceapi.nets.faceLandmark68Net.loadFromUri(MODEL_URL),
    ]);
    modelsLoaded = true;
    console.log('Face detection models loaded.');
  } catch (err) {
    console.error('Failed to load face detection models:', err);
  }
}

/**
 * Detect faces in a video element.
 * @param {HTMLVideoElement} videoEl
 * @returns {Promise<number>} - number of faces detected
 */
export async function detectFaces(videoEl) {
  if (!modelsLoaded || !videoEl) return 0;
  try {
    const detections = await faceapi.detectAllFaces(
      videoEl,
      new faceapi.TinyFaceDetectorOptions({ inputSize: 224, scoreThreshold: 0.5 })
    );
    return detections.length;
  } catch {
    return 0;
  }
}
