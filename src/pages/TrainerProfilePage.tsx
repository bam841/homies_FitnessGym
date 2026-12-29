import React from 'react';
import { Link, useParams } from 'react-router-dom';
import { BRAND } from '../data/mockData';
import { useBookingsContext } from '../context/BookingsContext';
import { MaterialIcon } from '../components/MaterialIcon';
import { StatusPill } from '../components/StatusPill';

export interface TrainerProfilePageProps {
  readonly className?: string;
}

export const TrainerProfilePage: React.FC<TrainerProfilePageProps> = ({ className = '' }) => {
  const { trainerId } = useParams<{ trainerId: string }>();
  const { trainers } = useBookingsContext();

  const trainer = trainers.find((item) => item.id === trainerId);
  const otherTrainers = trainers.filter((item) => item.id !== trainerId);

  return (
    <div
      className={`min-h-screen flex flex-col bg-surface dark:bg-surface text-on-surface dark:text-on-surface ${className}`.trim()}
    >
      <header className="border-b border-outline-variant dark:border-outline-variant bg-surface dark:bg-surface">
        <div className="max-w-7xl mx-auto px-gutter-lg py-gutter-md flex items-center justify-between gap-gutter-md">
          <Link to="/" className="inline-flex items-center gap-gutter-sm">
            <span
              className="inline-flex items-center justify-center w-8 h-8 rounded-full border-4 border-primary dark:border-primary"
              aria-hidden="true"
            />
            <span className="font-display text-headline-sm italic tracking-tight text-primary dark:text-primary uppercase">
              {BRAND.name}
            </span>
          </Link>

          <div className="flex items-center gap-gutter-sm">
            <Link
              to="/#trainers"
              className="inline-flex items-center gap-gutter-xs bg-surface-container dark:bg-surface-container border border-outline-variant dark:border-outline-variant text-on-surface dark:text-on-surface hover:border-primary dark:hover:border-primary hover:text-primary dark:hover:text-primary font-label text-label-md px-gutter-md py-gutter-sm rounded transition-colors duration-state-change"
            >
              <MaterialIcon name="arrow_back" className="text-body-md" />
              <span>All Trainers</span>
            </Link>
            <Link
              to="/booking"
              className="inline-flex items-center justify-center bg-primary dark:bg-primary text-on-primary dark:text-on-primary hover:bg-on-primary-container dark:hover:bg-on-primary-container font-label text-label-md px-gutter-md py-gutter-sm rounded transition-colors duration-state-change"
            >
              Book Session
            </Link>
          </div>
        </div>
      </header>

      <main className="flex-1 max-w-7xl w-full mx-auto px-gutter-lg py-gutter-xl flex flex-col gap-gutter-xl">
        {!trainer ? (
          <section className="bg-surface-container dark:bg-surface-container border border-outline-variant dark:border-outline-variant rounded-md p-gutter-xl text-center flex flex-col items-center gap-gutter-md">
            <MaterialIcon name="person_off" className="text-primary dark:text-primary text-display-lg" />
            <h1 className="font-display text-headline-md text-on-surface dark:text-on-surface">
              Trainer Profile Not Found
            </h1>
            <p className="font-body text-body-md text-on-surface-variant dark:text-on-surface-variant">
              The coach profile you requested could not be found. Browse our active personal trainers below.
            </p>
            <Link
              to="/"
              className="inline-flex items-center justify-center bg-primary dark:bg-primary text-on-primary dark:text-on-primary font-label text-label-md px-gutter-lg py-gutter-sm rounded"
            >
              Return Home
            </Link>
          </section>
        ) : (
          <>
            <section className="grid grid-cols-1 lg:grid-cols-12 gap-gutter-xl items-start">
              <div className="lg:col-span-4">
                <div className="rounded-md border border-outline-variant dark:border-outline-variant bg-surface-container dark:bg-surface-container p-gutter-xl flex flex-col gap-gutter-lg">
                  <div className="flex items-center justify-between gap-gutter-sm">
                    <StatusPill
                      label={trainer.available ? 'Available for Booking' : 'Currently Fully Booked'}
                      tone={trainer.available ? 'primary' : 'error'}
                      uppercase
                    />
                    <MaterialIcon
                      name={trainer.icon}
                      className="text-primary dark:text-primary text-headline-md"
                    />
                  </div>

                  <div className="py-gutter-xl border-y border-outline-variant dark:border-outline-variant flex flex-col items-center justify-center gap-gutter-sm text-center">
                    <div className="w-24 h-24 rounded-full bg-surface dark:bg-surface border-2 border-primary dark:border-primary flex items-center justify-center">
                      <span className="font-display text-headline-lg text-primary dark:text-primary">
                        {trainer.initials}
                      </span>
                    </div>
                    <span className="font-label text-label-sm uppercase tracking-widest text-on-surface-variant dark:text-on-surface-variant">
                      {BRAND.tagline}
                    </span>
                  </div>

                  <div className="flex flex-col gap-gutter-xs">
                    <span className="font-label text-label-sm uppercase text-on-surface-variant dark:text-on-surface-variant">
                      Availability Note
                    </span>
                    <p className="font-body text-body-md text-on-surface dark:text-on-surface">
                      {trainer.availabilityNote}
                    </p>
                  </div>
                </div>
              </div>

              <div className="lg:col-span-8 flex flex-col gap-gutter-lg">
                <div className="flex flex-col gap-gutter-xs">
                  <span className="font-label text-label-sm uppercase tracking-widest text-primary dark:text-primary">
                    {trainer.role}
                  </span>
                  <h1 className="font-display text-display-lg-mobile md:text-display-lg text-on-surface dark:text-on-surface">
                    {trainer.name}
                  </h1>
                  <p className="font-body text-body-lg text-on-surface-variant dark:text-on-surface-variant max-w-prose">
                    {trainer.tagline}
                  </p>
                </div>

                <div className="grid grid-cols-3 gap-gutter-md">
                  <article className="bg-surface-container dark:bg-surface-container border border-outline-variant dark:border-outline-variant rounded-md p-gutter-md flex flex-col gap-gutter-xs">
                    <span className="font-label text-label-sm uppercase text-on-surface-variant dark:text-on-surface-variant">
                      Experience
                    </span>
                    <span className="font-display text-headline-sm text-on-surface dark:text-on-surface tabular-nums">
                      {trainer.yearsExperience}
                    </span>
                  </article>
                  <article className="bg-surface-container dark:bg-surface-container border border-outline-variant dark:border-outline-variant rounded-md p-gutter-md flex flex-col gap-gutter-xs">
                    <span className="font-label text-label-sm uppercase text-on-surface-variant dark:text-on-surface-variant">
                      Sessions
                    </span>
                    <span className="font-display text-headline-sm text-on-surface dark:text-on-surface tabular-nums">
                      {trainer.sessionsCoached}
                    </span>
                  </article>
                  <article className="bg-surface-container dark:bg-surface-container border border-outline-variant dark:border-outline-variant rounded-md p-gutter-md flex flex-col gap-gutter-xs">
                    <span className="font-label text-label-sm uppercase text-on-surface-variant dark:text-on-surface-variant">
                      Client Rating
                    </span>
                    <span className="font-display text-headline-sm text-primary dark:text-primary tabular-nums">
                      {trainer.rating}
                    </span>
                  </article>
                </div>

                <div className="bg-surface-container dark:bg-surface-container border border-outline-variant dark:border-outline-variant rounded-md p-gutter-lg flex flex-col gap-gutter-md">
                  <h2 className="font-headline text-headline-sm text-on-surface dark:text-on-surface">
                    Background &amp; Coaching Philosophy
                  </h2>
                  <p className="font-body text-body-md text-on-surface-variant dark:text-on-surface-variant">
                    {trainer.bio}
                  </p>
                  <blockquote className="border-l-2 border-primary dark:border-primary pl-gutter-md font-body text-body-md italic text-on-surface dark:text-on-surface">
                    &ldquo;{trainer.philosophy}&rdquo;
                  </blockquote>
                </div>

                <div className="bg-surface-container dark:bg-surface-container border border-primary dark:border-primary rounded-md p-gutter-lg flex flex-col gap-gutter-md">
                  <div className="flex flex-wrap items-center justify-between gap-gutter-sm">
                    <span className="font-headline text-headline-sm text-on-surface dark:text-on-surface">
                      Personal Training Rates
                    </span>
                    <span className="font-label text-label-sm uppercase text-primary dark:text-primary">
                      Open Daily · 6AM – 10PM
                    </span>
                  </div>

                  {trainer.available ? (
                    <div className="flex flex-wrap items-center gap-gutter-md">
                      <Link
                        to={`/booking?trainer=${trainer.id}&pt=single`}
                        className="inline-flex items-center justify-center bg-surface dark:bg-surface border border-primary dark:border-primary text-primary dark:text-primary hover:bg-primary dark:hover:bg-primary hover:text-on-primary dark:hover:text-on-primary font-label text-label-lg px-gutter-lg py-gutter-md rounded transition-colors duration-state-change"
                      >
                        Book 1 Session · ₱300
                      </Link>
                      <Link
                        to={`/booking?trainer=${trainer.id}&pt=promo12`}
                        className="inline-flex items-center justify-center bg-primary dark:bg-primary text-on-primary dark:text-on-primary hover:bg-on-primary-container dark:hover:bg-on-primary-container font-label text-label-lg px-gutter-lg py-gutter-md rounded transition-colors duration-state-change"
                      >
                        Book PT Promo (12 Sessions) · ₱2,000
                      </Link>
                    </div>
                  ) : (
                    <div className="flex flex-wrap items-center justify-between gap-gutter-md">
                      <p className="font-body text-body-sm text-error dark:text-error">
                        {trainer.name} is currently fully booked. You can still book a gym pass or choose another available coach.
                      </p>
                      <Link
                        to="/booking"
                        className="inline-flex items-center justify-center bg-primary dark:bg-primary text-on-primary dark:text-on-primary font-label text-label-md px-gutter-lg py-gutter-sm rounded"
                      >
                        View Available Coaches
                      </Link>
                    </div>
                  )}
                </div>
              </div>
            </section>

            <section className="grid grid-cols-1 lg:grid-cols-12 gap-gutter-lg">
              <article className="lg:col-span-5 bg-surface-container dark:bg-surface-container border border-outline-variant dark:border-outline-variant rounded-md p-gutter-lg flex flex-col gap-gutter-md">
                <h2 className="font-headline text-headline-sm text-on-surface dark:text-on-surface">
                  Certifications &amp; Specialties
                </h2>
                <ul className="flex flex-col gap-gutter-sm">
                  {trainer.certifications.map((cert) => (
                    <li
                      key={cert}
                      className="flex items-start gap-gutter-sm font-body text-body-md text-on-surface dark:text-on-surface"
                    >
                      <MaterialIcon
                        name="verified"
                        className="text-primary dark:text-primary text-body-lg shrink-0 mt-0.5"
                      />
                      <span>{cert}</span>
                    </li>
                  ))}
                </ul>
                <div className="flex flex-wrap gap-gutter-xs pt-gutter-sm border-t border-outline-variant dark:border-outline-variant">
                  {trainer.specialties.map((specialty) => (
                    <span
                      key={specialty}
                      className="px-gutter-sm py-gutter-xs rounded bg-surface dark:bg-surface border border-outline-variant dark:border-outline-variant font-label text-label-sm text-on-surface-variant dark:text-on-surface-variant"
                    >
                      {specialty}
                    </span>
                  ))}
                </div>
              </article>

              <article className="lg:col-span-3 bg-surface-container dark:bg-surface-container border border-outline-variant dark:border-outline-variant rounded-md p-gutter-lg flex flex-col gap-gutter-md">
                <h2 className="font-headline text-headline-sm text-on-surface dark:text-on-surface">
                  Coaching Focus
                </h2>
                <div className="flex flex-col gap-gutter-md">
                  {trainer.focusMetrics.map((metric) => (
                    <div key={metric.id} className="flex flex-col gap-gutter-xs">
                      <div className="flex items-center justify-between">
                        <span className="font-label text-label-md text-on-surface dark:text-on-surface">
                          {metric.label}
                        </span>
                        <span className="font-mono text-mono-md text-primary dark:text-primary tabular-nums">
                          {metric.percentage}%
                        </span>
                      </div>
                      <div className="w-full h-1.5 bg-surface-container-highest dark:bg-surface-container-highest rounded-full overflow-hidden">
                        <div className={`h-full bg-primary dark:bg-primary ${metric.widthClass}`} />
                      </div>
                    </div>
                  ))}
                </div>
              </article>

              <article className="lg:col-span-4 bg-surface-container dark:bg-surface-container border border-outline-variant dark:border-outline-variant rounded-md p-gutter-lg flex flex-col gap-gutter-md">
                <h2 className="font-headline text-headline-sm text-on-surface dark:text-on-surface">
                  Weekly Floor Schedule
                </h2>
                <div className="flex flex-col gap-gutter-sm">
                  {trainer.weeklySchedule.map((slot) => (
                    <div
                      key={`${slot.days}-${slot.hours}`}
                      className="bg-surface dark:bg-surface border border-outline-variant dark:border-outline-variant rounded p-gutter-md flex flex-col gap-gutter-xs"
                    >
                      <div className="flex items-center justify-between gap-gutter-sm">
                        <span className="font-label text-label-md text-on-surface dark:text-on-surface">
                          {slot.days}
                        </span>
                        <span className="font-mono text-label-sm text-primary dark:text-primary tabular-nums">
                          {slot.hours}
                        </span>
                      </div>
                      <span className="font-body text-body-sm text-on-surface-variant dark:text-on-surface-variant">
                        {slot.focus}
                      </span>
                    </div>
                  ))}
                </div>
              </article>
            </section>

            <section className="flex flex-col gap-gutter-md pt-gutter-md border-t border-outline-variant dark:border-outline-variant">
              <h2 className="font-headline text-headline-sm text-on-surface dark:text-on-surface">
                Meet Other Coaches
              </h2>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-gutter-md">
                {otherTrainers.map((other) => (
                  <Link
                    key={other.id}
                    to={`/trainers/${other.id}`}
                    className="bg-surface-container dark:bg-surface-container border border-outline-variant dark:border-outline-variant hover:border-primary dark:hover:border-primary rounded-md p-gutter-md flex items-center gap-gutter-md transition-colors duration-state-change"
                  >
                    <div className="w-12 h-12 rounded-full bg-surface dark:bg-surface border border-primary dark:border-primary flex items-center justify-center shrink-0">
                      <span className="font-display text-label-lg text-primary dark:text-primary">
                        {other.initials}
                      </span>
                    </div>
                    <div className="min-w-0 flex flex-col gap-gutter-xs">
                      <span className="font-headline text-body-lg font-bold text-on-surface dark:text-on-surface truncate">
                        {other.name}
                      </span>
                      <span className="font-body text-body-sm text-on-surface-variant dark:text-on-surface-variant truncate">
                        {other.role}
                      </span>
                    </div>
                  </Link>
                ))}
              </div>
            </section>
          </>
        )}
      </main>

      <footer className="bg-surface-container dark:bg-surface-container border-t border-outline-variant dark:border-outline-variant py-gutter-xl">
        <div className="max-w-7xl mx-auto px-gutter-lg flex flex-col md:flex-row items-center justify-between gap-gutter-md">
          <Link
            to="/"
            className="font-display text-headline-sm italic font-black tracking-tight text-primary dark:text-primary uppercase"
          >
            {BRAND.name}
          </Link>
          <span className="font-body text-body-sm text-on-surface-variant dark:text-on-surface-variant">
            {BRAND.footerSchedule}
          </span>
          <span className="font-body text-body-sm text-on-surface-variant dark:text-on-surface-variant">
            {BRAND.copyright}
          </span>
        </div>
      </footer>
    </div>
  );
};

export default TrainerProfilePage;
