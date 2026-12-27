import type { QuizDifficulty } from "../utils/QuizDataProvider";
import type { QuizTemplate } from "./quizTemplates";

/**
 * Curated topic index of existing bank questions. Distractor countries do not
 * count. Keep the ids fixed so filtered quizzes are identical for every player.
 * National selections are a distinct scope, not assumed from the "Nordic" category.
 */
const TOPICS = {
    no: { name: "Norway", esc: ["w-e-06", "w-e-15", "w-e-25", "w-m-03", "w-m-04", "w-m-12", "w-m-16", "w-h-10", "w-h-13"], local: ["w-e-13"] },
    se: { name: "Sweden", esc: ["w-e-01", "w-e-17", "w-m-06", "w-m-15", "w-m-25", "w-m-24", "w-h-07"], local: ["w-e-14"] },
    fi: { name: "Finland", esc: ["w-e-04", "w-e-09", "w-h-20"], local: [] },
    ua: { name: "Ukraine", esc: ["w-e-16", "w-m-07", "w-m-09", "w-m-22"], local: [] },
    at: { name: "Austria", esc: ["w-e-05", "w-e-21", "w-m-17", "w-h-18"], local: [] },
    it: { name: "Italy", esc: ["w-e-02", "w-h-19"], local: [] },
    ch: { name: "Switzerland", esc: ["w-e-03", "w-m-01", "w-h-01"], local: [] },
    gb: { name: "United Kingdom", esc: ["w-m-07", "w-h-02", "w-h-03", "w-h-09", "w-h-16", "w-h-21"], local: [] },
    ie: { name: "Ireland", esc: ["w-e-20", "w-m-20", "w-h-04", "w-h-05"], local: [] },
    pt: { name: "Portugal", esc: ["w-m-05", "w-h-22"], local: [] },
    nl: { name: "Netherlands", esc: ["w-e-26", "w-m-11"], local: [] },
    is: { name: "Iceland", esc: ["w-e-22", "w-m-23"], local: [] },
} as const;

export const COUNTRY_TOPICS = Object.entries(TOPICS).map(([id, topic]) => ({ id, name: topic.name }))
    .sort((a, b) => a.name.localeCompare(b.name));
export type TopicScope = "all" | "esc" | "local";
export type TopicLevel = "all" | QuizDifficulty;
const SCOPES = ["all", "esc", "local"] as const;
const LEVELS = ["all", "easy", "medium", "hard"] as const;
const TITLE_REVEALS_ANSWER = new Set(["w-e-03", "w-e-09", "w-e-21", "w-m-05", "w-m-17", "w-h-18"]);
// The builder keeps all the bank questions. In a generated round prefer
// independent clues and avoid repeating a winner as the answer. Apply
// exclusions after the difficulty filter so a standalone clue stays usable.
const REVEALED_BY: Record<string, string[]> = {
    "w-e-06": ["w-e-25", "w-h-13"], // Fairytale's violin and Rybak's record
    "w-m-06": ["w-m-25", "w-m-24"], // Both prompts name Måns Zelmerlöw
    "w-m-15": ["w-e-01"], // The same song and winner
};
const GLOBAL_ESC_IDS = ["w-e-01", "w-e-02", "w-e-04", "w-e-05", "w-e-11", "w-e-20", "w-e-24", "w-e-26", "w-m-01", "w-m-09", "w-m-12", "w-m-13", "w-m-16", "w-m-18", "w-m-20", "w-m-23", "w-h-02", "w-h-05", "w-h-06", "w-h-09", "w-h-10", "w-h-14", "w-h-19", "w-h-20"];
const LOCAL_IDS = new Set<string>(Object.values(TOPICS).flatMap(topic => [...topic.local]));
const difficultyOf = (id: string): QuizDifficulty => id.startsWith("w-e-") ? "easy" : id.startsWith("w-m-") ? "medium" : "hard";

export const matchesCountryTopic = (id: string, country: string, scope: TopicScope): boolean => {
    const topic = TOPICS[country as keyof typeof TOPICS];
    if (country !== "all" && !topic) return false;
    if (country !== "all" && !([...topic.esc, ...topic.local] as readonly string[]).includes(id)) return false;
    if (scope === "esc" && LOCAL_IDS.has(id)) return false;
    if (scope === "local" && !LOCAL_IDS.has(id)) return false;
    return true;
};

export const countryTemplate = (country: string, level: TopicLevel, scope: TopicScope): QuizTemplate | undefined => {
    const topic = TOPICS[country as keyof typeof TOPICS];
    if (!LEVELS.includes(level) || !SCOPES.includes(scope)) return undefined;
    if (country === "all" && scope === "all") return undefined;
    if (country !== "all" && !topic) return undefined;
    const source = country === "all"
        ? scope === "local" ? [...LOCAL_IDS] : GLOBAL_ESC_IDS
        : [...topic.esc, ...topic.local].filter(id => !TITLE_REVEALS_ANSWER.has(id) && !(country === "gb" && id === "w-m-07"));
    const available = source.filter(id => matchesCountryTopic(id, country, scope) && (level === "all" || difficultyOf(id) === level));
    const ids = available.filter(id => !REVEALED_BY[id]?.some(other => available.includes(other)));
    if (ids.length === 0) return undefined;
    const avg = ids.reduce((total, id) => total + ["easy", "medium", "hard"].indexOf(difficultyOf(id)), 0) / ids.length;
    return {
        id: `country-${country}-${level}-${scope}`,
        title: `${country === "all" ? "" : `${topic.name} · `}${scope === "local" ? "National selection" : scope === "esc" ? "Eurovision only" : "All questions"}${level === "all" ? "" : ` · ${level}`}`,
        tagline: country === "all" ? "A focused round from the question bank." : "A country-focused round from the question bank.",
        level: (["easy", "medium", "hard"] as const)[Math.round(avg)],
        breakEvery: 0,
        questionIds: ids,
    };
};

export const countryTemplateById = (id: string): QuizTemplate | undefined => {
    const match = /^country-(all|[a-z]{2})-(all|easy|medium|hard)-(all|esc|local)$/.exec(id);
    return match ? countryTemplate(match[1], match[2] as TopicLevel, match[3] as TopicScope) : undefined;
};
