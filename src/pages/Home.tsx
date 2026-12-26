import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { CalmPage } from "../components/CalmPage";
import { ChoiceCard, ChoiceGrid, Control, Ground, Pane } from "../design";
import { lastNightCode } from "../utils/nightSession";

/** Landing: party actions first, then independent solo activities. */
const Home = () => {
  const navigate = useNavigate();
  const [night] = useState(lastNightCode);

  return (
    <CalmPage
      className="calm-hero"
      title="Welcome to ESCParty"
      subtitle="Quizzes and a shared scoreboard for your Eurovision night."
      actions={(
        <>
          <Ground>
            <Pane role="group" aria-label="Where to start">
              <Control elevation="high" onClick={() => navigate("/host")}>Host a party</Control>
              <Control onClick={() => navigate("/join")}>Join a party</Control>
              {night && <Control onClick={() => navigate(`/n/${night}`)}>Back to your party night</Control>}
            </Pane>
          </Ground>
          <h2 className="esc-section">On your own</h2>
          <Ground>
            <ChoiceGrid role="group" aria-label="Solo activities">
              <ChoiceCard title="Play a quiz solo" aria-label="Play a quiz solo" sub="Test your Eurovision knowledge" onClick={() => navigate("/select-difficulty")} />
              <ChoiceCard title="Explore contest entries" aria-label="Explore contest entries" sub="Rate songs and rank your favourites" onClick={() => navigate("/entries")} />
            </ChoiceGrid>
          </Ground>
        </>
      )}
    />
  );
};

export default Home;
