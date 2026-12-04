import { useState, useEffect, useCallback } from 'react';
import { Maximize2, X, ChevronLeft, ChevronRight } from 'lucide-react';
import { SectionHeader } from '../ui';
import about1 from '../../assets/images/about-1.jpeg';
import about2 from '../../assets/images/about-2.jpeg';
import about3 from '../../assets/images/about-3.jpeg';

const galleryPhotos = [
  {
    src: about1,
    alt: 'Minister leading prayer with a microphone during an RCN Build Up Service',
    objectPosition: 'object-[center_18%]',
  },
  {
    src: about2,
    alt: 'Members lifting hands in worship during an RCN Build Up Service',
    objectPosition: 'object-top',
  },
  {
    src: about3,
    alt: 'Believer bowed in prayer with clasped hands at an RCN service',
    objectPosition: 'object-[center_28%]',
  },
];

const Gallery = () => {
  const [selectedIndex, setSelectedIndex] = useState(null);

  const closeModal = useCallback(() => setSelectedIndex(null), []);

  const showPrev = useCallback((e) => {
    e?.stopPropagation();
    setSelectedIndex((prev) =>
      prev === null ? null : (prev - 1 + galleryPhotos.length) % galleryPhotos.length
    );
  }, []);

  const showNext = useCallback((e) => {
    e?.stopPropagation();
    setSelectedIndex((prev) =>
      prev === null ? null : (prev + 1) % galleryPhotos.length
    );
  }, []);

  useEffect(() => {
    if (selectedIndex === null) return;
    const handleKeyDown = (e) => {
      if (e.key === 'Escape') closeModal();
      if (e.key === 'ArrowLeft') showPrev();
      if (e.key === 'ArrowRight') showNext();
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [selectedIndex, closeModal, showPrev, showNext]);

  const activePhoto = selectedIndex !== null ? galleryPhotos[selectedIndex] : null;

  return (
    <section
      className="section-padding bg-[#FAF8F2] dark:bg-[#101A30] transition-colors"
      aria-label="Gallery"
    >
      <div className="container-custom">
        <SectionHeader
          eyebrow="Moments"
          title="Gallery"
          description="Fellowship, prayer, and worship gatherings across our community."
          className="mb-12"
        />

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
          {galleryPhotos.map((photo, index) => (
            <button
              key={photo.alt}
              type="button"
              onClick={() => setSelectedIndex(index)}
              aria-label={`Enlarge photo: ${photo.alt}`}
              className="group relative h-64 sm:h-72 w-full rounded-2xl overflow-hidden bg-white dark:bg-[#141F36] border border-[rgba(20,33,61,0.08)] dark:border-white/10 shadow-sm hover:shadow-xl hover:border-[#D4A84F]/50 transition-all duration-300 focus:outline-none focus:ring-2 focus:ring-[#D4A84F] cursor-pointer text-left"
            >
              <img
                src={photo.src}
                alt={photo.alt}
                loading="lazy"
                className={`w-full h-full object-cover ${photo.objectPosition} transition-transform duration-500 group-hover:scale-105`}
              />
              <div
                className="absolute inset-0 bg-[#14213D]/0 group-hover:bg-[#14213D]/35 transition-colors duration-300 flex items-center justify-center"
                aria-hidden="true"
              >
                <span className="w-11 h-11 rounded-full bg-white/90 dark:bg-[#14213D]/90 text-[#14213D] dark:text-[#D4A84F] flex items-center justify-center opacity-0 group-hover:opacity-100 group-focus-visible:opacity-100 transition-opacity duration-300 shadow-lg">
                  <Maximize2 className="w-5 h-5" />
                </span>
              </div>
            </button>
          ))}
        </div>
      </div>

      {/* Lightbox Modal */}
      {activePhoto && (
        <div
          className="fixed inset-0 z-50 bg-black/85 backdrop-blur-sm flex items-center justify-center p-4"
          role="dialog"
          aria-modal="true"
          aria-label="Enlarged gallery photo"
          onClick={closeModal}
        >
          <button
            type="button"
            onClick={closeModal}
            aria-label="Close enlarged photo"
            className="absolute top-4 right-4 sm:top-6 sm:right-6 w-11 h-11 rounded-full bg-white/15 hover:bg-white/25 text-white flex items-center justify-center transition-colors focus:outline-none focus:ring-2 focus:ring-[#D4A84F] cursor-pointer"
          >
            <X className="w-6 h-6" aria-hidden="true" />
          </button>

          <button
            type="button"
            onClick={showPrev}
            aria-label="Previous photo"
            className="absolute left-3 sm:left-6 top-1/2 -translate-y-1/2 w-11 h-11 rounded-full bg-white/15 hover:bg-white/25 text-white flex items-center justify-center transition-colors focus:outline-none focus:ring-2 focus:ring-[#D4A84F] cursor-pointer"
          >
            <ChevronLeft className="w-6 h-6" aria-hidden="true" />
          </button>

          <div
            className="max-w-4xl w-full flex flex-col items-center gap-3"
            onClick={(e) => e.stopPropagation()}
          >
            <img
              src={activePhoto.src}
              alt={activePhoto.alt}
              className="max-h-[80vh] w-auto max-w-full object-contain rounded-2xl shadow-2xl"
            />
            <p className="text-white/80 text-xs sm:text-sm text-center px-4">
              {activePhoto.alt}
            </p>
          </div>

          <button
            type="button"
            onClick={showNext}
            aria-label="Next photo"
            className="absolute right-3 sm:right-6 top-1/2 -translate-y-1/2 w-11 h-11 rounded-full bg-white/15 hover:bg-white/25 text-white flex items-center justify-center transition-colors focus:outline-none focus:ring-2 focus:ring-[#D4A84F] cursor-pointer"
          >
            <ChevronRight className="w-6 h-6" aria-hidden="true" />
          </button>
        </div>
      )}
    </section>
  );
};

export default Gallery;
