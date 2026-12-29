import { MainLayout } from "@frontend/components/Layout";
import { recipes } from "@frontend/content";

export default function Cookbook() {
  return (
    <MainLayout pageTitle="Kochbuch — Filipe Ramalho" title="Kochbuch.">
      <div className="mt-8 space-y-8">
        {recipes.map((recipe) => (
          <article key={recipe.slug} className="border-b border-ink/10 pb-6 last:border-0">
            <h2 className="mb-2 font-display text-2xl leading-tight">
              <a className="text-ink hover:text-primary" href={`/cookbook/${recipe.slug}`}>
                {recipe.title}
              </a>
            </h2>
            <p className="mb-2 text-sm text-ink/60">Portionsgröße: {recipe.portion}</p>
            <p className="mb-2 text-sm text-ink/60">
              Vorbereitung: {recipe.prepTime} · Kochzeit: {recipe.cookTime}
              {recipe.restTime ? ` · Ruhe-/Kühlzeit: ${recipe.restTime}` : ""}
            </p>
            <p className="mb-0 max-w-[68ch] text-ink/75">{recipe.description}</p>
          </article>
        ))}
      </div>
    </MainLayout>
  );
}
