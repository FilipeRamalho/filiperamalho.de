import { MainLayout } from "@frontend/components/Layout";
import { EditorialStory, congressId, motionCongresses, toEditorialMotion } from "@frontend/components/EditorialPosts";
import { motions } from "@frontend/content";

export default function Motions() {
  const sections = motionCongresses.map((congress) => ({
    ...congress,
    items: motions.filter((motion) => motion.congress === congress.congress).sort((a, b) => b.date.localeCompare(a.date)),
  }));

  return (
    <MainLayout
      pageTitle="Anträge — Filipe Ramalho"
      description="Anträge aus den Landes- und Bundeskongressen der Jungen Liberalen."
      title="Anträge."
    >
      <div className="mt-10 space-y-12 sm:mt-12">
        {sections.map(({ congress, slug, items }) => {
          const id = congressId(congress);
          return (
            <section
              key={slug}
              id={id}
              aria-labelledby={`${id}-heading`}
              className="scroll-mt-6 border-t border-ink/15 pt-8 first:border-0 first:pt-0"
            >
              <h2 id={`${id}-heading`} className="m-0 font-display text-3xl leading-none sm:text-4xl">
                {congress}
              </h2>
              <div className="mt-5 space-y-8">
                {items.map((motion) => (
                  <EditorialStory key={motion.slug} post={toEditorialMotion(motion)} linkBase="/motions" />
                ))}
              </div>
            </section>
          );
        })}
      </div>
    </MainLayout>
  );
}
