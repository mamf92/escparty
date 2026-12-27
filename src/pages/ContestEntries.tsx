import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { CONTESTS_2027, type Contest } from "../data/contests2027";
import { fetchContest } from "../utils/partyFirestore";
import { readContestRatings, saveContestRatings, visibleEntries, type ContestRatings } from "../utils/contestRatings";
import { CalmLink, CalmNote, CalmPage } from "../components/CalmPage";
import { Control, Field, Ground, Pane, Row, Stepper } from "../design";

const ContestEntries = () => {
    const navigate = useNavigate();
    const [showId, setShowId] = useState(CONTESTS_2027[0].id);
    const [published, setPublished] = useState<Contest | null>(null);
    const [query, setQuery] = useState("");
    const [order, setOrder] = useState<"show" | "rating">("show");
    const [ratings, setRatings] = useState(readContestRatings);
    const [saved, setSaved] = useState(true);
    const [refresh, setRefresh] = useState(0);
    const fallback = CONTESTS_2027.find(show => show.id === showId)!;
    const lineup = published?.id === showId ? published : fallback;
    const provisional = lineup === fallback;
    const entries = visibleEntries(lineup.acts, ratings, query, order);
    const rated = lineup.acts.filter(act => ratings[act.id] !== undefined).length;

    useEffect(() => {
        let active = true;
        void fetchContest(showId).then(contest => {
            if (active) setPublished(contest ?? null);
        }).catch(() => {
            if (active) setPublished(null);
        });
        return () => { active = false; };
    }, [showId, refresh]);

    const rate = (id: string, value?: number) => {
        const next: ContestRatings = { ...ratings };
        if (value === undefined) delete next[id];
        else next[id] = value;
        setRatings(next);
        setSaved(saveContestRatings(next));
    };

    return (
        <CalmPage
            className="calm-entries"
            title="Contest entries"
            subtitle="Your personal 2027 song ranking. Ratings stay on this device."
            footer={<CalmLink onClick={() => navigate("/")}>Back to ESCParty</CalmLink>}
        >
            <Ground>
                <Pane className="esc-filter-card entries-filter">
                    <label className="calm-label" htmlFor="contest-show">Show</label>
                    <Field as="select" id="contest-show" value={showId} onChange={event => {
                        setPublished(null);
                        setShowId(event.target.value);
                    }}>
                        {CONTESTS_2027.map(show => <option key={show.id} value={show.id}>{show.title}</option>)}
                    </Field>
                    <label className="calm-label" htmlFor="contest-search">Find an entry</label>
                    <Field id="contest-search" type="search" value={query} placeholder="Country, artist or song" onChange={event => setQuery(event.target.value)} />
                </Pane>
            </Ground>
            <div className="calm-row">
                {provisional
                    ? <span className="calm-sub">Provisional example lineup — not confirmed.</span>
                    : <span className="calm-sub">Published lineup</span>}
                <CalmLink onClick={() => setRefresh(value => value + 1)}>Refresh lineup</CalmLink>
            </div>
            <Ground>
                <Pane layout="split" role="group" aria-label="Sort entries">
                    <Control chosen={order === "show"} onClick={() => setOrder("show")}>Running order</Control>
                    <Control chosen={order === "rating"} onClick={() => setOrder("rating")}>My ranking</Control>
                </Pane>
            </Ground>
            <h2 className="esc-section">{lineup.title}</h2>
            <progress className="round-progress" aria-label="Rating progress" max={lineup.acts.length || 1} value={rated} />
            <CalmNote role="status">{rated} of {lineup.acts.length} rated · {entries.length} shown · 1–12 points</CalmNote>
            {!saved && <CalmNote role="alert">Your device couldn't save the ratings. They're available until you leave this page.</CalmNote>}
            {entries.length === 0 ? <CalmNote>No entries match your search.</CalmNote> : (
                <Ground>
                    <Pane as="ol" className="entry-list" aria-label="Contest entries">
                        {entries.map(act => (
                            <Row as="li" key={act.id}>
                                <span className="act-details">
                                    <span className="calm-row">
                                        <strong>{act.flag} {act.country}</strong>
                                        <span className="calm-sub">{order === "show" ? lineup.acts.indexOf(act) + 1 : ratings[act.id] === undefined ? "Unrated" : `${ratings[act.id]} pts`}</span>
                                    </span>
                                    <span className="calm-sub">{act.artist === "To be announced" && act.song === "To be announced" ? "Artist and song to be announced" : `${act.artist} · ${act.song}`}</span>
                                </span>
                                <Stepper label={`Rating for ${act.country}`} value={ratings[act.id]} max={12} onChange={value => rate(act.id, value)} />
                                {ratings[act.id] !== undefined && <CalmLink aria-label={`Clear rating for ${act.country}`} onClick={() => rate(act.id)}>Clear rating</CalmLink>}
                            </Row>
                        ))}
                    </Pane>
                </Ground>
            )}
        </CalmPage>
    );
};

export default ContestEntries;
