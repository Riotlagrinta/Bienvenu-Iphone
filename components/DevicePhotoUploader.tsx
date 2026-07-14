"use client";

import React, { useState, useRef } from "react";

interface DevicePhotoUploaderProps {
  onChange: (photos: { front: string | null; back: string | null }) => void;
}

export default function DevicePhotoUploader({ onChange }: DevicePhotoUploaderProps) {
  const [frontPhoto, setFrontPhoto] = useState<string | null>(null);
  const [backPhoto, setBackPhoto] = useState<string | null>(null);

  const frontInputRef = useRef<HTMLInputElement>(null);
  const backInputRef = useRef<HTMLInputElement>(null);

  const handlePhotoChange = (
    e: React.ChangeEvent<HTMLInputElement>,
    type: "front" | "back"
  ) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => {
        const base64String = reader.result as string;
        if (type === "front") {
          setFrontPhoto(base64String);
          onChange({ front: base64String, back: backPhoto });
        } else {
          setBackPhoto(base64String);
          onChange({ front: frontPhoto, back: base64String });
        }
      };
      reader.readAsDataURL(file);
    }
  };

  const removePhoto = (type: "front" | "back") => {
    if (type === "front") {
      setFrontPhoto(null);
      if (frontInputRef.current) frontInputRef.current.value = "";
      onChange({ front: null, back: backPhoto });
    } else {
      setBackPhoto(null);
      if (backInputRef.current) backInputRef.current.value = "";
      onChange({ front: frontPhoto, back: null });
    }
  };

  return (
    <div style={{ marginTop: "20px" }}>
      <h3 style={{ fontSize: "0.95rem", fontWeight: "700", marginBottom: "12px", color: "var(--text)" }}>
        Photos de l'appareil
      </h3>
      <p className="muted" style={{ fontSize: "0.8rem", marginTop: "-6px", marginBottom: "16px" }}>
        Ajoutez des photos réelles pour accélérer l'estimation et la validation de votre demande.
      </p>

      <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "16px" }}>
        {/* Photo Face Avant */}
        <div 
          style={{ 
            border: "1px dashed var(--line)", 
            borderRadius: "12px", 
            padding: "16px", 
            textAlign: "center",
            background: "var(--surface)",
            position: "relative",
            minHeight: "150px",
            display: "flex",
            flexDirection: "column",
            alignItems: "center",
            justifyContent: "center",
            cursor: frontPhoto ? "default" : "pointer",
            overflow: "hidden"
          }}
          onClick={() => !frontPhoto && frontInputRef.current?.click()}
        >
          <input
            type="file"
            ref={frontInputRef}
            onChange={(e) => handlePhotoChange(e, "front")}
            accept="image/*"
            capture="environment"
            style={{ display: "none" }}
          />
          {frontPhoto ? (
            <>
              <img 
                src={frontPhoto} 
                alt="Face Avant" 
                style={{ 
                  width: "100%", 
                  height: "100%", 
                  objectFit: "cover", 
                  position: "absolute",
                  top: 0,
                  left: 0
                }} 
              />
              <button
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  removePhoto("front");
                }}
                style={{
                  position: "absolute",
                  top: "8px",
                  right: "8px",
                  background: "rgba(0, 0, 0, 0.6)",
                  color: "#fff",
                  border: "none",
                  borderRadius: "50%",
                  width: "26px",
                  height: "26px",
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                  fontSize: "12px",
                  cursor: "pointer",
                  zIndex: 2,
                  backdropFilter: "blur(4px)"
                }}
              >
                ✕
              </button>
              <div 
                style={{
                  position: "absolute",
                  bottom: 0,
                  left: 0,
                  right: 0,
                  background: "rgba(0,0,0,0.4)",
                  color: "#fff",
                  fontSize: "0.75rem",
                  padding: "4px 0",
                  textAlign: "center",
                  zIndex: 1,
                  backdropFilter: "blur(2px)"
                }}
              >
                Face Avant
              </div>
            </>
          ) : (
            <div style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: "8px" }}>
              <span style={{ fontSize: "1.8rem" }}>📸</span>
              <strong style={{ fontSize: "0.85rem", color: "var(--text)" }}>Face Avant</strong>
              <span className="muted" style={{ fontSize: "0.72rem" }}>Prendre ou importer</span>
            </div>
          )}
        </div>

        {/* Photo Face Arrière */}
        <div 
          style={{ 
            border: "1px dashed var(--line)", 
            borderRadius: "12px", 
            padding: "16px", 
            textAlign: "center",
            background: "var(--surface)",
            position: "relative",
            minHeight: "150px",
            display: "flex",
            flexDirection: "column",
            alignItems: "center",
            justifyContent: "center",
            cursor: backPhoto ? "default" : "pointer",
            overflow: "hidden"
          }}
          onClick={() => !backPhoto && backInputRef.current?.click()}
        >
          <input
            type="file"
            ref={backInputRef}
            onChange={(e) => handlePhotoChange(e, "back")}
            accept="image/*"
            capture="environment"
            style={{ display: "none" }}
          />
          {backPhoto ? (
            <>
              <img 
                src={backPhoto} 
                alt="Face Arrière" 
                style={{ 
                  width: "100%", 
                  height: "100%", 
                  objectFit: "cover", 
                  position: "absolute",
                  top: 0,
                  left: 0
                }} 
              />
              <button
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  removePhoto("back");
                }}
                style={{
                  position: "absolute",
                  top: "8px",
                  right: "8px",
                  background: "rgba(0, 0, 0, 0.6)",
                  color: "#fff",
                  border: "none",
                  borderRadius: "50%",
                  width: "26px",
                  height: "26px",
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                  fontSize: "12px",
                  cursor: "pointer",
                  zIndex: 2,
                  backdropFilter: "blur(4px)"
                }}
              >
                ✕
              </button>
              <div 
                style={{
                  position: "absolute",
                  bottom: 0,
                  left: 0,
                  right: 0,
                  background: "rgba(0,0,0,0.4)",
                  color: "#fff",
                  fontSize: "0.75rem",
                  padding: "4px 0",
                  textAlign: "center",
                  zIndex: 1,
                  backdropFilter: "blur(2px)"
                }}
              >
                Face Arrière
              </div>
            </>
          ) : (
            <div style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: "8px" }}>
              <span style={{ fontSize: "1.8rem" }}>📸</span>
              <strong style={{ fontSize: "0.85rem", color: "var(--text)" }}>Face Arrière</strong>
              <span className="muted" style={{ fontSize: "0.72rem" }}>Prendre ou importer</span>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
