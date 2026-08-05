import Link from 'next/link';

const VERSES = [
  {
    reference: 'Philippians 4:13',
    text: 'I can do all things through him who strengthens me.',
  },
  {
    reference: 'Proverbs 3:5-6',
    text: 'Trust in the Lord with all your heart, and do not lean on your own understanding.',
  },
  {
    reference: 'Psalm 23:1',
    text: 'The Lord is my shepherd; I shall not want.',
  },
  {
    reference: 'Isaiah 40:31',
    text: 'But they who wait for the Lord shall renew their strength.',
  },
  {
    reference: 'Matthew 6:33',
    text: 'Seek first the kingdom of God and his righteousness, and all these things will be added to you.',
  },
];

const getDailyVerse = () => {
  const index = new Date().getDate() % VERSES.length;
  return VERSES[index];
};

export default function Home() {
  const verse = getDailyVerse();

  return (
    <div className="min-h-screen bg-white text-slate-950 antialiased">
      <main className="mx-auto flex min-h-screen max-w-5xl flex-col px-6 py-8 sm:px-8 lg:px-12">
        <section className="space-y-8 pt-6 pb-10">
          <div className="max-w-3xl space-y-3">
            <p className="text-sm font-semibold uppercase tracking-[0.35em] text-slate-500">
              Project Aegis
            </p>
            <h1 className="text-5xl font-semibold leading-tight tracking-tight text-slate-950 sm:text-6xl">
              Project Aegis
            </h1>
            <p className="max-w-xl text-lg text-slate-600 sm:text-xl">
              Prepare. Execute. Refine.
            </p>
          </div>

          <div className="grid gap-5 md:grid-cols-2 xl:grid-cols-3">
            <article className="rounded-[2rem] border border-slate-200/80 bg-slate-50/80 p-6 shadow-sm shadow-slate-200/50 backdrop-blur-sm">
              <div className="mb-4 flex items-center justify-between text-sm font-semibold uppercase tracking-[0.2em] text-slate-500">
                Welcome
              </div>
              <div className="space-y-3">
                <p className="text-2xl font-semibold text-slate-950">Good Morning, Nkateko</p>
                <p className="text-base leading-7 text-slate-600">
                  Today&apos;s mission: Execute your edge.
                </p>
              </div>
            </article>

            <article className="rounded-[2rem] border border-slate-200/80 bg-white p-6 shadow-sm shadow-slate-200/40">
              <div className="mb-4 flex items-center justify-between text-sm font-semibold uppercase tracking-[0.2em] text-slate-500">
                Today&apos;s Verse
              </div>
              <div className="space-y-3">
                <p className="text-base leading-7 text-slate-600">“{verse.text}”</p>
                <p className="text-sm font-semibold text-slate-950">{verse.reference}</p>
              </div>
            </article>

            <article className="rounded-[2rem] border border-slate-200/80 bg-slate-50/80 p-6 shadow-sm shadow-slate-200/50">
              <div className="mb-6">
                <p className="text-sm font-semibold uppercase tracking-[0.2em] text-slate-500">
                  Trading Day
                </p>
              </div>
              <Link href="/dashboard" className="block w-full rounded-3xl bg-slate-950 px-5 py-4 text-center text-lg font-semibold text-white transition hover:bg-slate-800">
                Go to Dashboard
              </Link>
            </article>
          </div>
        </section>

        <footer className="mt-auto py-6 text-center text-sm text-slate-500">
          FundingPips Phase 1
        </footer>
      </main>
    </div>
  );
}
