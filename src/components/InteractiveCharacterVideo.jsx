import { useState, useEffect, useRef } from 'react';
import characterVideoSrc from '../assets/character-video.mp4';

export function InteractiveCharacterVideo() {
  const videoRef = useRef(null);
  const canvasRef = useRef(null);
  const containerRef = useRef(null);

  const [isHovered, setIsHovered] = useState(false);
  const [speechText, setSpeechText] = useState("Hi! Move your cursor to watch me turn! 🥽");
  const [showSpeech, setShowSpeech] = useState(false);
  const [isReady, setIsReady] = useState(true); // Instant display on load

  const frameCacheRef = useRef([]);
  const mousePosRef = useRef({ x: 0, y: 0 });
  const animStateRef = useRef({
    targetFrame: 0,
    currentFrame: 0,
    velocity: 0,
    rotX: 0,
    rotY: 0,
    targetRotX: 0,
    targetRotY: 0,
  });
  const animFrameRef = useRef(null);

  const speechMessages = [
    "Hi! Move your cursor to watch me turn! 🥽",
    "I'm following your cursor in 3D! 🌌",
    "VR & UI/UX Specialist! 🚀",
    "Looking good out there! ✨",
    "Exploring digital dimensions... 🛸",
    "Nice cursor movement! ⚡"
  ];

  // Background frame pre-processing without blocking initial render
  useEffect(() => {
    const video = videoRef.current;
    const canvas = canvasRef.current;
    if (!video || !canvas) return;

    const offCanvas = document.createElement('canvas');
    const offCtx = offCanvas.getContext('2d', { willReadFrequently: true });
    const ctx = canvas.getContext('2d');

    const processVideoFrames = async () => {
      const duration = video.duration || 1;
      const vW = video.videoWidth || 480;
      const vH = video.videoHeight || 480;
      offCanvas.width = vW;
      offCanvas.height = vH;

      const numFrames = 20; // 20 frames for fast 0.5s background caching
      const rawFrames = [];

      let globalMinX = vW, globalMaxX = 0, globalMinY = vH, globalMaxY = 0;

      for (let i = 0; i < numFrames; i++) {
        const time = (i / (numFrames - 1)) * (duration - 0.05);
        video.currentTime = time;

        await new Promise((resolve) => {
          const onSeeked = () => {
            video.removeEventListener('seeked', onSeeked);
            resolve();
          };
          video.addEventListener('seeked', onSeeked);
        });

        offCtx.drawImage(video, 0, 0, vW, vH);

        const imgData = offCtx.getImageData(0, 0, vW, vH);
        const data = imgData.data;
        const len = data.length;

        for (let j = 0; j < len; j += 4) {
          const r = data[j];
          const g = data[j + 1];
          const b = data[j + 2];
          const lum = 0.299 * r + 0.587 * g + 0.114 * b;

          if (r < 65 && g < 75 && b < 100 && lum < 70) {
            if (lum < 42) {
              data[j + 3] = 0;
            } else {
              const alphaRatio = (lum - 42) / 28;
              data[j + 3] = Math.floor(255 * alphaRatio);
            }
          }

          if (data[j + 3] > 20) {
            const pixelIndex = j / 4;
            const x = pixelIndex % vW;
            const y = Math.floor(pixelIndex / vW);
            if (x < globalMinX) globalMinX = x;
            if (x > globalMaxX) globalMaxX = x;
            if (y < globalMinY) globalMinY = y;
            if (y > globalMaxY) globalMaxY = y;
          }
        }

        rawFrames.push(imgData);
      }

      // Crop coordinates
      const cropX = Math.max(0, globalMinX - 8);
      const cropY = Math.max(0, globalMinY - 8);
      const cropW = Math.min(vW - cropX, (globalMaxX - globalMinX) + 16);
      const cropH = Math.min(vH - cropY, (globalMaxY - globalMinY) + 16);

      canvas.width = cropW;
      canvas.height = cropH;

      // Convert cropped frames into GPU ImageBitmaps
      const gpuCache = [];
      const tempCanvas = document.createElement('canvas');
      tempCanvas.width = cropW;
      tempCanvas.height = cropH;
      const tempCtx = tempCanvas.getContext('2d');

      for (let i = 0; i < rawFrames.length; i++) {
        offCtx.putImageData(rawFrames[i], 0, 0);
        const croppedData = offCtx.getImageData(cropX, cropY, cropW, cropH);
        tempCtx.putImageData(croppedData, 0, 0);

        if (window.createImageBitmap) {
          const bitmap = await createImageBitmap(tempCanvas);
          gpuCache.push(bitmap);
        } else {
          gpuCache.push(tempCanvas.toDataURL());
        }
      }

      frameCacheRef.current = gpuCache;
      animStateRef.current.currentFrame = Math.floor(gpuCache.length / 2);
      animStateRef.current.targetFrame = Math.floor(gpuCache.length / 2);

      if (gpuCache.length > 0 && gpuCache[0] instanceof ImageBitmap) {
        ctx.clearRect(0, 0, cropW, cropH);
        ctx.drawImage(gpuCache[Math.floor(gpuCache.length / 2)], 0, 0);
      }
    };

    const handleLoadedMetadata = () => {
      processVideoFrames().catch(console.error);
    };

    video.addEventListener('loadedmetadata', handleLoadedMetadata);
    if (video.readyState >= 1) {
      handleLoadedMetadata();
    }

    return () => {
      if (video) video.removeEventListener('loadedmetadata', handleLoadedMetadata);
    };
  }, []);

  // 120 FPS Liquid Spring Physics + GPU Drawing + Sub-pixel 3D Continuous Parallax
  useEffect(() => {
    const canvas = canvasRef.current;
    const container = containerRef.current;
    if (!canvas || !container) return;
    const ctx = canvas.getContext('2d');

    const updateLoop = () => {
      const cache = frameCacheRef.current;
      const state = animStateRef.current;

      if (cache && cache.length > 0) {
        // Fluid Spring Lerp physics for frame index
        const frameDiff = state.targetFrame - state.currentFrame;
        state.velocity = (state.velocity + frameDiff * 0.08) * 0.70;
        state.currentFrame += state.velocity;

        const idx = Math.max(0, Math.min(cache.length - 1, Math.round(state.currentFrame)));

        // GPU Hardware-accelerated texture draw
        ctx.clearRect(0, 0, canvas.width, canvas.height);
        if (cache[idx] instanceof ImageBitmap) {
          ctx.drawImage(cache[idx], 0, 0);
        }
      }

      // Continuous 3D Perspective Parallax tracking for silky smooth 120 FPS fluid motion
      const lerpRot = 0.1;
      state.rotX += (state.targetRotX - state.rotX) * lerpRot;
      state.rotY += (state.targetRotY - state.rotY) * lerpRot;

      container.style.transform = `perspective(1000px) rotateX(${state.rotX.toFixed(2)}deg) rotateY(${state.rotY.toFixed(2)}deg)`;

      animFrameRef.current = requestAnimationFrame(updateLoop);
    };

    animFrameRef.current = requestAnimationFrame(updateLoop);

    return () => {
      if (animFrameRef.current) cancelAnimationFrame(animFrameRef.current);
    };
  }, []);

  // Track window mouse position for smooth continuous target calculation
  useEffect(() => {
    const handleMouseMove = (e) => {
      mousePosRef.current = { x: e.clientX, y: e.clientY };
      const cache = frameCacheRef.current;
      const state = animStateRef.current;

      const normX = Math.max(0, Math.min(1, e.clientX / window.innerWidth));
      const normY = (e.clientY - window.innerHeight / 2) / window.innerHeight;

      if (cache && cache.length > 0) {
        state.targetFrame = normX * (cache.length - 1);
      }

      // Continuous 3D spatial tilt (runs at 120 FPS GPU speed even before frames load!)
      state.targetRotY = (normX - 0.5) * 18;
      state.targetRotX = -normY * 14;
    };

    window.addEventListener('mousemove', handleMouseMove);
    return () => window.removeEventListener('mousemove', handleMouseMove);
  }, []);

  const handleClick = () => {
    const randomMsg = speechMessages[Math.floor(Math.random() * speechMessages.length)];
    setSpeechText(randomMsg);
    setShowSpeech(true);
  };

  return (
    <div
      ref={containerRef}
      className="fixed bottom-0 left-1 sm:left-14 lg:left-18 z-40 pointer-events-auto select-none will-change-transform"
      onMouseEnter={() => {
        setIsHovered(true);
        setShowSpeech(true);
      }}
      onMouseLeave={() => {
        setIsHovered(false);
        setShowSpeech(false);
      }}
      onClick={handleClick}
      style={{ transformStyle: 'preserve-3d' }}
    >
      {/* Hidden source video element */}
      <video
        ref={videoRef}
        src={characterVideoSrc}
        preload="auto"
        muted
        playsInline
        className="hidden"
      />

      {/* Dynamic Interactive Speech Bubble */}
      <div
        className={`absolute -top-14 left-1/2 -translate-x-1/2 px-3.5 py-1.5 rounded-xl bg-surface-container/95 border border-primary/40 text-primary font-label-caps text-[11px] whitespace-nowrap shadow-[0_0_20px_rgba(0,210,255,0.2)] transition-all duration-300 pointer-events-none flex items-center gap-1.5 backdrop-blur-md ${
          showSpeech ? 'opacity-100 translate-y-0 scale-100' : 'opacity-0 translate-y-2 scale-90'
        }`}
      >
        <span>{speechText}</span>
        <div className="absolute -bottom-1.5 left-1/2 -translate-x-1/2 w-3 h-3 bg-surface-container/95 border-r border-b border-primary/40 rotate-45" />
      </div>

      {/* Main Character Canvas with Soft Glow */}
      <div className="relative cursor-pointer group">
        {/* Soft Ambient Glow */}
        <div
          className="absolute inset-0 rounded-full bg-primary/10 blur-2xl transition-opacity duration-300 pointer-events-none"
          style={{ opacity: isHovered ? 0.35 : 0.15 }}
        />

        {/* Real-time GPU Accelerated Liquid Canvas */}
        <canvas
          ref={canvasRef}
          className={`w-40 sm:w-48 md:w-56 lg:w-64 max-h-[330px] h-auto object-contain drop-shadow-[0_10px_22px_rgba(0,210,255,0.22)] transition-all duration-300 ${
            isHovered ? 'scale-102 drop-shadow-[0_14px_30px_rgba(0,210,255,0.4)]' : 'scale-100'
          }`}
        />
      </div>
    </div>
  );
}
