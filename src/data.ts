// All site content lives here. Edit this file to update the portfolio.

export const PROFILE = {
  name: 'Saksham Sharma',
  statement: 'I build software for the people technology tends to forget.',
  intro:
    'Computer science student at BITS Pilani working across computer vision, human-computer interaction and machine learning. Most of what I make starts with an accessibility problem: a learner who cannot read the chart, a person who cannot use a keyboard.',
  email: 'sakshamcancode@gmail.com',
  resume: '/Saksham-Sharma-Resume.pdf',
  github: 'https://github.com/1sakshm',
  linkedin: 'https://linkedin.com/in/sakshm',
  x: 'https://x.com/SckSome',
  now: [
    'building games that train memory and attention',
    'sending patches to SageMath and cBioPortal',
    'reading about aperiodic tilings',
    'teaching a terminal to draw neural networks',
  ],
};

export type Project = {
  id: string; // also the name used by `open <id>` in the terminal
  name: string;
  kind: string;
  desc: string;
  tech: string[];
  live?: string;
  code?: string;
};

export const PROJECTS: Project[] = [
  {
    id: 'utopia',
    name: 'Project Utopia',
    kind: 'Assistive learning platform',
    desc: 'Cognition-aware learning tools for students with dyslexia, memory-retention challenges and colour vision deficiency, used by 100+ learners. The web release is a swipeable arcade of 20 short games, each built around one cognitive ability.',
    tech: ['TypeScript', 'React', 'Three.js', 'PixiJS', 'Unity (C#)', 'Firebase'],
    live: 'https://project-utopia-zeta.vercel.app',
    code: 'https://github.com/1sakshm/project-utopia',
  },
  {
    id: 'morseye',
    name: 'MorsEye',
    kind: 'Hands-free communication',
    desc: 'Translates eye blinks into Morse code and then text, in real time, in the browser. Built for people who cannot use a keyboard or their voice.',
    tech: ['JavaScript', 'MediaPipe FaceMesh', 'Computer vision'],
    live: 'https://mors-eye.vercel.app',
    code: 'https://github.com/1sakshm/MorsEye',
  },
  {
    id: 'graphsentinel',
    name: 'GraphSentinel',
    kind: 'Fraud investigation on a graph database',
    desc: 'Takes a suspicious transaction, explores connected identities and past cases, records what it is unsure about and proposes next actions. Built for the TigerGraph trial at Hacker House Goa 2026, with 20 benchmark investigations published.',
    tech: ['Python', 'TigerGraph', 'GSQL', 'MCP'],
    live: 'https://1sakshm.github.io/TigerGraph/',
    code: 'https://github.com/1sakshm/TigerGraph',
  },
  {
    id: 'securepixel',
    name: 'SecurePixel',
    kind: 'Image-to-audio encryption',
    desc: 'Converts an image into an encrypted WAV file and reconstructs it losslessly. Everything runs in the browser, so the image never leaves your device.',
    tech: ['JavaScript', 'Web APIs', 'pako.js', 'Binary encoding'],
    live: 'https://secure-pixel.vercel.app',
    code: 'https://github.com/1sakshm/SecurePixel',
  },
  {
    id: 'nntui',
    name: 'ASCII Neural Net',
    kind: 'Neural networks in the terminal',
    desc: 'A terminal app for building, training and watching neural networks written from scratch: live activations, weight-coloured edges, dataset scatter plots and a training dashboard, all in text.',
    tech: ['Python', 'TUI', 'Backpropagation from scratch'],
    code: 'https://github.com/1sakshm/NNTUI',
  },
  {
    id: 'codemuse',
    name: 'CodeMuse',
    kind: 'VS Code extension',
    desc: 'An AI coding assistant that learns your naming, indentation and commenting habits and keeps that data in a local SQLite file, so suggestions match how you already write.',
    tech: ['TypeScript', 'VS Code API', 'SQLite', 'Gemini API'],
    code: 'https://github.com/1sakshm/CodeMuse101-VS',
  },
];

export const MORE_PROJECTS = [
  { name: 'Cloakify', desc: 'hides encrypted messages inside images with LSB steganography', url: 'https://cloakify-seven.vercel.app' },
  { name: 'Git Command Center', desc: 'keyboard-first terminal UI for Git repositories', url: 'https://github.com/1sakshm/GRCC' },
  { name: 'HTTP', desc: 'a small HTTP server written in C', url: 'https://github.com/1sakshm/HTTP' },
  { name: 'Pet Island', desc: 'turns a photo of your pet into a 3D companion on a generated island', url: 'https://pet-island.vercel.app' },
  { name: 'PixelJuggle', desc: 'rearranges the pixels of one image into another, animated', url: 'https://pixel-juggle.vercel.app' },
];

// Fallback only: the Open source section loads this list live from GitHub (components/OpenSource.tsx).
export const OPEN_SOURCE = [
  { repo: 'sagemath/sage', title: 'Fix default inline contour labels', status: 'merged', url: 'https://github.com/sagemath/sage/pull/42735' },
  { repo: 'cBioPortal/cbioportal', title: 'Docs: fix Java download grammar', status: 'merged', url: 'https://github.com/cBioPortal/cbioportal/pull/12337' },
  { repo: 'sagemath/sage', title: 'Handle epsilon transitions in language enumeration', status: 'in review', url: 'https://github.com/sagemath/sage/pull/42885' },
  { repo: 'cBioPortal/cbioportal', title: 'Fix encoded proxy paths with a context path', status: 'in review', url: 'https://github.com/cBioPortal/cbioportal/pull/12352' },
  { repo: 'kestra-io/kestra', title: 'Cover namespace tab routes with tests', status: 'in review', url: 'https://github.com/kestra-io/kestra/pull/20230' },
  { repo: 'krkn-chaos/krkn', title: 'Avoid logging skipped plugins as started', status: 'in review', url: 'https://github.com/krkn-chaos/krkn/pull/1596' },
];

export const EXPERIENCE = [
  {
    role: 'Innovation and research mentor',
    org: 'The Earth Foundation',
    place: 'Geneva, remote',
    when: 'Oct 2025 – Jun 2026',
    points: [
      'Mentored 40+ students across several international cohorts on research-backed climate solutions.',
      'Selected for a collaboration with NVIDIA engineers on Omniverse simulation and CUDA parallel computing.',
    ],
  },
  {
    role: 'Software development intern',
    org: 'Google Developers',
    place: 'Bengaluru, remote',
    when: 'Aug 2023 – Oct 2023',
    points: [
      'Built and shipped 2 production-grade Android apps in Kotlin and Jetpack, from architecture to release builds.',
      'Cut UI latency by 40% with Coroutines and LiveData.',
    ],
  },
  {
    role: 'Summer intern',
    org: 'Indian Institute of Technology, Bombay',
    place: 'Mumbai, remote',
    when: 'May 2022 – Jul 2022',
    points: [
      'Built a salary-prediction regression model with 94% accuracy across 9,000+ records.',
      'Designed a bias-mitigation pipeline that reduced observable gender bias by more than 95%.',
    ],
  },
];

export const EDUCATION = {
  school: 'Birla Institute of Technology and Science, Pilani',
  degree: 'Bachelor of Science, Computer Science',
  when: 'Jul 2025 – Jul 2029',
};

export const PUBLICATIONS = [
  {
    title: 'Proof of Aperiodicity of the Hat Tile using the Golden Ratio',
    venue: 'Research paper, arXiv',
    when: 'Aug 2023',
    desc: 'Shows that the Hat monotile cannot tile the plane periodically, using a construction driven by the golden ratio.',
    url: 'https://arxiv.org/abs/2403.09640',
  },
  {
    title: 'From Pixels to Polygons',
    venue: 'Technical book, Amazon',
    when: 'Oct 2023',
    desc: 'A guide to 3D simulation and real-time interactive environments in Unity, the engine behind much robotics, vision and XR research.',
    url: 'https://www.amazon.it/-/en/Saksham-Sharma/dp/B0CKTRXWXJ',
  },
  {
    title: 'Unraveling the Impact of Color Selection on Data Visualization Accessibility',
    venue: 'Research paper',
    when: 'Oct 2023',
    desc: 'Tests 45+ colour palettes against the 3 common forms of colour vision deficiency to find which charts stay readable.',
    url: 'https://research-archive.org/index.php/rars/preprint/view/610/980',
  },
];

export const HONORS = [
  { when: 'Apr 2026', text: 'University of Tokyo GCI, selected participant in statistical modeling and exploratory data analysis' },
  { when: 'Dec 2025', text: 'Harvard Project for Asian and International Relations (HPAIR), invited international delegate' },
  { when: 'May 2024', text: 'Infosys Springboard 20 Under 20, for innovation in accessibility' },
  { when: 'Feb 2024', text: "National Children's Innovation Challenge (GUSEC and UNICEF), finalist" },
  { when: 'Apr 2023', text: 'Hacktech at Caltech, finalist' },
  { when: 'Oct 2022', text: 'Google Developers Top Project Award, showcased at DevFest Kolkata' },
];

export const SKILLS = [
  { group: 'Languages', items: ['Python', 'C#', 'C++', 'JavaScript', 'TypeScript', 'SQL', 'Bash', 'Java', 'Kotlin'] },
  { group: 'Frameworks', items: ['scikit-learn', 'PyTorch', 'TensorFlow', 'Keras', 'OpenCV', 'React', 'Node.js', 'Django', 'Flask'] },
  { group: 'Tools', items: ['Git', 'Linux', 'PostgreSQL', 'MySQL', 'Unity', 'Unreal Engine'] },
];

export const SECTIONS = [
  { id: 'about', label: 'About', cmd: 'cat about.md' },
  { id: 'projects', label: 'Projects', cmd: 'ls projects/' },
  { id: 'opensource', label: 'Open source', cmd: 'git log --author=saksham' },
  { id: 'experience', label: 'Experience', cmd: 'cat experience.log' },
  { id: 'research', label: 'Research and writing', cmd: 'ls publications/' },
  { id: 'honors', label: 'Honors', cmd: 'cat honors.txt' },
  { id: 'contact', label: 'Contact', cmd: './contact.sh' },
] as const;
