export interface VideoChapter {
  id: string;
  index: string;
  title: string;
  startSec: number;
  endSec: number;
  caption: string;
  accent: 'lime' | 'lavender' | 'blue';
}

export const VIDEO_DURATION_SEC = 24;

export const VIDEO_CHAPTERS: VideoChapter[] = [
  {
    id: 'opening',
    index: '01',
    title: 'Opening Reveal',
    startSec: 0,
    endSec: 3,
    caption: 'Every pull request deserves its own environment. Preview smarter. Ship faster. Spend less.',
    accent: 'lime',
  },
  {
    id: 'problem-sketch',
    index: '02',
    title: 'Staging Bottleneck Sketch',
    startSec: 3,
    endSec: 6,
    caption: 'Shared staging servers collide when teams push parallel pull requests—wasting compute and stalling reviews.',
    accent: 'lavender',
  },
  {
    id: 'kinetic-blades',
    index: '03',
    title: 'Kinetic Feature Blades',
    startSec: 6,
    endSec: 10,
    caption: 'Mayfly provisions isolated PR containers, shareable URLs, automatic sleep, on-demand wake, and cleanup.',
    accent: 'blue',
  },
  {
    id: 'pipeline-flow',
    index: '04',
    title: 'GitHub Pipeline',
    startSec: 10,
    endSec: 13.5,
    caption: 'GitHub PR → Webhook → Container build → Live URL → Review → Sleep → Wake → PR closed → Cleanup.',
    accent: 'lime',
  },
  {
    id: 'sleep-wake',
    index: '05',
    title: 'Sleep & Wake Engine',
    startSec: 13.5,
    endSec: 16.5,
    caption: 'Inactive previews sleep automatically to cut idle compute, then wake when accessed.',
    accent: 'lavender',
  },
  {
    id: 'console-ui',
    index: '06',
    title: 'Control Plane UI',
    startSec: 16.5,
    endSec: 19,
    caption: 'Track running and sleeping containers, connected GitHub repositories, and cost estimates in one console.',
    accent: 'blue',
  },
  {
    id: 'economics',
    index: '07',
    title: 'Compute Economics',
    startSec: 19,
    endSec: 21.5,
    caption: 'Illustrative scenario: $360 always-on vs. $72 estimated Mayfly running compute (80% potential savings at 20% usage).',
    accent: 'lime',
  },
  {
    id: 'closing',
    index: '08',
    title: 'Build. Preview. Sleep. Repeat.',
    startSec: 21.5,
    endSec: 24,
    caption: 'Mayfly — Preview smarter. Ship faster. Spend less.',
    accent: 'lime',
  },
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
    accentHex: '#B8F25A',
    sketchType: 'branch',
  },
  {
    id: 'blade-urls',
    num: '02',
    label: 'Shareable URLs',
    headline: 'Direct HTTPS preview links posted to GitHub.',
    summary: 'Reviewers, QA, and product designers open the live pull request build directly from the PR thread.',
    spec: 'https://pr-418.mayfly.app',
    accentHex: '#93C5FD',
    sketchType: 'container',
  },
  {
    id: 'blade-sleep',
    num: '03',
    label: 'Automatic Sleep',
    headline: 'Idle previews scale down between reviews.',
    summary: 'When traffic stops across the inactivity window, Mayfly puts the container to sleep automatically.',
    spec: 'idle_timeout -> 0 active compute',
    accentHex: '#C4B5FD',
    sketchType: 'sleep',
  },
  {
    id: 'blade-wake',
    num: '04',
    label: 'On-Demand Wake',
    headline: 'Incoming requests wake sleeping previews.',
    summary: 'Reopening a pull request URL intercepts the HTTP request and restores the preview container automatically.',
    spec: 'GET /preview -> resume container',
    accentHex: '#B8F25A',
    sketchType: 'wake',
  },
  {
    id: 'blade-cleanup',
    num: '05',
    label: 'Clean Teardown',
    headline: 'Merged or closed PRs leave nothing behind.',
    summary: 'Mayfly listens for pull_request.closed and removes containers, temporary routes, and ephemeral resources.',
    spec: 'PR closed -> 0 B retained',
    accentHex: '#93C5FD',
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
    description: 'Mayfly GitHub App receives the signed webhook event and resolves the repository config.',
    payloadSnippet: 'POST /hooks/github · event: pull_request · hmac-sha256 verified',
    accentColor: 'lavender',
  },
  {
    id: 'build',
    index: '03',
    label: 'Container build',
    shortTitle: 'Container Build',
    eventTag: 'builder.isolated',
    description: 'Pull request code builds inside an isolated ephemeral container.',
    payloadSnippet: 'docker build --tag mayfly/acme-web:pr-418 · isolated layer cache',
    accentColor: 'lime',
  },
  {
    id: 'url',
    index: '04',
    label: 'Live preview URL',
    shortTitle: 'Preview URL',
    eventTag: 'route.provisioned',
    description: 'Mayfly generates a shareable HTTPS URL and comments it onto the GitHub pull request.',
    payloadSnippet: 'https://pr-418.acme-web.mayfly.app -> container:8080',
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
    payloadSnippet: 'Incoming GET https://pr-418.acme-web.mayfly.app -> waking container',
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
    previewUrl: 'https://pr-418.web-store.mayfly.app',
    status: 'Running',
    cpuUsage: '0.24 vCPU',
    memoryUsage: '312 MB',
    estHourlyCost: '$0.05 / hr',
  },
  {
    id: 'env-415',
    repo: 'acme/web-store',
    prNumber: 415,
    branch: 'fix/cart-discount-edge',
    commitSha: '4d82b10',
    previewUrl: 'https://pr-415.web-store.mayfly.app',
    status: 'Sleeping',
    cpuUsage: '0.00 vCPU',
    memoryUsage: '0 MB',
    estHourlyCost: '$0.00 / hr (sleeping)',
  },
  {
    id: 'env-109',
    repo: 'acme/api-core',
    prNumber: 109,
    branch: 'feat/webhook-retries',
    commitSha: 'c17e90a',
    previewUrl: 'https://pr-109.api-core.mayfly.app',
    status: 'Running',
    cpuUsage: '0.18 vCPU',
    memoryUsage: '240 MB',
    estHourlyCost: '$0.05 / hr',
  },
  {
    id: 'env-104',
    repo: 'acme/api-core',
    prNumber: 104,
    branch: 'chore/rate-limit-headers',
    commitSha: '7b55e44',
    previewUrl: 'https://pr-104.api-core.mayfly.app',
    status: 'Sleeping',
    cpuUsage: '0.00 vCPU',
    memoryUsage: '0 MB',
    estHourlyCost: '$0.00 / hr (sleeping)',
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
  audience: string;
  tierLabel: string;
  summary: string;
  highlights: string[];
  accent: 'neutral' | 'blue' | 'lime' | 'lavender';
}

export const PRICING_TIERS: PricingTier[] = [
  {
    id: 'free',
    name: 'Free',
    audience: 'Individual developers',
    tierLabel: 'Proposed Entry Tier',
    summary: 'Explore automated GitHub pull request previews on personal repositories and small experiments.',
    highlights: [
      'GitHub App PR webhook integration',
      'Isolated container previews',
      'Automatic sleep and cleanup',
    ],
    accent: 'neutral',
  },
  {
    id: 'pro',
    name: 'Pro',
    audience: 'Small development teams',
    tierLabel: 'Proposed Team Tier',
    summary: 'Built for fast-moving product squads running concurrent pull request reviews every day.',
    highlights: [
      'Higher concurrent preview capacity',
      'Configurable inactivity sleep rules',
      'Repository-level cost visibility',
    ],
    accent: 'blue',
  },
  {
    id: 'business',
    name: 'Business',
    audience: 'Growing organizations',
    tierLabel: 'Proposed Org Tier',
    summary: 'Multi-repository preview orchestration with team controls and lifecycle governance.',
    highlights: [
      'Organization-wide GitHub policy defaults',
      'Shared resource utilization reporting',
      'Priority container build concurrency',
    ],
    accent: 'lime',
  },
  {
    id: 'enterprise',
    name: 'Enterprise',
    audience: 'Custom infrastructure & support requirements',
    tierLabel: 'Proposed Custom Tier',
    summary: 'Tailored deployment topologies, security reviews, and dedicated engineering onboarding.',
    highlights: [
      'Custom infrastructure integration options',
      'Dedicated onboarding and SLA alignment',
      'Custom billing and procurement terms',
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
    focus: 'Establish reliable GitHub webhook ingestion, isolated container builds, and automated sleep/wake/cleanup.',
    milestones: [
      'GitHub App PR lifecycle engine',
      'Automated container build & preview URL routing',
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
    focus: 'Launch GitHub Marketplace distribution, tiered subscriptions, and optional usage-based infrastructure billing.',
    milestones: [
      'GitHub Marketplace public listing',
      'Free, Pro, and Business subscription activation',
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
