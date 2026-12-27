import { lazy, Suspense, type ReactNode } from "react";
import { HashRouter as Router, Outlet, Route, Routes } from "react-router-dom";
import styled from "styled-components";
import Home from "./pages/Home";

import HostParty from "./pages/HostParty";
import UnderDevelopment from "./pages/UnderDevelopment";
import MobileFrame from "./components/MobileFrame";
import { DesignThemeProvider, Stage, ThemeSwitch } from "./design";

// Keep the entry screen independent of the database and room code.
const ContestEntries = lazy(() => import("./pages/ContestEntries"));
const JoinParty = lazy(() => import("./pages/JoinParty"));
const SelectDifficulty = lazy(() => import("./pages/SelectDifficulty"));
const Quiz = lazy(() => import("./components/Quiz"));
const QuizResults = lazy(() => import("./pages/QuizResults"));
const Scoreboard = lazy(() => import("./pages/Scoreboard"));
const MultiplayerLobby = lazy(() => import("./pages/MultiplayerLobby"));
const Lobby = lazy(() => import("./pages/Lobby"));
const MidQuizScoreboard = lazy(() => import("./pages/MidQuizScoreboard"));
const HostObserverView = lazy(() => import("./pages/HostObserverView"));
const QuizLibrary = lazy(() => import("./pages/QuizLibrary"));
const QuizBuilder = lazy(() => import("./pages/QuizBuilder"));
const PartyHome = lazy(() => import("./pages/PartyHome"));
const PartySetup = lazy(() => import("./pages/PartySetup"));
const PartyRoom = lazy(() => import("./pages/PartyRoom"));
const PartyScreen = lazy(() => import("./pages/PartyScreen"));
const PartyAwards = lazy(() => import("./pages/PartyAwards"));
const NightSetup = lazy(() => import("./pages/NightSetup"));
const NightHome = lazy(() => import("./pages/NightHome"));
const NightScreen = lazy(() => import("./pages/NightScreen"));

// Lazy so that three, react-three-fiber and leva stay out of the app's main
// bundle. Only the demo route pays for them.
const FabricQuizDemo = lazy(() => import("./fabric-ui/FabricQuizDemo"));

// App screens use the responsive app shell. The Fabric UI demo is a
// full bleed design concept, so it sits outside it.
const FramedLayout = () => (
  <MobileFrame>
    <Suspense fallback={<p role="status" className="esc-note">Loading…</p>}>
      <Outlet />
    </Suspense>
  </MobileFrame>
);

// The party's big screen is for a TV across the room, so it fills the
// window instead of sitting in the app shell (#84). It keeps the theme
// switch, so the host can put the TV in Sparkle too.
const TvLayout = ({ children }: { children: ReactNode }) => (
  <TvScreen className="esc-app">
    <Stage />
    <TvScroll>
      <TvBar><span className="encore-logo">ESCParty</span><ThemeSwitch /></TvBar>
      <Suspense fallback={<p className="esc-note" role="status">Loading…</p>}>{children}</Suspense>
    </TvScroll>
  </TvScreen>
);

// The stage stays put behind the content, which scrolls over it.
const TvScreen = styled.div`
  position: fixed;
  inset: 0;
  overflow: hidden;
  background: var(--esc-screen);
`;

const TvScroll = styled.div`
  position: absolute;
  inset: 0;
  z-index: 1;
  overflow-y: auto;
  padding: var(--esc-space-6) var(--esc-space-4);

  & > * {
    max-width: 75rem;
    margin: 0 auto;
  }
`;

const TvBar = styled.div`
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding-bottom: var(--esc-space-6);
`;

const FabricLoading = styled.div`
  display: flex;
  align-items: center;
  justify-content: center;
  min-height: 100vh;
  background: var(--esc-backdrop);
  color: var(--esc-title);
  font-family: var(--esc-font-body);
`;

const App = () => {
  return (
    <DesignThemeProvider>
      <Router>
        <Routes>
          <Route
            path="/fabric-ui"
            element={
              <Suspense fallback={<FabricLoading>Loading Fabric UI...</FabricLoading>}>
                <FabricQuizDemo />
              </Suspense>
            }
          />
          <Route path="/party/:code/screen" element={<TvLayout><PartyScreen /></TvLayout>} />
          <Route path="/n/:code/screen" element={<TvLayout><NightScreen /></TvLayout>} />
          <Route element={<FramedLayout />}>
            <Route path="/" element={<Home />} />
            <Route path="/entries" element={<ContestEntries />} />
            <Route path="/host" element={<HostParty />} />
            <Route path="/join" element={<JoinParty />} />
            <Route path="/join/:code" element={<JoinParty />} />
            <Route path="/select-difficulty" element={<SelectDifficulty />} />
            <Route path="/quizzes" element={<QuizLibrary />} />
            <Route path="/quizzes/new" element={<QuizBuilder />} />
            <Route path="/quizzes/edit/:quizId" element={<QuizBuilder />} />
            <Route path="/quiz" element={<UnderDevelopment />} />
            <Route path="/quiz/:difficulty" element={<Quiz />} />
            <Route path="/results" element={<QuizResults />} />
            <Route path="/scoreboard" element={<Scoreboard />} />
            <Route path="/multiplayer" element={<MultiplayerLobby />} />
            <Route path="/lobby" element={<Lobby />} />
            <Route path="/mid-quiz-scoreboard" element={<MidQuizScoreboard />} />
            <Route path="/host-observer" element={<HostObserverView />} />
            <Route path="/party" element={<PartyHome />} />
            <Route path="/party/new" element={<PartySetup />} />
            <Route path="/party/:code" element={<PartyRoom />} />
            <Route path="/party/:code/awards" element={<PartyAwards />} />
            <Route path="/n/new" element={<NightSetup />} />
            <Route path="/n/:code" element={<NightHome />} />
          </Route>
        </Routes>
      </Router>
    </DesignThemeProvider>
  );
};

export default App;
