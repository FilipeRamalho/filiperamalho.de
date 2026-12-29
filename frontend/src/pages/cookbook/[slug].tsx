import type { GetStaticData } from "minista/types";
import { MainLayout } from "@frontend/components/Layout";
import { recipes } from "@frontend/content";
import { RecipeFlow } from "@frontend/components/RecipeViews";
import { recipeArticleClassName } from "@frontend/styles/article";

export const getStaticData: GetStaticData = async () => {
  return recipes.map((recipe) => ({
    paths: { slug: recipe.slug },
    props: { slug: recipe.slug },
  }));
};

export default function CookbookPost({ slug }: { slug: string }) {
  const recipe = recipes.find((entry) => entry.slug === slug)!;

  const Content = recipe.Component;

  return (
    <MainLayout
      pageTitle={`${recipe.title} — Kochbuch`}
      description={recipe.description}
      title={recipe.title}
      backLinks={[{ href: "/cookbook", label: "All recipes" }]}
    >
      <div className="mt-8 pb-8">
        <p className="mt-6 mb-2 max-w-[68ch] text-ink/75">{recipe.description}</p>
        <p className="mb-2 text-sm font-medium text-ink/60">Portionsgröße: {recipe.portion}</p>
        <p className="mb-8 text-sm text-ink/60">
          Vorbereitung: {recipe.prepTime} · Kochzeit: {recipe.cookTime}
          {recipe.restTime ? ` · Ruhe-/Kühlzeit: ${recipe.restTime}` : ""}
        </p>

        {recipe.flow && <RecipeFlow {...recipe.flow} />}

        <article className={recipeArticleClassName}>
          <Content />
        </article>
      </div>
    </MainLayout>
  );
}
