import { Head } from "minista/head";
import type { GetStaticData } from "minista/types";
import { MainLayout } from "@frontend/components/Layout";
import { motions, formatPostDate, type MotionStatus } from "@frontend/content";
import { motionArticleClassName } from "@frontend/styles/article";

const statuses: Record<MotionStatus, { label: string }> = {
  angenommen: { label: "Angenommen" },
  abgelehnt: { label: "Abgelehnt" },
  eingereicht: { label: "Eingereicht" },
  verwiesen: { label: "Verwiesen" },
  zurueckverwiesen: { label: "Zurückverwiesen" },
};

export const getStaticData: GetStaticData = async () => {
  return motions.map((motion) => ({
    paths: { slug: motion.slug },
    props: { slug: motion.slug },
  }));
};

export default function Motion({ slug }: { slug: string }) {
  const motion = motions.find((entry) => entry.slug === slug)!;

  const Content = motion.Component;
  const status = statuses[motion.status];

  return (
    <>
      <Head>
        <script type="module" src="/src/components/Version.tsx" />
      </Head>
      <MainLayout
      pageTitle={`${motion.title} — Anträge`}
      description={motion.summary}
      backLinks={[{ href: "/motions", label: "Alle Anträge" }]}
      title={motion.title}
    >
      <div className="mt-8">
        <div className="mb-8 border-b border-ink/15 pb-6">
          <dl className="grid gap-x-6 gap-y-4 text-base leading-relaxed text-ink/80 sm:grid-cols-2">
            <div>
              <dt className="mb-1 text-sm font-semibold text-primary">Datum</dt>
              <dd className="m-0 text-ink">{formatPostDate(motion.date)}</dd>
            </div>
            <div>
              <dt className="mb-1 text-sm font-semibold text-primary">Antrag</dt>
              <dd className="m-0 text-ink">#{motion.congressid} · {motion.congress}</dd>
            </div>
            <div>
              <dt className="mb-1 text-sm font-semibold text-primary">Status</dt>
              <dd className="m-0 text-ink">{status.label}{motion.sunset ? ` · Sunset ${motion.sunset}` : ""}</dd>
            </div>
            <div className="sm:col-span-3">
              <dt className="mb-1 text-sm font-semibold text-primary">Antragssteller</dt>
              <dd className="m-0 text-ink">{motion.applicant}</dd>
            </div>
          </dl>
        </div>

        <div id="version-toggle" data-version-toggle className="mb-8 flex-wrap gap-x-4 gap-y-1 border-y border-ink/15 py-2">
          <button
            type="button"
            data-toggle="angenommen"
            data-version-tab
            aria-pressed="true"
            className="min-h-11 border-b-2 border-liberal px-1 text-left text-sm font-medium text-ink transition-colors hover:text-ink"
          >
            Angenommene Fassung
          </button>
          <button
            type="button"
            data-toggle="urspruenglich"
            data-version-tab
            aria-pressed="false"
            className="min-h-11 border-b-2 border-transparent px-1 text-left text-sm font-medium text-ink-quiet transition-colors hover:text-ink"
          >
            Ursprüngliche Fassung
          </button>
        </div>

        <article data-motion-article data-active-version="angenommen" className={motionArticleClassName}>
          <Content />
        </article>
      </div>
      </MainLayout>
    </>
  );
}
