import React, { useRef, useState } from "react";
import Daltonize from "./Daltonize";
import Webcam from "./Webcam";
import deficiencies from "../lib/deficiencies";

export default function Simulator({ mode }) {
  const videoRef = useRef(null);

  const [defKey, setDefKey] = useState("protanopia");
  const [enabled, setEnabled] = useState(true);

  // NEW: حفظ نوع الكاميرا الحالية
  const [facingMode, setFacingMode] = useState("user");

  // NEW: وظيفة لتبديل الأمامية والخلفية
  const toggleCamera = () => {
    setFacingMode((prev) => (prev === "user" ? "environment" : "user"));
  };

  return (
    <div className="grid">
      {/* Pass facingMode + onInit */}
      <Webcam 
        facingMode={facingMode}
        onInit={(v) => (videoRef.current = v)} 
      />

      <Daltonize 
        videoRef={videoRef} 
        defKey={defKey} 
        enabled={enabled} 
        mode={mode} 
      />

      <div className="sidebar controls">
        <h3 style={{ marginTop: 0 }}>
          {mode === "simulate"
            ? "Simulation Settings"
            : "Correction Settings"}
        </h3>

        <div className="row">
          <label style={{ minWidth: 80 }}>Type</label>
          <select value={defKey} onChange={(e) => setDefKey(e.target.value)}>
            {Object.entries(deficiencies).map(([key, data]) => (
              <option key={key} value={key}>
                {data.name}
              </option>
            ))}
          </select>
        </div>

        <div
          style={{
            marginTop: 1,
            fontSize: 14,
            color: "#ccc",
            lineHeight: "1.4",
          }}
        >
          {deficiencies[defKey]?.description}
        </div>

        <hr style={{ width: "100%", borderColor: "#ffffff20" }} />

        <label className="row" style={{ cursor: "pointer" }}>
          <input
            type="checkbox"
            checked={enabled}
            onChange={(e) => setEnabled(e.target.checked)}
            style={{ width: "20px", height: "20px" }}
          />
          {mode === "simulate" ? "Enable Simulation" : "Enable Correction"}
        </label>

        {/* NEW — زر تبديل الكاميرا */}
        <button
          style={{
            marginTop: "20px",
            padding: "8px 12px",
            cursor: "pointer",
            background: "#444",
            color: "#fff",
            border: "1px solid #666",
            borderRadius: "6px",
          }}
          onClick={toggleCamera}
        >
          Switch Camera
        </button>

        <p style={{ fontSize: 12, color: "#aaa", marginTop: 5 }}>
          Current camera: {facingMode === "user" ? "Front" : "Back"}
        </p>
      </div>
    </div>
  );
}
