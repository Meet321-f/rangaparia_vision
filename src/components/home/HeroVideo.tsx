import React, { useRef } from "react";

interface HeroVideoProps {
  onSwitchToSlider?: () => void;
}

export const HeroVideo: React.FC<HeroVideoProps> = () => {
  const videoRef = useRef<HTMLVideoElement>(null);

  return (
    <section
      className="hero-video-section"
      id="heroVideoSection"
      aria-label="Rangparia Vision welcome film"
    >
      <h1 className="sr-only">
        Rangparia Vision — Luxury Eyewear Atelier, Bilimora
      </h1>
      <div className="hero-video-wrapper">
        <video
          ref={videoRef}
          className="hero-video-element"
          id="heroVideoElement"
          autoPlay
          loop
          muted
          playsInline
          preload="auto"
          aria-hidden="true"
        >
          <source
            src="/uploads/videos/rp_vid_6ad2315b735b48.59298462.mp4"
            type="video/mp4"
          />
          <source
            src="/uploads/videos/rp_vid_6ad22fa971d392.14413929.mp4"
            type="video/mp4"
          />
        </video>
      </div>
    </section>
  );
};
