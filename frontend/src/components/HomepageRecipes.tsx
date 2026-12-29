import type { Recipe } from "@frontend/content";

function shuffle<T>(items: readonly T[]): T[] {
  const result = [...items];
  for (let index = result.length - 1; index > 0; index -= 1) {
    const randomIndex = Math.floor(Math.random() * (index + 1));
    [result[index], result[randomIndex]] = [result[randomIndex], result[index]];
  }
  return result;
}

export function enhanceHomepageRecipes() {
  const container = document.querySelector<HTMLElement>("#homepage-recipes");
  if (!container) return;
  for (const recipe of shuffle(Array.from(container.children))) container.appendChild(recipe);
}

if (typeof document !== "undefined") enhanceHomepageRecipes();

export default function HomepageRecipes({ recipes }: { recipes: Recipe[] }) {
  return (
    <div
      id="homepage-recipes"
      className="mt-4 grid gap-5 [&>[data-recipe-item]:nth-child(n+4)]:hidden [&>[data-recipe-item]:nth-child(3)]:border-0 [&>[data-recipe-item]:nth-child(3)]:pb-0"
    >
      {recipes.map((recipe) => (
        <article key={recipe.slug} data-recipe-item="" className="border-b border-ink/10 pb-4">
          <h3 className="m-0 text-base font-medium leading-tight">
            <a className="text-ink hover:text-primary" href={`/cookbook/${recipe.slug}`}>{recipe.title}</a>
          </h3>
          <p className="mt-1 mb-0 line-clamp-2 text-sm leading-relaxed text-ink">{recipe.description}</p>
        </article>
      ))}
    </div>
  );
}
