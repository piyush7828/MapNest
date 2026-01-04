import React, { useEffect, useRef, useState } from "react";
import { AiOutlineCloudUpload } from "react-icons/ai";
import "./UploadImage.css";
import { Button, Group } from "@mantine/core";

const UploadImage = ({
  propertyDetails,
  setPropertyDetails,
  nextStep,
  prevStep,
}) => {
  const [imageURL, setImageURL] = useState(propertyDetails.image || "/hero-image.png");
  const [images, setImages] = useState(
    propertyDetails.images && propertyDetails.images.length > 0
      ? propertyDetails.images
      : propertyDetails.image
      ? [propertyDetails.image]
      : []
  );
  const [isUploading, setIsUploading] = useState(false);
  const fileInputRef = useRef(null);

  // Update state when propertyDetails change
  useEffect(() => {
    if (propertyDetails.images && propertyDetails.images.length > 0) {
      setImages(propertyDetails.images);
      setImageURL(propertyDetails.images[0]);
    } else if (propertyDetails.image) {
      setImageURL(propertyDetails.image);
      setImages([propertyDetails.image]);
    }
  }, [propertyDetails.image, propertyDetails.images]);

  // Convert file to base64
  const convertToBase64 = (file) => {
    return new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.readAsDataURL(file);
      reader.onload = () => resolve(reader.result);
      reader.onerror = (error) => reject(error);
    });
  };

  // Handle file selection
  const handleFileSelect = async (event) => {
    const files = Array.from(event.target.files);
    
    if (files.length === 0) return;

    // Limit to 10 images
    const filesToProcess = files.slice(0, 10);
    setIsUploading(true);

    try {
      const base64Images = await Promise.all(
        filesToProcess.map((file) => {
          // Validate file type
          if (!file.type.startsWith("image/")) {
            throw new Error(`${file.name} is not an image file`);
          }
          // Validate file size (max 5MB per image)
          if (file.size > 5 * 1024 * 1024) {
            throw new Error(`${file.name} is too large. Maximum size is 5MB`);
          }
          return convertToBase64(file);
        })
      );

      // Add new images to existing ones
      const newImages = [...images, ...base64Images];
      setImages(newImages);

      // Set first image as main if not set
      if (!imageURL || imageURL === "/hero-image.png") {
        setImageURL(base64Images[0]);
      }

      console.log(`✅ ${base64Images.length} image(s) converted to base64`);
    } catch (error) {
      console.error("Error converting images:", error);
      alert(error.message || "Failed to process images. Please try again.");
    } finally {
      setIsUploading(false);
      // Reset file input
      if (fileInputRef.current) {
        fileInputRef.current.value = "";
      }
    }
  };

  const removeImage = (index) => {
    const newImages = images.filter((_, i) => i !== index);
    setImages(newImages);
    // Update main image if we removed it
    if (index === 0 && newImages.length > 0) {
      setImageURL(newImages[0]);
    } else if (newImages.length === 0) {
      setImageURL("/hero-image.png");
    }
  };

  const handleNext = () => {
    // Set main image and images array
    const mainImage = imageURL || propertyDetails.image || "/hero-image.png";
    const allImages = images.length > 0 ? images : [];
    setPropertyDetails((prev) => ({
      ...prev,
      image: mainImage,
      images: allImages,
    }));
    nextStep();
  };

  const openFileDialog = () => {
    fileInputRef.current?.click();
  };

  return (
    <div className="flexColCenter uploadWrapper">
      <div style={{ width: "100%", marginBottom: "1rem" }}>
        <h3 style={{ marginBottom: "1rem", textAlign: "center" }}>
          Upload Property Images
        </h3>
        <p style={{ textAlign: "center", color: "grey", marginBottom: "1rem" }}>
          Images will be saved directly to the database (max 10 images, 5MB each)
        </p>

        {/* Hidden file input */}
        <input
          ref={fileInputRef}
          type="file"
          accept="image/*"
          multiple
          style={{ display: "none" }}
          onChange={handleFileSelect}
        />

        <div
          className="flexColCenter uploadZone"
          onClick={openFileDialog}
          style={{
            cursor: "pointer",
            marginBottom: "1rem",
            padding: "2rem",
            border: "2px dashed #ccc",
            borderRadius: "8px",
          }}
        >
          <AiOutlineCloudUpload size={50} color="grey" />
          <span>
            {isUploading
              ? "Processing images..."
              : "Click to Upload Images (Optional)"}
          </span>
          <span
            style={{
              fontSize: "0.8rem",
              color: "grey",
              marginTop: "0.5rem",
            }}
          >
            You can upload up to 10 images
          </span>
        </div>

        {images.length > 0 && (
          <div
            style={{
              display: "grid",
              gridTemplateColumns: "repeat(auto-fill, minmax(150px, 1fr))",
              gap: "1rem",
              marginTop: "1rem",
            }}
          >
            {images.map((img, index) => (
              <div key={index} style={{ position: "relative" }}>
                <img
                  src={img}
                  alt={`Property ${index + 1}`}
                  style={{
                    width: "100%",
                    height: "150px",
                    objectFit: "cover",
                    borderRadius: "8px",
                  }}
                />
                <button
                  onClick={(e) => {
                    e.stopPropagation();
                    removeImage(index);
                  }}
                  style={{
                    position: "absolute",
                    top: "5px",
                    right: "5px",
                    background: "red",
                    color: "white",
                    border: "none",
                    borderRadius: "50%",
                    width: "25px",
                    height: "25px",
                    cursor: "pointer",
                    fontSize: "16px",
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "center",
                  }}
                >
                  ×
                </button>
                {index === 0 && (
                  <div
                    style={{
                      position: "absolute",
                      bottom: "5px",
                      left: "5px",
                      background: "rgba(0,0,0,0.7)",
                      color: "white",
                      padding: "2px 8px",
                      borderRadius: "4px",
                      fontSize: "0.7rem",
                    }}
                  >
                    Main
                  </div>
                )}
              </div>
            ))}
          </div>
        )}
      </div>

      <Group position="center" mt={"xl"}>
        <Button variant="default" onClick={prevStep}>
          Back
        </Button>
        <Button onClick={handleNext} disabled={isUploading}>
          {isUploading ? "Processing..." : "Next"}
        </Button>
      </Group>
    </div>
  );
};

export default UploadImage;
