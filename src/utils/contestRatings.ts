import type { Act } from "../data/contests2027";

/** Personal 2027 entry scores; deliberately separate from shared party ballots. */
export type ContestRatings = Record<string, number>;
const KEY = "escparty.contestRatings.2027";

export const readContestRatings = (): ContestRatings => {
    try {
        const value: unknown = JSON.parse(localStorage.getItem(KEY) ?? "{}");
        if (!value || typeof value !== "object" || Array.isArray(value)) return {};
        return Object.fromEntries(Object.entries(value).filter(([id, score]) =>
            /^[a-z0-9-]{1,20}$/.test(id) && Number.isInteger(score) && score >= 1 && score <= 12));
    } catch {
        return {};
    }
};

export const saveContestRatings = (ratings: ContestRatings): boolean => {
    try {
        localStorage.setItem(KEY, JSON.stringify(ratings));
        return true;
    } catch {
        return false;
    }
};

export const visibleEntries = (acts: Act[], ratings: ContestRatings, query: string, order: "show" | "rating"): Act[] => {
    const term = query.trim().toLocaleLowerCase();
    const matches = acts.filter(act => [act.country, act.artist, act.song].some(text => text.toLocaleLowerCase().includes(term)));
    return order === "rating"
        ? matches.sort((a, b) => (ratings[b.id] ?? 0) - (ratings[a.id] ?? 0))
        : matches;
};
