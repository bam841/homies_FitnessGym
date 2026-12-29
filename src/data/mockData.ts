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
}

export type BookingPlanKey = 'daily' | 'weekly' | 'monthly';

export interface MembershipPlan {
  readonly key: BookingPlanKey;
  readonly eyebrow: string;
  readonly label: string;
  readonly duration: string;
  readonly price: number;
  readonly priceFormatted: string;
  readonly unitLabel: string;
  readonly description: string;
  readonly footnote: string;
  readonly bestValue: boolean;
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
}

export interface ClubSettingsData {
  readonly clubName: string;
  readonly currency: string;
  readonly operatingHours: string;
  readonly lowStockThreshold: number;
}

export const BRAND = {
  name: 'HOMIES FITNESS GYM',
  tagline: 'Commercial Gym & Athletic Club',
  footerSchedule: 'Open Daily · 5:00 AM – 11:00 PM · Downtown Athletic District',
  copyright: '© 2026 Homies Fitness Gym',
  managerName: 'Alex Fox',
  managerRole: 'Club Manager',
  managerAvatar: '/images/stitch-01-9ec4d46960.jpg',
} as const;

export const IMAGES = {
  heroAthlete: '/images/stitch-02-f983c414b4.jpg',
  heroAthleteAlt: 'Athlete training on gymnastics rings inside Homies Fitness Gym',
  whyChooseTrainers: '/images/stitch-06-f6d22319b8.jpg',
  whyChooseTrainersAlt: 'Two gym members fist-bumping after a training session',
  whyChooseEquipment: '/images/stitch-05-24e91de3e3.jpg',
  whyChooseEquipmentAlt: 'Matte black assault bike and kettlebells on commercial gym turf',
  inventoryWeights: '/images/stitch-03-c32b842683.jpg',
  inventorySupplements: '/images/stitch-04-44a471286b.jpg',
  managerAvatar: '/images/stitch-01-9ec4d46960.jpg',
} as const;

export const LANDING_COPY = {
  navLeft: [
    { label: 'Home', to: '/#hero', hasChevron: false },
    { label: 'About Us', to: '/#about', hasChevron: false },
    { label: 'Services', to: '/#services', hasChevron: true },
  ],
  navRight: [
    { label: 'Why Us', to: '/#why-us', hasChevron: false },
    { label: 'Booking & Pricing', to: '/booking', hasChevron: false },
    { label: 'Contact', to: '/#footer', hasChevron: false },
  ],
  primaryCta: 'Make Appointment',
  secondaryCta: 'Watch Video Profile',
  seeAllServicesCta: 'See All Services',
  aboutHeadingPrefix: 'We Provide The ',
  aboutHeadingHighlight1: 'Best',
  aboutHeadingMiddle: ' Facilities & Training ',
  aboutHeadingHighlight2: 'Solution',
  aboutBody:
    'Every square foot is engineered for purposeful movement—Olympic lifting platforms, calibrated turf lanes, and recovery suites built for lasting results.',
  aboutCta: 'See More About Us',
  servicesEyebrow: 'Our Services',
  servicesHeading: "Programs You'll Get",
  whyUsHeadingPrefix: 'Why ',
  whyUsHeadingHighlight: 'Choose Us?',
  whyUsBody:
    'We combine commercial-grade training floors, attentive coaches, and a welcoming member community designed for long-term consistency.',
  achievementsEyebrow: 'Our Achievement & Skills',
  achievementsHeading: 'We Are Giving You The Best Training Ever',
  achievementsBody:
    'Our coaching team tracks real member progress across hypertrophy, mobility, and metabolic conditioning so every workout moves you forward.',
  videoModalTitle: 'Homies Fitness Gym — Club Profile',
  videoModalDescription:
    'Tour our 24,000 sq. ft. commercial strength floor, calibrated Olympic platforms, conditioning turf lanes, and recovery suites.',
} as const;

export const HERO_SLIDES: readonly HeroSlide[] = [
  {
    id: 0,
    headline: 'We Are The Best Fitness Studio In Town',
    subcopy:
      'With over 25 years of coaching excellence, we pair precision strength equipment with tailored programming for every level.',
  },
  {
    id: 1,
    headline: 'Grow Your Strength With Homies Fitness Gym',
    subcopy:
      'Train on calibrated Olympic platforms, turf conditioning lanes, and guided hypertrophy circuits built for measurable gains.',
  },
  {
    id: 2,
    headline: 'Recovery, Mobility & Athletic Balance',
    subcopy:
      'Pair high-output strength blocks with small-group yoga, breathwork, and private recovery suites under one roof.',
  },
];

export const TICKER_ITEMS: readonly TickerItem[] = [
  { id: 'beginner', label: 'Beginner Friendly' },
  { id: 'consultancy', label: 'Live Consultancy' },
  { id: 'coaches', label: '50+ Trained Coach', tabular: true },
  { id: 'program', label: 'Workout Program' },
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
    title: 'Basic Yoga',
    description:
      'Guided mobility flows, breathwork, and active recovery sessions that restore joint range and posture.',
    featured: false,
    ctaLabel: 'See Details',
    to: '/booking',
  },
];

export const WHY_CHOOSE_TOP_FEATURES: readonly WhyChooseFeature[] = [
  {
    id: 'supportive-trainers',
    icon: 'sports_kabaddi',
    title: 'Supportive Trainers',
    description: 'Dedicated floor coaches guide form, pacing, and recovery at every session.',
    to: '/booking',
  },
  {
    id: 'experience',
    icon: 'verified',
    title: '25+ Years Experience',
    description: 'Over two decades of proven athletic coaching and commercial club excellence.',
    to: '/booking',
  },
];

export const WHY_CHOOSE_BOTTOM_FEATURES: readonly WhyChooseFeature[] = [
  {
    id: 'complete-facilities',
    icon: 'apartment',
    title: 'Complete Facilities',
    description:
      'Climate-controlled turf zones, Olympic racks, locker suites, and cold-plunge recovery.',
    to: '/booking',
  },
  {
    id: 'personal-training',
    icon: 'person_check',
    title: 'Personal Training Services',
    description:
      'Custom 1-on-1 training blocks built around your schedule, metrics, and strength goals.',
    to: '/booking',
  },
];

export const SKILL_METRICS: readonly SkillMetric[] = [
  { id: 'body-building', label: 'Body Building', percentage: 90, widthClass: 'w-[90%]' },
  { id: 'yoga-mobility', label: 'Yoga & Mobility', percentage: 82, widthClass: 'w-[82%]' },
  { id: 'cardio-exercise', label: 'Cardio Exercise', percentage: 85, widthClass: 'w-[85%]' },
];

export const ACHIEVEMENT_STATS: readonly AchievementStat[] = [
  { id: 'years', value: '25+', label: 'Years Experience', outlined: true },
  { id: 'members', value: '4K+', label: 'Satisfied Members', outlined: false },
  { id: 'awards', value: '150+', label: 'Awards Won', outlined: true },
  { id: 'coaches', value: '50+', label: 'Certified Coaches', outlined: false },
];

export const DASHBOARD_NAV_ITEMS: readonly SidebarNavItem[] = [
  { id: 'overview', label: 'Overview', icon: 'dashboard', to: '/dashboard' },
  { id: 'inventory', label: 'Inventory', icon: 'inventory_2', to: '/dashboard/inventory' },
  { id: 'profit', label: 'Profit & Revenue', icon: 'payments', to: '/dashboard/profit' },
  { id: 'equipment', label: 'Equipment', icon: 'fitness_center', to: '/dashboard/equipment' },
  { id: 'members', label: 'Members', icon: 'group', to: '/dashboard/members' },
  { id: 'booking', label: 'Booking', icon: 'event_available', to: '/dashboard/booking' },
  { id: 'settings', label: 'Settings', icon: 'settings', to: '/dashboard/settings' },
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
    to: '/dashboard/inventory',
  },
  {
    id: 'supplements',
    title: 'Supplements',
    imageSrc: IMAGES.inventorySupplements,
    imageAlt: 'Protein tubs and shaker bottles',
    badgeText: 'Low stock',
    badgeTone: 'error',
    to: '/dashboard/inventory',
  },
  {
    id: 'cardio-turf',
    title: 'Cardio & Turf',
    imageSrc: IMAGES.whyChooseEquipment,
    imageAlt: 'Cardio machines and conditioning turf',
    badgeText: '24 active',
    badgeTone: 'default',
    to: '/dashboard/equipment',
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
    description: 'Personal Training 12-Session Packs',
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
    id: 'daily-pass',
    name: 'Daily Pass',
    durationDays: 1,
    durationLabel: '1 Day',
    feeFormatted: '₱350',
    description: 'Single-day walk-in access to strength floor, cardio zone, and lockers.',
  },
  {
    id: 'weekly-pass',
    name: 'Weekly Pass',
    durationDays: 7,
    durationLabel: '7 Days',
    feeFormatted: '₱1,500',
    description: '7 consecutive days of unlimited gym access, turf track, and towel service.',
  },
  {
    id: 'weekend-pass',
    name: 'Weekend Pass',
    durationDays: 30,
    durationLabel: '30 Days',
    feeFormatted: '₱1,800',
    description: 'Saturday & Sunday full-floor access across strength and cardio zones.',
  },
  {
    id: 'yoga-mobility',
    name: 'Yoga & Mobility',
    durationDays: 30,
    durationLabel: '30 Days',
    feeFormatted: '₱2,200',
    description: 'Guided mobility flows, breathwork, recovery studio, and floor access.',
  },
  {
    id: 'strength-conditioning',
    name: 'Strength & Conditioning',
    durationDays: 30,
    durationLabel: '30 Days',
    feeFormatted: '₱2,500',
    description: 'Full access to Olympic lifting platforms, turf lanes, and conditioning gear.',
  },
  {
    id: 'monthly-pass',
    name: 'Monthly Pass',
    durationDays: 30,
    durationLabel: '30 Days',
    feeFormatted: '₱3,200',
    description: '30 days All-Access Pro, group classes, and 1 complimentary coach session.',
    popular: true,
  },
  {
    id: 'all-access-pro',
    name: 'All-Access Pro',
    durationDays: 30,
    durationLabel: '30 Days',
    feeFormatted: '₱3,200',
    description: 'Unlimited all-zone gym access, group classes, and 1 coach session.',
  },
];

export const CLUB_MEMBERS: readonly ClubMember[] = [
  {
    id: 'MF-1098',
    name: 'Danica Villanueva',
    plan: 'Monthly Pass',
    durationDays: 30,
    monthlyFeeFormatted: '₱3,200',
    lastCheckIn: 'Awaiting activation',
    activatedOn: null,
    sessionEnds: 'Pending activation',
    status: 'pending',
    bookingId: 'BK-2091',
  },
  {
    id: 'MF-1042',
    name: 'Marco Santos',
    plan: 'All-Access Pro',
    durationDays: 30,
    monthlyFeeFormatted: '₱3,200',
    lastCheckIn: 'Today, 6:45 AM',
    activatedOn: '2026-12-28',
    sessionEnds: '2027-01-27',
    status: 'active',
  },
  {
    id: 'MF-1048',
    name: 'Bianca Reyes',
    plan: 'Strength & Conditioning',
    durationDays: 30,
    monthlyFeeFormatted: '₱2,500',
    lastCheckIn: 'Today, 7:10 AM',
    activatedOn: '2026-12-23',
    sessionEnds: '2027-01-22',
    status: 'active',
  },
  {
    id: 'MF-1053',
    name: 'Paolo Mendoza',
    plan: 'All-Access Pro',
    durationDays: 30,
    monthlyFeeFormatted: '₱3,200',
    lastCheckIn: 'Dec 26, 5:30 PM',
    activatedOn: '2026-12-01',
    sessionEnds: '2026-12-31',
    status: 'expiring',
  },
  {
    id: 'MF-1061',
    name: 'Clarisse Tan',
    plan: 'Yoga & Mobility',
    durationDays: 30,
    monthlyFeeFormatted: '₱2,200',
    lastCheckIn: 'Yesterday, 6:15 PM',
    activatedOn: '2026-12-20',
    sessionEnds: '2027-01-19',
    status: 'active',
  },
  {
    id: 'MF-1074',
    name: 'Rafael Villanueva',
    plan: 'All-Access Pro',
    durationDays: 30,
    monthlyFeeFormatted: '₱3,200',
    lastCheckIn: 'Today, 5:50 AM',
    activatedOn: '2026-12-26',
    sessionEnds: '2027-01-25',
    status: 'active',
  },
  {
    id: 'MF-1080',
    name: 'Andrea Lim',
    plan: 'Weekend Pass',
    durationDays: 30,
    monthlyFeeFormatted: '₱1,800',
    lastCheckIn: 'Dec 21, 9:00 AM',
    activatedOn: '2026-11-30',
    sessionEnds: '2026-12-30',
    status: 'expiring',
  },
  {
    id: 'MF-1089',
    name: 'Gabriel Cruz',
    plan: 'Strength & Conditioning',
    durationDays: 30,
    monthlyFeeFormatted: '₱2,500',
    lastCheckIn: 'Yesterday, 7:40 PM',
    activatedOn: '2026-12-16',
    sessionEnds: '2027-01-15',
    status: 'active',
  },
  {
    id: 'MF-1095',
    name: 'Sofia Bautista',
    plan: 'All-Access Pro',
    durationDays: 30,
    monthlyFeeFormatted: '₱3,200',
    lastCheckIn: 'Today, 6:05 AM',
    activatedOn: '2026-12-28',
    sessionEnds: '2027-01-27',
    status: 'active',
  },
];

export const MEMBERSHIP_PLANS: readonly MembershipPlan[] = [
  {
    key: 'daily',
    eyebrow: 'Daily',
    label: 'Daily Pass',
    duration: '1 Day',
    price: 350,
    priceFormatted: '₱350',
    unitLabel: '/ day',
    description: 'Full strength floor, cardio zone, and locker access for 1 calendar day.',
    footnote: 'Single-day walk-in or drop-in',
    bestValue: false,
  },
  {
    key: 'weekly',
    eyebrow: 'Weekly',
    label: 'Weekly Pass',
    duration: '7 Days',
    price: 1500,
    priceFormatted: '₱1,500',
    unitLabel: '/ week',
    description: '7 consecutive days of unlimited gym access, turf track, and towel service.',
    footnote: 'Save ₱950 vs. 7 daily passes',
    bestValue: false,
  },
  {
    key: 'monthly',
    eyebrow: 'Monthly · Best Value',
    label: 'Monthly Pass',
    duration: '30 Days',
    price: 3200,
    priceFormatted: '₱3,200',
    unitLabel: '/ month',
    description: '30 days All-Access Pro, group classes, and 1 complimentary coach session.',
    footnote: 'Most popular among club members',
    bestValue: true,
  },
];

export const CHECK_IN_WINDOWS: readonly string[] = [
  'Morning (5:00 AM – 11:00 AM)',
  'Midday (11:00 AM – 4:00 PM)',
  'Evening (4:00 PM – 11:00 PM)',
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
    passType: 'Monthly Pass',
    durationDays: 30,
    startDate: 'Pending activation',
    amountFormatted: '₱3,200',
    status: 'Pending',
  },
  {
    id: 'BK-2090',
    memberName: 'Camille Navarro',
    passType: 'Weekly Pass',
    durationDays: 7,
    startDate: '2026-12-28',
    amountFormatted: '₱1,500',
    status: 'Checked In',
  },
  {
    id: 'BK-2089',
    memberName: 'Miguel Aquino',
    passType: 'Daily Pass',
    durationDays: 1,
    startDate: '2026-12-28',
    amountFormatted: '₱350',
    status: 'Checked In',
  },
];

export const INITIAL_CLUB_SETTINGS: ClubSettingsData = {
  clubName: 'Homies Fitness Gym',
  currency: 'Philippine Peso (₱ PHP)',
  operatingHours: '5:00 AM – 11:00 PM Daily',
  lowStockThreshold: 25,
};
