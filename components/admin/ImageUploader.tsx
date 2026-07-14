"use client";

import React, { useState, useRef } from "react";
import ImageCropperModal from "./ImageCropperModal";

interface ImageUploaderProps {
  onImageCropped: (file: File, url: string) => void;
  aspect?: number;
  label?: string;
  className?: string;
}

export default function ImageUploader({
  onImageCropped,
  aspect = 1,
  label = "Ajouter une image",
  className = "",
}: ImageUploaderProps) {
  const [imageSrc, setImageSrc] = useState<string | null>(null);
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const onFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files.length > 0) {
      const file = e.target.files[0];
      const reader = new FileReader();
      reader.addEventListener("load", () =>
        setImageSrc(reader.result?.toString() || null)
      );
      reader.readAsDataURL(file);
    }
  };

  const handleCropComplete = (croppedFile: File, croppedUrl: string) => {
    setPreviewUrl(croppedUrl);
    setImageSrc(null); // Close modal
    onImageCropped(croppedFile, croppedUrl);
    if (fileInputRef.current) {
      fileInputRef.current.value = ""; // Reset input so same file can be selected again
    }
  };

  const handleCancelCrop = () => {
    setImageSrc(null);
    if (fileInputRef.current) {
      fileInputRef.current.value = "";
    }
  };

  const handleRemoveImage = () => {
    setPreviewUrl(null);
    // In a real app, you might want to call an onChange to remove the file
  };

  return (
    <div className={`image-uploader ${className}`}>
      {!previewUrl ? (
        <div className="upload-placeholder">
          <label className="btn btn-secondary upload-btn">
            {label}
            <input
              ref={fileInputRef}
              type="file"
              accept="image/*"
              onChange={onFileChange}
              style={{ display: "none" }}
            />
          </label>
          <p className="muted" style={{ fontSize: "0.85rem", marginTop: "10px" }}>
            Format recommandé: carré (1:1)
          </p>
        </div>
      ) : (
        <div className="image-preview-container">
          <img src={previewUrl} alt="Preview" className="image-preview" />
          <button
            type="button"
            className="btn-remove-image"
            onClick={handleRemoveImage}
            aria-label="Supprimer l'image"
          >
            ×
          </button>
        </div>
      )}

      {imageSrc && (
        <ImageCropperModal
          imageSrc={imageSrc}
          onCropComplete={handleCropComplete}
          onCancel={handleCancelCrop}
          aspect={aspect}
        />
      )}
    </div>
  );
}
