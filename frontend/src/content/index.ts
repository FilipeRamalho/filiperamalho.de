import type { ComponentType } from "react";
import type { MDXComponents } from "mdx/types.js";
import type { RecipeFlowData } from "@frontend/components/RecipeViews";
import booksData from "../../../content/books/index.json";

export type MDXComponent = ComponentType<{ components?: MDXComponents }>;

export type PostTag = "Kochen" | "Politik" | "Technologie" | "Machine Learning" | "Physik";
export type MotionStatus = "angenommen" | "abgelehnt" | "eingereicht" | "verwiesen" | "zurueckverwiesen";
export type MotionTopic = "Wirtschaft" | "Recht" | "Verkehr" | "Außenpolitik" | "Innenpolitik" | "Finanzen";

export interface PostMeta {
  title: string;
  dateISO: string;
  description: string;
  tag: PostTag;
}

export interface MotionMeta {
  congressid: string;
  title: string;
  congress: string;
  date: string;
  applicant: string;
  status: MotionStatus;
  topic: MotionTopic;
  summary: string;
  sunset?: string;
}

export interface Post extends PostMeta {
  slug: string;
  Component: MDXComponent;
}

export interface Motion extends MotionMeta {
  slug: string;
  Component: MDXComponent;
}

export interface Book {
  id: string;
  title: string;
  cover: string;
  coverUrl: string;
}

export interface RecipeMeta {
  title: string;
  description: string;
  portion: string;
  prepTime: string;
  cookTime: string;
  restTime?: string;
  flow?: RecipeFlowData;
}

export interface Recipe extends RecipeMeta {
  slug: string;
  Component: MDXComponent;
}

const shortMonths = ["Jan", "Feb", "Mär", "Apr", "Mai", "Jun", "Jul", "Aug", "Sep", "Okt", "Nov", "Dez"] as const;

export function formatPostDate(dateISO: string): string {
  const date = new Date(dateISO);
  return `${date.getUTCDate()}. ${shortMonths[date.getUTCMonth()]} ${date.getUTCFullYear()}`;
}

type MDXModule<T> = { default: MDXComponent; frontmatter: T };

const postComponents = import.meta.glob("../../../content/posts/*.mdx", { eager: true }) as Record<string, MDXModule<PostMeta>>;
const motionComponents = import.meta.glob("../../../content/motions/*.mdx", { eager: true }) as Record<string, MDXModule<MotionMeta>>;
const cookbookComponents = import.meta.glob("../../../content/cookbook/*.mdx", { eager: true }) as Record<string, MDXModule<RecipeMeta>>;
const bookCovers = import.meta.glob("../../../content/books/*.jpg", { eager: true, import: "default" }) as Record<string, string>;

export const posts: Post[] = Object.entries(postComponents)
  .map(([path, module]) => ({
    ...module.frontmatter,
    slug: path.split("/").pop()!.replace(/\.mdx$/, ""),
    Component: module.default,
  }))
  .sort((a, b) => Date.parse(b.dateISO) - Date.parse(a.dateISO));

export const motions: Motion[] = Object.entries(motionComponents)
  .map(([path, module]) => ({
    ...module.frontmatter,
    slug: path.split("/").pop()!.replace(/\.mdx$/, ""),
    Component: module.default,
  }))
  .sort((a, b) => Date.parse(b.date) - Date.parse(a.date));

export const books: Book[] = (booksData as Array<Omit<Book, "coverUrl">>).map((book) => {
  const coverName = book.cover.split("/").pop()!;
  const coverEntry = Object.entries(bookCovers).find(([path]) => path.endsWith(`/${coverName}`));
  if (!coverEntry) throw new Error(`Missing book cover: ${coverName}`);
  return { ...book, coverUrl: coverEntry[1] };
});

export const recipes: Recipe[] = Object.entries(cookbookComponents)
  .map(([path, module]) => ({
    ...module.frontmatter,
    slug: path.split("/").pop()!.replace(/\.mdx$/, ""),
    Component: module.default,
  }));
export { appleMusicTracks } from "./music";
export type { AppleMusicTrack } from "./music";
