/** Pay as you go price of a Standard preview, per awake hour. Same as the Pricing page in the Mayfly app. */
export const STANDARD_RATE_INR = 3;

/** The savings example used in the film and the Economics section: a 30-day month on the Standard size. */
export const EXAMPLE_PREVIEWS = 10;
export const HOURS_PER_MONTH = 720;
export const EXAMPLE_MONTHLY_INR = EXAMPLE_PREVIEWS * HOURS_PER_MONTH * STANDARD_RATE_INR;
export const inr = (n: number) => `₹${n.toLocaleString('en-IN')}`;

export interface VideoChapter {
  id: string;
  index: string;
  title: string;
  startSec: number;
  endSec: number;
  accent: 'lime' | 'lavender' | 'blue';
}

export const VIDEO_DURATION_SEC = 180;

export const FILM_AUDIO_SRC = '/audio/mayfly-film.mp3';

export const VIDEO_CHAPTERS: VideoChapter[] = [
  {
    id: 'opening',
    index: '01',
    title: 'Intro',
    startSec: 0,
    endSec: 8,
    accent: 'lime',
  },
  {
    id: 'problem-sketch',
    index: '02',
    title: 'The staging problem',
    startSec: 8,
    endSec: 20,
    accent: 'lavender',
  },
  {
    id: 'kinetic-blades',
    index: '03',
    title: 'What Mayfly does',
    startSec: 20,
    endSec: 35,
    accent: 'blue',
  },
  {
    id: 'pipeline-flow',
    index: '04',
    title: 'How it works',
    startSec: 35,
    endSec: 52,
    accent: 'lime',
  },
  {
    id: 'sleep-wake',
    index: '05',
    title: 'Sleep and wake',
    startSec: 52,
    endSec: 62,
    accent: 'lavender',
  },
  {
    id: 'architecture',
    index: '06',
    title: 'How it fits together',
    startSec: 62,
    endSec: 70,
    accent: 'blue',
  },
  {
    id: 'console-ui',
    index: '07',
    title: 'The board',
    startSec: 70,
    endSec: 78,
    accent: 'blue',
  },
  {
    id: 'feedback',
    index: '08',
    title: 'Feedback',
    startSec: 78,
    endSec: 91,
    accent: 'lavender',
  },
  {
    id: 'working-today',
    index: '09',
    title: 'Working today',
    startSec: 91,
    endSec: 102,
    accent: 'lime',
  },
  {
    id: 'economics',
    index: '10',
    title: 'What it saves',
    startSec: 102,
    endSec: 113,
    accent: 'lime',
  },
  {
    id: 'who-its-for',
    index: '11',
    title: 'Who it’s for',
    startSec: 113,
    endSec: 124,
    accent: 'blue',
  },
  {
    id: 'where-it-fits',
    index: '12',
    title: 'Where Mayfly fits',
    startSec: 124,
    endSec: 137,
    accent: 'lavender',
  },
  {
    id: 'plans',
    index: '13',
    title: 'Plans',
    startSec: 137,
    endSec: 149,
    accent: 'lime',
  },
  {
    id: 'finding-customers',
    index: '14',
    title: 'Finding customers',
    startSec: 149,
    endSec: 158,
    accent: 'blue',
  },
  {
    id: 'roadmap',
    index: '15',
    title: 'Roadmap',
    startSec: 158,
    endSec: 170,
    accent: 'lavender',
  },
  {
    id: 'closing',
    index: '16',
    title: 'Try it, tell us',
    startSec: 170,
    endSec: 180,
    accent: 'lime',
  },
];

/** What the narration in public/audio/mayfly-film.mp3 says, and the second each line starts. Shown as captions. */
export const FILM_CAPTIONS: { at: number; text: string }[] = [
  { at: 0, text: 'Meet Mayfly.' },
  { at: 4.3, text: 'Every pull request deserves its own environment.' },
  { at: 8.3, text: 'Today, many teams share one staging server.' },
  { at: 11.1, text: 'Two people push at once, and one overwrites the other.' },
  { at: 14.5, text: 'Reviews wait in line.' },
  { at: 16.1, text: 'And the server runs all night, even when nobody’s using it.' },
  { at: 20.15, text: 'Mayfly builds each pull request on its own.' },
  { at: 23.1, text: 'It posts a link anyone on the team can open.' },
  { at: 26.1, text: 'When nobody’s looking, the preview goes to sleep.' },
  { at: 29.2, text: 'Open the link again, and it wakes up.' },
  { at: 32.05, text: 'And when the pull request closes, it’s all cleaned up.' },
  { at: 35.25, text: 'A developer opens a pull request.' },
  { at: 37.45, text: 'GitHub tells Mayfly, and the build starts.' },
  { at: 40.7, text: 'A live link appears, and the team reviews the real thing.' },
  { at: 44.5, text: 'Between reviews it sleeps, and the next visit wakes it.' },
  { at: 48.3, text: 'Close the pull request, and the container is removed.' },
  { at: 52.4, text: 'When a preview hasn’t been opened for a while, it goes to sleep, and stops using compute.' },
  { at: 58.6, text: 'Open the link, and it’s back in a few seconds.' },
  { at: 62.3, text: 'Under the hood, every pull request runs in its own container, with its own link.' },
  { at: 66.9, text: 'One branch can never overwrite another.' },
  { at: 70.5, text: 'One board shows every preview.' },
  { at: 72.4, text: 'What’s running, what’s asleep, and an estimate of what each one costs.' },
  { at: 78.4, text: 'Feedback lives on the page itself.' },
  { at: 80.6, text: 'A reviewer drops a pin on the exact spot, and types a comment.' },
  { at: 84.8, text: 'It goes straight to the pull request.' },
  { at: 86.8, text: 'No screenshots, no long email threads.' },
  { at: 91.3, text: 'All of this works today, on a test server in Mumbai.' },
  { at: 94.3, text: 'There’s an Android app for the board, every GitHub webhook is checked, and preview settings are stored encrypted.' },
  { at: 102.4, text: 'Take ten previews, kept awake all month.' },
  { at: 105.0, text: 'Now let them sleep, so they’re awake just a fifth of the time.' },
  { at: 108.8, text: 'In this example, the bill drops by eighty percent.' },
  { at: 113.25, text: 'Mayfly is for teams on GitHub.' },
  { at: 115.45, text: 'Software companies and agencies sharing work with clients.' },
  { at: 118.85, text: 'Startups shipping every day.' },
  { at: 120.75, text: 'Testers, platform teams, and enterprises.' },
  { at: 124.3, text: 'Other tools do previews too, so here’s what’s different.' },
  { at: 127.5, text: 'Mayfly uses the Dockerfile you already have.' },
  { at: 130.4, text: 'It’s priced in rupees, and the free plan needs no card.' },
  { at: 133.6, text: 'And reviewers’ comments land on the pull request.' },
  { at: 137.3, text: 'Start free with the Sandbox, with thirty awake hours a month.' },
  { at: 140.7, text: 'Then pay as you go, only for the hours a preview is awake.' },
  { at: 144.4, text: 'Enterprise teams can run Mayfly on their own servers.' },
  { at: 149.3, text: 'We’ll find our first customers through direct outreach, developer communities, a Product Hunt launch, and a small group of pilot teams.' },
  { at: 158.3, text: 'The core platform is built and running.' },
  { at: 160.5, text: 'Next come pilot customers, whose feedback shapes the product.' },
  { at: 163.9, text: 'Then live billing, and more integrations.' },
  { at: 166.4, text: 'After that, features for larger organizations.' },
  { at: 170.4, text: 'Mayfly. Preview smarter. Ship faster. Spend less.' },
  { at: 174.4, text: 'Try the live demo, and tell us what you think.' },
];

export interface KineticBlade {
  id: string;
  num: string;
  label: string;
  headline: string;
  summary: string;
  spec: string;
  accentHex: string;
  sketchType: 'branch' | 'container' | 'sleep' | 'wake' | 'cleanup';
}

export const KINETIC_BLADES: KineticBlade[] = [
  {
    id: 'blade-isolation',
    num: '01',
    label: 'Isolated Builds',
    headline: 'A dedicated container for every pull request.',
    summary: 'Each branch compiles inside its own isolated runtime—eliminating shared staging overwrites and branch conflicts.',
    spec: 'PR #418 · container:isolated',
    accentHex: '#3DDBB0',
    sketchType: 'branch',
  },
  {
    id: 'blade-urls',
    num: '02',
    label: 'Shareable URLs',
    headline: 'Direct HTTPS preview links posted to GitHub.',
    summary: 'Reviewers, QA, and product designers open the live pull request build directly from the PR thread.',
    spec: 'mayfly.example.com/p/acme/web/418',
    accentHex: '#7EB6FF',
    sketchType: 'container',
  },
  {
    id: 'blade-sleep',
    num: '03',
    label: 'Automatic Sleep',
    headline: 'Idle previews scale down between reviews.',
    summary: 'When traffic stops across the inactivity window, Mayfly puts the container to sleep automatically.',
    spec: 'idle_timeout -> 0 active compute',
    accentHex: '#F0C27A',
    sketchType: 'sleep',
  },
  {
    id: 'blade-wake',
    num: '04',
    label: 'On-Demand Wake',
    headline: 'Incoming requests wake sleeping previews.',
    summary: 'Reopening a pull request URL intercepts the HTTP request and restores the preview container automatically.',
    spec: 'GET /preview -> resume container',
    accentHex: '#3DDBB0',
    sketchType: 'wake',
  },
  {
    id: 'blade-cleanup',
    num: '05',
    label: 'Clean Teardown',
    headline: 'Merged or closed PRs leave nothing behind.',
    summary: 'Mayfly listens for pull_request.closed and removes containers, temporary routes, and ephemeral resources.',
    spec: 'PR closed -> 0 B retained',
    accentHex: '#7EB6FF',
    sketchType: 'cleanup',
  },
];

export interface WorkflowStep {
  id: string;
  index: string;
  label: string;
  shortTitle: string;
  eventTag: string;
  description: string;
  payloadSnippet: string;
  accentColor: 'lime' | 'lavender' | 'blue';
}

export const WORKFLOW_STEPS: WorkflowStep[] = [
  {
    id: 'pr',
    index: '01',
    label: 'GitHub pull request',
    shortTitle: 'GitHub PR',
    eventTag: 'pull_request.opened',
    description: 'Developer opens a pull request on GitHub against main or pushes a new commit.',
    payloadSnippet: 'PR #418 · branch: feat/checkout-flow · author: @mchen',
    accentColor: 'blue',
  },
  {
    id: 'webhook',
    index: '02',
    label: 'Webhook',
    shortTitle: 'Webhook',
    eventTag: 'github.webhook',
    description: 'Mayfly receives the signed GitHub webhook, checks the signature, and checks the repository is allowed.',
    payloadSnippet: 'POST /api/webhooks/github · event: pull_request · hmac-sha256 verified',
    accentColor: 'lavender',
  },
  {
    id: 'build',
    index: '03',
    label: 'Container build',
    shortTitle: 'Container Build',
    eventTag: 'builder.isolated',
    description: 'Pull request code builds inside an isolated ephemeral container.',
    payloadSnippet: 'docker build -t mayfly-pr-acme-web-418:9f3a1c2 · repository Dockerfile',
    accentColor: 'lime',
  },
  {
    id: 'url',
    index: '04',
    label: 'Live preview URL',
    shortTitle: 'Preview URL',
    eventTag: 'route.provisioned',
    description: 'Mayfly generates a shareable HTTPS URL and comments it onto the GitHub pull request.',
    payloadSnippet: 'https://mayfly.example.com/p/acme/web/418 -> container:3000',
    accentColor: 'lime',
  },
  {
    id: 'review',
    index: '05',
    label: 'Review and testing',
    shortTitle: 'Review & QA',
    eventTag: 'traffic.active',
    description: 'Team members test live behavior in isolation without touching shared staging.',
    payloadSnippet: 'GET /checkout · 200 OK · isolated session · 4 reviewers',
    accentColor: 'blue',
  },
  {
    id: 'sleep',
    index: '06',
    label: 'Automatic sleep',
    shortTitle: 'Auto Sleep',
    eventTag: 'idle.threshold',
    description: 'When traffic pauses, Mayfly puts the container to sleep automatically.',
    payloadSnippet: 'idle_duration >= timeout -> scaling active compute to 0',
    accentColor: 'lavender',
  },
  {
    id: 'wake',
    index: '07',
    label: 'On-demand wake',
    shortTitle: 'Auto Wake',
    eventTag: 'http.request_wake',
    description: 'Revisiting the preview URL triggers automatic wake-up back into serving state.',
    payloadSnippet: 'Incoming GET https://mayfly.example.com/p/acme/web/418 -> waking container',
    accentColor: 'lime',
  },
  {
    id: 'closed',
    index: '08',
    label: 'PR closed',
    shortTitle: 'PR Closed',
    eventTag: 'pull_request.closed',
    description: 'Merging or closing the pull request triggers the automated teardown hook.',
    payloadSnippet: 'PR #418 state: closed -> dispatching cleanup worker',
    accentColor: 'blue',
  },
  {
    id: 'cleanup',
    index: '09',
    label: 'Cleanup',
    shortTitle: 'Cleanup',
    eventTag: 'env.destroyed',
    description: 'Container, temporary DNS route, and ephemeral resources are removed cleanly.',
    payloadSnippet: 'Removed container pr-418 & preview route -> 0 B retained',
    accentColor: 'lavender',
  },
];

export interface ShowcaseEnvironment {
  id: string;
  repo: string;
  prNumber: number;
  branch: string;
  commitSha: string;
  previewUrl: string;
  status: 'Running' | 'Sleeping';
  cpuUsage: string;
  memoryUsage: string;
  estHourlyCost: string;
}

export const INITIAL_SHOWCASE_ENVS: ShowcaseEnvironment[] = [
  {
    id: 'env-418',
    repo: 'acme/web-store',
    prNumber: 418,
    branch: 'feat/checkout-rework',
    commitSha: '9f3a1c2',
    previewUrl: 'https://mayfly.example.com/p/acme/web-store/418',
    status: 'Running',
    cpuUsage: '0.24 vCPU',
    memoryUsage: '312 MB',
    estHourlyCost: `₹${STANDARD_RATE_INR} / hr`,
  },
  {
    id: 'env-415',
    repo: 'acme/web-store',
    prNumber: 415,
    branch: 'fix/cart-discount-edge',
    commitSha: '4d82b10',
    previewUrl: 'https://mayfly.example.com/p/acme/web-store/415',
    status: 'Sleeping',
    cpuUsage: '0.00 vCPU',
    memoryUsage: '0 MB',
    estHourlyCost: '₹0 / hr (asleep)',
  },
  {
    id: 'env-109',
    repo: 'acme/api-core',
    prNumber: 109,
    branch: 'feat/webhook-retries',
    commitSha: 'c17e90a',
    previewUrl: 'https://mayfly.example.com/p/acme/api-core/109',
    status: 'Running',
    cpuUsage: '0.18 vCPU',
    memoryUsage: '240 MB',
    estHourlyCost: `₹${STANDARD_RATE_INR} / hr`,
  },
  {
    id: 'env-104',
    repo: 'acme/api-core',
    prNumber: 104,
    branch: 'chore/rate-limit-headers',
    commitSha: '7b55e44',
    previewUrl: 'https://mayfly.example.com/p/acme/api-core/104',
    status: 'Sleeping',
    cpuUsage: '0.00 vCPU',
    memoryUsage: '0 MB',
    estHourlyCost: '₹0 / hr (asleep)',
  },
];

/** What the Mayfly build on the test server actually does today, as opposed to the concepts and sample data elsewhere on this page. */
export const FEATURES: { name: string; detail: string }[] = [
  {
    name: 'A preview for every pull request',
    detail: 'Opening a pull request builds the repository’s Dockerfile and posts a preview link on the pull request. Closing or merging it removes the preview.',
  },
  {
    name: 'Sleep and wake',
    detail: 'Previews nobody is looking at go to sleep. Opening the link wakes the preview in a few seconds.',
  },
  {
    name: 'Feedback pins',
    detail: 'Reviewers drop a pin on the preview page and type a comment, and it reaches the pull request with the spot they pinned.',
  },
  {
    name: 'Board, admin and Cost pages',
    detail: 'One board shows every preview and its state, and the Cost page shows awake hours and an estimate of what they cost.',
  },
  {
    name: 'Plans and prepaid credit',
    detail: 'Sandbox, Pay as you go and Enterprise, with credit added through Razorpay in test mode. Demo pricing: nothing is charged.',
  },
  {
    name: 'Phone app',
    detail: 'An Android app for the board, and on iPhone and iPad Mayfly installs from Safari with Add to Home Screen, so the team can check previews from a phone.',
  },
  {
    name: 'Contact us and an inbox',
    detail: 'Visitors write to the team from the Contact us page; admins read, answer by email and tidy the messages on a Messages page.',
  },
  {
    name: 'Locked down',
    detail: 'Every GitHub webhook is checked against its signature, forks are refused, preview settings are stored encrypted, and an optional team password keeps links private.',
  },
];

export interface TargetSegment {
  id: string;
  name: string;
  category: string;
  need: string;
  mayflyFit: string;
  color: 'lime' | 'lavender' | 'blue';
}

export const TARGET_SEGMENTS: TargetSegment[] = [
  {
    id: 'dev-shops',
    name: 'Software development companies',
    category: 'Client Delivery',
    need: 'Need isolated client-review links for every feature branch without permanent staging servers per project.',
    mayflyFit: 'Shareable per-PR URLs that sleep between client review sessions.',
    color: 'lime',
  },
  {
    id: 'saas-startups',
    name: 'SaaS startups',
    category: 'Product Velocity',
    need: 'Ship multiple times a day with lean DevOps headcount and tight cloud budgets.',
    mayflyFit: 'Zero-maintenance GitHub preview automation out of the box.',
    color: 'blue',
  },
  {
    id: 'devops',
    name: 'DevOps and platform engineering teams',
    category: 'Infrastructure Control',
    need: 'Eliminate brittle custom CI teardown scripts and runaway preview cluster bills.',
    mayflyFit: 'Deterministic container lifecycle and clear cost visibility.',
    color: 'lavender',
  },
  {
    id: 'qa',
    name: 'QA teams',
    category: 'Test Isolation',
    need: 'Verify pull requests concurrently without another engineer’s deploy overwriting test data.',
    mayflyFit: 'Dedicated container per PR for clean parallel verification.',
    color: 'lime',
  },
  {
    id: 'agencies',
    name: 'Digital agencies',
    category: 'Stakeholder Sign-off',
    need: 'Give designers and account leads instant preview links before merging client deliverables.',
    mayflyFit: 'Automatic PR comments with live URLs accessible from any browser.',
    color: 'lavender',
  },
  {
    id: 'enterprise',
    name: 'Enterprise development teams',
    category: 'Scaled Workflows',
    need: 'Standardize ephemeral preview governance across dozens of repositories and squads.',
    mayflyFit: 'Consistent GitHub-first lifecycle policies with automatic cleanup.',
    color: 'blue',
  },
];

export interface PricingTier {
  id: string;
  name: string;
  /** The price as shown on the card, and what it is per. */
  price: string;
  per: string;
  audience: string;
  tierLabel: string;
  summary: string;
  highlights: string[];
  accent: 'neutral' | 'blue' | 'lime' | 'lavender';
}

/** The same three plans as the Pricing page in the Mayfly app (demo pricing: nothing is charged yet). */
export const PRICING_TIERS: PricingTier[] = [
  {
    id: 'sandbox',
    name: 'Sandbox',
    price: '₹0',
    per: 'a month',
    audience: 'Trying Mayfly on one project',
    tierLabel: 'Free',
    summary: 'Every pull request gets its own preview, with a monthly allowance of awake time. No card needed.',
    highlights: [
      '30 awake hours a month included',
      '2 previews at a time, 1 repository',
      'Small or Standard preview sizes',
    ],
    accent: 'neutral',
  },
  {
    id: 'payg',
    name: 'Pay as you go',
    price: `₹${STANDARD_RATE_INR}`,
    per: 'per awake hour',
    audience: 'Teams opening pull requests every day',
    tierLabel: 'Usage-based',
    summary: 'Pay only while someone is looking at a preview, billed by the second. Asleep previews are free.',
    highlights: [
      'Small ₹1.50/hr, Standard ₹3/hr, Large ₹6/hr',
      'Unlimited previews and repositories, no seat fees',
      'Prepaid credit through Razorpay (UPI, cards, net banking)',
    ],
    accent: 'lime',
  },
  {
    id: 'enterprise',
    name: 'Enterprise',
    price: 'Custom',
    per: 'rates and terms',
    audience: 'Many teams and repositories',
    tierLabel: 'Custom',
    summary: 'Volume rates, Mayfly running on your own servers, and help setting it up.',
    highlights: [
      'Everything in Pay as you go',
      'Lower hourly rates at volume',
      'Setup help and support',
    ],
    accent: 'lavender',
  },
];

export interface RoadmapPhase {
  phase: string;
  title: string;
  horizon: string;
  focus: string;
  milestones: string[];
  color: 'lime' | 'blue' | 'lavender';
}

export const ROADMAP_PHASES: RoadmapPhase[] = [
  {
    phase: 'Phase 1',
    title: 'Core platform and product validation',
    horizon: 'Foundation',
    focus: 'Built: GitHub webhook handling, isolated container builds, and automatic sleep, wake and cleanup, running on an AWS test server.',
    milestones: [
      'GitHub webhook PR lifecycle engine',
      'Container builds and a preview link on every pull request',
      'Idle sleep, on-demand wake, and PR-close cleanup',
    ],
    color: 'lime',
  },
  {
    phase: 'Phase 2',
    title: 'Pilot customers and feedback',
    horizon: 'Early Adoption',
    focus: 'Onboard initial engineering teams via pilot programs to refine developer ergonomics and dashboard clarity.',
    milestones: [
      'Design-partner onboarding across SaaS & agency teams',
      'Sleep/wake threshold tuning from real review habits',
      'Cost estimate visibility inside the preview console',
    ],
    color: 'blue',
  },
  {
    phase: 'Phase 3',
    title: 'Monetization and integrations',
    horizon: 'Commercial Launch',
    focus: 'Turn on usage-based billing for real, add integrations, and reach teams where they look for developer tools.',
    milestones: [
      'Sandbox, Pay as you go and Enterprise plans (built; demo pricing today)',
      'Razorpay prepaid credit taken live (built; test mode today)',
      'Expanded stack templates & notification integrations',
    ],
    color: 'lavender',
  },
  {
    phase: 'Phase 4',
    title: 'Enterprise capabilities and scaling',
    horizon: 'Scale & Governance',
    focus: 'Support multi-team organizations with custom infrastructure topologies, advanced controls, and high concurrency.',
    milestones: [
      'Organization-wide policy & quota governance',
      'Custom infrastructure deployment options',
      'Dedicated enterprise support & security packaging',
    ],
    color: 'lime',
  },
];

export const GTM_CHANNELS = [
  'LinkedIn and direct outreach to engineering teams',
  'Developer communities',
  'Product Hunt launch',
  'Technical content marketing',
  'Open-source community engagement',
  'Startup partnerships',
  'Pilot customer acquisition',
];
