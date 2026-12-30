import { Link } from 'react-router-dom';
import { Code2, Cpu, Terminal, Layers, BookmarkCheck, CheckSquare } from 'lucide-react';

const CSE_MODULES = [
  {
    title: 'DSA Sheets & Patterns',
    desc: 'Topic-wise coding problems with direct Solve links to LeetCode, GFG, and more.',
    icon: Code2,
  },
  {
    title: 'Core CS Subjects',
    desc: 'Structured playlists for OS, DBMS, Computer Networks, and OOP fundamentals.',
    icon: Cpu,
  },
  {
    title: 'Full-Stack & DevOps',
    desc: 'End-to-end web, backend, and deployment roadmaps from beginner to job-ready.',
    icon: Terminal,
  },
  {
    title: 'System Design',
    desc: 'High-level and low-level design concepts explained for technical interviews.',
    icon: Layers,
  },
  {
    title: 'Progress Tracker',
    desc: 'Tick off every lecture and problem you complete to stay consistent every day.',
    icon: CheckSquare,
  },
  {
    title: 'Bookmarks & Notes',
    desc: 'Save personal notes and bookmark key lectures for quick last-minute revision.',
    icon: BookmarkCheck,
  },
];

export default function LandingPage() {
  return (
    <div className="bg-white text-[#1E293B]">
      {/* Bottom Soft Multi-Wave Hero + Top Dot Matrix */}
      <section className="relative overflow-hidden bg-[linear-gradient(180deg,#F8FAFC_0%,#EFF6FF_70%,#FFFFFF_100%)] pb-[88px] pt-8 lg:pb-[120px] lg:pt-20">
        {/* Subtle top dot matrix */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-x-0 top-0 z-0 h-64 opacity-60 [background-image:radial-gradient(#CBD5E1_1.25px,transparent_1.25px)] [background-size:20px_20px] [mask-image:linear-gradient(to_bottom,black_40%,transparent_100%)]"
        />
        {/* Minimalist flying birds in top-right corner */}
        <svg
          aria-hidden="true"
          viewBox="0 0 180 90"
          className="pointer-events-none absolute right-4 top-4 z-[1] h-16 w-32 sm:right-10 sm:top-6 sm:h-20 sm:w-40"
          fill="none"
        >
          <path
            d="M18 54 C24 44, 32 44, 36 52 C40 44, 48 44, 54 54"
            stroke="#2F6BFF"
            strokeOpacity="0.35"
            strokeWidth="2"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
          <path
            d="M66 30 C71 22, 78 22, 81 28 C84 22, 91 22, 96 30"
            stroke="#60A5FA"
            strokeOpacity="0.45"
            strokeWidth="1.75"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
          <path
            d="M108 50 C112 43, 118 43, 121 48 C124 43, 130 43, 134 50"
            stroke="#2F6BFF"
            strokeOpacity="0.28"
            strokeWidth="1.6"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
          <path
            d="M136 22 C139 17, 144 17, 146 21 C148 17, 153 17, 156 22"
            stroke="#93C5FD"
            strokeOpacity="0.55"
            strokeWidth="1.5"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </svg>
        {/* Diagonal stroked linear waves (top-left to bottom-right, behind text & image) */}
        <svg
          className="pointer-events-none absolute inset-0 z-0 h-full w-full"
          viewBox="0 0 1440 600"
          preserveAspectRatio="none"
          aria-hidden="true"
        >
          <defs>
            <linearGradient id="heroDiagonalStroke" x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stopColor="#2F6BFF" stopOpacity="0.22" />
              <stop offset="50%" stopColor="#60A5FA" stopOpacity="0.16" />
              <stop offset="100%" stopColor="#93C5FD" stopOpacity="0.03" />
            </linearGradient>
          </defs>
          <path
            fill="none"
            stroke="url(#heroDiagonalStroke)"
            strokeWidth="1.5"
            d="M0,0 C320,45 500,210 780,295 C1060,380 1240,450 1440,560"
          />
          <path
            fill="none"
            stroke="url(#heroDiagonalStroke)"
            strokeWidth="1.25"
            d="M0,55 C290,115 480,255 760,340 C1040,425 1225,495 1440,590"
          />
          <path
            fill="none"
            stroke="url(#heroDiagonalStroke)"
            strokeWidth="1.25"
            d="M0,120 C260,185 460,305 740,388 C1020,470 1200,535 1400,600"
          />
        </svg>
        <svg
          className="hero-wave"
          viewBox="0 0 1440 320"
          preserveAspectRatio="none"
          aria-hidden="true"
        >
          <defs>
            <linearGradient id="waveFade" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#DBEAFE" stopOpacity="0.9" />
              <stop offset="70%" stopColor="#DBEAFE" stopOpacity="0.45" />
              <stop offset="100%" stopColor="#FFFFFF" stopOpacity="0" />
            </linearGradient>
            <linearGradient id="waveFade2" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#2F6BFF" stopOpacity="0.12" />
              <stop offset="100%" stopColor="#FFFFFF" stopOpacity="0" />
            </linearGradient>
          </defs>
          <path
            fill="url(#waveFade2)"
            d="M0,160 C240,260 480,60 720,140 C960,220 1200,300 1440,180 L1440,320 L0,320 Z"
          />
          <path
            fill="url(#waveFade)"
            d="M0,220 C260,300 520,140 780,200 C1040,260 1240,320 1440,240 L1440,320 L0,320 Z"
          />
          {/* Stroked linear waves */}
          <path
            fill="none"
            stroke="#2F6BFF"
            strokeOpacity="0.16"
            strokeWidth="1.5"
            d="M0,118 C210,195 450,35 710,118 C970,200 1210,245 1440,145"
          />
          <path
            fill="none"
            stroke="#60A5FA"
            strokeOpacity="0.22"
            strokeWidth="1.25"
            d="M0,182 C260,255 500,85 760,160 C1020,235 1230,285 1440,198"
          />
          <path
            fill="none"
            stroke="#2F6BFF"
            strokeOpacity="0.12"
            strokeWidth="1.25"
            d="M0,232 C290,295 550,148 820,210 C1080,270 1270,305 1440,242"
          />
        </svg>
        {/* Hero Content */}
        <div className="hero-content mx-auto grid max-w-6xl items-center gap-8 px-4 sm:px-6 lg:grid-cols-12">
          <div className="lg:col-span-6">
            <span className="mt-0 inline-block rounded-[10px] [corner-shape:squircle] bg-[#2F6BFF]/10 px-3 py-1 text-xs font-semibold uppercase tracking-wider text-[#2F6BFF] lg:hidden">
              Free Tech Roadmaps
            </span>
            <h1 className="mt-4 lg:mt-0 text-[clamp(34px,6vw,56px)] font-extrabold leading-[1.12] tracking-[-0.02em] text-[#14142B]">
              <span className="font-extrabold text-[#2F6BFF]">Learn</span> and
              <br />
              become <span className="font-extrabold text-[#2F6BFF]">Skilled</span>
            </h1>
            <p className="mt-4 max-w-md text-base text-[#475569] sm:text-lg">
              through a wide variety of Courses that we have to offer
            </p>
            <div className="mt-6 flex flex-wrap items-center gap-3">
              <Link
                to="/app"
                className="inline-flex min-h-[48px] items-center justify-center squircle-sm bg-[#2F6BFF] px-7 py-3 text-sm font-semibold text-white shadow-md transition-colors hover:bg-[#1E54D9]"
              >
                Explore Roadmaps
              </Link>
              <span className="rounded-[10px] [corner-shape:squircle] bg-[#2F6BFF]/10 px-4 py-2 text-xs font-semibold text-[#2F6BFF]">
                100% Free · No Paywalls
              </span>
            </div>
          </div>

          <div className="lg:col-span-6">
            <img
              src="/zerofeehero.png"
              alt="Students and teacher learning together"
              fetchPriority="high"
              className="mx-auto w-full max-w-lg object-contain"
            />
          </div>
        </div>
      </section>

      {/* CSE Curriculum & Features Grid */}
      <section className="relative overflow-hidden mt-0 bg-[linear-gradient(180deg,#FFFFFF_0%,#F8FAFC_180px,#F8FAFC_100%)] pb-16 pt-12 sm:pb-20 sm:pt-16">
        {/* Subtle decorative birds & sparkles */}
        <svg
          aria-hidden="true"
          viewBox="0 0 180 90"
          className="pointer-events-none absolute right-6 top-6 z-0 h-16 w-32 sm:right-12 sm:top-8 sm:h-20 sm:w-40"
          fill="none"
        >
          <path
            d="M18 52 C24 41, 32 41, 36 49 C40 41, 48 41, 54 52"
            stroke="#2F6BFF"
            strokeOpacity="0.65"
            strokeWidth="2.2"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
          <path
            d="M72 30 C77 21, 84 21, 87 28 C90 21, 97 21, 102 30"
            stroke="#60A5FA"
            strokeOpacity="0.8"
            strokeWidth="2"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
          <path
            d="M118 48 C122 41, 128 41, 131 46 C134 41, 140 41, 144 48"
            stroke="#2F6BFF"
            strokeOpacity="0.55"
            strokeWidth="1.8"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
          <circle cx="148" cy="22" r="3" fill="#FF7A1A" fillOpacity="0.75" />
          <path d="M162 34 L162 44 M157 39 L167 39" stroke="#2F6BFF" strokeOpacity="0.65" strokeWidth="2" strokeLinecap="round" />
        </svg>
        {/* Subtle LMS decorative elements (bottom-left) */}
        <svg
          aria-hidden="true"
          viewBox="0 0 120 80"
          className="pointer-events-none absolute bottom-6 left-4 z-0 h-14 w-24 opacity-80 sm:left-10 sm:bottom-8"
          fill="none"
        >
          <path d="M22 30 L12 40 L22 50" stroke="#2F6BFF" strokeOpacity="0.45" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" />
          <path d="M36 30 L46 40 L36 50" stroke="#2F6BFF" strokeOpacity="0.45" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" />
          <path d="M31 26 L27 54" stroke="#60A5FA" strokeOpacity="0.6" strokeWidth="2" strokeLinecap="round" />
          <rect x="64" y="22" width="24" height="18" rx="5" stroke="#FF7A1A" strokeOpacity="0.55" strokeWidth="1.8" />
          <path d="M73 27 L80 31 L73 35 Z" fill="#FF7A1A" fillOpacity="0.55" />
          <circle cx="102" cy="48" r="3" fill="#60A5FA" fillOpacity="0.6" />
        </svg>
        <div className="relative z-10 mx-auto max-w-6xl px-4 sm:px-6">
          <div className="flex flex-wrap items-end justify-between gap-4">
            <div>
              <h2 className="text-2xl font-bold text-[#14142B] sm:text-3xl">
                Built for Everyone in Tech &amp; Placements
              </h2>
              <p className="mt-2 text-sm text-[#4B5563] sm:text-base">
                Structured roadmaps, direct Watch &amp; Solve links, and personal progress tracking—100% free.
              </p>
            </div>
            <Link
              to="/app"
              className="inline-flex items-center justify-center rounded-full bg-[#2F6BFF] px-6 py-2.5 text-xs font-semibold text-white shadow-sm transition-colors hover:bg-[#1E54D9]"
            >
              Browse All Roadmaps
            </Link>
          </div>

          <div className="mt-10 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {CSE_MODULES.map(({ title, desc, icon: Icon }) => (
              <Link
                key={title}
                to="/app"
                className="group rounded-2xl border border-[#E5E7EB] bg-white p-6 transition-colors hover:border-[#2F6BFF]"
              >
                <div className="mb-4 inline-flex h-11 w-11 items-center justify-center rounded-xl bg-[#2F6BFF]/10 text-[#2F6BFF]">
                  <Icon className="h-5 w-5" aria-hidden="true" />
                </div>
                <h3 className="text-base font-bold text-[#14142B] group-hover:text-[#2F6BFF]">
                  {title}
                </h3>
                <p className="mt-1.5 text-sm leading-relaxed text-[#4B5563]">{desc}</p>
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* My Story Section */}
      <section className="relative overflow-hidden mt-0 bg-[linear-gradient(180deg,#F8FAFC_0%,#FFFFFF_180px,#FFFFFF_100%)] py-16 sm:py-20">
        {/* Decorative birds & sparkles */}
        {/* Decorative LMS & bird accents near My Story (left & right) */}
        <svg
          aria-hidden="true"
          viewBox="0 0 140 100"
          className="pointer-events-none absolute left-4 top-8 z-0 h-16 w-28 opacity-80 sm:left-10 sm:top-10"
          fill="none"
        >
          <path
            d="M16 42 C21 34, 28 34, 31 40 C34 34, 41 34, 46 42"
            stroke="#2F6BFF"
            strokeOpacity="0.55"
            strokeWidth="2"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
          <rect x="18" y="62" width="22" height="26" rx="4" stroke="#60A5FA" strokeOpacity="0.55" strokeWidth="1.8" />
          <path d="M24 70 H34 M24 76 H31" stroke="#60A5FA" strokeOpacity="0.6" strokeWidth="1.6" strokeLinecap="round" />
          <circle cx="62" cy="24" r="3" fill="#FF7A1A" fillOpacity="0.65" />
        </svg>
        <svg
          aria-hidden="true"
          viewBox="0 0 140 90"
          className="pointer-events-none absolute bottom-8 left-8 z-0 hidden h-16 w-28 opacity-80 lg:block"
          fill="none"
        >
          <path d="M18 48 L30 60 L52 34" stroke="#16A34A" strokeOpacity="0.5" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" />
          <path d="M76 28 L98 20 L88 42 L84 33 Z" stroke="#2F6BFF" strokeOpacity="0.45" strokeWidth="1.8" strokeLinejoin="round" />
        </svg>
        <svg
          aria-hidden="true"
          viewBox="0 0 220 110"
          className="pointer-events-none absolute right-6 top-8 z-0 h-20 w-44 sm:right-14 sm:top-10 sm:h-24 sm:w-52"
          fill="none"
        >
          <path
            d="M22 62 C29 50, 38 50, 43 59 C48 50, 57 50, 64 62"
            stroke="#2F6BFF"
            strokeOpacity="0.65"
            strokeWidth="2.2"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
          <path
            d="M84 36 C90 26, 98 26, 102 34 C106 26, 114 26, 120 36"
            stroke="#60A5FA"
            strokeOpacity="0.8"
            strokeWidth="2"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
          <path
            d="M140 58 C145 49, 152 49, 155 56 C158 49, 165 49, 170 58"
            stroke="#2F6BFF"
            strokeOpacity="0.55"
            strokeWidth="1.8"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
          <circle cx="186" cy="28" r="3.2" fill="#FF7A1A" fillOpacity="0.8" />
          <path d="M52 24 L52 34 M47 29 L57 29" stroke="#2F6BFF" strokeOpacity="0.65" strokeWidth="2" strokeLinecap="round" />
        </svg>
        <div className="mx-auto max-w-6xl px-4 sm:px-6">
          <span className="inline-block rounded-full bg-[#2F6BFF]/10 px-3 py-1 text-xs font-semibold text-[#2F6BFF]">
            My Story
          </span>
          <h2 className="mt-3 text-2xl font-bold text-[#14142B] sm:text-3xl">
            Why I built ZeroFee
          </h2>
          <div className="mt-4 space-y-3 text-sm leading-relaxed text-[#4B5563] sm:text-base">
            <p>
              Searching for genuinely good free courses online used to be exhausting—scattered
              YouTube playlists, random links, no structure, and constantly losing track of
              what I had already watched or solved.
            </p>
            <p>
              So I built a simple personal tracker for myself to organize lectures, save notes,
              and stay consistent through semester exams and placement prep.
            </p>
            <p>
              Once it helped me stay on track, I decided to open it up as{' '}
              <strong className="text-[#14142B]">ZeroFee</strong>—so anyone pursuing a
              tech journey can follow structured roadmaps and learn 100% free, without paywalls.
            </p>
          </div>
          <div className="mt-4 flex flex-wrap items-center gap-5 text-sm font-medium">
            <a
              href="https://www.instagram.com/ig.rohang"
              target="_blank"
              rel="noopener noreferrer"
              className="text-[#2F6BFF] hover:underline"
            >
              Instagram
            </a>
            <a
              href="https://github.com/DeskRohan"
              target="_blank"
              rel="noopener noreferrer"
              className="text-[#2F6BFF] hover:underline"
            >
              GitHub
            </a>
            <a
              href="https://in.linkedin.com/in/rohangodakhindi"
              target="_blank"
              rel="noopener noreferrer"
              className="text-[#2F6BFF] hover:underline"
            >
              LinkedIn
            </a>
          </div>

          <div className="mt-10 border-t border-[#E5E7EB] pt-8">
            <h3 className="text-lg font-bold text-[#14142B]">To Original Creators</h3>
            <p className="mt-2 text-sm leading-relaxed text-[#4B5563] sm:text-base">
              ZeroFee is a non-commercial hobby project built with full respect for every original
              creator and educator. No courses are harmed or re-hosted—every lecture links directly
              to your original channel with proper credit, preserving your authenticity.
            </p>
          </div>
        </div>
      </section>
    </div>
  );
}
