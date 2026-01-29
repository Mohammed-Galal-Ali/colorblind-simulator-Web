import React, { useEffect, useRef } from "react";
import Daltonizer from "../lib/Daltonizer";

export default function Daltonize({ videoRef, defKey = "protanopia", enabled = true, mode = 'simulate' }) {
  // 1. Define the ref here
  const canvasRef = useRef(null);
  const dalRef = useRef(null);
  const rafRef = useRef(null);

  useEffect(() => {
    // 2. Use the ref here
    if (!canvasRef.current) return;

    const dal = new Daltonizer(canvasRef.current);
    dalRef.current = dal;

    function loop() {
      const video = videoRef.current;

      if (video && video.readyState >= 2) {
        dal.bindSource(video);
        // Pass mode to the render function
        dal.render(defKey, enabled, mode);
      }

      rafRef.current = requestAnimationFrame(loop);
    }

    loop();

    return () => {
      cancelAnimationFrame(rafRef.current);
    };
  }, [videoRef, defKey, enabled, mode]);

  // 3. Attach the ref to the canvas element
  return <canvas ref={canvasRef} />;
}