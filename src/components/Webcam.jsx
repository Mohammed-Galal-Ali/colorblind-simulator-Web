import React, { useEffect, useRef, useState } from "react";

export default function Webcam({ facingMode = "user", onInit }) {
  const videoRef = useRef(null);
  const [error, setError] = useState(null);
  let stream;

  const startCamera = async () => {
    try {
      if (stream) {
        stream.getTracks().forEach((t) => t.stop());
      }

      stream = await navigator.mediaDevices.getUserMedia({
        video: { facingMode }
      });

      videoRef.current.srcObject = stream;
      await videoRef.current.play();

      if (onInit) onInit(videoRef.current);

    } catch (e) {
      console.log(e);
      setError("Cannot access camera. Make sure permissions are allowed.");
    }
  };

  useEffect(() => {
    startCamera();
    return () => {
      if (stream) stream.getTracks().forEach((t) => t.stop());
    };
  }, [facingMode]); // IMPORTANT: restart camera when switching

  return (
    <>
      {error && (
        <p style={{ color: "red", fontSize: 12 }}>{error}</p>
      )}
      <video
        ref={videoRef}
        autoPlay
        playsInline
        muted
        style={{ display: "none" }}
      />
    </>
  );
}
