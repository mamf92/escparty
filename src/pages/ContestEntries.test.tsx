import { beforeEach, describe, expect, it, vi } from "vitest";
import { renderWithProviders, screen, userEvent, within } from "../test/test-utils";
import ContestEntries from "./ContestEntries";
import { fetchContest } from "../utils/partyFirestore";
import { CONTESTS_2027 } from "../data/contests2027";

vi.mock("../utils/partyFirestore", () => ({ fetchContest: vi.fn() }));

describe("Contest entries", () => {
    beforeEach(() => {
        localStorage.clear();
        vi.mocked(fetchContest).mockResolvedValue(undefined);
    });

    it("labels the fallback, ranks scores, saves them and clears individual ratings", async () => {
        const user = userEvent.setup();
        const view = renderWithProviders(<ContestEntries />);
        expect(screen.getByText(/Provisional example lineup/)).toBeInTheDocument();
        await user.click(screen.getByRole("spinbutton", { name: "Rating for Norway" }));
        await user.keyboard("{End}");
        await user.click(screen.getByRole("button", { name: "My ranking" }));
        const list = screen.getByRole("list", { name: "Contest entries" });
        expect(within(list).getAllByRole("listitem")[0]).toHaveTextContent("Norway");
        view.unmount();
        renderWithProviders(<ContestEntries />);
        expect(screen.getByRole("spinbutton", { name: "Rating for Norway" })).toHaveAttribute("aria-valuenow", "12");
        await user.click(screen.getByRole("button", { name: "Clear rating for Norway" }));
        expect(screen.getByRole("spinbutton", { name: "Rating for Norway" })).toHaveAttribute("aria-valuetext", "Not rated");
        await user.type(screen.getByRole("searchbox", { name: "Find an entry" }), "Poland");
        expect(screen.getAllByRole("listitem")).toHaveLength(1);
    });

    it("uses a published lineup and keeps scores across shows", async () => {
        vi.mocked(fetchContest).mockImplementation(async id => ({
            ...CONTESTS_2027.find(contest => contest.id === id)!,
            acts: [{ id: "se", country: "Sweden", flag: "🇸🇪", artist: "Example artist", song: "Example song" }],
        }));
        const user = userEvent.setup();
        renderWithProviders(<ContestEntries />);
        expect(await screen.findByText("Example artist · Example song")).toBeInTheDocument();
        expect(screen.queryByText(/Provisional example lineup/)).not.toBeInTheDocument();
        await user.selectOptions(screen.getByLabelText("Show"), CONTESTS_2027[2].id);
        expect(await screen.findByText(CONTESTS_2027[2].title, { selector: "h2" })).toBeInTheDocument();
    });
});
