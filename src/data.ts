// All site content lives here. Edit this file to update the portfolio.

export const PROFILE = {
  name: 'Saksham Sharma',
  statement: 'I build software for the people technology tends to forget.',
  intro:
    'Computer science student at BITS Pilani working on computer vision for human behaviour, such as gaze and other nonverbal cues, and on learning from few labels. A lot of what I make starts with an accessibility problem: a learner who cannot read the chart, a person who cannot use a keyboard.',
  email: 'sakshamcancode@gmail.com',
  resume: '/Saksham-Sharma-Resume.pdf',
  github: 'https://github.com/1sakshm',
  linkedin: 'https://linkedin.com/in/sakshm',
  x: 'https://x.com/SckSome',
  now: [
    'waiting on reviews of two papers, at TMLR and CaGIS',
    'fixing 3D geometry in kornia',
    'building games that train memory and attention',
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
    id: 'fewgaze',
    name: 'FewGaze',
    kind: 'Label-efficient eye-contact detection',
    desc: 'How many labelled examples does it take to tell whether someone is looking at the camera, on people the model has never seen? Nine face-geometry features beat DINOv2, CLIP, L2CS-Net and a vision-language model at every label budget (AUROC 0.81 with all data). Layer probes show that foundation models carry gaze in middle-layer eye-patch tokens and lose it by the final layer. Paper under review at TMLR.',
    tech: ['Python', 'PyTorch', 'MediaPipe', 'DINOv2', 'CLIP', 'scikit-learn'],
    live: 'https://fewgaze.pages.dev',
    code: 'https://github.com/1sakshm/fewgaze',
  },
  {
    id: 'mapalign',
    name: 'MapAlign',
    kind: 'Registering a 1926 map',
    desc: 'Aligns a 1926 Survey of India topographic sheet to OpenStreetMap and compares learned matching (LoFTR), classical matching (SIFT) and hand-picked control points, all scored in metres on the same held-out points. LoFTR reached a 53.9 m median error against 73.9 m for manual points, and SIFT failed. Paper under review at Cartography and Geographic Information Science.',
    tech: ['Python', 'kornia (LoFTR)', 'OpenCV', 'MAGSAC++'],
    code: 'https://github.com/1sakshm/MapAlign',
  },
  {
    id: 'morseye',
    name: 'MorsEye',
    kind: 'Hands-free typing',
    desc: 'Type by closing your eyes: the browser reads deliberate eye closures as Morse code and turns them into text, with per-user calibration and eye gestures for delete and pause. Rebuilt in 2026 around a study of how well a webcam can tell a deliberate closure from an ordinary blink. Built for people who cannot use a keyboard or their voice, though not yet tested with them.',
    tech: ['TypeScript', 'MediaPipe FaceLandmarker', 'Computer vision'],
    live: 'https://morseye.pages.dev',
    code: 'https://github.com/1sakshm/MorsEye',
  },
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
  { repo: 'kornia/kornia', title: 'Run the essential-matrix decompositions outside autocast', status: 'merged', url: 'https://github.com/kornia/kornia/pull/6147' },
  { repo: 'kornia/kornia', title: 'Keep the channel count with padding_mode="fill"', status: 'merged', url: 'https://github.com/kornia/kornia/pull/6023' },
  { repo: 'kornia/kornia', title: 'Sum histogram_matching counts in int64, not the input dtype', status: 'merged', url: 'https://github.com/kornia/kornia/pull/5878' },
  { repo: 'kornia/kornia', title: 'Raise in RandomCrop for a size larger than the input without pad_if_needed', status: 'merged', url: 'https://github.com/kornia/kornia/pull/6303' },
  { repo: 'sagemath/sage', title: 'Fix default inline contour labels', status: 'merged', url: 'https://github.com/sagemath/sage/pull/42735' },
  { repo: 'cBioPortal/cbioportal', title: 'Docs: fix Java download grammar', status: 'merged', url: 'https://github.com/cBioPortal/cbioportal/pull/12337' },
  { repo: 'sagemath/sage', title: 'Handle epsilon transitions in language enumeration', status: 'in review', url: 'https://github.com/sagemath/sage/pull/42885' },
  { repo: 'cBioPortal/cbioportal', title: 'Fix encoded proxy paths with a context path', status: 'in review', url: 'https://github.com/cBioPortal/cbioportal/pull/12352' },
  { repo: 'kestra-io/kestra', title: 'Cover namespace tab routes with tests', status: 'merged', url: 'https://github.com/kestra-io/kestra/pull/20230' },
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
    role: 'Student developer',
    org: 'Google Developers',
    place: 'Bengaluru, remote',
    when: 'Aug 2023 – Oct 2023',
    points: [
      'Built and released 2 Android apps in Kotlin with Jetpack, Coroutines and LiveData, from architecture to release builds.',
    ],
  },
  {
    role: 'Summer intern',
    org: 'Indian Institute of Technology, Bombay',
    place: 'Mumbai, remote',
    when: 'May 2022 – Jul 2022',
    points: [
      'Built a salary-prediction regression model with scikit-learn on 9,000+ records.',
      'Examined gender bias in its predictions by removing gender and the features that act as proxies for it.',
    ],
  },
];

export const EDUCATION = {
  school: 'Birla Institute of Technology and Science, Pilani',
  degree: 'B.Sc. Computer Science (online degree programme), CGPA 8.38 / 10',
  when: 'Jul 2025 – Jul 2029',
};

export const PUBLICATIONS = [
  {
    title: 'How Many Labels Does Eye-Contact Detection Need? Geometry, Foundation Models and Gaze Estimators on Held-Out People',
    venue: 'Under review, Transactions on Machine Learning Research (TMLR)',
    when: 'Oct 2026',
    desc: 'The FewGaze paper: geometry features against foundation models and gaze estimators, from zero labels to all of them, on people never seen in training.',
    url: 'https://github.com/1sakshm/fewgaze',
  },
  {
    title: 'Georeferencing a 1926 Survey of India Sheet: Learned Matching, Classical Matching and Manual Control Points Compared on Held-Out Ground Truth',
    venue: 'Under review, Cartography and Geographic Information Science',
    when: 'Oct 2026',
    desc: 'The MapAlign paper. Code and data are archived on Zenodo.',
    url: 'https://github.com/1sakshm/MapAlign',
  },
  {
    title: 'Deliberate or Spontaneous? A Duration Reject Window for Webcam Blink Typing',
    venue: 'Technical report, 6 pages',
    when: 'Oct 2026',
    desc: 'The MorsEye study: on 408 natural blinks in public videos, a 200 ms reject window cut false triggers from 10.5 to 4.1 per minute with a blendshape detector.',
    url: 'https://morseye.pages.dev/paper/morseye.pdf',
  },
  {
    title: 'Proof of Aperiodicity of the Hat Tile using the Golden Ratio',
    venue: 'Preprint, arXiv [math.GM]',
    when: 'Mar 2024',
    desc: 'An exploratory note on why the Hat monotile cannot tile the plane periodically, built around the golden ratio. Aperiodicity itself was proved by Smith et al. (2023).',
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
    venue: 'Preprint, not peer-reviewed',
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
