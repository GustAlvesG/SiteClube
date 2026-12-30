import type { z } from "zod";
import type * as S from "./schemas";

/** Tipos do front, derivados do contrato (schemas.ts). Não declare tipos de dados à mão. */
export type Img = z.infer<typeof S.Img>;
export type Link = z.infer<typeof S.Link>;
export type HeroPhoto = z.infer<typeof S.HeroPhoto>;
export type Hero = z.infer<typeof S.Hero>;
export type Highlight = z.infer<typeof S.Highlight>;
export type GalleryRef = z.infer<typeof S.GalleryRef>;
export type EventRef = z.infer<typeof S.EventRef>;
export type NewsRef = z.infer<typeof S.NewsRef>;
export type ClubEvent = z.infer<typeof S.ClubEvent>;
export type NewsCategory = z.infer<typeof S.NewsCategory>;
export type NewsSummary = z.infer<typeof S.NewsSummary>;
export type News = z.infer<typeof S.News>;
export type SportClass = z.infer<typeof S.SportClass>;
export type SportPrice = z.infer<typeof S.SportPrice>;
export type Sport = z.infer<typeof S.Sport>;
export type GallerySummary = z.infer<typeof S.GallerySummary>;
export type Gallery = z.infer<typeof S.Gallery>;
export type Settings = z.infer<typeof S.Settings>;
export type PageSummary = z.infer<typeof S.PageSummary>;
export type Page = z.infer<typeof S.Page>;
export type Faq = z.infer<typeof S.Faq>;
export type Doc = z.infer<typeof S.Doc>;
export type Video = z.infer<typeof S.Video>;
export type Paginated<T> = { items: T[]; page: number; pages: number; total: number };
