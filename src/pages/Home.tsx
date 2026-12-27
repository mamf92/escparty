import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { ArrowRight, ArrowUpRight, CirclePlay, DoorOpen, PartyPopper, QrCode, Radio, Snowflake, Trophy, Zap } from "lucide-react";
import { EncoreArt, StarFilter } from "../design/StarFilter";
import { Control, Ground, Pane } from "../design";
import { lastNightCode } from "../utils/nightSession";
import { QUIZ_TEMPLATES } from "../data/quizTemplates";
import { DIFFICULTY_LABELS } from "../utils/quizModel";

const activities = [
  { title: "Solo quiz", label: "Play a quiz solo", detail: "Test your knowledge", image: "phones", path: "/select-difficulty" },
  { title: "Contest entries", label: "Explore contest entries", detail: "Rate the songs", image: "record", path: "/entries" },
  { title: "Quiz builder", label: "Build your own quiz", detail: "Create a new round", image: "star", path: "/quizzes/new" },
] as const;

const features = [
  { key: "t-quick-fire", icon: Zap },
  { key: "t-nordic-nights", icon: Snowflake },
  { key: "t-winners-circle", icon: Trophy },
];

export default function Home() {
  const navigate = useNavigate();
  const [night] = useState(lastNightCode);

  return (
    <main className="calm-page home">
      <section className="home-stage" aria-labelledby="stage-title">
        <div className="home-art-layer">
          <img className="home-art" fetchPriority="high" src="/art/stage.webp" alt="" />
          <StarFilter art="heart" />
        </div>
        <div className="home-copy">
          <div className="home-season"><Radio size={18} aria-hidden="true" /> Eurovision 2027</div>
          <h1 id="stage-title">Party night</h1>
          <p>Play live quizzes, score the songs and crown your winner.</p>
          <Ground>
            <Pane role="group" aria-label="Where to start">
              <Control elevation="high" onClick={() => navigate("/host")}><PartyPopper size={19} aria-hidden="true" />Host a party</Control>
              <Control onClick={() => navigate("/join")}><QrCode size={19} aria-hidden="true" />Join a party</Control>
            </Pane>
          </Ground>
        </div>
      </section>
      {night && <Control className="home-resume" onClick={() => navigate(`/n/${night}`)}><DoorOpen aria-hidden="true" />Back to your party night <ArrowRight aria-hidden="true" /></Control>}
      <section aria-labelledby="explore-title">
        <h2 id="explore-title">Explore</h2>
        <div className="home-grid">
          {activities.map(item => (
            <button type="button" className="activity" key={item.path} onClick={() => navigate(item.path)} aria-label={item.label}>
              <span className="activity-title">{item.title}</span>
              <span className="activity-sub">{item.detail}</span>
              <EncoreArt art={item.image} />
              <span className="activity-go"><ArrowUpRight size={19} aria-hidden="true" /></span>
            </button>
          ))}
        </div>
      </section>
      <section aria-labelledby="featured-title">
        <div className="encore-line">
          <h2 id="featured-title">Featured quizzes</h2>
          <button type="button" className="encore-more" onClick={() => navigate("/quizzes")}>View all <ArrowRight size={16} aria-hidden="true" /></button>
        </div>
        <div className="home-grid featured">
          {features.map(({ key, icon: Icon }) => {
            const quiz = QUIZ_TEMPLATES.find(option => `t-${option.id}` === key);
            return quiz && (
              <button type="button" key={key} className="feature" onClick={() => navigate(`/quiz/${key}`, { state: { multiplayer: false } })}
                aria-label={`Play ${quiz.title} solo, ${quiz.questionIds.length} questions, ${DIFFICULTY_LABELS[quiz.level]}`}>
                <span className="feature-icon"><Icon size={24} /></span>
                <span><strong>{quiz.title}</strong><small>{DIFFICULTY_LABELS[quiz.level]} · {quiz.questionIds.length} questions</small></span>
                <CirclePlay size={22} />
              </button>
            );
          })}
        </div>
      </section>
    </main>
  );
}
