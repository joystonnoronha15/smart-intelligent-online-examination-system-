import React, { useRef, useEffect, useState, useCallback } from 'react';
import Webcam from 'react-webcam';
import { loadFaceModels, detectFaces } from '../utils/faceDetection';

export default function WebcamMonitor({ onWarning, onViolation, isActive = true }) {
  const webcamRef = useRef(null);
  const [modelsReady, setModelsReady] = useState(false);
  const [cameraError, setCameraError] = useState(false);
  const [faceCount, setFaceCount] = useState(0);
  const intervalRef = useRef(null);

  useEffect(() => {
    loadFaceModels().then(() => setModelsReady(true));
  }, []);

  const runDetection = useCallback(async () => {
    if (!modelsReady || !webcamRef.current?.video) return;
    const video = webcamRef.current.video;
    if (video.readyState !== 4) return;

    const count = await detectFaces(video);
    setFaceCount(count);

    if (count === 0) {
      onWarning?.({ type: 'NO_FACE', message: '⚠ No face detected! Please stay in frame.', severity: 'high' });
      onViolation?.({ type: 'NO_FACE', timestamp: new Date().toISOString() });
    } else if (count > 1) {
      onWarning?.({ type: 'MULTIPLE_FACES', message: `⚠ ${count} faces detected! Only the examinee should be visible.`, severity: 'critical' });
      onViolation?.({ type: 'MULTIPLE_FACES', timestamp: new Date().toISOString() });
    }
  }, [modelsReady, onWarning, onViolation]);

  useEffect(() => {
    if (!isActive || !modelsReady) return;
    intervalRef.current = setInterval(runDetection, 4000);
    return () => clearInterval(intervalRef.current);
  }, [isActive, modelsReady, runDetection]);

  const faceStatusColor = faceCount === 1 ? 'text-emerald-400' : faceCount === 0 ? 'text-red-400' : 'text-orange-400';
  const faceStatusText = faceCount === 1 ? '✓ Face Detected' : faceCount === 0 ? '✗ No Face' : `⚠ ${faceCount} Faces`;

  return (
    <div className="card p-4 space-y-3">
      <div className="flex items-center justify-between">
        <h3 className="text-sm font-semibold text-gray-300 flex items-center gap-2">
          <span className="w-2 h-2 rounded-full bg-red-500 animate-pulse" />
          Live Monitoring
        </h3>
        {!cameraError && (
          <span className={`text-xs font-semibold ${faceStatusColor}`}>
            {modelsReady ? faceStatusText : 'Loading AI...'}
          </span>
        )}
      </div>

      {cameraError ? (
        <div className="bg-red-500/10 border border-red-500/20 rounded-xl p-4 text-center">
          <p className="text-red-400 text-xs font-medium">Camera access denied</p>
          <p className="text-gray-500 text-xs mt-1">Allow camera access for monitoring</p>
        </div>
      ) : (
        <div className="relative rounded-xl overflow-hidden bg-dark-900 aspect-video">
          <Webcam
            ref={webcamRef}
            audio={false}
            className="w-full h-full object-cover"
            onUserMediaError={() => setCameraError(true)}
            videoConstraints={{ width: 320, height: 240, facingMode: 'user' }}
          />
          {/* Overlay corners */}
          <div className="absolute top-1 left-1 w-4 h-4 border-t-2 border-l-2 border-blue-400 rounded-tl" />
          <div className="absolute top-1 right-1 w-4 h-4 border-t-2 border-r-2 border-blue-400 rounded-tr" />
          <div className="absolute bottom-1 left-1 w-4 h-4 border-b-2 border-l-2 border-blue-400 rounded-bl" />
          <div className="absolute bottom-1 right-1 w-4 h-4 border-b-2 border-r-2 border-blue-400 rounded-br" />
          {/* REC indicator */}
          <div className="absolute top-2 right-2 flex items-center gap-1 bg-black/50 rounded-full px-2 py-0.5">
            <span className="w-1.5 h-1.5 rounded-full bg-red-500 animate-pulse" />
            <span className="text-xs text-white font-mono">REC</span>
          </div>
        </div>
      )}

      <p className="text-xs text-gray-600 text-center">
        🔒 Proctored — Stay in frame at all times
      </p>
    </div>
  );
}
