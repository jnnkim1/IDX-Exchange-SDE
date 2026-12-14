import { useEffect, useRef, useState } from 'react';
import usePropertyPhotos from '../hooks/usePropertyPhotos';

export default function PropertyImageGallery({ images }) {
  const [selectedPhoto, setSelectedPhoto] = useState(null);
  const [lightboxOpen, setLightboxOpen] = useState(false);
  const [failedImages, setFailedImages] = useState([]);
  const photos = usePropertyPhotos(images);
  const parsedImages = photos.filter((image) => !failedImages.includes(image));
  // Keep the selected photo when a broken thumbnail disappears before it.
  const selectedIndex = Math.max(0, parsedImages.indexOf(selectedPhoto));
  const lightboxRef = useRef(null);

  useEffect(() => {
    if (lightboxOpen) {
      lightboxRef.current?.focus();
    }
  }, [lightboxOpen]);

  if (parsedImages.length === 0) {
    return <div className="gallery-placeholder">No images available</div>;
  }

  function changeImage(newIndex) {
    setSelectedPhoto(parsedImages[newIndex]);
  }

  function hideFailedImage(image) {
    setFailedImages((current) => current.includes(image) ? current : [...current, image]);
  }

  function handleLightboxKeyDown(event) {
    if (event.key === 'Escape') {
      setLightboxOpen(false);
    } else if (event.key === 'ArrowLeft') {
      changeImage(
        (selectedIndex - 1 + parsedImages.length) % parsedImages.length
      );
    } else if (event.key === 'ArrowRight') {
      changeImage((selectedIndex + 1) % parsedImages.length);
    }
  }

  const selectedImage = parsedImages[selectedIndex];

  return (
    <div className="property-image-gallery">
      <div className="gallery-main">
        <button
          type="button"
          className="gallery-main-button"
          onClick={() => setLightboxOpen(true)}
          aria-label="Open enlarged property image"
        >
          <img
            key={selectedImage}
            className="gallery-main-image"
            src={selectedImage}
            alt={`Property view ${selectedIndex + 1}`}
            onError={() => hideFailedImage(selectedImage)}
          />
        </button>

        {parsedImages.length > 1 && (
          <>
            <button
              type="button"
              className="carousel-arrow carousel-arrow-left"
              aria-label="Previous property image"
              onClick={() =>
                changeImage(
                  (selectedIndex - 1 + parsedImages.length) % parsedImages.length
                )
              }
            >
              <span aria-hidden="true">&lsaquo;</span>
            </button>

            <span className="carousel-counter">
              {selectedIndex + 1} of {parsedImages.length}
            </span>

            <button
              type="button"
              className="carousel-arrow carousel-arrow-right"
              aria-label="Next property image"
              onClick={() =>
                changeImage((selectedIndex + 1) % parsedImages.length)
              }
            >
              <span aria-hidden="true">&rsaquo;</span>
            </button>
          </>
        )}
      </div>

      {parsedImages.length > 1 && (
        <div className="gallery-thumbnails" aria-label="Property images">
          {parsedImages.map((image, imageIndex) => (
            <button
              type="button"
              key={`${image}-${imageIndex}`}
              className={
                imageIndex === selectedIndex ? 'thumbnail active' : 'thumbnail'
              }
              onClick={() => changeImage(imageIndex)}
              aria-label={`Show property view ${imageIndex + 1}`}
              aria-pressed={imageIndex === selectedIndex}
            >
              <img src={image} alt="" onError={() => hideFailedImage(image)} />
            </button>
          ))}
        </div>
      )}

      {lightboxOpen && (
        <div
          ref={lightboxRef}
          className="lightbox"
          role="dialog"
          aria-modal="true"
          aria-label="Enlarged property image"
          tabIndex={-1}
          onKeyDown={handleLightboxKeyDown}
          onClick={() => setLightboxOpen(false)}
        >
          <button
            type="button"
            className="lightbox-close"
            onClick={() => setLightboxOpen(false)}
            aria-label="Close image"
          >
            <span aria-hidden="true">&times;</span>
          </button>

          {parsedImages.length > 1 && (
            <>
              <button
                type="button"
                className="lightbox-arrow lightbox-arrow-left"
                aria-label="Previous enlarged property image"
                onClick={(event) => {
                  event.stopPropagation();
                  changeImage(
                    (selectedIndex - 1 + parsedImages.length) %
                      parsedImages.length
                  );
                }}
              >
                <span aria-hidden="true">&lsaquo;</span>
              </button>

              <button
                type="button"
                className="lightbox-arrow lightbox-arrow-right"
                aria-label="Next enlarged property image"
                onClick={(event) => {
                  event.stopPropagation();
                  changeImage((selectedIndex + 1) % parsedImages.length);
                }}
              >
                <span aria-hidden="true">&rsaquo;</span>
              </button>
            </>
          )}

          <img
            key={selectedImage}
            src={selectedImage}
            alt={`Enlarged property view ${selectedIndex + 1}`}
            onError={() => hideFailedImage(selectedImage)}
            onClick={(event) => event.stopPropagation()}
          />
        </div>
      )}
    </div>
  );
}
