import React, { useState, useEffect, useCallback, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { ChevronDown } from 'lucide-react';

const HERO_SLIDES = [
  {
    id: 'classroom',
    src: '/school_classroom.jpg',
    mobileSrc: '/school_classroom_mobile.jpg',
    alt: 'Students actively learning with a teacher in a bright smart classroom',
    caption: 'Interactive Smart Classrooms',
    type: 'landscape',
  },
  {
    id: 'stem-lab',
    src: '/school_stem_lab.jpg',
    mobileSrc: '/school_stem_lab_mobile.jpg',
    alt: 'Students collaborating with robotics kits and microscopes in the STEM lab',
    caption: 'Hands-On STEM & Robotics Labs',
    type: 'landscape',
  },
  {
    id: 'library',
    src: '/school_library.jpg',
    mobileSrc: '/school_library_mobile.jpg',
    alt: 'Young learners reading together in a bright, welcoming school library',
    caption: 'Inspiring Library & Reading Spaces',
    type: 'landscape',
  },
];

const AUTO_SLIDE_INTERVAL_MS = 3000;

const slideVariants = {
  enter: (direction) => ({
    x: direction > 0 ? '100%' : '-100%',
    zIndex: 2,
  }),
  center: {
    x: '0%',
    zIndex: 2,
  },
  exit: (direction) => ({
    x: direction > 0 ? '-100%' : '100%',
    zIndex: 1,
  }),
};

export default function HomeScreen() {
  const [[currentIndex, direction], setSlide] = useState([0, 1]);
  const touchStartX = useRef(null);

  const paginate = useCallback((step) => {
    setSlide(([prevIndex]) => {
      const nextIndex = (prevIndex + step + HERO_SLIDES.length) % HERO_SLIDES.length;
      return [nextIndex, step >= 0 ? 1 : -1];
    });
  }, []);

  useEffect(() => {
    const isMobile = window.innerWidth <= 768;
    HERO_SLIDES.forEach((slide) => {
      const img = new Image();
      img.src = isMobile && slide.mobileSrc ? slide.mobileSrc : slide.src;
    });
  }, []);

  useEffect(() => {
    const timer = setInterval(() => {
      paginate(1);
    }, AUTO_SLIDE_INTERVAL_MS);
    return () => clearInterval(timer);
  }, [paginate, currentIndex]);

  const handleTouchStart = (e) => {
    touchStartX.current = e.touches[0].clientX;
  };

  const handleTouchEnd = (e) => {
    if (touchStartX.current === null) return;
    const deltaX = e.changedTouches[0].clientX - touchStartX.current;
    touchStartX.current = null;
    if (Math.abs(deltaX) > 40) {
      paginate(deltaX < 0 ? 1 : -1);
    }
  };

  const scrollToAbout = () => {
    const el = document.getElementById('about');
    if (el) {
      const isMobile = window.innerWidth <= 768;
      const offset = isMobile ? 65 : 80;
      const elementPosition = el.getBoundingClientRect().top;
      const offsetPosition = elementPosition + window.pageYOffset - offset;
      window.scrollTo({ top: offsetPosition, behavior: 'smooth' });
    }
  };

  const activeSlide = HERO_SLIDES[currentIndex];

  return (
    <section
      id="home"
      className="hero-section"
      aria-label="School photo carousel"
      onTouchStart={handleTouchStart}
      onTouchEnd={handleTouchEnd}
    >
      {/* Main carousel stage: full-width cover on both desktop and mobile */}
      <div className="hero-carousel-stage">
        <AnimatePresence initial={false} custom={direction}>
          <motion.div
            key={activeSlide.id}
            custom={direction}
            variants={slideVariants}
            initial="enter"
            animate="center"
            exit="exit"
            transition={{ duration: 0.65, ease: [0.22, 1, 0.36, 1] }}
            className={`hero-slide-frame ${activeSlide.type === 'campus-split' ? 'is-campus-split' : ''}`}
          >
            <picture style={{ width: '100%', height: '100%', display: 'block' }}>
              {activeSlide.mobileSrc && (
                <source media="(max-width: 768px)" srcSet={activeSlide.mobileSrc} />
              )}
              <img
                src={activeSlide.src}
                alt={activeSlide.alt}
                className="hero-slide-img hero-slide-primary"
                loading="eager"
                decoding="async"
              />
            </picture>
            {activeSlide.secondarySrc && (
              <img
                src={activeSlide.secondarySrc}
                alt={activeSlide.secondaryAlt}
                className="hero-slide-img hero-slide-secondary"
                loading={currentIndex === 0 ? 'eager' : 'lazy'}
                decoding="async"
              />
            )}
          </motion.div>
        </AnimatePresence>
      </div>

      {/* Bottom Explore button overlaid cleanly on gradient */}
      <div className="hero-bottom-bar">
        <div className="hero-bottom-content">
          <button
            type="button"
            onClick={scrollToAbout}
            aria-label="Scroll down to About Us"
            className="hero-explore-btn"
          >
            <span>Explore</span>
            <ChevronDown size={14} />
          </button>
        </div>
      </div>

      <style>{`
        /* Mobile-first: full-width 16:9 carousel right below navbar with zero empty dark void */
        .hero-section {
          position: relative;
          width: 100%;
          height: auto;
          min-height: 0;
          overflow: hidden;
          margin: 0;
          padding: calc(62px + env(safe-area-inset-top, 0px)) 0 0;
          background-color: #ffffff;
        }

        .hero-carousel-stage {
          position: relative;
          z-index: 4;
          width: 100%;
          height: calc(100dvh - 62px - env(safe-area-inset-top, 0px));
          min-height: 440px;
          padding: 0;
          overflow: hidden;
          background-color: #ffffff;
        }

        .hero-slide-frame {
          position: absolute;
          inset: 0;
          width: 100%;
          height: 100%;
        }

        .hero-slide-img {
          width: 100%;
          height: 100%;
          object-fit: cover;
          object-position: center;
          display: block;
          border-radius: 0;
          box-shadow: none;
          user-select: none;
          -webkit-user-drag: none;
        }

        .hero-slide-secondary {
          display: none;
        }

        .hero-bottom-bar {
          position: absolute;
          bottom: 0;
          left: 0;
          right: 0;
          z-index: 10;
          padding: 2rem 0.75rem 0.75rem;
          background: linear-gradient(to top, rgba(5, 8, 17, 0.55) 0%, rgba(5, 8, 17, 0.12) 55%, transparent 100%);
          display: flex;
          justify-content: center;
          pointer-events: none;
        }

        .hero-bottom-content {
          display: flex;
          flex-direction: column;
          align-items: center;
          pointer-events: auto;
        }

        .hero-explore-btn {
          background: rgba(15, 23, 42, 0.55);
          backdrop-filter: blur(10px);
          -webkit-backdrop-filter: blur(10px);
          border: 1px solid rgba(255, 255, 255, 0.42);
          color: #ffffff;
          border-radius: 999px;
          padding: 0.32rem 0.95rem;
          min-height: 34px;
          display: flex;
          align-items: center;
          gap: 0.35rem;
          font-size: 0.7rem;
          font-weight: 600;
          letter-spacing: 0.05em;
          text-transform: uppercase;
          cursor: pointer;
          box-shadow: 0 4px 14px rgba(0, 0, 0, 0.3);
          animation: bounceSlow 2.5s infinite;
          transition: background 0.2s ease, transform 0.2s ease;
        }

        .hero-explore-btn:hover {
          background: rgba(255, 255, 255, 0.35);
          transform: translateY(-2px);
        }

        @keyframes bounceSlow {
          0%, 20%, 50%, 80%, 100% {
            transform: translateY(0);
          }
          40% {
            transform: translateY(-5px);
          }
          60% {
            transform: translateY(-2px);
          }
        }

        /* Laptop & Desktop: full-width edge-to-edge coverage with overlaid bottom bar */
        @media (min-width: 769px) {
          .hero-section {
            height: 100dvh;
            min-height: 540px;
            padding: 0;
            background-color: #ffffff;
          }

          .hero-carousel-stage {
            position: absolute;
            top: 72px;
            left: 0;
            right: 0;
            bottom: 0;
            height: auto;
            min-height: 0;
            aspect-ratio: auto;
            padding: 0;
          }

          .hero-slide-frame {
            width: 100%;
            height: 100%;
          }

          .hero-slide-img {
            width: 100%;
            height: 100%;
            border-radius: 0;
            box-shadow: none;
            object-fit: cover;
            object-position: center;
          }

          .hero-slide-frame.is-campus-split {
            display: grid;
            grid-template-columns: 1fr 1fr;
            gap: 3px;
            background-color: #050811;
          }

          .hero-slide-frame.is-campus-split .hero-slide-secondary {
            display: block;
          }

          .hero-slide-frame.is-campus-split .hero-slide-primary {
            object-position: center 55%;
          }

          .hero-slide-frame.is-campus-split .hero-slide-secondary {
            object-position: center 42%;
          }

          .hero-bottom-bar {
            position: absolute;
            bottom: 0;
            left: 0;
            right: 0;
            padding: 2.5rem 1.5rem 1.35rem;
            background: linear-gradient(to top, rgba(5, 8, 17, 0.78) 0%, rgba(5, 8, 17, 0.3) 60%, transparent 100%);
          }
        }
      `}</style>
    </section>
  );
}
