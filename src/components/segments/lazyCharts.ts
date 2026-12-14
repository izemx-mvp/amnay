import { lazy } from "react";

/** Recharts visuals, split out of the page bundle (mount them inside <LazyMount>). */
const load = () => import("./charts");

export const ScoringDonut = lazy(() => load().then((m) => ({ default: m.ScoringDonut })));
export const PriceHistoryChart = lazy(() => load().then((m) => ({ default: m.PriceHistoryChart })));
export const ArticleRange = lazy(() => load().then((m) => ({ default: m.ArticleRange })));
