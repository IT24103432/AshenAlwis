import { useState, useEffect, useRef } from 'react';
import characterImg from '../assets/character-cutout.png';

export function Character3D() {
  const containerRef = useRef(null);
  const [isHovered, setIsHovered] = useState(false);
  const [isClicked, setIsClicked] = useState(false);
  const [speechText, setSpeechText] = useState("Hi! I'm watching your cursor! 🥽");
  const [showSpeech, setShowSpeech] = useState(false);

  // Smooth lerp ref values for 60fps physics
  const mousePos = useRef({ x: 0, y: 0 });
  const currentRot = useRef({ rx: 0, ry: 0, tz: 0, tx: 0, ty: 0 });
  const animFrameId = useRef(null);

  const speechMessages = [
    "Hi! I'm watching your cursor! 🥽",
    "Exploring digital dimensions... 🌌",
    "VR & UI/UX Specialist! 🚀",
    "Click me for a 3D spin! ✨",
    "Nice cursor moves! ⚡",
    "Ready for space exploration! 🛸"
  ];

  useEffect(() => {
    let idleTime = 0;

    const handleMouseMove = (e) => {
      mousePos.current = { x: e.clientX, y: e.clientY };
    };

    window.addEventListener('mousemove', handleMouseMove);

    const updatePhysics = () => {
      idleTime += 0.03;

      if (containerRef.current) {
        const rect = containerRef.current.getBoundingClientRect();
        const charCenterX = rect.left + rect.width / 2;
        const charCenterY = rect.top + rect.height / 3; // Focus around head/eyes height

        // Calculate normalized offset from character head to mouse position
        const deltaX = (mousePos.current.x - charCenterX) / window.innerWidth;
        const deltaY = (mousePos.current.y - charCenterY) / window.innerHeight;

        // Calculate target 3D rotations (head & body track cursor)
        // Max Y rot: ±35 deg, Max X rot: ±25 deg
        const targetRy = deltaX * 38;
        const targetRx = -deltaY * 26;
        const targetTx = deltaX * 12;
        const targetTy = deltaY * 8;

        // Subtle floating idle motion when mouse is steady
        const floatY = Math.sin(idleTime) * 4;

        // Lerp factor for silky smooth motion
        const lerp = 0.08;
        currentRot.current.rx += (targetRx - currentRot.current.rx) * lerp;
        currentRot.current.ry += (targetRy - currentRot.current.ry) * lerp;
        currentRot.current.tx += (targetTx - currentRot.current.tx) * lerp;
        currentRot.current.ty += (targetTy + floatY - currentRot.current.ty) * lerp;

        const { rx, ry, tx, ty } = currentRot.current;

        // Apply 3D matrix transform to container
        containerRef.current.style.transform = `perspective(1000px) translate3d(${tx}px, ${ty}px, 0px) rotateX(${rx.toFixed(2)}deg) rotateY(${ry.toFixed(2)}deg)`;
      }

      animFrameId.current = requestAnimationFrame(updatePhysics);
    };

    animFrameId.current = requestAnimationFrame(updatePhysics);

    return () => {
      window.removeEventListener('mousemove', handleMouseMove);
      if (animFrameId.current) cancelAnimationFrame(animFrameId.current);
    };
  }, []);

  const handleClick = () => {
    setIsClicked(true);
    // Pick random message
    const randomMsg = speechMessages[Math.floor(Math.random() * speechMessages.length)];
    setSpeechText(randomMsg);
    setShowSpeech(true);

    setTimeout(() => {
      setIsClicked(false);
    }, 700);
  };

  return (
    <div
      className="fixed bottom-3 left-4 sm:left-24 lg:left-28 z-40 pointer-events-auto select-none"
      onMouseEnter={() => {
        setIsHovered(true);
        setShowSpeech(true);
      }}
      onMouseLeave={() => {
        setIsHovered(false);
        setShowSpeech(false);
      }}
      onClick={handleClick}
    >
      {/* Dynamic Interactive Speech Bubble */}
      <div
        className={`absolute -top-16 left-1/2 -translate-x-1/2 px-3.5 py-1.5 rounded-xl bg-surface-container/95 border border-primary/40 text-primary font-label-caps text-[11px] whitespace-nowrap shadow-[0_0_20px_rgba(0,210,255,0.3)] transition-all duration-300 pointer-events-none flex items-center gap-1.5 backdrop-blur-md ${
          showSpeech ? 'opacity-100 translate-y-0 scale-100' : 'opacity-0 translate-y-2 scale-90'
        }`}
      >
        <span>{speechText}</span>
        {/* Speech tail */}
        <div className="absolute -bottom-1.5 left-1/2 -translate-x-1/2 w-3 h-3 bg-surface-container/95 border-r border-b border-primary/40 rotate-45" />
      </div>

      {/* 3D Wrapper Container */}
      <div
        ref={containerRef}
        className={`relative cursor-pointer transition-transform duration-300 will-change-transform ${
          isClicked ? 'animate-spin-3d' : ''
        }`}
        style={{ transformStyle: 'preserve-3d' }}
      >
        {/* Glowing Background Aura / Shadow Layer */}
        <div
          className="absolute inset-0 rounded-full bg-primary/20 blur-2xl transition-opacity duration-300 pointer-events-none"
          style={{
            transform: 'translateZ(-40px) scale(0.85)',
            opacity: isHovered ? 0.8 : 0.45,
          }}
        />

        {/* Dynamic Floor Ellipse Shadow */}
        <div
          className="absolute -bottom-2 left-1/2 -translate-x-1/2 w-3/4 h-4 bg-black/60 rounded-full blur-md pointer-events-none"
          style={{ transform: 'translateZ(-20px) rotateX(75deg)' }}
        />

        {/* Main Character Image Cutout with Glowing cyan accents */}
        <div className="relative w-36 sm:w-44 md:w-48 lg:w-52 h-auto flex justify-center">
          <img
            src={characterImg}
            alt="3D Interactive Explorer Character"
            className={`w-full h-auto object-contain drop-shadow-[0_10px_25px_rgba(0,210,255,0.25)] transition-all duration-300 ${
              isHovered ? 'brightness-110 drop-shadow-[0_15px_35px_rgba(0,210,255,0.55)] scale-[1.03]' : ''
            }`}
            style={{ transformStyle: 'preserve-3d' }}
          />

          {/* Cyan Goggles Light Beam Overlay effect */}
          <div
            className="absolute top-[18%] left-[45%] -translate-x-1/2 w-10 h-4 bg-primary/30 rounded-full blur-md opacity-60 pointer-events-none animate-pulse"
            style={{ transform: 'translateZ(30px)' }}
          />

          {/* Glowing Chest Compass Light Accent */}
          <div
            className="absolute top-[52%] left-[48%] -translate-x-1/2 w-5 h-5 bg-primary/40 rounded-full blur-sm opacity-80 pointer-events-none shadow-[0_0_12px_#00d2ff]"
            style={{ transform: 'translateZ(25px)' }}
          />
        </div>
      </div>
    </div>
  );
}
