export interface HeroSlide {
  readonly id: number;
  readonly headline: string;
  readonly subcopy: string;
}

export interface TickerItem {
  readonly id: string;
  readonly label: string;
  readonly tabular?: boolean;
}

export interface ServiceProgram {
  readonly id: string;
  readonly icon: string;
  readonly title: string;
  readonly description: string;
  readonly featured: boolean;
  readonly ctaLabel: string;
  readonly to: string;
}

export interface WhyChooseFeature {
  readonly id: string;
  readonly icon: string;
  readonly title: string;
  readonly description: string;
  readonly to?: string;
}

export interface SkillMetric {
  readonly id: string;
  readonly label: string;
  readonly percentage: number;
  readonly widthClass: string;
}

export interface AchievementStat {
  readonly id: string;
  readonly value: string;
  readonly label: string;
  readonly outlined: boolean;
}

export interface SidebarNavItem {
  readonly id: string;
  readonly label: string;
  readonly icon: string;
  readonly to: string;
}

export interface InventoryItem {
  readonly id: string;
  readonly name: string;
  readonly category: string;
  readonly inStock: number;
  readonly reorderLevel: number;
  readonly unitCostFormatted: string;
  readonly status: 'low' | 'ok';
  readonly showOnOverview: boolean;
}

export interface InventoryCategoryCard {
  readonly id: string;
  readonly title: string;
  readonly imageSrc: string;
  readonly imageAlt: string;
  readonly badgeText: string;
  readonly badgeTone: 'default' | 'error';
  readonly to: string;
}

export interface RestockQueueItem {
  readonly id: string;
  readonly name: string;
  readonly remainingLabel: string;
  readonly isCritical: boolean;
  readonly widthClass: string;
  readonly imageSrc: string;
  readonly imageAlt: string;
}

export interface RevenueMixItem {
  readonly id: string;
  readonly label: string;
  readonly amountShort: string;
  readonly amountFull: string;
  readonly shareLabel: string;
  readonly widthClass: string;
}

export interface FinancialEntry {
  readonly id: string;
  readonly date: string;
  readonly description: string;
  readonly stream: string;
  readonly amountFormatted: string;
  readonly isExpense: boolean;
}

export interface EquipmentZone {
  readonly id: string;
  readonly name: string;
  readonly statusLabel: string;
  readonly status: 'active' | 'maintenance';
  readonly notes: string;
}

export type EquipmentShowcaseCategory = 'all' | 'strength' | 'cardio' | 'turf' | 'recovery';

export interface EquipmentShowcaseItem {
  readonly id: string;
  readonly name: string;
  readonly category: Exclude<EquipmentShowcaseCategory, 'all'>;
  readonly zoneLabel: string;
  readonly unitCount: string;
  readonly brandSpec: string;
  readonly description: string;
  readonly highlights: readonly string[];
  readonly imageSrc: string;
  readonly imageAlt: string;
  readonly readyLabel: string;
}

export interface TrainerScheduleSlot {
  readonly days: string;
  readonly hours: string;
  readonly focus: string;
}

export interface TrainerFocusMetric {
  readonly id: string;
  readonly label: string;
  readonly percentage: number;
  readonly widthClass: string;
}

export interface PersonalTrainer {
  readonly id: string;
  readonly name: string;
  readonly initials: string;
  readonly icon: string;
  readonly role: string;
  readonly tagline: string;
  readonly bio: string;
  readonly philosophy: string;
  readonly yearsExperience: string;
  readonly sessionsCoached: string;
  readonly rating: string;
  readonly available: boolean;
  readonly availabilityNote: string;
  readonly certifications: readonly string[];
  readonly specialties: readonly string[];
  readonly focusMetrics: readonly TrainerFocusMetric[];
  readonly weeklySchedule: readonly TrainerScheduleSlot[];
}

export type MemberStatus = 'pending' | 'active' | 'expiring' | 'expired';

export interface SubscriptionOption {
  readonly id: string;
  readonly name: string;
  readonly durationDays: number;
  readonly durationLabel: string;
  readonly feeFormatted: string;
  readonly description: string;
  readonly popular?: boolean;
}

export interface ClubMember {
  readonly id: string;
  readonly name: string;
  readonly plan: string;
  readonly durationDays: number;
  readonly monthlyFeeFormatted: string;
  readonly lastCheckIn: string;
  readonly activatedOn: string | null;
  readonly sessionEnds: string;
  readonly status: MemberStatus;
  readonly bookingId?: string;
  readonly trainerId?: string;
  readonly trainerName?: string;
  readonly trainerPackageLabel?: string;
}

export type RateCategory = 'regular' | 'student';
export type BookingPlanKey = 'daily' | 'monthly' | 'yearly';
export type TrainerPackageKey = 'none' | 'single' | 'promo12';

export interface MembershipPlan {
  readonly key: BookingPlanKey;
  readonly eyebrow: string;
  readonly label: string;
  readonly duration: string;
  readonly durationDays: number;
  readonly regularPrice: number;
  readonly studentPrice: number;
  readonly hasStudentDiscount: boolean;
  readonly unitLabel: string;
  readonly description: string;
  readonly footnote: string;
  readonly bestValue: boolean;
  readonly badgeNote?: string;
}

export interface TrainerPackageOption {
  readonly key: TrainerPackageKey;
  readonly label: string;
  readonly price: number;
  readonly priceFormatted: string;
  readonly sessionsLabel: string;
  readonly description: string;
  readonly badge?: string;
}

export type BookingRecordStatus = 'Pending' | 'Active' | 'Checked In';

export interface MembershipBookingRecord {
  readonly id: string;
  readonly memberName: string;
  readonly passType: string;
  readonly durationDays: number;
  readonly startDate: string;
  readonly amountFormatted: string;
  readonly status: BookingRecordStatus;
  readonly trainerId?: string;
  readonly trainerName?: string;
  readonly trainerPackageLabel?: string;
}

export interface ClubSettingsData {
  readonly clubName: string;
  readonly currency: string;
  readonly operatingHours: string;
  readonly lowStockThreshold: number;
}

export const BRAND = {
  name: 'HOMIES FITNESS GYM',
  tagline: 'STAY DISCIPLINED',
  footerSchedule: 'Open Daily · 6:00 AM – 10:00 PM · Homies Fitness Gym',
  copyright: '© 2026 Homies Fitness Gym',
  managerName: 'Alex Fox',
  managerRole: 'Club Manager',
  managerAvatar: '/images/manager-avatar.jpg',
} as const;

export const IMAGES = {
  heroAthlete: '/images/hero-athlete.jpg',
  heroAthleteAlt: 'Athlete standing over a loaded barbell in a dark strength gym',
  whyChooseTrainers: '/images/inside-homies-fitness-gym.jpg',
  whyChooseTrainersAlt: 'Homies Fitness members in front of the Stay Disciplined wall sign',
  whyChooseEquipment: '/images/why-cardio.jpg',
  whyChooseEquipmentAlt: 'Matte black assault bike and kettlebells on commercial gym turf',
  inventoryWeights: '/images/equip-free-weights.jpg',
  inventorySupplements: '/images/supplements-recovery.jpg',
  managerAvatar: '/images/manager-avatar.jpg',
  equipPowerRacks: '/images/equip-power-racks.jpg',
  equipCables: '/images/equip-cables.jpg',
} as const;

export const LANDING_COPY = {
  navLeft: [
    { label: 'Home', to: '/#hero', hasChevron: false },
    { label: 'Equipment', to: '/#equipment', hasChevron: false },
    { label: 'Services', to: '/#services', hasChevron: true },
  ],
  navRight: [
    { label: 'Trainers', to: '/#trainers', hasChevron: false },
    { label: 'Booking & Rates', to: '/booking', hasChevron: false },
    { label: 'Sign in', to: '/login', hasChevron: false },
  ],
  primaryCta: 'Book a Session',
  secondaryCta: 'Watch Video Profile',
  seeAllServicesCta: 'View Rates & Book Now',
  aboutHeadingPrefix: 'We Provide The ',
  aboutHeadingHighlight1: 'Best',
  aboutHeadingMiddle: ' Facilities & Training ',
  aboutHeadingHighlight2: 'Solution',
  aboutBody:
    'Stay disciplined every day from 6:00 AM to 10:00 PM. Every square foot is engineered for purposeful movement—Olympic lifting platforms, calibrated free weights, turf conditioning lanes, and personal coaching.',
  aboutCta: 'Explore Our Equipment',
  servicesEyebrow: 'Our Services',
  servicesHeading: 'Three ways to train here',
  equipmentEyebrow: 'Floor & Gear',
  equipmentHeading: 'What you can train on',
  equipmentSubcopy:
    'Inspect every strength zone, free-weight wall, cardio machine, and conditioning lane available on the Homies Fitness Gym floor.',
  trainersEyebrow: 'Personal Trainers',
  trainersHeading: 'Train with a coach who knows the floor',
  trainersSubcopy:
    'Book 1-on-1 personal training for ₱300 per session or save ₱1,600 with our PT Promo (₱2,000 for 12 sessions). Inspect any coach background before booking.',
  whyUsHeadingPrefix: 'Why members keep ',
  whyUsHeadingHighlight: 'coming back',
  whyUsBody:
    'We combine commercial-grade training floors, attentive coaches, student-friendly rates, and a welcoming member community built for long-term consistency.',
  achievementsEyebrow: 'Our Achievement & Skills',
  achievementsHeading: 'The numbers that matter before your first visit',
  achievementsBody:
    'Open every day from 6:00 AM to 10:00 PM. Walk in for ₱200 with a student ID, or book a coach for ₱300 a session.',
  videoModalTitle: 'Homies Fitness Gym — Stay Disciplined',
  videoModalDescription:
    'Open daily 6:00 AM – 10:00 PM. Tour our commercial strength floor, calibrated Olympic platforms, conditioning turf lanes, and personal coaching stations.',
} as const;

export const HERO_SLIDES: readonly HeroSlide[] = [
  {
    id: 0,
    headline: 'Stay Disciplined. Train At Homies Fitness Gym',
    subcopy:
      'Open daily 6:00 AM – 10:00 PM. Enjoy first-timer daily walk-in passes starting at ₱200, student & regular monthly rates, and 1-on-1 personal coaching.',
  },
  {
    id: 1,
    headline: 'Grow Your Strength With Homies Fitness Gym',
    subcopy:
      'Train on calibrated Olympic power racks, free-weight walls, and commercial plate-loaded hypertrophy machines built for measurable gains.',
  },
  {
    id: 2,
    headline: 'Personal Coaching Built Around Your Goals',
    subcopy:
      'Pair your membership with certified coaches for ₱300 per session—or lock in our 12-session PT Promo for just ₱2,000.',
  },
];

export const TICKER_ITEMS: readonly TickerItem[] = [
  { id: 'beginner', label: 'Beginner Friendly' },
  { id: 'consultancy', label: 'Live Consultancy' },
  { id: 'hours', label: 'Open Daily 6AM – 10PM', tabular: true },
  { id: 'pt-promo', label: 'PT Promo ₱2,000 / 12 Sessions', tabular: true },
  { id: 'discipline', label: 'Stay Disciplined' },
];

export const SERVICE_PROGRAMS: readonly ServiceProgram[] = [
  {
    id: 'strength-training',
    icon: 'fitness_center',
    title: 'Strength Training',
    description:
      'Progressive barbell, kettlebell, and functional resistance programming led by certified strength coaches.',
    featured: false,
    ctaLabel: 'See Details',
    to: '/booking',
  },
  {
    id: 'body-building',
    icon: 'exercise',
    title: 'Body Building',
    description:
      'Structured hypertrophy splits, biomechanics coaching, and competition-grade plate-loaded equipment.',
    featured: true,
    ctaLabel: 'See Details',
    to: '/booking',
  },
  {
    id: 'basic-yoga',
    icon: 'self_improvement',
    title: 'Mobility & Conditioning',
    description:
      'Guided mobility flows, core stability, and active recovery sessions that restore joint range and posture.',
    featured: false,
    ctaLabel: 'See Details',
    to: '/booking',
  },
];

export const EQUIPMENT_SHOWCASE_ITEMS: readonly EquipmentShowcaseItem[] = [
  {
    id: 'showcase-power-racks',
    name: 'Olympic Power Racks & Platforms',
    category: 'strength',
    zoneLabel: 'Zone A · Strength',
    unitCount: '8 Racks',
    brandSpec: '3×3" 11-Gauge Steel · Oak & Rubber Platforms',
    description:
      'Competition-height squat cages equipped with laser-numbered uprights, safety spotter arms, and 20kg calibrated power bars.',
    highlights: ['Safety Spotter Arms', 'Multi-Grip Pull-Up Bars', 'Deadlift Platforms'],
    imageSrc: IMAGES.equipPowerRacks,
    imageAlt: 'Commercial Olympic power racks and deadlift platforms at Homies Fitness Gym',
    readyLabel: '8 / 8 Active',
  },
  {
    id: 'showcase-free-weights',
    name: 'Calibrated Plates & Dumbbell Wall',
    category: 'strength',
    zoneLabel: 'Zone B · Free Weights',
    unitCount: '48+ Plates',
    brandSpec: '2.5kg – 50kg Urethane Dumbbells & Calibrated Discs',
    description:
      'Full commercial dumbbell run paired with competition color-coded bumper plates, EZ-curl bars, and adjustable competition benches.',
    highlights: ['Up to 50kg Dumbbells', 'Calibrated 20kg Plates', 'Heavy Flat & Incline Benches'],
    imageSrc: IMAGES.inventoryWeights,
    imageAlt: 'Calibrated weight plates and matte black dumbbells on rack',
    readyLabel: 'Full Run Stocked',
  },
  {
    id: 'showcase-cables',
    name: 'Cable Crossovers & Plate-Loaded Machines',
    category: 'strength',
    zoneLabel: 'Zone C · Hypertrophy',
    unitCount: '12 Stations',
    brandSpec: 'Dual Adjustable Pulleys · Iso-Lateral Press & Hack Squat',
    description:
      'Precision biomechanical machines targeting chest, back, and lower-body hypertrophy with smooth linear bearings and heavy weight stacks.',
    highlights: ['Dual Cable Crossovers', '45° Leg Press & Hack Squat', 'Lat Pulldown & Seated Row'],
    imageSrc: IMAGES.equipCables,
    imageAlt: 'Cable crossover stations and commercial plate-loaded strength machines',
    readyLabel: 'Floor Ready',
  },
  {
    id: 'showcase-cardio',
    name: 'Assault Air Bikes & Concept2 Rowers',
    category: 'cardio',
    zoneLabel: 'Zone D · Conditioning',
    unitCount: '11 Machines',
    brandSpec: 'PM5 Performance Monitors · Fan Resistance Sprint Bikes',
    description:
      'High-output conditioning machines built for interval sprints, aerobic base building, and low-impact metabolic finishers.',
    highlights: ['6 Assault Air Bikes', '5 Concept2 Rowers', 'Live Wattage Monitors'],
    imageSrc: IMAGES.whyChooseEquipment,
    imageAlt: 'Assault air bike and kettlebells on commercial gym turf',
    readyLabel: '11 / 11 Active',
  },
  {
    id: 'showcase-turf',
    name: 'Competition Turf & Sled Track',
    category: 'turf',
    zoneLabel: 'Zone E · Functional Turf',
    unitCount: '25m Lanes',
    brandSpec: 'High-Density Sprint Turf · Prowler Sleds & Kettlebells',
    description:
      'Dedicated indoor turf track outfitted with weighted prowler sleds, battle ropes, plyometric boxes, and cast-iron kettlebells.',
    highlights: ['Prowler Push Sleds', 'Competition Kettlebells', 'Plyo Boxes & Battle Ropes'],
    imageSrc: '/images/equip-turf.jpg',
    imageAlt: 'Athlete training on functional gymnastics rings and turf zone',
    readyLabel: '2 / 2 Lanes Open',
  },
  {
    id: 'showcase-recovery',
    name: 'Mobility Studio & Supplement Counter',
    category: 'recovery',
    zoneLabel: 'Zone F · Wellness & Bar',
    unitCount: 'Open Daily',
    brandSpec: 'Stretching Mats · Foam Rollers · Whey & Hydration Bar',
    description:
      'Dedicated warm-up and cooldown bay with mobility bands, percussion tools, fresh microfiber towels, and post-workout protein shakes.',
    highlights: ['Guided Stretching Bay', 'Whey Isolate & Shakes', 'Clean Locker Suites'],
    imageSrc: IMAGES.inventorySupplements,
    imageAlt: 'Supplement counter and recovery nutrition bar at Homies Fitness Gym',
    readyLabel: '6AM – 10PM Daily',
  },
];

export const PERSONAL_TRAINERS: readonly PersonalTrainer[] = [
  {
    id: 'marcus-reyes',
    name: 'Coach Marcus Reyes',
    initials: 'MR',
    icon: 'fitness_center',
    role: 'Head Strength & Powerlifting Coach',
    tagline: 'Barbell mechanics, raw strength progression, and beginner-safe lifting foundations.',
    bio: 'Marcus has spent 9 years coaching competitive powerlifters and first-time lifters across Metro Manila and Batangas. He specializes in building bulletproof squat, bench, and deadlift mechanics with structured progressive overload.',
    philosophy:
      'Discipline beats intensity every single week. Master clean movement patterns first, track every kilo, and strength becomes inevitable.',
    yearsExperience: '9+ Years',
    sessionsCoached: '2,400+',
    rating: '4.9 / 5.0',
    available: true,
    availabilityNote: 'Accepting new 1-on-1 & PT Promo clients',
    certifications: [
      'NSCA Certified Strength & Conditioning Specialist (CSCS)',
      'USA Weightlifting Level 1 Sports Performance Coach',
      'First Aid & CPR Certified',
    ],
    specialties: ['Powerlifting', 'Strength Foundations', 'Barbell Technique', 'Beginner Onboarding'],
    focusMetrics: [
      { id: 'm-strength', label: 'Barbell Strength', percentage: 96, widthClass: 'w-[96%]' },
      { id: 'm-hypertrophy', label: 'Muscle Hypertrophy', percentage: 88, widthClass: 'w-[88%]' },
      { id: 'm-beginner', label: 'Beginner Coaching', percentage: 94, widthClass: 'w-[94%]' },
    ],
    weeklySchedule: [
      { days: 'Mon · Wed · Fri', hours: '6:00 AM – 2:00 PM', focus: 'Strength & Barbell Blocks' },
      { days: 'Tue · Thu', hours: '2:00 PM – 9:00 PM', focus: 'Evening 1-on-1 Coaching' },
      { days: 'Saturday', hours: '7:00 AM – 1:00 PM', focus: 'Weekend Form Clinics' },
    ],
  },
  {
    id: 'elena-cruz',
    name: 'Coach Elena Cruz',
    initials: 'EC',
    icon: 'exercise',
    role: 'Hypertrophy & Physique Coach',
    tagline: 'Targeted muscle sculpting, sustainable fat loss, and evidence-based nutrition habits.',
    bio: 'A former national physique athlete and certified personal trainer, Elena helps busy students and professionals build lean muscle mass without restrictive crash diets. Her 12-session PT Promo blocks focus on measurable body recomposition.',
    philosophy:
      'Consistency in training and simple daily nutrition habits outperform extreme short-term routines every time.',
    yearsExperience: '7+ Years',
    sessionsCoached: '1,950+',
    rating: '5.0 / 5.0',
    available: true,
    availabilityNote: 'Available for Morning & Evening slots',
    certifications: [
      'NASM Certified Personal Trainer (CPT)',
      'Precision Nutrition Level 1 Coach',
      'Glute & Lower-Body Biomechanics Specialist',
    ],
    specialties: ['Hypertrophy Splits', 'Body Recomposition', 'Nutrition Guidance', 'Physique Prep'],
    focusMetrics: [
      { id: 'e-hypertrophy', label: 'Hypertrophy & Sculpting', percentage: 97, widthClass: 'w-[97%]' },
      { id: 'e-recomp', label: 'Fat Loss & Recomposition', percentage: 93, widthClass: 'w-[93%]' },
      { id: 'e-nutrition', label: 'Nutrition Habits', percentage: 90, widthClass: 'w-[90%]' },
    ],
    weeklySchedule: [
      { days: 'Mon – Fri', hours: '8:00 AM – 12:00 PM', focus: 'Morning Recomp Sessions' },
      { days: 'Mon · Wed · Fri', hours: '4:00 PM – 9:00 PM', focus: 'Hypertrophy PT Blocks' },
      { days: 'Sunday', hours: '8:00 AM – 2:00 PM', focus: 'Check-ins & Assessments' },
    ],
  },
  {
    id: 'diego-navarro',
    name: 'Coach Diego Navarro',
    initials: 'DN',
    icon: 'sprint',
    role: 'Athletic Conditioning & HIIT Coach',
    tagline: 'Explosive turf conditioning, endurance building, and sport-ready athleticism.',
    bio: 'Diego comes from a collegiate basketball and track conditioning background. He designs high-energy turf, kettlebell, and assault-bike sessions tailored for athletes and members looking to sharpen stamina and athletic speed.',
    philosophy:
      'Train your engine as hard as your muscles—real fitness shows up in your energy, speed, and recovery between sets.',
    yearsExperience: '6+ Years',
    sessionsCoached: '1,620+',
    rating: '4.9 / 5.0',
    available: true,
    availabilityNote: 'Open slots Mon–Sat (Midday & Evening)',
    certifications: [
      'ACE Certified Personal Trainer',
      'Functional Movement Screen (FMS) Level 1',
      'Kettlebell & Metabolic Conditioning Specialist',
    ],
    specialties: ['HIIT & Conditioning', 'Turf & Sled Work', 'Athletic Agility', 'Endurance'],
    focusMetrics: [
      { id: 'd-conditioning', label: 'Metabolic Conditioning', percentage: 96, widthClass: 'w-[96%]' },
      { id: 'd-agility', label: 'Speed & Agility', percentage: 92, widthClass: 'w-[92%]' },
      { id: 'd-functional', label: 'Functional Strength', percentage: 89, widthClass: 'w-[89%]' },
    ],
    weeklySchedule: [
      { days: 'Tue · Thu · Sat', hours: '6:00 AM – 11:00 AM', focus: 'Turf & Sled Conditioning' },
      { days: 'Mon – Fri', hours: '5:00 PM – 10:00 PM', focus: 'After-Work HIIT Coaching' },
    ],
  },
  {
    id: 'kyla-mendoza',
    name: 'Coach Kyla Mendoza',
    initials: 'KM',
    icon: 'self_improvement',
    role: 'Mobility, Posture & Recovery Specialist',
    tagline: 'Pain-free joint mobility, core stability, and active athletic recovery.',
    bio: 'Kyla blends physical-therapy-informed mobility drills, breathwork, and core strengthening to help lifters unlock deeper squats, healthier shoulders, and faster recovery between heavy gym blocks.',
    philosophy:
      'Strength lasts longest when your joints move freely. Every rep feels stronger when your posture and breath are aligned.',
    yearsExperience: '8+ Years',
    sessionsCoached: '1,800+',
    rating: '5.0 / 5.0',
    available: false,
    availabilityNote: 'Fully booked this week — waitlist only',
    certifications: [
      'RYT-500 Mobility & Vinyasa Instructor',
      'NASM Corrective Exercise Specialist (CES)',
      'Breathwork & Postural Restoration Coach',
    ],
    specialties: ['Joint Mobility', 'Core Stability', 'Corrective Exercise', 'Active Recovery'],
    focusMetrics: [
      { id: 'k-mobility', label: 'Mobility & Range', percentage: 98, widthClass: 'w-[98%]' },
      { id: 'k-core', label: 'Core & Posture', percentage: 95, widthClass: 'w-[95%]' },
      { id: 'k-recovery', label: 'Athletic Recovery', percentage: 92, widthClass: 'w-[92%]' },
    ],
    weeklySchedule: [
      { days: 'Mon · Wed · Fri', hours: '7:00 AM – 12:00 PM', focus: 'Corrective Mobility 1-on-1' },
      { days: 'Saturday', hours: '9:00 AM – 3:00 PM', focus: 'Full-Body Recovery Flows' },
    ],
  },
];

export const WHY_CHOOSE_TOP_FEATURES: readonly WhyChooseFeature[] = [
  {
    id: 'supportive-trainers',
    icon: 'sports_kabaddi',
    title: 'Supportive Trainers',
    description: 'Dedicated floor coaches guide form, pacing, and recovery at every session.',
    to: '/#trainers',
  },
  {
    id: 'experience',
    icon: 'verified',
    title: 'Student & Regular Friendly Rates',
    description: 'Accessible walk-in daily passes starting at ₱200 and monthly plans from ₱1,399.',
    to: '/booking',
  },
];

export const WHY_CHOOSE_BOTTOM_FEATURES: readonly WhyChooseFeature[] = [
  {
    id: 'complete-facilities',
    icon: 'apartment',
    title: 'Complete Facilities',
    description:
      'Climate-controlled turf zones, Olympic racks, calibrated plates, and recovery space.',
    to: '/#equipment',
  },
  {
    id: 'personal-training',
    icon: 'person_check',
    title: 'Personal Training Services',
    description:
      '1-on-1 sessions at ₱300 or lock in our PT Promo: 12 coached sessions for ₱2,000.',
    to: '/booking',
  },
];

export const SKILL_METRICS: readonly SkillMetric[] = [
  { id: 'body-building', label: 'Body Building', percentage: 90, widthClass: 'w-[90%]' },
  { id: 'yoga-mobility', label: 'Yoga & Mobility', percentage: 82, widthClass: 'w-[82%]' },
  { id: 'cardio-exercise', label: 'Cardio Exercise', percentage: 85, widthClass: 'w-[85%]' },
];

export const ACHIEVEMENT_STATS: readonly AchievementStat[] = [
  { id: 'hours', value: '16H', label: 'Open Daily (6AM–10PM)', outlined: true },
  { id: 'members', value: '4K+', label: 'Satisfied Homies', outlined: false },
  { id: 'pt-promo', value: '₱2K', label: '12-Session PT Promo', outlined: true },
  { id: 'daily', value: '₱200', label: 'Student Daily Walk-in', outlined: false },
];

export const DASHBOARD_NAV_ITEMS: readonly SidebarNavItem[] = [
  { id: 'overview', label: 'Overview', icon: 'dashboard', to: '/admin' },
  { id: 'inventory', label: 'Inventory', icon: 'inventory_2', to: '/admin/inventory' },
  { id: 'profit', label: 'Profit & Revenue', icon: 'payments', to: '/admin/finance' },
  { id: 'equipment', label: 'Equipment', icon: 'fitness_center', to: '/admin/equipment' },
  { id: 'members', label: 'Members', icon: 'group', to: '/admin/members' },
  { id: 'booking', label: 'Booking', icon: 'event_available', to: '/admin/bookings' },
  { id: 'trainers', label: 'Trainers', icon: 'sports_gymnastics', to: '/admin/trainers' },
  { id: 'check-ins', label: 'Check-ins', icon: 'qr_code_scanner', to: '/admin/check-ins' },
  { id: 'settings', label: 'Settings', icon: 'settings', to: '/admin/settings' },
];

export const DASHBOARD_OVERVIEW_COPY = {
  bannerEyebrow: 'Club Operations · Q4',
  bannerTitlePrefix: 'Train Hard ',
  bannerTitleHighlight: 'Manage Smart',
  bannerCta: 'Review Stock',
  bannerAlertSuffix: 'items need restock',
  categoriesTitle: 'Gym Necessities Categories',
  categoriesSeeAll: 'See all',
  inventoryTitle: 'Gym Necessities Inventory',
  inventorySubtitle: 'Track daily consumables, locker room supplies, and retail stock levels.',
  restockQueueTitle: "Today's Restock Queue",
  totalSkus: 200,
  healthyBaseOffset: 184,
  baseLowAlerts: 16,
  baseOverviewLowSkus: 18,
  netProfitFormatted: '₱1,593,200',
  netProfitDelta: '+14.2%',
  netProfitSublabel: 'This month',
  grossRevenueFormatted: '₱3,595,200',
  grossRevenueGoal: 'Goal ₱4,592,000',
  grossRevenuePct: 78,
  operatingExpensesFormatted: '₱2,002,000',
  operatingExpensesShort: '₱2.00M',
  revenueShort: '₱3.60M',
  netProfitShort: '₱1.59M',
  marginPercent: '44.3%',
  totalMembersFormatted: '1,240',
  equipmentUptimePct: 96,
  equipmentUptimeLabel: '24 / 25 machines',
  restockBudgetPct: 62,
  restockBudgetLabel: '₱174K / ₱280K',
  restockSpendFormatted: '₱174,000',
  restockBudgetCaption: '62% of ₱280,000 budget',
} as const;

export const INVENTORY_CATEGORIES: readonly InventoryCategoryCard[] = [
  {
    id: 'free-weights',
    title: 'Free Weights',
    imageSrc: IMAGES.inventoryWeights,
    imageAlt: 'Calibrated weight plates and dumbbells',
    badgeText: '48 units',
    badgeTone: 'default',
    to: '/admin/inventory',
  },
  {
    id: 'supplements',
    title: 'Supplements',
    imageSrc: IMAGES.inventorySupplements,
    imageAlt: 'Protein tubs and shaker bottles',
    badgeText: 'Low stock',
    badgeTone: 'error',
    to: '/admin/inventory',
  },
  {
    id: 'cardio-turf',
    title: 'Cardio & Turf',
    imageSrc: IMAGES.whyChooseEquipment,
    imageAlt: 'Cardio machines and conditioning turf',
    badgeText: '24 active',
    badgeTone: 'default',
    to: '/admin/equipment',
  },
];

export const INITIAL_INVENTORY_ITEMS: readonly InventoryItem[] = [
  {
    id: 'sku-whey',
    name: 'Whey Isolate 5lb Tubs',
    category: 'Supplements',
    inStock: 6,
    reorderLevel: 15,
    unitCostFormatted: '₱3,020.00',
    status: 'low',
    showOnOverview: true,
  },
  {
    id: 'sku-towels',
    name: 'Microfiber Gym Towels',
    category: 'Locker Supplies',
    inStock: 24,
    reorderLevel: 40,
    unitCostFormatted: '₱250.00',
    status: 'low',
    showOnOverview: true,
  },
  {
    id: 'sku-chalk',
    name: 'Lifting Chalk Blocks (Box)',
    category: 'Accessories',
    inStock: 14,
    reorderLevel: 10,
    unitCostFormatted: '₱680.00',
    status: 'ok',
    showOnOverview: false,
  },
  {
    id: 'sku-plates',
    name: '20kg Calibrated Plates',
    category: 'Free Weights',
    inStock: 48,
    reorderLevel: 20,
    unitCostFormatted: '₱5,150.00',
    status: 'ok',
    showOnOverview: true,
  },
  {
    id: 'sku-wipes',
    name: 'Disinfectant Wipe Rolls',
    category: 'Sanitation',
    inStock: 36,
    reorderLevel: 15,
    unitCostFormatted: '₱1,010.00',
    status: 'ok',
    showOnOverview: true,
  },
];

export const RESTOCK_QUEUE_ITEMS: readonly RestockQueueItem[] = [
  {
    id: 'queue-whey',
    name: 'Whey Isolate 5lb',
    remainingLabel: '6 left',
    isCritical: true,
    widthClass: 'w-[20%]',
    imageSrc: IMAGES.inventorySupplements,
    imageAlt: 'Whey Isolate',
  },
  {
    id: 'queue-towels',
    name: 'Microfiber Towels',
    remainingLabel: '24 left',
    isCritical: true,
    widthClass: 'w-[30%]',
    imageSrc: IMAGES.whyChooseTrainers,
    imageAlt: 'Microfiber Towels',
  },
  {
    id: 'queue-chalk',
    name: 'Lifting Chalk',
    remainingLabel: '14 left',
    isCritical: false,
    widthClass: 'w-[55%]',
    imageSrc: IMAGES.inventoryWeights,
    imageAlt: 'Lifting Chalk Blocks',
  },
  {
    id: 'queue-sanitizer',
    name: 'Sanitizer Refills',
    remainingLabel: '18 left',
    isCritical: false,
    widthClass: 'w-[65%]',
    imageSrc: IMAGES.whyChooseEquipment,
    imageAlt: 'Sanitizer Refills',
  },
];

export const REVENUE_MIX_ITEMS: readonly RevenueMixItem[] = [
  {
    id: 'memberships',
    label: 'Memberships',
    amountShort: '₱2.44M',
    amountFull: '₱2,441,200',
    shareLabel: '68% of gross revenue',
    widthClass: 'w-[68%]',
  },
  {
    id: 'coaching',
    label: 'Personal Coaching',
    amountShort: '₱756K',
    amountFull: '₱756,000',
    shareLabel: '21% of gross revenue',
    widthClass: 'w-[21%]',
  },
  {
    id: 'retail',
    label: 'Retail & Supplement Bar',
    amountShort: '₱398K',
    amountFull: '₱398,000',
    shareLabel: '11% of gross revenue',
    widthClass: 'w-[11%]',
  },
];

export const FINANCIAL_ENTRIES: readonly FinancialEntry[] = [
  {
    id: 'fin-1',
    date: 'Dec 28',
    description: 'Monthly Auto-Renewals (Batch A)',
    stream: 'Memberships',
    amountFormatted: '+₱642,000',
    isExpense: false,
  },
  {
    id: 'fin-2',
    date: 'Dec 27',
    description: 'Personal Training 12-Session PT Promos',
    stream: 'Coaching',
    amountFormatted: '+₱184,500',
    isExpense: false,
  },
  {
    id: 'fin-3',
    date: 'Dec 26',
    description: 'Whey & Towel Restock Purchase Order',
    stream: 'Supplies Expense',
    amountFormatted: '-₱72,400',
    isExpense: true,
  },
  {
    id: 'fin-4',
    date: 'Dec 25',
    description: 'Protein Bar & Shaker Counter Sales',
    stream: 'Retail Bar',
    amountFormatted: '+₱48,900',
    isExpense: false,
  },
];

export const EQUIPMENT_ZONES: readonly EquipmentZone[] = [
  {
    id: 'power-racks',
    name: 'Power Racks (Zone A)',
    statusLabel: '8 / 8 Active',
    status: 'active',
    notes: 'Last safety & J-cup inspection completed Dec 22.',
  },
  {
    id: 'assault-bikes',
    name: 'Assault Air Bikes',
    statusLabel: '6 / 6 Active',
    status: 'active',
    notes: 'Chain tension & console batteries verified.',
  },
  {
    id: 'cable-crossover',
    name: 'Cable Crossover #3',
    statusLabel: 'Maintenance',
    status: 'maintenance',
    notes: 'Pulley cable replacement scheduled for Dec 29.',
  },
  {
    id: 'concept2-rowers',
    name: 'Concept2 Rowers',
    statusLabel: '5 / 5 Active',
    status: 'active',
    notes: 'Flywheel dampers & PM5 monitors calibrated.',
  },
  {
    id: 'leg-press',
    name: 'Leg Press & Hack Squat',
    statusLabel: '3 / 3 Active',
    status: 'active',
    notes: 'Linear bearings lubricated Dec 24.',
  },
  {
    id: 'turf-track',
    name: 'Turf & Sled Track',
    statusLabel: '2 / 2 Active',
    status: 'active',
    notes: 'Prowler sled runners & turf seams cleared.',
  },
];

export const SUBSCRIPTION_OPTIONS: readonly SubscriptionOption[] = [
  {
    id: 'daily-student',
    name: 'Daily Pass (Student)',
    durationDays: 1,
    durationLabel: '1 Day',
    feeFormatted: '₱200',
    description: 'Single-day gym walk-in rate for students with valid school ID.',
  },
  {
    id: 'daily-regular',
    name: 'Daily Pass (Regular)',
    durationDays: 1,
    durationLabel: '1 Day',
    feeFormatted: '₱250',
    description: 'Single-day walk-in pass for first-timer homies and drop-ins.',
  },
  {
    id: 'monthly-student',
    name: 'Monthly Pass (Student)',
    durationDays: 30,
    durationLabel: '30 Days',
    feeFormatted: '₱1,399',
    description: '30 days unlimited gym access for students (valid school ID required).',
  },
  {
    id: 'monthly-regular',
    name: 'Monthly Pass (Regular)',
    durationDays: 30,
    durationLabel: '30 Days',
    feeFormatted: '₱1,699',
    description: '30 days full-floor unlimited gym access across all training zones.',
    popular: true,
  },
  {
    id: 'yearly-membership',
    name: '1 Year Membership',
    durationDays: 365,
    durationLabel: '365 Days',
    feeFormatted: '₱1,000',
    description: 'Official Homies annual club membership fee (takes effect 2027).',
  },
];

export const CLUB_MEMBERS: readonly ClubMember[] = [
  {
    id: 'MF-1098',
    name: 'Danica Villanueva',
    plan: 'Monthly Pass (Regular)',
    durationDays: 30,
    monthlyFeeFormatted: '₱1,699',
    lastCheckIn: 'Awaiting activation',
    activatedOn: null,
    sessionEnds: 'Pending activation',
    status: 'pending',
    bookingId: 'BK-2091',
    trainerId: 'elena-cruz',
    trainerName: 'Coach Elena Cruz',
    trainerPackageLabel: 'PT Promo — 12 Sessions (+₱2,000)',
  },
  {
    id: 'MF-1042',
    name: 'Marco Santos',
    plan: 'Monthly Pass (Regular)',
    durationDays: 30,
    monthlyFeeFormatted: '₱1,699',
    lastCheckIn: 'Today, 6:45 AM',
    activatedOn: '2026-12-28',
    sessionEnds: '2027-01-27',
    status: 'active',
    trainerId: 'marcus-reyes',
    trainerName: 'Coach Marcus Reyes',
    trainerPackageLabel: 'PT Promo — 12 Sessions (+₱2,000)',
  },
  {
    id: 'MF-1048',
    name: 'Bianca Reyes',
    plan: 'Monthly Pass (Student)',
    durationDays: 30,
    monthlyFeeFormatted: '₱1,399',
    lastCheckIn: 'Today, 7:10 AM',
    activatedOn: '2026-12-23',
    sessionEnds: '2027-01-22',
    status: 'active',
  },
  {
    id: 'MF-1053',
    name: 'Paolo Mendoza',
    plan: 'Monthly Pass (Regular)',
    durationDays: 30,
    monthlyFeeFormatted: '₱1,699',
    lastCheckIn: 'Dec 26, 5:30 PM',
    activatedOn: '2026-12-01',
    sessionEnds: '2026-12-31',
    status: 'expiring',
  },
  {
    id: 'MF-1061',
    name: 'Clarisse Tan',
    plan: 'Monthly Pass (Student)',
    durationDays: 30,
    monthlyFeeFormatted: '₱1,399',
    lastCheckIn: 'Yesterday, 6:15 PM',
    activatedOn: '2026-12-20',
    sessionEnds: '2027-01-19',
    status: 'active',
  },
  {
    id: 'MF-1074',
    name: 'Rafael Villanueva',
    plan: 'Monthly Pass (Regular)',
    durationDays: 30,
    monthlyFeeFormatted: '₱1,699',
    lastCheckIn: 'Today, 6:05 AM',
    activatedOn: '2026-12-26',
    sessionEnds: '2027-01-25',
    status: 'active',
    trainerId: 'diego-navarro',
    trainerName: 'Coach Diego Navarro',
    trainerPackageLabel: 'PT Single Session (+₱300)',
  },
  {
    id: 'MF-1080',
    name: 'Andrea Lim',
    plan: 'Daily Pass (Student)',
    durationDays: 1,
    monthlyFeeFormatted: '₱200',
    lastCheckIn: 'Dec 21, 9:00 AM',
    activatedOn: '2026-12-28',
    sessionEnds: '2026-12-29',
    status: 'expiring',
  },
  {
    id: 'MF-1089',
    name: 'Gabriel Cruz',
    plan: 'Monthly Pass (Regular)',
    durationDays: 30,
    monthlyFeeFormatted: '₱1,699',
    lastCheckIn: 'Yesterday, 7:40 PM',
    activatedOn: '2026-12-16',
    sessionEnds: '2027-01-15',
    status: 'active',
  },
  {
    id: 'MF-1095',
    name: 'Sofia Bautista',
    plan: 'Monthly Pass (Student)',
    durationDays: 30,
    monthlyFeeFormatted: '₱1,399',
    lastCheckIn: 'Today, 6:15 AM',
    activatedOn: '2026-12-28',
    sessionEnds: '2027-01-27',
    status: 'active',
  },
];

export const MEMBERSHIP_PLANS: readonly MembershipPlan[] = [
  {
    key: 'daily',
    eyebrow: 'Daily Walk-In',
    label: 'Daily Pass',
    duration: '1 Day',
    durationDays: 1,
    regularPrice: 250,
    studentPrice: 200,
    hasStudentDiscount: true,
    unitLabel: '/ day',
    description: 'Enjoy our daily rates for first-timer homies with full strength & cardio access.',
    footnote: 'Student: ₱200 · Regular: ₱250',
    bestValue: false,
  },
  {
    key: 'monthly',
    eyebrow: 'Monthly · Best Value',
    label: 'Monthly Pass',
    duration: '30 Days',
    durationDays: 30,
    regularPrice: 1699,
    studentPrice: 1399,
    hasStudentDiscount: true,
    unitLabel: '/ month',
    description: '30 days unlimited gym access from 6:00 AM to 10:00 PM daily across all zones.',
    footnote: 'Student: ₱1,399 · Regular: ₱1,699',
    bestValue: true,
  },
  {
    key: 'yearly',
    eyebrow: 'Annual Club Pass',
    label: '1 Year Membership',
    duration: '365 Days',
    durationDays: 365,
    regularPrice: 1000,
    studentPrice: 1000,
    hasStudentDiscount: false,
    unitLabel: '/ year',
    description: 'Official Homies annual club membership registration for year-round member perks.',
    footnote: 'Yearly membership takes effect 2027',
    bestValue: false,
    badgeNote: 'Takes effect 2027',
  },
];

export const TRAINER_PACKAGES: readonly TrainerPackageOption[] = [
  {
    key: 'none',
    label: 'No Personal Trainer',
    price: 0,
    priceFormatted: '+₱0',
    sessionsLabel: 'Gym Floor Only',
    description: 'Train independently using all gym zones and equipment.',
  },
  {
    key: 'single',
    label: 'PT Per Session',
    price: 300,
    priceFormatted: '+₱300',
    sessionsLabel: '1 Coached Session',
    description: '1-on-1 guided session with an available Homies personal trainer.',
  },
  {
    key: 'promo12',
    label: 'PT Promo — 12 Sessions',
    price: 2000,
    priceFormatted: '+₱2,000',
    sessionsLabel: '12 Coached Sessions',
    description: 'Full 12-session coaching block with your chosen available trainer (save ₱1,600).',
    badge: 'Save ₱1,600',
  },
];

export const CHECK_IN_WINDOWS: readonly string[] = [
  'Morning (6:00 AM – 11:00 AM)',
  'Midday (11:00 AM – 4:00 PM)',
  'Evening (4:00 PM – 10:00 PM)',
];

export const PAYMENT_METHODS: readonly string[] = [
  'GCash',
  'Maya',
  'Credit / Debit Card',
  'Cash at Front Desk',
];

export const INITIAL_BOOKINGS: readonly MembershipBookingRecord[] = [
  {
    id: 'BK-2091',
    memberName: 'Danica Villanueva',
    passType: 'Monthly Pass (Regular)',
    durationDays: 30,
    startDate: 'Pending activation',
    amountFormatted: '₱3,699',
    status: 'Pending',
    trainerId: 'elena-cruz',
    trainerName: 'Coach Elena Cruz',
    trainerPackageLabel: 'PT Promo — 12 Sessions (+₱2,000)',
  },
  {
    id: 'BK-2090',
    memberName: 'Camille Navarro',
    passType: 'Monthly Pass (Student)',
    durationDays: 30,
    startDate: '2026-12-28',
    amountFormatted: '₱1,399',
    status: 'Checked In',
  },
  {
    id: 'BK-2089',
    memberName: 'Miguel Aquino',
    passType: 'Daily Pass (Regular)',
    durationDays: 1,
    startDate: '2026-12-28',
    amountFormatted: '₱550',
    status: 'Checked In',
    trainerId: 'marcus-reyes',
    trainerName: 'Coach Marcus Reyes',
    trainerPackageLabel: 'PT Per Session (+₱300)',
  },
];

export const INITIAL_CLUB_SETTINGS: ClubSettingsData = {
  clubName: 'Homies Fitness Gym',
  currency: 'Philippine Peso (₱ PHP)',
  operatingHours: '6:00 AM – 10:00 PM Daily',
  lowStockThreshold: 25,
};
