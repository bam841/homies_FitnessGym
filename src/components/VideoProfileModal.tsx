import React from 'react';
import { Link } from 'react-router-dom';
import { IMAGES, LANDING_COPY } from '../data/mockData';
import { MaterialIcon } from './MaterialIcon';

export interface VideoProfileModalProps {
  readonly isOpen: boolean;
  readonly onClose: () => void;
}

export const VideoProfileModal: React.FC<VideoProfileModalProps> = ({ isOpen, onClose }) => {
  if (!isOpen) {
    return null;
  }

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="video-modal-title"
      className="fixed inset-0 z-50 bg-surface/90 dark:bg-surface/90 flex items-center justify-center p-gutter-lg"
    >
      <div className="w-full max-w-2xl bg-surface-container dark:bg-surface-container border border-outline-variant dark:border-outline-variant rounded-md overflow-hidden flex flex-col">
        <div className="flex items-center justify-between px-gutter-lg py-gutter-md border-b border-outline-variant dark:border-outline-variant">
          <h2
            id="video-modal-title"
            className="font-headline text-headline-sm text-on-surface dark:text-on-surface"
          >
            {LANDING_COPY.videoModalTitle}
          </h2>
          <button
            type="button"
            aria-label="Close video profile"
            onClick={onClose}
            className="inline-flex items-center justify-center w-8 h-8 rounded bg-surface-container-high dark:bg-surface-container-high text-on-surface-variant dark:text-on-surface-variant hover:text-primary dark:hover:text-primary transition-colors duration-state-change"
          >
            <MaterialIcon name="close" className="text-body-lg" />
          </button>
        </div>

        <div className="relative h-72 bg-surface dark:bg-surface overflow-hidden">
          <img
            src={IMAGES.heroAthlete}
            alt={IMAGES.heroAthleteAlt}
            className="w-full h-full object-cover opacity-75"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-surface via-surface/30 to-transparent" />
          <div className="absolute inset-0 flex flex-col items-center justify-center gap-gutter-sm p-gutter-lg text-center">
            <span className="inline-flex items-center justify-center w-14 h-14 rounded-full bg-primary dark:bg-primary text-on-primary dark:text-on-primary">
              <MaterialIcon name="play_arrow" filled className="text-headline-md" />
            </span>
            <p className="font-body text-body-md text-on-surface dark:text-on-surface max-w-md">
              {LANDING_COPY.videoModalDescription}
            </p>
          </div>
        </div>

        <div className="px-gutter-lg py-gutter-md flex items-center justify-end gap-gutter-md border-t border-outline-variant dark:border-outline-variant">
          <button
            type="button"
            onClick={onClose}
            className="px-gutter-md py-gutter-sm rounded border border-outline-variant dark:border-outline-variant text-on-surface-variant dark:text-on-surface-variant hover:text-on-surface dark:hover:text-on-surface font-label text-label-md transition-colors duration-state-change"
          >
            Close
          </button>
          <Link
            to="/dashboard/booking"
            onClick={onClose}
            className="inline-flex items-center justify-center bg-primary dark:bg-primary text-on-primary dark:text-on-primary font-label text-label-md px-gutter-lg py-gutter-sm rounded hover:bg-on-primary-container dark:hover:bg-on-primary-container transition-colors duration-state-change"
          >
            {LANDING_COPY.primaryCta}
          </Link>
        </div>
      </div>
    </div>
  );
};

export default VideoProfileModal;
