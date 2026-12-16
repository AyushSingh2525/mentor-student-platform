const features = [
  {
    number: "01",
    icon: "🎯",
    title: "Find the right mentor",
    description:
      "Connect with experienced mentors who can guide you through your learning and career journey.",
  },
  {
    number: "02",
    icon: "💻",
    title: "Code together",
    description:
      "Work on coding problems collaboratively and learn through practical, hands-on sessions.",
  },
  {
    number: "03",
    icon: "🎥",
    title: "Meet face to face",
    description:
      "Discuss ideas, ask questions and learn through interactive mentoring sessions.",
  },
];

export default function Home() {
  return (
    <main className="min-h-screen bg-[#080D19] text-white">
      <nav className="mx-auto flex max-w-7xl items-center justify-between px-6 py-6">
        <a href="#" className="text-2xl font-bold tracking-tight">
          Mentor<span className="text-cyan-400">Connect.</span>
        </a>

        <div className="hidden items-center gap-8 text-sm text-slate-300 md:flex">
          <a href="#features" className="hover:text-cyan-400">Features</a>
          <a href="#how-it-works" className="hover:text-cyan-400">How it works</a>
          <a href="#about" className="hover:text-cyan-400">About</a>
        </div>

        <div className="flex items-center gap-3">
          <a href="/login" className="hidden rounded-lg px-4 py-2 text-sm hover:text-cyan-400 sm:block">
            Log in
          </a>
          <a
            href="/register"
            className="rounded-lg bg-cyan-400 px-5 py-2.5 text-sm font-semibold text-slate-950 transition hover:bg-cyan-300"
          >
            Get started
          </a>
        </div>
      </nav>

      
<section className="relative overflow-hidden px-6 py-20 md:py-28">
  <div className="pointer-events-none absolute right-0 top-10 h-96 w-96 rounded-full bg-cyan-500/10 blur-[120px]" />

  <div className="relative mx-auto grid max-w-7xl items-center gap-14 lg:grid-cols-2">

    {/* LEFT SIDE - HERO CONTENT */}
    <div className="text-center lg:text-left">
      <span className="inline-flex rounded-full border border-cyan-400/30 bg-cyan-400/10 px-4 py-2 text-sm text-cyan-300">
        ✨ Learn better. Grow faster.
      </span>

      <h1 className="mt-8 text-4xl font-bold leading-tight tracking-tight sm:text-6xl">
        Your growth deserves
        <span className="block text-cyan-400">
          the right guidance.
        </span>
      </h1>

      <p className="mx-auto mt-7 max-w-xl text-base leading-8 text-slate-400 md:text-lg lg:mx-0">
        Connect with experienced mentors, collaborate on code and turn
        your learning goals into real-world skills.
      </p>

      <div className="mt-10 flex flex-col justify-center gap-4 sm:flex-row lg:justify-start">
        <a
          href="/register"
          className="rounded-xl bg-cyan-400 px-8 py-4 font-semibold text-slate-950 transition hover:-translate-y-1 hover:bg-cyan-300"
        >
          Start learning →
        </a>

        <a
          href="#features"
          className="rounded-xl border border-slate-700 px-8 py-4 font-semibold transition hover:border-cyan-400"
        >
          Explore features
        </a>
      </div>

      <p className="mt-8 text-sm text-slate-500">
        A collaborative space for mentors and students.
      </p>
    </div>

    {/* RIGHT SIDE - 3 CARD ASYMMETRIC COLLAGE */}
    <div className="grid grid-cols-2 grid-rows-2 gap-4">

      {/* LARGE CARD - CODE TOGETHER */}
      <div className="group relative row-span-2 flex min-h-[340px] flex-col justify-between overflow-hidden rounded-3xl border border-cyan-400/20 bg-gradient-to-br from-[#142C43] to-[#101827] p-5 transition duration-300 hover:-translate-y-2 hover:border-cyan-400/60 sm:min-h-[420px]">

        <div className="absolute -right-16 -top-16 h-48 w-48 rounded-full bg-cyan-400/10 blur-3xl" />

        <div className="relative">
          <span className="text-4xl">💻</span>
          <h3 className="mt-5 text-2xl font-bold">Code Together</h3>
          <p className="mt-2 text-sm leading-6 text-slate-400">
            Collaborate on projects and solve coding challenges together.
          </p>
        </div>

        <div className="relative mt-8 rounded-2xl border border-slate-700 bg-[#080D19] p-4 font-mono text-xs leading-7 shadow-2xl">
          <div className="mb-3 flex gap-1.5">
            <span className="h-2.5 w-2.5 rounded-full bg-red-400" />
            <span className="h-2.5 w-2.5 rounded-full bg-yellow-400" />
            <span className="h-2.5 w-2.5 rounded-full bg-green-400" />
          </div>
          <p className="text-purple-400">function <span className="text-cyan-300">learnTogether</span>() {"{"}</p>
          <p className="pl-4 text-slate-400">const mentor = "Guide";</p>
          <p className="pl-4 text-slate-400">const student = "Grow";</p>
          <p className="pl-4 text-green-400">return success;</p>
          <p className="text-purple-400">{"}"}</p>
          <div className="mt-3 flex items-center gap-2 border-t border-slate-800 pt-3 text-slate-500">
            <span className="h-2 w-2 animate-pulse rounded-full bg-green-400" />
            Live collaboration
          </div>
        </div>
      </div>

      {/* TOP RIGHT CARD - CHAT */}
      <div className="group relative flex min-h-[160px] flex-col justify-between overflow-hidden rounded-3xl border border-slate-700 bg-gradient-to-br from-[#20213A] to-[#101827] p-4 transition duration-300 hover:-translate-y-2 hover:border-cyan-400/60 sm:min-h-[200px]">
        <div>
          <span className="text-3xl">💬</span>
          <h3 className="mt-3 text-lg font-bold">Live Chat</h3>
          <p className="mt-1 text-xs leading-5 text-slate-400">
            Ask questions. Share ideas.
          </p>
        </div>
        <div className="mt-4 space-y-2">
          <div className="w-fit rounded-xl rounded-bl-sm bg-slate-700 px-3 py-2 text-xs text-white">
            Can you help me?
          </div>
          <div className="ml-auto w-fit rounded-xl rounded-br-sm bg-cyan-400 px-3 py-2 text-xs text-slate-950">
            Of course! 😊
          </div>
        </div>
      </div>

      {/* BOTTOM RIGHT CARD - VIDEO */}
      <div className="group relative flex min-h-[160px] flex-col justify-between overflow-hidden rounded-3xl border border-slate-700 bg-gradient-to-br from-[#17332F] to-[#101827] p-4 transition duration-300 hover:-translate-y-2 hover:border-cyan-400/60 sm:min-h-[200px]">
        <div>
          <span className="text-3xl">🎥</span>
          <h3 className="mt-3 text-lg font-bold">Video Sessions</h3>
          <p className="mt-1 text-xs leading-5 text-slate-400">
            Learn face to face with mentors.
          </p>
        </div>
        <div className="mt-4 flex items-center justify-between rounded-xl border border-white/10 bg-black/20 p-3">
          <span className="text-xs text-slate-300">● Mentor session</span>
          <span className="text-xs text-green-400">● Live</span>
        </div>
      </div>

    </div>
  </div>
</section>


      <section id="features" className="mx-auto max-w-7xl px-6 py-20">
        <div className="mb-12 text-center">
          <p className="text-sm font-semibold uppercase tracking-[0.25em] text-cyan-400">
            What we offer
          </p>
          <h2 className="mt-4 text-3xl font-bold md:text-4xl">
            Everything you need to grow
          </h2>
          <p className="mt-4 text-slate-400">
            Learning becomes easier when you have the right people and tools.
          </p>
        </div>

        <div className="grid gap-6 md:grid-cols-3">
          {features.map((feature) => (
            <article
              key={feature.number}
              className="rounded-2xl border border-slate-800 bg-[#101827] p-8 transition hover:-translate-y-2 hover:border-cyan-400/50"
            >
              <div className="flex items-center justify-between">
                <span className="text-3xl">{feature.icon}</span>
                <span className="text-sm text-slate-600">{feature.number}</span>
              </div>
              <h3 className="mt-7 text-xl font-semibold">{feature.title}</h3>
              <p className="mt-4 leading-7 text-slate-400">
                {feature.description}
              </p>
            </article>
          ))}
        </div>
      </section>

      <section id="how-it-works" className="border-y border-slate-800 bg-[#0D1422] px-6 py-20">
        <div className="mx-auto max-w-5xl text-center">
          <p className="text-sm font-semibold uppercase tracking-[0.25em] text-cyan-400">
            Simple process
          </p>
          <h2 className="mt-4 text-3xl font-bold md:text-4xl">
            How MentorConnect works
          </h2>

          <div className="mt-12 grid gap-10 text-left md:grid-cols-3">
            <div>
              <span className="text-3xl font-bold text-cyan-400">01</span>
              <h3 className="mt-4 text-xl font-semibold">Create an account</h3>
              <p className="mt-3 leading-7 text-slate-400">
                Join as a student or mentor and set up your profile.
              </p>
            </div>
            <div>
              <span className="text-3xl font-bold text-cyan-400">02</span>
              <h3 className="mt-4 text-xl font-semibold">Connect</h3>
              <p className="mt-3 leading-7 text-slate-400">
                Find the right person to help you achieve your goals.
              </p>
            </div>
            <div>
              <span className="text-3xl font-bold text-cyan-400">03</span>
              <h3 className="mt-4 text-xl font-semibold">Learn together</h3>
              <p className="mt-3 leading-7 text-slate-400">
                Collaborate, communicate and improve your skills.
              </p>
            </div>
          </div>
        </div>
      </section>

      <section id="about" className="px-6 py-24 text-center">
        <div className="mx-auto max-w-3xl">
          <h2 className="text-3xl font-bold md:text-4xl">
            Ready to take the next step?
          </h2>
          <p className="mt-5 leading-7 text-slate-400">
            Start building meaningful connections and make your learning
            journey more collaborative.
          </p>
          <a
            href="/register"
            className="mt-8 inline-block rounded-xl bg-cyan-400 px-8 py-4 font-semibold text-slate-950 transition hover:bg-cyan-300"
          >
            Join MentorConnect →
          </a>
        </div>
      </section>

      <footer className="border-t border-slate-800 px-6 py-8 text-center text-sm text-slate-500">
        © 2026 MentorConnect. Built for collaborative learning.
      </footer>
    </main>
  );
}
