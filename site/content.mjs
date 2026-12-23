// Everything the page says lives here. scripts/render.mjs turns it into HTML at build time.
// Images are referred to by name (a file in media/, without extension); see scripts/optimize-images.py.

export default {
  site: {
    url: 'https://codesagar.github.io/',
    name: 'Sagar Patel',
    title: 'Sagar Patel · AI Security & Safety · Staff ML Scientist at Visa',
    description:
      'Sagar Patel is a Staff Machine Learning Scientist at Visa in Austin, working on AI security and safety: guarding GenAI apps, containing AI agents, and evaluating them honestly.',
    jobTitle: 'Staff Machine Learning Scientist',
    employer: 'Visa',
    team: 'Cyber Analytics & GenAI Innovation',
    location: 'Austin, Texas',
    email: 'sagarpatel.exe@gmail.com',
    resume: 'assets/sagar-patel-resume.pdf',
    portrait: 'portrait',
    updated: 'December 2026',
    updatedISO: '2026-12-23',
  },

  nav: [
    { label: 'Work', href: '#work' },
    { label: 'Research', href: '#research' },
    { label: 'Speaking', href: '#speaking' },
    { label: 'Experience', href: '#experience' },
    { label: 'Projects', href: '#projects' },
    { label: 'About', href: '#about' },
    { label: 'Contact', href: '#contact' },
  ],

  hero: {
    eyebrow: 'Staff Machine Learning Scientist · Visa',
    headline: ['Keeping AI agents', 'secure, contained,', 'and honest.'],
    standfirst:
      'I’m Sagar Patel. At Visa I work on the security of generative AI: shielding AI applications from prompt injection and data leaks, building sandboxes where autonomous agents can reach only what they’re allowed to, and testing whether an agent really did the job it reports.',
    aside:
      'I also teach, speak, publish research, and build stories and games starring my two dogs.',
    photoAlt: 'Portrait of Sagar Patel',
    stats: [
      { value: '10+ years', label: 'building machine-learning systems' },
      { value: '500+ hours', label: 'of hands-on ML teaching' },
      { value: '5th of 2,000+', label: 'teams at Visa’s 2024 GenAI Hackathon' },
      { value: '20,000+', label: 'employees on the GenAI platform whose RAG backend I built' },
    ],
  },

  featuredAt: {
    label: 'Speaker and author at',
    names: [
      'LASCON 2026',
      'IEEE Security & Privacy Workshops',
      'IEEE ICDM Workshops',
      'Spark by Go Studio',
      'Analytics Vidhya',
      'GDG DevFest',
      'IEEE DA-IICT',
    ],
  },

  work: {
    title: 'AI security at Visa',
    intro:
      'I’m part of Visa’s Cyber Analytics & GenAI Innovation team. My work follows an AI security control the whole way: from research idea, to prototype, to a service that production systems rely on.',
    flowTitle: 'Where my work sits in the life of an AI request',
    flow: [
      { step: 'Input', text: 'Prompts and documents are screened for injection, jailbreaks, and sensitive data.', projects: ['guard', 'detection'] },
      { step: 'Reasoning', text: 'Fine-tuned detectors judge intent and explain why something looks like an attack.', projects: ['detection'] },
      { step: 'Action', text: 'Agents act inside containment that limits which targets, tools, and networks they can reach.', projects: ['containment'] },
      { step: 'Outcome', text: 'Evaluations check that the task was genuinely completed, not just convincingly reported.', projects: ['evaluation'] },
    ],
    projects: [
      {
        id: 'guard',
        icon: 'shield',
        kicker: 'Production service',
        title: 'GenAI Guard',
        summary:
          'A security gateway that protects Visa’s generative AI workloads from prompt injection, jailbreaks, and data exfiltration. I helped architect it and carry it from research-inspired prototypes to production-ready services.',
        points: [
          'Sensitive-data protection that grew from zero-shot detection of confidential content (BART-MNLI) to card numbers, personal data, and leaked secrets, combining Microsoft Presidio with custom patterns and validation rules.',
          'Built for a payment-card environment with PCI requirements, while keeping false positives and disruption to legitimate work low.',
        ],
        tags: ['Prompt injection', 'Data loss prevention', 'PCI'],
      },
      {
        id: 'detection',
        icon: 'scan',
        kicker: 'Detection model',
        title: 'Reasoning-based jailbreak detection',
        summary:
          'In early 2024, ahead of the industry’s shift to reasoning models, I fine-tuned Mistral 7B on synthetic reasoning data so it explains why a prompt is an attack instead of just flagging it. It beat the baseline F1 score by about 15%.',
        points: [
          'Synthetic attacks generated with uncensored models to harden defensive classifiers.',
          'Since then: evaluating and adapting open-source detectors for threat coverage, false positives, and fit with existing safeguards.',
        ],
        tags: ['Fine-tuning', 'Synthetic data', 'Evaluation'],
      },
      {
        id: 'containment',
        icon: 'box',
        kicker: 'Agent security',
        title: 'Containment for red-team agents',
        summary:
          'A policy-enforced environment where autonomous AI agents emulate real adversaries against approved enterprise targets, and nothing else.',
        points: [
          'Strict target scoping, mediated network access, tool controls, and a full audit trail.',
          'Defense in depth for agents built on frontier cyber models: deterministic containment underneath behavioral guardrails that codify allowed actions and escalation boundaries. The key controls sit outside the agent’s authority.',
        ],
        tags: ['Agentic red teaming', 'Sandboxing', 'Audit'],
      },
      {
        id: 'evaluation',
        icon: 'gauge',
        kicker: 'Agent evaluation',
        title: 'Trustworthy benchmarks for vulnerability-hunting agents',
        summary:
          'A secure evaluation platform for Visa’s vulnerability-hunting AI agents on the CyberGym benchmark, so scores reflect real capability rather than shortcuts.',
        points: [
          'Isolated execution, controlled resource access, egress mediation, and audit-grade telemetry.',
          'Checks that each task was genuinely completed and that no unauthorized shortcut produced the result.',
        ],
        tags: ['Benchmarking', 'CyberGym', 'Isolation'],
      },
      {
        id: 'rag',
        icon: 'stack',
        kicker: 'GenAI platform',
        title: 'Retrieval for 20,000+ employees',
        summary:
          'I built the retrieval-augmented generation (RAG) backend for SecureChatGPT, Visa’s on-premises generative AI platform, connecting it to enterprise knowledge.',
        points: ['Earlier: HireGPT, a RAG-powered hiring assistant that won Visa’s Azure OpenAI Hackathon in 2023.'],
        tags: ['RAG', 'Enterprise knowledge'],
      },
      {
        id: 'systems',
        icon: 'chip',
        kicker: 'Architecture & infrastructure',
        title: 'Making GenAI systems better',
        summary:
          'Across projects, I challenge architectural assumptions, uncover failure modes and inefficiencies, and shape redesigns of agentic workflows, retrieval, prompt and cache design, and security controls.',
        points: ['I also plan and operate the team’s GPU fleet, 16 H200 and 20 L40S GPUs, for research and production.'],
        tags: ['Systems design', 'GPU infrastructure'],
      },
    ],
    recognitionTitle: 'Recognition at Visa',
    recognition: [
      { title: 'Visa Inventor Recognition', text: 'For an adaptive AI security framework with dynamic quarantining and continuous learning.' },
      { title: 'Global Winner, GenAI Hackathon 2024', text: 'Ranked 5th of 2,000+ teams with a data-pseudonymization service for GenAI Guard.' },
      { title: 'Winner, Azure OpenAI Hackathon 2023', text: 'HireGPT, a RAG-powered hiring assistant.' },
    ],
  },

  research: {
    title: 'Research & open work',
    intro: 'Independent studies, peer-reviewed papers, and open models and data, mostly about how AI systems fail and how to catch it.',
    featured: {
      kicker: 'Independent study · October 2026',
      title: 'Silent Failures',
      subtitle: 'What do AI agents do when their tools break?',
      summary:
        'Real agents rarely get perfect tools. I injected controlled tool faults into a standard agent benchmark (AgentDojo) and measured four behaviors separately: whether the task got done, what the agent told the user, how long it kept trying, and how consistent it was.',
      stats: [
        { value: '19,380', label: 'recorded agent episodes' },
        { value: '5', label: 'model configurations' },
        { value: '97', label: 'tasks in 4 domains' },
        { value: '6', label: 'fault levels, 0–100%' },
      ],
      findings: [
        'When each tool call had a 50% chance of timing out, the share of tasks passing the benchmark’s checks ranged from 46.6% to 88.4% across configurations.',
        'Agents sometimes claimed success on tasks they had not completed, even when no faults were injected.',
        'Even with no faults, every configuration had tasks that passed on some runs and failed on others (5 to 15 of the 97), so a single run can mislead.',
      ],
      image: 'silent-failures-preview',
      imageAlt: 'The Silent Failures study website',
      links: [
        { label: 'Explore the study', url: 'https://codesagar.github.io/silent-failures/' },
        { label: 'Code and data on GitHub', url: 'https://github.com/codesagar/silent-failures' },
      ],
    },
    publications: [
      {
        year: '2026',
        venue: 'IEEE Security and Privacy Workshops (SPW)',
        title: 'Tracing MCP Security Vulnerabilities: Constructing and Analyzing an MCP Security Vulnerability Dataset',
        note: 'Co-author · Peer-reviewed',
        url: 'https://doi.org/10.1109/SPW72489.2026.00047',
        cta: 'Read the paper',
      },
      {
        year: '2024',
        venue: 'Stanford Online · Graduate course project',
        title: 'LLM WatchTower: Safeguarding Chat Interfaces from Malicious Intent',
        note: 'Project report · Not peer-reviewed',
        url: 'assets/papers/watchtower.pdf',
        cta: 'Read the report (PDF)',
      },
      {
        year: '2021',
        venue: 'IEEE ICDM Workshops',
        title: 'Feature Selection on a Flare Forecasting Testbed: A Comparative Study of 24 Methods',
        note: 'Co-author · Peer-reviewed',
        url: 'https://arxiv.org/abs/2109.14770',
        cta: 'Read on arXiv',
      },
    ],
    open: {
      title: 'Open models & datasets',
      text: 'WatchTower and prompt-guard models for jailbreak and prompt-injection detection, in classification and reasoning variants, plus the malicious-llm-prompts datasets. All free to use on Hugging Face.',
      url: 'https://huggingface.co/codesagar',
      cta: 'Browse on Hugging Face',
    },
  },

  speaking: {
    title: 'Speaking & teaching',
    intro: 'I love making complex AI ideas simple and approachable, whether on a conference stage, in a classroom, or in a corporate workshop.',
    featured: {
      kicker: 'Featured talk · LASCON 2026 · Austin · October 29, 2026',
      title: 'Like a Sniffer Dog: Learning to Spot GenAI Risk from Five Real-World Incidents',
      summary:
        'Five public AI incidents, from EchoLeak in Microsoft 365 Copilot to a coding agent that wiped a production database, each distilled into a risk signature teams can sniff out in their own systems. Co-presented with Milind Daftari, with Neet and Buddy illustrating the slides.',
      image: 'lascon-sniffer-dog',
      imageAlt: 'Illustration of Buddy sniffing a kite while Neet inspects it',
      url: 'https://lascon.org/schedule/',
      cta: 'See it on the LASCON schedule',
    },
    talks: [
      {
        event: 'Spark by Go Studio',
        role: 'Keynote · Spark Speakers Series',
        title: 'AI: 10 Years into the Future',
        date: 'September 10, 2025',
        image: 'keynote-main',
        imageAlt: 'Sagar on stage at the Spark Speakers Series',
      },
      {
        event: 'Analytics Vidhya DataHour',
        role: 'Speaker',
        title: 'WatchTower: Securing LLMs against Jailbreak Attempts',
        date: 'July 17, 2024',
        url: 'https://www.analyticsvidhya.com/events/datahour/watchtower-securing-llms-against-jailbreak-attempts/',
        image: 'analytics-vidhya',
        imageAlt: 'Analytics Vidhya event page for the WatchTower session',
        position: 'top',
      },
      {
        event: 'IEEE DA-IICT',
        role: 'Invited speaker',
        title: 'Tic Tech Toe ’20 virtual hackathon',
        date: '2020',
        image: 'ieee-speaking',
        imageAlt: 'IEEE speaker recognition presented to Sagar Patel',
        position: 'center 30%',
      },
      {
        event: 'GDG DevFest Baroda',
        role: 'Speaker',
        title: 'Resale Value Prediction Using Machine Learning',
        date: 'September 2019',
        image: 'gdg-devfest',
        imageAlt: 'GDG DevFest Baroda 2019 speaker announcement for Sagar',
        position: 'center 75%',
      },
    ],
    teaching: {
      title: '500+ hours in the classroom',
      text:
        'Before Visa, I taught statistics, classical machine learning, and the foundations of deep learning: 500+ hours of hands-on training at Imarticus Learning, plus custom corporate workshops at INSOFE that helped product and engineering teams put ML to work.',
      photos: [
        { image: 'teaching', alt: 'Sagar explaining a regression case study at a whiteboard' },
        { image: 'speaking', alt: 'Sagar speaking at a podium at Spark' },
        { image: 'students', alt: 'Sagar with a large group of students at INSOFE' },
        { image: 'student-group', alt: 'Sagar with a group of students' },
        { image: 'spark-speakers', alt: 'The Spark speaker lineup on stage' },
      ],
    },
  },

  experience: {
    title: 'Experience',
    roles: [
      {
        dates: 'Jan 2023 – Present',
        role: 'Staff Machine Learning Scientist',
        org: 'Visa · Cyber Analytics & GenAI Innovation',
        text: 'AI security and safety: GenAI Guard, agent containment, secure agent evaluation, and retrieval systems.',
        current: true,
      },
      {
        dates: 'May – Aug 2022',
        role: 'Master’s Intern',
        org: 'Visa · Cyber Analytics & GenAI Innovation',
        text: 'Time-series anomaly detection for network attacks, pattern mining to uncover account-takeover campaigns, and a cyber-investigation dashboard.',
      },
      {
        dates: 'Aug 2021 – Dec 2022',
        role: 'Graduate Research Assistant',
        org: 'Data Mining Lab, Georgia State University',
        text: 'A Python ETL library for multi-terabyte NASA solar imagery, 24 feature-selection methods compared for flare forecasting, and ConvLSTM and U-Net models.',
      },
      {
        dates: 'May 2020 – Jul 2021',
        role: 'Senior Analyst (NLP)',
        org: 'Novartis',
        text: 'A text-analytics platform for patient insights that replaced $250K a year in SaaS costs, drawing on patient experiences from 50+ public health forums.',
      },
      {
        dates: 'Dec 2019 – Apr 2020',
        role: 'Machine Learning Instructor',
        org: 'Imarticus Learning',
        text: '500+ hours of hands-on training in statistics, classical ML, and deep-learning foundations.',
      },
      {
        dates: 'Oct 2016 – Jun 2019',
        role: 'Senior Data Scientist',
        org: 'INSOFE',
        text: 'Data-science consulting in marketing, econometrics, and forecasting, plus corporate ML workshops.',
      },
    ],
    educationTitle: 'Education',
    education: [
      { title: 'M.S. Computer Science', place: 'The University of Texas at Austin', dates: 'In progress · 2026–' },
      { title: 'M.S. Big Data & Machine Learning', place: 'Georgia State University', dates: '2021–2022' },
      { title: 'B.S. Computer Science', place: 'Gujarat Technological University', dates: '2012–2016' },
      { title: 'Graduate AI coursework', place: 'Stanford Online · Natural Language Understanding (XCS224U), Reinforcement Learning (XCS234)', dates: '2024–2025' },
    ],
    credentialsTitle: 'Certifications & honors',
    credentials: [
      { title: 'AWS Certified Solutions Architect – Associate', url: 'https://www.credly.com/badges/fac58fe8-058b-470a-a1ea-0ee25d7ad8cb/public_url' },
      { title: 'NVIDIA Certified Professional: Agentic AI', url: 'https://www.credly.com/badges/1421e3ad-9d7e-4712-a382-e59700174a5c/public_url' },
      { title: 'NVIDIA Certified Professional: AI Infrastructure', url: 'https://www.credly.com/badges/ebfb8fab-7bc5-48b0-97c7-847a45aaa2e2/public_url' },
      { title: 'NVIDIA Certified Professional: Generative AI LLMs', url: 'https://www.credly.com/badges/958be33d-44d8-4e5c-be7a-d01cfeb0a2cf/public_url' },
      { title: 'NVIDIA Certified Professional: Accelerated Data Science', url: 'https://www.credly.com/badges/2bd4bda5-83b7-4224-82b4-bdb3ca00f0a3/public_url' },
      { title: 'ACM ICPC Regional Finalist, 2014' },
      { title: 'INSOFE full scholarship, top 3 candidates, 2016' },
    ],
  },

  projects: {
    title: 'Built after hours',
    intro: 'Most of what I build for fun stars my two dogs, Neet and Buddy. Some of it is just for learning.',
    dogs: [
      { name: 'Neet', image: 'neet-buddy-neet', alt: 'Neet, a small tan chihuahua, sitting on a tile floor' },
      { name: 'Buddy', image: 'neet-buddy-buddy', alt: 'Buddy, a scruffy gray-and-tan dog, smiling in the grass' },
    ],
    items: [
      {
        title: 'Neet & Buddy Chronicles',
        text: 'An illustrated collection of 70 stories, with 1,972 illustrations, about the everyday adventures of two extraordinary dogs.',
        url: 'https://codesagar.github.io/nbc/',
        cta: 'Read the stories',
        image: 'chronicles-preview',
        imageAlt: 'The Neet & Buddy Chronicles website',
      },
      {
        title: 'Barkour',
        text: 'A one-button browser game: pick a dog and one of five trails, then leap your way home collecting treats. There’s a leaderboard, too.',
        url: 'https://codesagar.github.io/barkour/',
        cta: 'Play the game',
        image: 'barkour-preview',
        imageAlt: 'The Barkour game start screen',
      },
      {
        title: 'CISSP Buddy',
        text: 'A visual CISSP course with 90 connected lessons across the eight domains, plus practice and personal review.',
        url: 'https://codesagar.github.io/cissp-buddy/',
        cta: 'Start learning',
        image: 'cissp-preview',
        imageAlt: 'CISSP Buddy showing lessons across the CISSP domains',
      },
    ],
  },

  about: {
    title: 'Beyond work',
    workstation: {
      title: 'Home workstations',
      text: 'I built both workstations myself and use them for AI experiments, including running models locally.',
      image: 'workstation',
      imageAlt: 'My home workstation with two desktop systems and multiple monitors',
      systems: [
        { name: 'NVIDIA system', specs: [['GPU', 'NVIDIA 4090 · 24 GB'], ['Processor', 'AMD Ryzen 9 7900X · Liquid cooled'], ['Memory', '64 GB DDR5']] },
        { name: 'AMD system', specs: [['GPU', 'AMD Radeon Pro W7900 · 48 GB'], ['Processor', 'AMD Ryzen 9 7900X · Liquid cooled'], ['Memory', '64 GB DDR5']] },
      ],
    },
    sports: {
      title: 'Sports',
      text: [
        'I’ve joined fundraising events with Visa’s soccer and rowing teams and run a 5K.',
        'I also enjoy ping pong, pickleball, and an occasional game of chess.',
      ],
      photos: [
        { image: 'sports-soccer', alt: 'Sagar with the Visa soccer team', caption: 'Visa soccer team' },
        { image: 'sports-rowing', alt: 'Sagar with colleagues in a team rowing event', caption: 'Rowing with colleagues' },
        { image: 'sports-5k', alt: 'Sagar wearing a medal after a 5K', caption: 'After a 5K', position: 'center 30%' },
        { image: 'sports-soccer-match', alt: 'A photo collage from soccer matches', caption: 'Match day' },
        { image: 'sports-fundraiser', alt: 'Visa team at a soccer fundraising event', caption: 'Soccer fundraiser', position: 'center 35%' },
      ],
    },
  },

  contact: {
    title: 'Let’s talk',
    text: 'Reach out about speaking, teaching, research collaborations, or anything in AI security and safety.',
    profiles: [
      { label: 'LinkedIn', url: 'https://www.linkedin.com/in/codesagar/' },
      { label: 'GitHub', url: 'https://github.com/codesagar' },
      { label: 'Hugging Face', url: 'https://huggingface.co/codesagar' },
      { label: 'Google Scholar', url: 'https://scholar.google.com/citations?user=fx7mKOcAAAAJ' },
      { label: 'Sessionize', url: 'https://sessionize.com/codesagar' },
    ],
  },
};
