import { beforeEach, describe, expect, it } from "vitest";
import { CONTESTS_2027 } from "../data/contests2027";
import { readContestRatings, saveContestRatings, visibleEntries } from "./contestRatings";

describe("personal contest rankings", () => {
    beforeEach(() => localStorage.clear());

    it("stores valid scores and ignores invalid or malformed stored data", () => {
        expect(readContestRatings()).toEqual({});
        expect(saveContestRatings({ se: 12, no: 8, invalid: 0 })).toBe(true);
        expect(readContestRatings()).toEqual({ se: 12, no: 8 });
        localStorage.setItem("escparty.contestRatings.2027", "bad JSON");
        expect(readContestRatings()).toEqual({});
    });

    it("filters entries and sorts rated countries before unrated ones without mutating the lineup", () => {
        const acts = CONTESTS_2027[0].acts;
        expect(visibleEntries(acts, {}, "norway", "show").map(act => act.id)).toEqual(["no"]);
        expect(visibleEntries(acts, { no: 12, pl: 8 }, "", "rating").slice(0, 2).map(act => act.id)).toEqual(["no", "pl"]);
        expect(acts[0].id).toBe("se");
    });
});
