import { describe, expect, it } from "vitest";
import { BANK_QUESTIONS, bankQuestion } from "./questionBank";
import { COUNTRY_TOPICS, countryTemplate, countryTemplateById, matchesCountryTopic } from "./countryTopics";

describe("country quiz topics", () => {
    it("resolves every generated template to fixed existing question ids", () => {
        for (const country of [...COUNTRY_TOPICS, { id: "all", name: "All" }]) {
            for (const level of ["all", "easy", "medium", "hard"] as const) {
                for (const scope of ["all", "esc", "local"] as const) {
                    const template = countryTemplate(country.id, level, scope);
                    if (!template) continue;
                    expect(countryTemplateById(template.id)).toEqual(template);
                    expect(template.questionIds.every(id => bankQuestion(id))).toBe(true);
                    expect(template.questionIds.every(id => matchesCountryTopic(id, country.id, scope))).toBe(true);
                    const questions = template.questionIds.map(id => bankQuestion(id)!);
                    const answers = questions.map(q => q.correctAnswer.toLowerCase());
                    expect(new Set(answers).size, template.id).toBe(answers.length);
                    for (const question of questions) {
                        for (const other of questions) {
                            if (other !== question) {
                                expect(other.question.toLowerCase(), template.id).not.toContain(question.correctAnswer.toLowerCase());
                            }
                        }
                    }
                    if (level !== "all") expect(template.questionIds.every(id => bankQuestion(id)?.difficulty === level)).toBe(true);
                }
            }
        }
        expect(countryTemplateById("country-xx-all-all")).toBeUndefined();
    });

    it("keeps explicitly national selection questions out of Eurovision-only rounds", () => {
        expect(countryTemplate("no", "easy", "local")?.questionIds).toEqual(["w-e-13"]);
        expect(countryTemplate("no", "all", "esc")?.questionIds).not.toContain("w-e-13");
        expect(BANK_QUESTIONS.filter(question => matchesCountryTopic(question.id, "all", "local")).map(question => question.id)).toEqual(["w-e-13", "w-e-14"]);
    });
});
