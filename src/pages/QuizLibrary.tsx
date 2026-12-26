import { Plus, Play, Users, Pencil, X } from "lucide-react";
import { useId, useRef, useState } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import { CalmLink, CalmNote, CalmPage } from "../components/CalmPage";
import { Control, Field, Ground, Pane } from "../design";
import { QuizCardGrid } from "../components/QuizCard";
import { quizCardsFor, quizMinutes, templateKey } from "../utils/quizCatalog";
import { customQuizId, forgetMyQuiz, isCustomQuizKey, listMyQuizzes, type MyQuiz } from "../utils/customQuizzes";
import { COUNTRY_TOPICS, countryTemplate, type TopicLevel, type TopicScope } from "../data/countryTopics";
import { focusSoon } from "../utils/focusSoon";

/**
 * Every quiz this device can play (#72, #76): the quizzes you saved, then
 * the premade ones. Pick one, then play it solo, host a room with it, or
 * take it into the builder. A labelled choice list on the design system's
 * surface (#177): the quizzes are a radio group (arrow keys move the pick),
 * and the moves for the picked one sit in their own pane.
 */
const QuizLibrary = () => {
    const navigate = useNavigate();
    const location = useLocation();
    const [myQuizzes, setMyQuizzes] = useState(listMyQuizzes);
    const [search, setSearch] = useState("");
    const [level, setLevel] = useState("all");
    const [country, setCountry] = useState("all");
    const [scope, setScope] = useState<TopicScope>("all");
    // A quiz just saved in the builder comes back picked. It also comes
    // with the router state, so it's listed even if this browser couldn't
    // store the list (private mode, full storage).
    const returned = location.state as { picked?: string; saved?: MyQuiz } | null;
    const [picked, setPicked] = useState<string | null>(() => returned?.picked ?? null);
    // Removing a quiz from the device asks first.
    const [confirming, setConfirming] = useState(false);
    const listRef = useRef<HTMLDivElement>(null);
    const removeRef = useRef<HTMLButtonElement>(null);
    const keepRef = useRef<HTMLButtonElement>(null);
    const confirmId = useId();
    const justSaved = returned?.saved && !myQuizzes.some(quiz => quiz.id === returned.saved?.id)
        ? [{ ...returned.saved, savedAt: 0 }]
        : [];

    const choices = quizCardsFor([...justSaved, ...myQuizzes]);
    const filteredRound = country !== "all" || scope !== "all";
    const topic = filteredRound && level !== "custom" ? countryTemplate(country, level as TopicLevel, scope) : undefined;
    const pool = !filteredRound ? choices : topic ? [{
        key: templateKey(topic), title: topic.title, level: topic.level, questionCount: topic.questionIds.length,
        minutes: quizMinutes(topic.questionIds.length, topic.breakEvery), description: topic.tagline,
    }] : [];
    const visible = pool.filter(quiz =>
        (filteredRound || level === "all" || (quiz.level ?? "custom") === level) &&
        `${quiz.title} ${quiz.description}`.toLocaleLowerCase().includes(search.trim().toLocaleLowerCase()));
    const choice = visible.find(option => option.key === picked) ?? null;
    const mine = choice !== null && isCustomQuizKey(choice.key);

    // A personal quiz has no country/scope metadata. The last filter a
    // person picks wins, without silently hiding all their saved quizzes.
    const chooseLevel = (value: string) => {
        setLevel(value);
        if (value === "custom") {
            setCountry("all");
            setScope("all");
        }
        setConfirming(false);
    };

    const chooseTopic = (kind: "country" | "scope", value: string) => {
        if (kind === "country") setCountry(value);
        else setScope(value as TopicScope);
        if (level === "custom" && value !== "all") setLevel("all");
        setConfirming(false);
    };

    const pick = (key: string) => {
        setPicked(key);
        setConfirming(false);
    };

    const askToForget = () => {
        setConfirming(true);
        // Land on the safe answer, which is where the move was.
        focusSoon(() => keepRef.current);
    };

    const keep = () => {
        setConfirming(false);
        focusSoon(() => removeRef.current);
    };

    const forget = (key: string) => {
        forgetMyQuiz(customQuizId(key));
        setMyQuizzes(listMyQuizzes());
        setPicked(null);
        setConfirming(false);
        // Drop the just-saved copy the router state still carries.
        if (location.state) navigate(location.pathname, { replace: true, state: null });
        // The moves pane is gone: back to the list's tab stop, which with
        // nothing picked is the first quiz.
        focusSoon(() => listRef.current?.querySelector<HTMLElement>('[role="radio"][tabindex="0"]'));
    };

    return (
        <CalmPage
            className="quiz-library" title="Quiz library"
            subtitle="Pick a quiz, then play it yourself or host it for the room."
            footer={<CalmLink onClick={() => navigate("/")}>Back to ESCParty</CalmLink>}
        >
            <Ground className="build-action">
                <Pane>
                    <Control elevation="high" onClick={() => navigate("/quizzes/new")}><Plus aria-hidden="true" size={19} />Build your own quiz</Control>
                </Pane>
            </Ground>

            <Ground>
                <Pane className="esc-filter-card library-filter">
                    <label className="calm-label" htmlFor="quiz-search">Find a quiz</label>
                    <Field id="quiz-search" type="search" value={search} placeholder="Title or topic" onChange={event => { setSearch(event.target.value); setConfirming(false); }} />
                    <label className="calm-label" htmlFor="quiz-level">Difficulty</label>
                    <Field as="select" id="quiz-level" value={level} onChange={event => chooseLevel(event.target.value)}>
                        <option value="all">Any difficulty</option>
                        <option value="easy">Easy</option>
                        <option value="medium">Medium</option>
                        <option value="hard">Hard</option>
                        <option value="custom">Your quizzes</option>
                    </Field>
                    <label className="calm-label" htmlFor="quiz-country">Country</label>
                    <Field as="select" id="quiz-country" value={country} onChange={event => chooseTopic("country", event.target.value)}>
                        <option value="all">All countries</option>
                        {COUNTRY_TOPICS.map(topic => <option key={topic.id} value={topic.id}>{topic.name}</option>)}
                    </Field>
                    <label className="calm-label" htmlFor="quiz-scope">Question scope</label>
                    <Field as="select" id="quiz-scope" value={scope} onChange={event => chooseTopic("scope", event.target.value)}>
                        <option value="all">All questions</option>
                        <option value="esc">Eurovision only</option>
                        <option value="local">National selection only</option>
                    </Field>
                </Pane>
            </Ground>
            {visible.length > 0
                ? <QuizCardGrid ref={listRef} label="Quizzes" quizzes={visible} picked={choice?.key ?? null} onPick={pick} />
                : <CalmNote>No quizzes match your filters.</CalmNote>}

            {choice ? (
                <Ground className="quiz-dock">
                    <Pane className="is-card" role="group" aria-label={`What to do with ${choice.title}`}>
                        <Control elevation="high" aria-label={`Play ${choice.title} solo`} onClick={() => navigate(`/quiz/${choice.key}`, { state: { multiplayer: false } })}>
                            <Play aria-hidden="true" size={17} /> Play solo
                        </Control>
                        <Control aria-label={`Host ${choice.title} for a room`} onClick={() => navigate("/multiplayer", { state: { quizKey: choice.key } })}>
                            <Users aria-hidden="true" size={18} /> Host a room
                        </Control>
                        {mine ? (
                            <Control onClick={() => navigate(`/quizzes/edit/${customQuizId(choice.key)}`)}>
                                Edit {choice.title}
                            </Control>
                        ) : (
                            <Control onClick={() => navigate("/quizzes/new", { state: { fromKey: choice.key } })}>
                                <Pencil aria-hidden="true" size={16}/> Make my own version
                            </Control>
                        )}
                        {!confirming && <Control className="dismiss-choice" aria-label="Clear quiz selection" onClick={() => { setPicked(null); focusSoon(() => listRef.current?.querySelector<HTMLElement>('[role="radio"][tabindex="0"]')); }}><X size={18} /></Control>}
                        {mine && !confirming && (
                            <Control ref={removeRef} onClick={askToForget}>Remove from this device</Control>
                        )}
                        {mine && confirming && (
                            <>
                                <p className="calm-sub" id={confirmId}>
                                    Take {choice.title} off this device's list? The quiz itself isn't deleted, but you won't find it here again.
                                </p>
                                <Control aria-describedby={confirmId} onClick={() => forget(choice.key)}>Yes, remove it</Control>
                                <Control ref={keepRef} onClick={keep}>Keep it</Control>
                            </>
                        )}
                    </Pane>
                </Ground>
            ) : visible.length > 0 ? (
                <CalmNote>Pick a quiz above to play or host it.</CalmNote>
            ) : null}
            {myQuizzes.length > 0 && (
                <CalmNote>Your quizzes are listed on this device only. Anyone with a room code can play them.</CalmNote>
            )}
        </CalmPage>
    );
};

export default QuizLibrary;
