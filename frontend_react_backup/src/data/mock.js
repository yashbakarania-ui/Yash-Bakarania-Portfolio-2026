// Mock data for Yash Bakarania — Motion Artist portfolio
// All data lives here so backend wiring is easy later.

export const artist = {
  name: "Yash Bakarania",
  role: "Motion Artist",
  tagline: "Ideas don't stay still here.",
  subtagline: "From still ideas to moving stories.",
  discipline: "3D Animation & Motion Graphics",
  location: "Rajkot, IN / Available Worldwide",
  email: "yashbakaraniya.work@gmail.com",
  phone: "+91 72268 63202",
  available: true,
  bio: `I'm Yash — a motion artist obsessed with the moment a static frame learns how to breathe. I direct, design, and animate with a focus on cinematic storytelling, sculpting feeling through type, texture, light, and timing.\n\nFrom commercial campaigns to experimental short-form, I blend 3D craft with AI-assisted ideation to ship work that feels like a held breath — then a release.`,
  stats: [
    { label: "Years in motion", value: "04" },
    { label: "Clients shipped", value: "100+" },
    { label: "Frames rendered", value: "1.2M+" }
  ],
  socials: [
    {
      label: "Instagram",
      handle: "@yash_bakaraniya",
      url: "https://www.instagram.com/yash_bakaraniya?igsh=Z3FqajhhMnNpZTl1",
      status: "live"
    },
    {
      label: "LinkedIn",
      handle: "/in/yash-bakarania",
      url: "https://www.linkedin.com/in/yash-bakarania?utm_source=share_via&utm_content=profile&utm_medium=member_android",
      status: "live"
    },
    {
      label: "Behance",
      handle: "Arriving soon",
      url: "#",
      status: "soon"
    },
    {
      label: "Vimeo",
      handle: "Arriving soon",
      url: "#",
      status: "soon"
    },
    {
      label: "YouTube",
      handle: "@yashmotion",
      url: "#",
      status: "soon"
    }
  ]
};

export const showreel = {
  title: "Showreel — 2025",
  duration: "01:48",
  poster: "https://images.pexels.com/photos/33797645/pexels-photo-33797645.jpeg?auto=compress&cs=tinysrgb&dpr=2&h=650&w=940",
  // Future: replace with real youtube embed id
  youtubeId: ""
};

export const works = [
  {
    id: "w01",
    index: "01",
    title: "Echoes of Form",
    client: "Aurora Labs",
    year: "2025",
    category: "3D / Brand Film",
    span: "large",
    poster: "https://images.unsplash.com/photo-1732032506091-6fd57cc3113e?crop=entropy&cs=srgb&fm=jpg&ixid=M3w4NTYxNzV8MHwxfHNlYXJjaHwzfHxtb3Rpb24lMjBncmFwaGljc3xlbnwwfHx8fDE3NzcxMzAwNjR8MA&ixlib=rb-4.1.0&q=85",
    desc: "A meditative brand film exploring the emergence of form from noise."
  },
  {
    id: "w02",
    index: "02",
    title: "Pulse Atlas",
    client: "Nyx Studio",
    year: "2025",
    category: "Motion Graphics",
    span: "small",
    poster: "https://images.unsplash.com/photo-1699060463533-94ceb428c67f?crop=entropy&cs=srgb&fm=jpg&ixid=M3w4NTYxNzV8MHwxfHNlYXJjaHw0fHxtb3Rpb24lMjBncmFwaGljc3xlbnwwfHx8fDE3NzcxMzAwNjR8MA&ixlib=rb-4.1.0&q=85",
    desc: "Audio-reactive title sequence built in After Effects + Trapcode."
  },
  {
    id: "w03",
    index: "03",
    title: "Hollow Light",
    client: "Verge Festival",
    year: "2024",
    category: "Cinematic / 3D",
    span: "small",
    poster: "https://images.pexels.com/photos/1910230/pexels-photo-1910230.jpeg?auto=compress&cs=tinysrgb&dpr=2&h=650&w=940",
    desc: "Festival opener. Volumetric light study in Blender Cycles."
  },
  {
    id: "w04",
    index: "04",
    title: "Soft Machine",
    client: "Kintsu Audio",
    year: "2024",
    category: "Product Film",
    span: "large",
    poster: "https://images.pexels.com/photos/13180242/pexels-photo-13180242.jpeg?auto=compress&cs=tinysrgb&dpr=2&h=650&w=940",
    desc: "Tactile product film for a boutique speaker brand."
  },
  {
    id: "w05",
    index: "05",
    title: "Drift / Bloom",
    client: "Personal",
    year: "2024",
    category: "Experimental",
    span: "small",
    poster: "https://images.unsplash.com/photo-1698807390276-725f3a7e41cf?crop=entropy&cs=srgb&fm=jpg&ixid=M3w4NjA1NzB8MHwxfHNlYXJjaHwxfHwzRCUyMGFic3RyYWN0fGVufDB8fHx8MTc3NzEzMDA2OHww&ixlib=rb-4.1.0&q=85",
    desc: "Particle bloom experiments — Houdini to Unreal pipeline."
  },
  {
    id: "w06",
    index: "06",
    title: "Synthetic Memory",
    client: "Loom AI",
    year: "2025",
    category: "AI-driven Story",
    span: "small",
    poster: "https://images.unsplash.com/photo-1643139863038-7355941e9e89?crop=entropy&cs=srgb&fm=jpg&ixid=M3w4NjA1NzB8MHwxfHNlYXJjaHw0fHwzRCUyMGFic3RyYWN0fGVufDB8fHx8MTc3NzEzMDA2OHww&ixlib=rb-4.1.0&q=85",
    desc: "Hybrid AI-generative narrative short, finished in Premiere + AE."
  },
  {
    id: "w07",
    index: "07",
    title: "Quiet Engines",
    client: "Mota Motors",
    year: "2023",
    category: "Commercial",
    span: "small",
    poster: "https://images.unsplash.com/photo-1707567019592-a05a41cc0b52?crop=entropy&cs=srgb&fm=jpg&ixid=M3w4NjA1NzB8MHwxfHNlYXJjaHwyfHwzRCUyMGFic3RyYWN0fGVufDB8fHx8MTc3NzEzMDA2OHww&ixlib=rb-4.1.0&q=85",
    desc: "Cinematic launch film for a low-emission concept vehicle."
  },
  {
    id: "w08",
    index: "08",
    title: "Off-Frame",
    client: "Sundance Lab",
    year: "2023",
    category: "Title Design",
    span: "large",
    poster: "https://images.pexels.com/photos/33797646/pexels-photo-33797646.jpeg?auto=compress&cs=tinysrgb&dpr=2&h=650&w=940",
    desc: "Opening titles for a documentary lab program — typography in motion."
  }
];

export const skills = [
  { name: "After Effects", level: 98, family: "Motion Graphics", years: 6 },
  { name: "Premiere Pro", level: 95, family: "Editing", years: 6 },
  { name: "Blender", level: 92, family: "3D", years: 5 },
  { name: "Unreal Engine", level: 84, family: "Realtime 3D", years: 3 },
  { name: "Illustrator", level: 90, family: "Design", years: 7 },
  { name: "Photoshop", level: 93, family: "Design", years: 8 },
  { name: "AI Storytelling", level: 96, family: "Direction", years: 3 }
];

export const services = [
  {
    id: "s1",
    number: "/ 01",
    title: "3D Animation",
    blurb: "Cinematic 3D films, product motion, and procedural simulations crafted in Blender & Unreal.",
    tags: ["Brand films", "Product motion", "Simulations"]
  },
  {
    id: "s2",
    number: "/ 02",
    title: "Motion Graphics",
    blurb: "Kinetic typography, explainer systems, broadcast packaging, and audio-reactive design.",
    tags: ["Kinetic type", "Explainers", "Broadcast"]
  },
  {
    id: "s3",
    number: "/ 03",
    title: "AI Creative Direction",
    blurb: "Concepting and directing AI-generated story content, then finishing it with the craft of a full motion pipeline.",
    tags: ["Generative", "Hybrid pipelines", "Short film"]
  },
  {
    id: "s4",
    number: "/ 04",
    title: "Editing & Post",
    blurb: "Story-first editing, color, sound design, and finishing for short-form, ads, and music videos.",
    tags: ["Edit", "Color", "Finish"]
  }
];

export const testimonials = [
  {
    id: "t1",
    quote: "Yash sees motion the way a director sees a scene — every frame has intent. Watching a cut come back from him feels like being handed a finished film.",
    name: "Aanya Kapoor",
    role: "Creative Director, Aurora Labs"
  },
  {
    id: "t2",
    quote: "He turned a half-baked brief into the most awarded film on our shelf. Patient, ferocious, and ridiculously good at 3D.",
    name: "Marco Halden",
    role: "Founder, Nyx Studio"
  },
  {
    id: "t3",
    quote: "The rare motion artist who is equally fluent in story, design, and the messy magic of new AI tools.",
    name: "Devi Rao",
    role: "Head of Brand, Loom AI"
  },
  {
    id: "t4",
    quote: "Three rounds, zero drama, one stunning film. Yash protects the idea harder than we do.",
    name: "Ishaan Verma",
    role: "ECD, Verge Festival"
  }
];

export const recognition = [];

export const journey = [
  {
    id: "j01",
    year: "2022",
    chapter: "Chapter 01",
    title: "The first frame.",
    body: "I picked up After Effects in a borrowed bedroom in Rajkot — no studio, no plan, just a stubborn need to make pixels move. The first 'finished' piece was a 9-second logo reveal I rendered overnight on a laptop that hated me. Lorem ipsum placeholder text — replace with the real story.",
    tag: "Beginnings"
  },
  {
    id: "j02",
    year: "2023",
    chapter: "Chapter 02",
    title: "Learning to direct, not just animate.",
    body: "Switched from doing 'tasks' to building films. Started studying timing, sound, story, edit — and stopped chasing trends. First 20 paying clients came in this year, mostly through reels and word of mouth. Placeholder text — replace with what really happened.",
    tag: "Craft"
  },
  {
    id: "j03",
    year: "2024",
    chapter: "Chapter 03",
    title: "3D opened the door.",
    body: "Dived deep into Blender + Unreal Engine. Realtime 3D, lighting like a cinematographer, treating motion like a camera move. Crossed the 50-client mark and started getting briefs from outside India. Placeholder narrative — to be rewritten.",
    tag: "3D & Realtime"
  },
  {
    id: "j04",
    year: "2025",
    chapter: "Chapter 04",
    title: "AI as a collaborator, not a shortcut.",
    body: "Built a hybrid pipeline: AI for ideation and texture, hand-crafted motion for soul. Crossed 100+ clients shipped, started speaking about AI-driven storytelling, and shifted into directing instead of just animating. Placeholder — drop in your real journey here.",
    tag: "AI Storytelling"
  },
  {
    id: "j05",
    year: "Now",
    chapter: "Chapter 05",
    title: "Currently building \u2014 stay close.",
    body: "Working on a self-directed short film and a few brand films I can't quite talk about yet. The studio has a name, a discipline, and an obsession. The rest is being written. Placeholder text \u2014 replace with what's next for you.",
    tag: "What's next"
  }
];

export const marqueeWords = [
  "3D Animation",
  "Motion Graphics",
  "AI Storytelling",
  "Brand Films",
  "Title Design",
  "Cinematic Direction",
  "Realtime 3D"
];
