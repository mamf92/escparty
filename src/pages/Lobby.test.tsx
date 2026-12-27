import { act } from "@testing-library/react";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { Route, Routes, useLocation } from "react-router-dom";
import { renderWithProviders, screen, userEvent, waitFor, within } from "../test/test-utils";
import Lobby from "./Lobby";
import MobileFrame from "../components/MobileFrame";
import type { Room } from "../utils/roomsFirestore";

const mocks = vi.hoisted(() => ({
  listenToRoom: vi.fn(),
  startGame: vi.fn(),
  setPlayerReady: vi.fn(),
  removePlayerFromRoom: vi.fn(),
  setRoomQuiz: vi.fn(),
  onRoom: (_room: unknown) => {},
  QuizPickRefused: class QuizPickRefused extends Error {},
}));
vi.mock("qrcode", () => ({ toDataURL: vi.fn().mockResolvedValue("data:image/png;base64,AAAA") }));
vi.mock("../utils/roomsFirestore", () => ({
  listenToRoom: mocks.listenToRoom,
  startGame: mocks.startGame,
  setPlayerReady: mocks.setPlayerReady,
  removePlayerFromRoom: mocks.removePlayerFromRoom,
  QuizPickRefused: mocks.QuizPickRefused,
}));
vi.mock("../utils/quizCatalog", async (original) => ({
  ...(await original<typeof import("../utils/quizCatalog")>()),
  setRoomQuiz: mocks.setRoomQuiz,
}));

const ShowLocation = () => {
  const location = useLocation();
  return <p>at {location.pathname} with {JSON.stringify(location.state)}</p>;
};
const renderLobby = () =>
  renderWithProviders(
    <Routes>
      <Route path="/lobby" element={<Lobby />} />
      <Route path="*" element={<ShowLocation />} />
    </Routes>,
    { initialEntries: ["/lobby"] },
  );

const loreen = { id: "p2", name: "Loreen", score: 0 };
const lordi = { id: "p3", name: "Lordi", score: 0 };
const room = (change: Partial<Room> = {}): Room => ({
  id: "ABBA",
  hostId: "host",
  started: false,
  phase: "lobby",
  createdAt: null as unknown as Room["createdAt"],
  players: [{ id: "host", name: "Martin", score: 0 }, loreen, lordi],
  ...change,
});
const as = (playerId: string, name: string) => {
  localStorage.setItem("gameCode", "ABBA");
  localStorage.setItem("playerId", playerId);
  localStorage.setItem("playerName", name);
};
const players = () => Array.from(screen.getByRole("list", { name: "Players" }).querySelectorAll(".calm-row")).map(row => row.textContent);

describe("Lobby", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    localStorage.clear();
    sessionStorage.clear();
    mocks.listenToRoom.mockImplementation((_code: string, onRoom: (room: Room | null) => void) => {
      mocks.onRoom = onRoom as (room: unknown) => void;
      return () => {};
    });
  });

  it("sends a tab without a game back to the multiplayer page", async () => {
    vi.useFakeTimers();
    try {
      renderLobby();
      expect(screen.getByRole("alert")).toHaveTextContent("This tab isn't in a game yet");
      expect(screen.getByRole("button", { name: "Join or host a game" })).toBeInTheDocument();
      await act(async () => vi.advanceTimersByTime(2000));
      expect(screen.getByText(/at \/multiplayer/)).toBeInTheDocument();
    } finally {
      vi.useRealTimers();
    }
  });

  it("lets a guest say they're ready, and take it back", async () => {
    const user = userEvent.setup();
    as("p2", "Loreen");
    mocks.setPlayerReady.mockResolvedValue(undefined);
    renderLobby();
    expect(screen.getByRole("status")).toHaveTextContent("Opening the waiting room");
    act(() => mocks.onRoom(room()));
    expect(players()).toEqual(["MartinHost", "Loreen (you)Getting ready", "LordiGetting ready"]);
    expect(screen.getByText("The host is picking…")).toBeInTheDocument();
    expect(screen.queryByRole("button", { name: /Start/ })).not.toBeInTheDocument();

    await user.click(screen.getByRole("button", { name: "I'm ready", pressed: false }));
    expect(mocks.setPlayerReady).toHaveBeenCalledWith("ABBA", "p2", true);
    act(() => mocks.onRoom(room({ readyPlayers: ["p2"] })));
    expect(screen.getByRole("status")).toHaveTextContent("Waiting for the host to start.");
    // Ready holds the sink; the label stays put and aria-pressed says it.
    await user.click(screen.getByRole("button", { name: "I'm ready", pressed: true }));
    expect(mocks.setPlayerReady).toHaveBeenLastCalledWith("ABBA", "p2", false);
  });

  it("says when a ready tap doesn't go through", async () => {
    vi.spyOn(console, "error").mockImplementation(() => {});
    as("p2", "Loreen");
    mocks.setPlayerReady.mockRejectedValue(new Error("offline"));
    renderLobby();
    act(() => mocks.onRoom(room()));
    await userEvent.setup().click(screen.getByRole("button", { name: "I'm ready" }));
    expect(screen.getByRole("alert")).toHaveTextContent("Couldn't change whether you're ready. Try again.");
  });

  it("lets the host pick a quiz, then start once everyone is ready", async () => {
    const user = userEvent.setup();
    as("host", "Martin");
    mocks.setRoomQuiz.mockResolvedValue(undefined);
    mocks.startGame.mockResolvedValue(undefined);
    renderLobby();
    act(() => mocks.onRoom(room()));
    await user.click(screen.getByRole("radio", { name: /Classic: Easy/ }));
    expect(mocks.setRoomQuiz).toHaveBeenCalledWith("ABBA", "easy");

    act(() => mocks.onRoom(room({ difficulty: "easy", readyPlayers: ["p2"] })));
    expect(screen.getByText("Waiting for Lordi to be ready.")).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Start anyway" })).toBeInTheDocument();

    act(() => mocks.onRoom(room({ difficulty: "easy", readyPlayers: ["p2", "p3"] })));
    expect(screen.getByText("All 2 guests are ready.")).toBeInTheDocument();
    await user.click(screen.getByRole("button", { name: "Start the show" }));
    expect(mocks.startGame).toHaveBeenCalledWith("ABBA");
  });

  it("says when a quiz can't be loaded", async () => {
    vi.spyOn(console, "error").mockImplementation(() => {});
    as("host", "Martin");
    mocks.setRoomQuiz.mockRejectedValueOnce(new Error("offline")).mockRejectedValueOnce(new mocks.QuizPickRefused("Failed to set difficulty: denied"));
    renderLobby();
    act(() => mocks.onRoom(room()));
    const user = userEvent.setup();
    await user.click(screen.getByRole("radio", { name: /Classic: Easy/ }));
    expect(screen.getByRole("alert")).toHaveTextContent("That quiz couldn't be loaded");
    await user.click(screen.getByRole("radio", { name: /Classic: Easy/ }));
    expect(screen.getByRole("alert")).toHaveTextContent("This room won't take that quiz. Pick another one.");
    expect(screen.queryByText(/Failed to set difficulty/)).not.toBeInTheDocument();
    // A refused quiz wrote nothing: the host can still pick another.
    mocks.setRoomQuiz.mockResolvedValueOnce(undefined);
    await user.click(screen.getByRole("radio", { name: /Classic: Hard/ }));
    expect(mocks.setRoomQuiz).toHaveBeenLastCalledWith("ABBA", "hard");
    expect(screen.queryByRole("alert")).not.toBeInTheDocument();
  });

  it("goes on when a refused pick finds the room already has a quiz", async () => {
    vi.spyOn(console, "error").mockImplementation(() => {});
    as("host", "Martin");
    mocks.setRoomQuiz.mockRejectedValueOnce(new mocks.QuizPickRefused("Failed to set difficulty: denied"));
    renderLobby();
    act(() => mocks.onRoom(room()));
    await userEvent.setup().click(screen.getByRole("radio", { name: /Classic: Easy/ }));
    expect(screen.getByRole("alert")).toHaveTextContent("This room won't take that quiz");
    // Another tab of this host picked first: the room has its quiz after all.
    act(() => mocks.onRoom(room({ difficulty: "easy" })));
    expect(screen.queryByText(/won't take that quiz/)).not.toBeInTheDocument();
    expect(screen.getByRole("button", { name: /Start/ })).toBeInTheDocument();
  });

  it("lets the host pick again when the quiz write fails for another reason", async () => {
    vi.spyOn(console, "error").mockImplementation(() => {});
    as("host", "Martin");
    mocks.setRoomQuiz.mockRejectedValueOnce(new Error("Failed to set difficulty: unavailable", { cause: { code: "unavailable" } }));
    renderLobby();
    act(() => mocks.onRoom(room()));
    await userEvent.setup().click(screen.getByRole("radio", { name: /Classic: Easy/ }));
    expect(screen.getByRole("alert")).toHaveTextContent("That quiz couldn't be loaded");
    expect(screen.getByRole("radio", { name: /Classic: Easy/ })).toBeEnabled();
  });

  it("keeps a way back in the footer of every dead end", () => {
    as("p2", "Loreen");
    renderLobby();
    act(() => mocks.onRoom(null));
    expect(screen.getByRole("button", { name: "Leave the waiting room" })).toBeInTheDocument();
    act(() => mocks.onRoom(room({ players: [{ id: "host", name: "Martin", score: 0 }] })));
    expect(screen.getByRole("alert")).toHaveTextContent("The host took you out");
    expect(screen.getByRole("button", { name: "Back to join or host" })).toBeInTheDocument();
  });

  it("lets the host take a player out", async () => {
    const user = userEvent.setup();
    as("host", "Martin");
    mocks.removePlayerFromRoom.mockResolvedValue(undefined);
    renderLobby();
    act(() => mocks.onRoom(room({ difficulty: "easy" })));
    const takeOut = screen.getByRole("group", { name: /Pick who to take out/ });
    expect(within(takeOut).getAllByRole("button").map(button => button.textContent)).toEqual(["Loreen", "Lordi"]);
    await user.click(within(takeOut).getByRole("button", { name: "Lordi" }));
    expect(within(takeOut).getByRole("button", { name: "Lordi" })).toHaveAttribute("aria-pressed", "true");
    await user.click(screen.getByRole("button", { name: "Take Lordi out of the game" }));
    expect(mocks.removePlayerFromRoom).toHaveBeenCalledWith("ABBA", lordi);
    expect(screen.queryByRole("button", { name: /Take Lordi/ })).not.toBeInTheDocument();
  });

  it("takes a guest who leaves out of the room", async () => {
    as("p2", "Loreen");
    mocks.removePlayerFromRoom.mockRejectedValueOnce(new Error("offline"));
    vi.spyOn(console, "error").mockImplementation(() => {});
    renderLobby();
    act(() => mocks.onRoom(room({ readyPlayers: ["p2"] })));
    await userEvent.setup().click(screen.getByRole("button", { name: "Leave the waiting room" }));
    expect(mocks.removePlayerFromRoom).toHaveBeenCalledWith("ABBA", loreen);
    // Leaves even when that write fails.
    expect(await screen.findByText(/at \/multiplayer/)).toBeInTheDocument();
  });

  it("takes a guest out of the room when they leave through the brand", async () => {
    as("p2", "Loreen");
    renderWithProviders(
      <MobileFrame>
        <Routes>
          <Route path="/lobby" element={<Lobby />} />
          <Route path="*" element={<ShowLocation />} />
        </Routes>
      </MobileFrame>,
      { initialEntries: ["/lobby"] },
    );
    act(() => mocks.onRoom(room()));
    const user = userEvent.setup();
    await user.click(screen.getByRole("link", { name: "ESCParty" }));
    expect(screen.getByText(/You'll leave the waiting room/)).toBeInTheDocument();
    await user.click(screen.getByRole("button", { name: "Go to ESCParty" }));
    expect(mocks.removePlayerFromRoom).toHaveBeenCalledWith("ABBA", loreen);
    expect(await screen.findByText(/at \/ with/)).toBeInTheDocument();
  });

  it("lets the host leave without touching the room", async () => {
    as("host", "Martin");
    renderLobby();
    act(() => mocks.onRoom(room()));
    const user = userEvent.setup();
    await user.click(screen.getByRole("button", { name: "Leave the waiting room" }));
    await user.click(screen.getByRole("button", { name: "Leave the room" }));
    expect(mocks.removePlayerFromRoom).not.toHaveBeenCalled();
    expect(screen.getByText(/at \/multiplayer/)).toBeInTheDocument();
  });

  it("asks the host before leaving, and Stay keeps them in the room", async () => {
    const user = userEvent.setup();
    as("host", "Martin");
    renderLobby();
    act(() => mocks.onRoom(room()));
    await user.click(screen.getByRole("button", { name: "Leave the waiting room" }));
    expect(screen.getByText(/everyone waiting will need a new code/)).toBeInTheDocument();
    expect(screen.queryByText(/at \/multiplayer/)).not.toBeInTheDocument();
    await user.click(screen.getByRole("button", { name: "Stay here" }));
    expect(screen.getByRole("button", { name: "Leave the waiting room" })).toBeInTheDocument();
    expect(screen.queryByText(/everyone waiting/)).not.toBeInTheDocument();
  });

  it("leaves when the host confirms", async () => {
    const user = userEvent.setup();
    as("host", "Martin");
    renderLobby();
    act(() => mocks.onRoom(room()));
    await user.click(screen.getByRole("button", { name: "Leave the waiting room" }));
    await user.click(screen.getByRole("button", { name: "Leave the room" }));
    expect(mocks.removePlayerFromRoom).not.toHaveBeenCalled();
    expect(screen.getByText(/at \/multiplayer/)).toBeInTheDocument();
  });

  it("doesn't ask a guest, and warns the host through the brand", async () => {
    const user = userEvent.setup();
    as("host", "Martin");
    renderWithProviders(
      <MobileFrame>
        <Routes>
          <Route path="/lobby" element={<Lobby />} />
          <Route path="*" element={<ShowLocation />} />
        </Routes>
      </MobileFrame>,
      { initialEntries: ["/lobby"] },
    );
    act(() => mocks.onRoom(room()));
    await user.click(screen.getByRole("link", { name: "ESCParty" }));
    expect(screen.getByText(/You're the host. If you leave, this game can't start/)).toBeInTheDocument();
  });

  it("shows the game code as a badge and opens the QR code full screen", async () => {
    const user = userEvent.setup();
    as("p2", "Loreen");
    renderLobby();
    act(() => mocks.onRoom(room()));
    expect(screen.getByText("Game code A B B A")).toBeInTheDocument();
    expect(screen.getByText("You are Loreen")).toBeInTheDocument();
    const show = screen.getByRole("button", { name: "Show QR code" });
    await user.click(show);
    expect(screen.getByRole("dialog", { name: "Scan to join" })).toBeInTheDocument();
    await user.click(screen.getByRole("button", { name: "Close" }));
    expect(screen.queryByRole("dialog")).not.toBeInTheDocument();
    await waitFor(() => expect(show).toHaveFocus());
  });

  it("tells a player the host took them out", async () => {
    as("p3", "Lordi");
    renderLobby();
    act(() => mocks.onRoom(room({ players: [{ id: "host", name: "Martin", score: 0 }, loreen] })));
    expect(screen.getByRole("alert")).toHaveTextContent("The host took you out of this game");
    await userEvent.setup().click(screen.getByRole("button", { name: "Join a game" }));
    expect(screen.getByText(/at \/multiplayer/)).toBeInTheDocument();
  });

  describe("in a party night", () => {
    it("takes a guest who leaves out of the room and back to the night", async () => {
      as("p2", "Loreen");
      mocks.removePlayerFromRoom.mockResolvedValue(undefined);
      renderLobby();
      act(() => mocks.onRoom(room({ nightCode: "NITE" })));
      await userEvent.setup().click(screen.getByRole("button", { name: "Leave the waiting room" }));
      expect(mocks.removePlayerFromRoom).toHaveBeenCalledWith("ABBA", loreen);
      expect(await screen.findByText(/at \/n\/NITE/)).toBeInTheDocument();
    });

    it("takes the host who leaves back to the night", async () => {
      const user = userEvent.setup();
      as("host", "Martin");
      renderLobby();
      act(() => mocks.onRoom(room({ nightCode: "NITE" })));
      await user.click(screen.getByRole("button", { name: "Leave the waiting room" }));
      await user.click(screen.getByRole("button", { name: "Leave the room" }));
      expect(screen.getByText(/at \/n\/NITE/)).toBeInTheDocument();
    });

    it("sends a player the host took out back to the night", async () => {
      as("p3", "Lordi");
      renderLobby();
      act(() => mocks.onRoom(room({ nightCode: "NITE", players: [{ id: "host", name: "Martin", score: 0 }, loreen] })));
      expect(screen.getByRole("alert")).toHaveTextContent("The host took you out of this game");
      // The way out under the note, and the footer's link.
      expect(screen.getAllByRole("button", { name: "Back to the party night" })).toHaveLength(2);
      await userEvent.setup().click(screen.getAllByRole("button", { name: "Back to the party night" })[0]);
      expect(screen.getByText(/at \/n\/NITE/)).toBeInTheDocument();
    });
  });

  it("keeps an observer host from starting an empty room", () => {
    as("host", "Martin");
    renderLobby();
    act(() => mocks.onRoom(room({ hostIsObserver: true, difficulty: "easy", players: [{ id: "host", name: "Martin", score: 0 }] })));
    expect(screen.getByText(/Nobody has joined yet/)).toBeInTheDocument();
    expect(screen.queryByRole("button", { name: /Start/ })).not.toBeInTheDocument();
  });

  it("follows the room into the quiz when it starts", () => {
    as("p2", "Loreen");
    renderLobby();
    act(() => mocks.onRoom(room({ started: true, difficulty: "easy", phase: "question" })));
    expect(screen.getByText('at /quiz/easy with {"multiplayer":true,"roomCode":"ABBA","playerId":"p2"}')).toBeInTheDocument();
    expect(JSON.parse(sessionStorage.getItem("multiplayerGame")!)).toMatchObject({ roomCode: "ABBA", playerId: "p2", difficulty: "easy" });
  });

  it("sends an observer host to its own screen", () => {
    as("host", "Martin");
    renderLobby();
    act(() => mocks.onRoom(room({ hostIsObserver: true, started: true, difficulty: "easy", phase: "question" })));
    expect(screen.getByText(/at \/host-observer/)).toBeInTheDocument();
  });

  it("says when the room is gone", () => {
    as("p2", "Loreen");
    renderLobby();
    act(() => mocks.onRoom(null));
    expect(screen.getByRole("alert")).toHaveTextContent("We can't find this game. It may have closed");
    expect(screen.getByRole("button", { name: "Join or host a game" })).toBeInTheDocument();
    // An offline first snapshot looks the same; the room coming back heals it.
    act(() => mocks.onRoom(room()));
    expect(screen.queryByText(/can't find this game/)).not.toBeInTheDocument();
  });

  it("raises your own row, never sinks the start, and labels its sections", () => {
    as("host", "Martin");
    renderLobby();
    act(() => mocks.onRoom(room({ difficulty: "easy", readyPlayers: ["p2", "p3"] })));
    const rows = within(screen.getByRole("list", { name: "Players" })).getAllByRole("listitem");
    expect(rows.map(row => row.classList.contains("is-high"))).toEqual([true, false, false]);
    expect(rows.some(row => row.classList.contains("is-chosen"))).toBe(false);
    const start = screen.getByRole("button", { name: "Start the show" });
    expect(start).not.toHaveClass("is-chosen");
    expect(start).not.toHaveAttribute("aria-pressed");
    expect(start).toHaveClass("is-high");
    expect(screen.getByRole("heading", { level: 2, name: "3 players" })).toHaveAttribute("aria-live", "polite");
    expect(screen.getAllByRole("heading", { level: 1 })).toHaveLength(1);
  });

  it("counts players as they come and go", () => {
    as("p2", "Loreen");
    renderLobby();
    act(() => mocks.onRoom(room()));
    expect(screen.getByRole("heading", { level: 2, name: "3 players" })).toBeInTheDocument();
    act(() => mocks.onRoom(room({ players: [{ id: "host", name: "Martin", score: 0 }, loreen] })));
    expect(screen.getByRole("heading", { level: 2, name: "2 players" })).toBeInTheDocument();
    expect(screen.queryByRole("group", { name: /Pick who to take out/ })).not.toBeInTheDocument();
  });

  it("gives the host a heading for the quiz picks", () => {
    as("host", "Martin");
    renderLobby();
    act(() => mocks.onRoom(room()));
    expect(within(screen.getByRole("radiogroup", { name: "Pick a quiz" })).getByRole("radio", { name: /Classic: Easy/ })).toBeInTheDocument();
    expect(screen.getByRole("heading", { level: 2, name: "Pick a quiz" })).toBeInTheDocument();
  });

  describe("changing the quiz", () => {
    it("shows Change to the host before the start, and not to a guest", () => {
      as("host", "Martin");
      renderLobby();
      act(() => mocks.onRoom(room({ difficulty: "easy" })));
      expect(screen.getByRole("button", { name: "Change the quiz" })).toBeInTheDocument();
      expect(screen.getByText("Classic: Easy")).toBeInTheDocument();
    });

    it("hides Change from a guest, who sees the title update", () => {
      as("p2", "Loreen");
      renderLobby();
      act(() => mocks.onRoom(room({ difficulty: "easy" })));
      expect(screen.queryByRole("button", { name: "Change the quiz" })).not.toBeInTheDocument();
      act(() => mocks.onRoom(room({ difficulty: "hard" })));
      expect(screen.getByText("Classic: Hard")).toBeInTheDocument();
    });

    it("hides Change once the game has started", () => {
      as("host", "Martin");
      renderLobby();
      act(() => mocks.onRoom(room({ difficulty: "easy", started: true, phase: "question" })));
      expect(screen.queryByRole("button", { name: "Change the quiz" })).not.toBeInTheDocument();
    });

    it("brings the picker back and writes another quiz", async () => {
      const user = userEvent.setup();
      as("host", "Martin");
      mocks.setRoomQuiz.mockResolvedValue(undefined);
      renderLobby();
      act(() => mocks.onRoom(room({ difficulty: "easy" })));
      await user.click(screen.getByRole("button", { name: "Change the quiz" }));
      expect(screen.getByRole("radiogroup", { name: "Pick a quiz" })).toBeInTheDocument();
      await user.click(screen.getByRole("radio", { name: /Classic: Hard/ }));
      expect(mocks.setRoomQuiz).toHaveBeenCalledWith("ABBA", "hard");
      // The picker closes; the title follows the room's snapshot.
      expect(screen.queryByRole("radiogroup", { name: "Pick a quiz" })).not.toBeInTheDocument();
      act(() => mocks.onRoom(room({ difficulty: "hard" })));
      expect(screen.getByText("Classic: Hard")).toBeInTheDocument();
    });

    it("keeps the current quiz without writing, or when the same one is picked", async () => {
      const user = userEvent.setup();
      as("host", "Martin");
      renderLobby();
      act(() => mocks.onRoom(room({ difficulty: "easy" })));
      await user.click(screen.getByRole("button", { name: "Change the quiz" }));
      // The current quiz shows as picked.
      expect(screen.getByRole("radio", { name: /Classic: Easy/ })).toHaveAttribute("aria-checked", "true");
      await user.click(screen.getByRole("button", { name: "Keep Classic: Easy" }));
      expect(screen.queryByRole("radiogroup", { name: "Pick a quiz" })).not.toBeInTheDocument();
      await user.click(screen.getByRole("button", { name: "Change the quiz" }));
      await user.click(screen.getByRole("radio", { name: /Classic: Easy/ }));
      expect(screen.queryByRole("radiogroup", { name: "Pick a quiz" })).not.toBeInTheDocument();
      expect(mocks.setRoomQuiz).not.toHaveBeenCalled();
    });

    it("says when the rules refuse the new quiz and keeps the picker", async () => {
      vi.spyOn(console, "error").mockImplementation(() => {});
      const user = userEvent.setup();
      as("host", "Martin");
      mocks.setRoomQuiz.mockRejectedValueOnce(new mocks.QuizPickRefused("denied"));
      renderLobby();
      act(() => mocks.onRoom(room({ difficulty: "easy" })));
      await user.click(screen.getByRole("button", { name: "Change the quiz" }));
      await user.click(screen.getByRole("radio", { name: /Classic: Hard/ }));
      expect(screen.getByRole("alert")).toHaveTextContent("This room won't take that quiz");
      expect(screen.getByRole("radiogroup", { name: "Pick a quiz" })).toBeInTheDocument();
    });
  });
});
