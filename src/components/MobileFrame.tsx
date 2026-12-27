import { useCallback, useLayoutEffect, useMemo, useRef, useState, type ReactNode } from "react";
import { Link, NavLink, useLocation, useNavigate } from "react-router-dom";
import { CircleHelp, Disc3, House, Library, Trophy, X, QrCode, MicVocal, Star } from "lucide-react";
import { Stage, ThemeSwitch } from "../design";
import { ConfirmLeave } from "./ConfirmLeave";
import { LeaveGuardContext, type LeaveGuard } from "../hooks/useLeaveGuard";

const sections = [
  { to: "/", label: "Home", icon: House },
  { to: "/quizzes", label: "Quizzes", icon: Library },
  { to: "/entries", label: "Entries", icon: Disc3 },
  { to: "/scoreboard", label: "Scores", icon: Trophy },
];

function Help() {
  const panel = useRef<HTMLDialogElement>(null);
  return (
    <>
      <button className="encore-icon" type="button" aria-label="How to play" aria-haspopup="dialog"
        onClick={() => panel.current?.showModal()}>
        <CircleHelp size={21} />
      </button>
      <dialog className="encore-help" ref={panel} aria-labelledby="help-title">
        <div className="encore-line">
          <h2 className="esc-title" id="help-title">How to play</h2>
          <button type="button" className="encore-icon" aria-label="Close" onClick={() => panel.current?.close()}><X /></button>
        </div>
        <div><MicVocal /><p><strong>Host a party</strong>Choose a live quiz, a group scoreboard or a party night to run both with one code.</p></div>
        <div><QrCode /><p><strong>Join on your phone</strong>Enter the host’s four letters or scan their QR code. Each player needs their own device.</p></div>
        <div><Star /><p><strong>Play on your own</strong>Try a timed quiz or rate the songs in Entries. Your solo scores and personal song rankings stay on this device.</p></div>
      </dialog>
    </>
  );
}

/** Browse pages share destinations. In a room or editor the brand is the
 * sole exit in the header, so the active page always owns its cleanup. */
export default function MobileFrame({ children }: { children: ReactNode }) {
  const { pathname } = useLocation();
  const navigate = useNavigate();
  const [guard, setGuardState] = useState<LeaveGuard | null>(null);
  const setGuard = useCallback((update: (current: LeaveGuard | null) => LeaveGuard | null) => setGuardState(update), []);
  const guardState = useMemo(() => ({ guard, setGuard }), [guard, setGuard]);
  const [asking, setAsking] = useState(false);
  const brandRef = useRef<HTMLAnchorElement>(null);
  const scroll = useRef<HTMLDivElement>(null);
  const [askedAt, setAskedAt] = useState(pathname);
  if (askedAt !== pathname) {
    setAskedAt(pathname);
    setAsking(false);
  }
  useLayoutEffect(() => {
    if (scroll.current) scroll.current.scrollTop = 0;
  }, [pathname]);

  const browse = !guard && (sections.some(item => item.to === pathname)
    || ["/host", "/join", "/select-difficulty", "/party"].includes(pathname));
  const wide = ["/", "/quizzes", "/entries", "/host", "/select-difficulty"].includes(pathname);

  return (
    <LeaveGuardContext.Provider value={guardState}>
      <div className="esc-app encore" data-browse={browse} data-view={pathname.split("/")[1] || "home"}>
        <Stage />
        <header className="encore-bar">
          <div className="encore-bar-inner">
            <Link ref={brandRef} to="/" className="encore-logo" onClick={event => {
              if (guard) { event.preventDefault(); setAsking(true); }
            }}>
              <span aria-hidden="true" className="encore-wave">{[12, 21, 26, 22, 27, 21, 12].map((h,i) =>
                <i key={i} style={{ height: h }} />)}</span>ESCParty
            </Link>
            {browse && <nav aria-label="Main" className="encore-nav">
              {sections.map(({ to, label, icon: Icon }) => (
                <NavLink key={to} to={to} end><Icon size={19} aria-hidden="true" />{label}</NavLink>
              ))}
            </nav>}
            <div className="encore-tools">
              <ThemeSwitch />
              <Help />
            </div>
          </div>
        </header>
        <div className="encore-scroll" ref={scroll}>
          <div className="esc-content" data-wide={wide}>
            {asking && guard && (
              <ConfirmLeave
                className="encore-guard"
                prompt={guard.message}
                stayLabel="Stay here"
                leaveLabel="Go to ESCParty"
                onStay={() => { setAsking(false); brandRef.current?.focus(); }}
                onLeave={() => { setAsking(false); if (guard) guard.onLeave(); else navigate("/"); }}
              />
            )}
            {children}
          </div>
        </div>
      </div>
    </LeaveGuardContext.Provider>
  );
}
