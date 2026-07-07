import React, { useState } from "react";
import {
  Clock, Sparkles, MapPin, Users, Check, ArrowRight,
  RefreshCw, ShieldCheck, Share2, BellRing, Coffee, Mountain,
  Utensils, Music, Palette, Waves, X,
} from "lucide-react";

/* ---------------------------------------------------------
   Design tokens
   bg:    #FBF7F2  ink: #241B2F  plum: #5B3A78
   coral: #E8674A  mist: #EDE6F5
--------------------------------------------------------- */

const INTEREST_ICONS = {
  "Cafe hopping": Coffee,
  "Trekking": Mountain,
  "Foodie": Utensils,
  "Live music": Music,
  "Art & museums": Palette,
  "Beach days": Waves,
};

const PROFILE_A = { name: "Aditi", interests: ["Cafe hopping", "Trekking", "Live music"] };
const PROFILE_B = { name: "Rohan", interests: ["Cafe hopping", "Art & museums", "Trekking"] };

const DAYS = [
  { id: "mon", label: "Monday" },
  { id: "tue", label: "Tuesday" },
  { id: "wed", label: "Wednesday" },
  { id: "thu", label: "Thursday" },
  { id: "fri", label: "Friday" },
  { id: "sat", label: "Saturday" },
  { id: "sun", label: "Sunday" },
];
const dayLabel = (id) => DAYS.find((d) => d.id === id)?.label || id;

const AREAS = ["Koramangala", "Indiranagar", "HSR Layout", "Whitefield"];
const AREA_COORDS = {
  "Koramangala": { lat: 12.9352, lng: 77.6245 },
  "Indiranagar": { lat: 12.9784, lng: 77.6408 },
  "HSR Layout": { lat: 12.9121, lng: 77.6446 },
  "Whitefield": { lat: 12.9698, lng: 77.7500 },
};
function haversineKm(a, b) {
  const R = 6371;
  const dLat = ((b.lat - a.lat) * Math.PI) / 180;
  const dLng = ((b.lng - a.lng) * Math.PI) / 180;
  const s =
    Math.sin(dLat / 2) ** 2 +
    Math.cos((a.lat * Math.PI) / 180) * Math.cos((b.lat * Math.PI) / 180) * Math.sin(dLng / 2) ** 2;
  return Math.round(2 * R * Math.asin(Math.sqrt(s)) * 10) / 10;
}

const BUDGETS = [
  { id: "low", label: "₹", sub: "Keep it light" },
  { id: "mid", label: "₹₹", sub: "Comfortable" },
  { id: "high", label: "₹₹₹", sub: "Treat ourselves" },
];

const IDEA_POOL = [
  { id: "i1", tag: "Cafe hopping", name: "Third Wave Coffee Roasters", type: "Café", area: "Koramangala", price: "₹", rating: 4.5, blurb: "Cold brew flights and a quiet upstairs deck." },
  { id: "i4", tag: "Cafe hopping", name: "Dyu Art Café", type: "Café", area: "Indiranagar", price: "₹₹", rating: 4.4, blurb: "Garden seating, board games on request." },
  { id: "i9", tag: "Cafe hopping", name: "Hatti Kaapi", type: "Café", area: "HSR Layout", price: "₹", rating: 4.3, blurb: "No-frills filter coffee, always packed for a reason." },
  { id: "i2", tag: "Trekking", name: "Nandi Hills Sunrise Trail", type: "Trek", area: "40 min out", price: "₹", rating: 4.7, blurb: "Easy 2hr trail, best started before 6am." },
  { id: "i6", tag: "Trekking", name: "Turahalli Forest Trail", type: "Trek", area: "JP Nagar", price: "₹", rating: 4.4, blurb: "Shaded, easy loop — good for a lazy Sunday." },
  { id: "i3", tag: "Art & museums", name: "Museum of Art & Photography", type: "Gallery", area: "Sampangi Rama Nagar", price: "₹₹", rating: 4.6, blurb: "Rotating exhibits, café on the ground floor." },
  { id: "i7", tag: "Art & museums", name: "Rangoli Metro Art Center", type: "Gallery", area: "MG Road", price: "₹", rating: 4.2, blurb: "Small, free, right above the metro station." },
  { id: "i5", tag: "Live music", name: "Fandom Bar & Kitchen", type: "Live Music", area: "Indiranagar", price: "₹₹", rating: 4.3, blurb: "Indie sets on weekends, open mic Thursdays." },
  { id: "i8", tag: "Live music", name: "The Humming Tree", type: "Live Music", area: "Indiranagar", price: "₹₹", rating: 4.5, blurb: "Bangalore's original indie gig venue." },
];

const STEPS = ["availability", "interests", "location", "ideas", "confirm", "done"];
const STEP_LABELS = {
  availability: "Day", interests: "What you like", location: "Where & how much",
  ideas: "Date ideas", confirm: "Confirm", done: "Saved",
};

function overlapArr(a, b) { return a.filter((x) => b.includes(x)); }
function resolveSwap(pick, decision) {
  if (!pick.A || !pick.B) return null;
  if (pick.A === pick.B) return { value: pick.A, source: "match" };
  if (decision.A === "yes") return { value: pick.B, source: "accept" };
  if (decision.B === "yes") return { value: pick.A, source: "accept" };
  return null;
}
const bothDeclined = (d) => d.A === "no" && d.B === "no";
const bothDeclinedDays = (d) => d.A === "none" && d.B === "none";
const bothSubmitted = (s) => s.A && s.B;

function resolveGeneric({ pick, decision, backup, decision2, override, overrideValue }) {
  if (override) return { value: overrideValue, source: "override" };
  const r1 = resolveSwap(pick, decision);
  if (r1) return r1;
  if (bothDeclined(decision) && bothSubmitted(backup)) {
    if (backup.A === backup.B) return { value: backup.A, source: "backup-match" };
    const r2 = resolveSwap(backup, decision2);
    if (r2) return r2;
  }
  return null;
}

function resolveDayFlow({ avail, reviewDecision, round2Pick, skipped }) {
  if (bothSubmitted(avail)) {
    const exact = overlapArr(avail.A, avail.B);
    if (exact.length) return { value: exact[0], source: "overlap" };
  }
  if (reviewDecision.A && reviewDecision.A !== "none") return { value: reviewDecision.A, source: "accept" };
  if (reviewDecision.B && reviewDecision.B !== "none") return { value: reviewDecision.B, source: "accept" };
  if (bothDeclinedDays(reviewDecision) && bothSubmitted(round2Pick)) {
    const exact2 = overlapArr(round2Pick.A, round2Pick.B);
    if (exact2.length) return { value: exact2[0], source: "overlap2" };
  }
  if (skipped) return { value: null, source: "skipped" };
  return null;
}

export default function HingedPrototype() {
  const [stepIdx, setStepIdx] = useState(0);
  const [viewer, setViewer] = useState("A");
  const step = STEPS[stepIdx];
  const otherOf = (u) => (u === "A" ? "B" : "A");

  const [avail, setAvail] = useState({ A: null, B: null });
  const [reviewDecision, setReviewDecision] = useState({ A: null, B: null }); // dayId | 'none' | null
  const [round2Pick, setRound2Pick] = useState({ A: null, B: null }); // arrays from remaining pool
  const [daySkipped, setDaySkipped] = useState(false);

  const [interestPick, setInterestPick] = useState({ A: null, B: null });
  const [interestDecision, setInterestDecision] = useState({ A: null, B: null });
  const [interestBackup, setInterestBackup] = useState({ A: null, B: null });
  const [interestDecision2, setInterestDecision2] = useState({ A: null, B: null });
  const [interestOverride, setInterestOverride] = useState(false);

  const [areaPick, setAreaPick] = useState({ A: null, B: null });
  const [budgetPick, setBudgetPick] = useState({ A: null, B: null });
  const [areaDecision, setAreaDecision] = useState({ A: null, B: null });
  const [areaBackup, setAreaBackup] = useState({ A: null, B: null });
  const [areaDecision2, setAreaDecision2] = useState({ A: null, B: null });
  const [locOverride, setLocOverride] = useState(false);

  const [ideaPick, setIdeaPick] = useState({ A: null, B: null });
  const [ideaDecision, setIdeaDecision] = useState({ A: null, B: null });
  const [ideaBackup, setIdeaBackup] = useState({ A: null, B: null });
  const [ideaDecision2, setIdeaDecision2] = useState({ A: null, B: null });
  const [ideaOverride, setIdeaOverride] = useState(false);

  const [shareWithFriend, setShareWithFriend] = useState(false);
  const [checkinReminder, setCheckinReminder] = useState(true);

  function goNext() { setStepIdx((i) => Math.min(i + 1, STEPS.length - 1)); }
  function resetAll() {
    setStepIdx(0); setViewer("A");
    setAvail({ A: null, B: null }); setReviewDecision({ A: null, B: null });
    setRound2Pick({ A: null, B: null }); setDaySkipped(false);
    setInterestPick({ A: null, B: null }); setInterestDecision({ A: null, B: null });
    setInterestBackup({ A: null, B: null }); setInterestDecision2({ A: null, B: null }); setInterestOverride(false);
    setAreaPick({ A: null, B: null }); setBudgetPick({ A: null, B: null });
    setAreaDecision({ A: null, B: null }); setAreaBackup({ A: null, B: null });
    setAreaDecision2({ A: null, B: null }); setLocOverride(false);
    setIdeaPick({ A: null, B: null }); setIdeaDecision({ A: null, B: null });
    setIdeaBackup({ A: null, B: null }); setIdeaDecision2({ A: null, B: null }); setIdeaOverride(false);
    setShareWithFriend(false); setCheckinReminder(true);
  }

  const resolvedDay = resolveDayFlow({ avail, reviewDecision, round2Pick, skipped: daySkipped });
  const resolvedInterest = resolveGeneric({
    pick: interestPick, decision: interestDecision, backup: interestBackup, decision2: interestDecision2,
    override: interestOverride, overrideValue: interestPick.A,
  });
  const resolvedArea = resolveGeneric({
    pick: areaPick, decision: areaDecision, backup: areaBackup, decision2: areaDecision2,
    override: locOverride, overrideValue: areaPick.A,
  });
  const resolvedBudget = budgetPick.A && budgetPick.B
    ? ["low", "mid", "high"][Math.min(["low", "mid", "high"].indexOf(budgetPick.A), ["low", "mid", "high"].indexOf(budgetPick.B))]
    : null;
  const ideaOptions = resolvedInterest
    ? IDEA_POOL.filter((i) => i.tag === resolvedInterest.value)
    : IDEA_POOL.slice(0, 2);
  const resolvedIdea = resolveGeneric({
    pick: ideaPick, decision: ideaDecision, backup: ideaBackup, decision2: ideaDecision2,
    override: ideaOverride, overrideValue: ideaPick.A,
  });

  return (
    <div style={{ fontFamily: "'Inter', -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif", background: "#FBF7F2", color: "#241B2F", minHeight: "100%", padding: "24px 12px", display: "flex", justifyContent: "center" }}>
      <div style={{ width: "100%", maxWidth: 420 }}>
        <TopBar onReset={resetAll} />
        <div style={{ background: "#fff", borderRadius: 28, border: "1px solid #EAE2F5", boxShadow: "0 20px 40px -20px rgba(91,58,120,0.25)", overflow: "hidden", minHeight: 580, display: "flex", flexDirection: "column" }}>
          <PhoneHeader viewer={viewer} setViewer={setViewer} />
          <div style={{ padding: "20px 20px 24px", flex: 1, display: "flex", flexDirection: "column" }}>

            {step === "availability" && (
              <AvailabilityStep
                viewer={viewer} otherName={viewer === "A" ? PROFILE_B.name : PROFILE_A.name}
                avail={avail} onSubmit={(v) => setAvail((s) => ({ ...s, [viewer]: v }))}
                reviewDecision={reviewDecision} onReviewDecision={(v) => setReviewDecision((s) => ({ ...s, [viewer]: v }))}
                round2Pick={round2Pick} onRound2Pick={(v) => setRound2Pick((s) => ({ ...s, [viewer]: v }))}
                skipped={daySkipped} onSkip={() => setDaySkipped(true)}
                resolved={resolvedDay} onSwitch={() => setViewer(otherOf(viewer))} onContinue={goNext}
              />
            )}

            {step === "interests" && (
              <InterestsStep
                viewer={viewer} otherName={viewer === "A" ? PROFILE_B.name : PROFILE_A.name}
                myProfile={viewer === "A" ? PROFILE_A : PROFILE_B}
                pick={interestPick} onPick={(v) => setInterestPick((s) => ({ ...s, [viewer]: v }))}
                decision={interestDecision} onDecision={(v) => setInterestDecision((s) => ({ ...s, [viewer]: v }))}
                backup={interestBackup} onBackup={(v) => setInterestBackup((s) => ({ ...s, [viewer]: v }))}
                decision2={interestDecision2} onDecision2={(v) => setInterestDecision2((s) => ({ ...s, [viewer]: v }))}
                override={interestOverride} onOverride={() => setInterestOverride(true)}
                resolved={resolvedInterest} onSwitch={() => setViewer(otherOf(viewer))} onContinue={goNext}
              />
            )}

            {step === "location" && (
              <LocationStep
                viewer={viewer} otherName={viewer === "A" ? PROFILE_B.name : PROFILE_A.name}
                areaPick={areaPick} onAreaPick={(v) => setAreaPick((s) => ({ ...s, [viewer]: v }))}
                budgetPick={budgetPick} onBudgetPick={(v) => setBudgetPick((s) => ({ ...s, [viewer]: v }))}
                decision={areaDecision} onDecision={(v) => setAreaDecision((s) => ({ ...s, [viewer]: v }))}
                backup={areaBackup} onBackup={(v) => setAreaBackup((s) => ({ ...s, [viewer]: v }))}
                decision2={areaDecision2} onDecision2={(v) => setAreaDecision2((s) => ({ ...s, [viewer]: v }))}
                override={locOverride} onOverride={() => setLocOverride(true)}
                resolvedArea={resolvedArea} resolvedBudget={resolvedBudget}
                onSwitch={() => setViewer(otherOf(viewer))} onContinue={goNext}
              />
            )}

            {step === "ideas" && (
              <IdeasStep
                viewer={viewer} otherName={viewer === "A" ? PROFILE_B.name : PROFILE_A.name}
                options={ideaOptions}
                pick={ideaPick} onPick={(v) => setIdeaPick((s) => ({ ...s, [viewer]: v }))}
                decision={ideaDecision} onDecision={(v) => setIdeaDecision((s) => ({ ...s, [viewer]: v }))}
                backup={ideaBackup} onBackup={(v) => setIdeaBackup((s) => ({ ...s, [viewer]: v }))}
                decision2={ideaDecision2} onDecision2={(v) => setIdeaDecision2((s) => ({ ...s, [viewer]: v }))}
                override={ideaOverride} onOverride={() => setIdeaOverride(true)}
                resolved={resolvedIdea} onSwitch={() => setViewer(otherOf(viewer))} onContinue={goNext}
              />
            )}

            {step === "confirm" && (
              <ConfirmStep
                dayLabelText={resolvedDay ? (resolvedDay.value ? dayLabel(resolvedDay.value) : "To be decided together") : "—"}
                area={resolvedArea?.value} budget={resolvedBudget}
                idea={IDEA_POOL.find((i) => i.id === resolvedIdea?.value)}
                shareWithFriend={shareWithFriend} setShareWithFriend={setShareWithFriend}
                checkinReminder={checkinReminder} setCheckinReminder={setCheckinReminder}
                onConfirm={goNext}
              />
            )}

            {step === "done" && <DoneStep onReset={resetAll} />}
          </div>
        </div>
        <StepRail stepIdx={stepIdx} />
      </div>
    </div>
  );
}

function TopBar({ onReset }) {
  return (
    <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: 14, padding: "0 4px" }}>
      <div style={{ display: "flex", alignItems: "baseline", gap: 8 }}>
        <span style={{ fontFamily: "ui-serif, Georgia, serif", fontSize: 22, fontWeight: 600, letterSpacing: -0.5 }}>HINGED</span>
        <span style={{ fontSize: 12, color: "#8A7A9B" }}>prototype</span>
      </div>
      <button onClick={onReset} style={{ display: "flex", alignItems: "center", gap: 6, background: "transparent", border: "1px solid #E3D9F0", color: "#5B3A78", fontSize: 12, padding: "6px 10px", borderRadius: 999, cursor: "pointer" }}>
        <RefreshCw size={12} /> Restart demo
      </button>
    </div>
  );
}

function PhoneHeader({ viewer, setViewer }) {
  const p = viewer === "A" ? PROFILE_A : PROFILE_B;
  return (
    <div style={{ background: "linear-gradient(135deg, #5B3A78 0%, #3D2857 100%)", color: "#fff", padding: "16px 20px", display: "flex", alignItems: "center", justifyContent: "space-between" }}>
      <div>
        <div style={{ fontSize: 11, opacity: 0.75, textTransform: "uppercase", letterSpacing: 0.6 }}>Simulating device of</div>
        <div style={{ fontSize: 17, fontWeight: 600, marginTop: 2 }}>{p.name}</div>
      </div>
      <div style={{ display: "flex", gap: 6 }}>
        {["A", "B"].map((u) => (
          <button key={u} onClick={() => setViewer(u)} style={{ width: 34, height: 34, borderRadius: "50%", border: viewer === u ? "2px solid #fff" : "1px solid rgba(255,255,255,0.4)", background: viewer === u ? "rgba(255,255,255,0.18)" : "transparent", color: "#fff", fontSize: 13, fontWeight: 600, cursor: "pointer" }} title={`View as ${u === "A" ? PROFILE_A.name : PROFILE_B.name}`}>
            {u === "A" ? PROFILE_A.name[0] : PROFILE_B.name[0]}
          </button>
        ))}
      </div>
    </div>
  );
}

function StepRail({ stepIdx }) {
  return (
    <div style={{ display: "flex", gap: 6, marginTop: 16, padding: "0 4px" }}>
      {STEPS.slice(0, 5).map((s, i) => (
        <div key={s} style={{ flex: 1, textAlign: "center" }}>
          <div style={{ height: 4, borderRadius: 2, background: i <= stepIdx ? "#5B3A78" : "#EAE2F5", marginBottom: 6 }} />
          <div style={{ fontSize: 10, color: i <= stepIdx ? "#5B3A78" : "#B7A9C9" }}>{STEP_LABELS[s]}</div>
        </div>
      ))}
    </div>
  );
}

function WaitingBanner({ waitingOn, onSwitch }) {
  return (
    <div style={{ marginTop: 14, padding: "12px 14px", borderRadius: 14, background: "#FFF6ED", border: "1px solid #F6D9BD", display: "flex", alignItems: "center", gap: 10 }}>
      <BellRing size={16} color="#B5641F" style={{ flexShrink: 0 }} />
      <div style={{ fontSize: 13, color: "#7A4A16", lineHeight: 1.4 }}>Waiting on <strong>{waitingOn}</strong>.</div>
      {onSwitch && <button onClick={onSwitch} style={{ marginLeft: "auto", fontSize: 12, whiteSpace: "nowrap", background: "#241B2F", color: "#fff", border: "none", borderRadius: 999, padding: "6px 10px", cursor: "pointer" }}>Switch view</button>}
    </div>
  );
}

function StatusNudge({ text }) {
  return (
    <div style={{ display: "flex", alignItems: "center", gap: 6, marginBottom: 12, fontSize: 12, color: "#8A7A9B" }}>
      <span style={{ width: 6, height: 6, borderRadius: "50%", background: "#7C8B6F", display: "inline-block" }} />
      {text}
    </div>
  );
}

function PrimaryButton({ children, onClick, disabled, icon: Icon = ArrowRight }) {
  return (
    <button onClick={onClick} disabled={disabled} style={{ width: "100%", padding: "13px 16px", borderRadius: 14, background: disabled ? "#EDE6F5" : "#241B2F", color: disabled ? "#B7A9C9" : "#fff", border: "none", fontSize: 14, fontWeight: 600, display: "flex", alignItems: "center", justifyContent: "center", gap: 8, cursor: disabled ? "not-allowed" : "pointer" }}>
      {children} <Icon size={15} />
    </button>
  );
}

function SectionTitle({ icon: Icon, title, note }) {
  return (
    <div style={{ marginBottom: 16 }}>
      <div style={{ display: "flex", alignItems: "center", gap: 8, marginBottom: 4 }}>
        <Icon size={16} color="#5B3A78" />
        <span style={{ fontFamily: "ui-serif, Georgia, serif", fontSize: 18, fontWeight: 600 }}>{title}</span>
      </div>
      {note && <div style={{ fontSize: 12.5, color: "#8A7A9B" }}>{note}</div>}
    </div>
  );
}

function Chips({ options, selected, onToggle, multi = true }) {
  return (
    <div style={{ display: "flex", flexWrap: "wrap", gap: 8, marginBottom: 18 }}>
      {options.map((opt) => {
        const id = typeof opt === "string" ? opt : opt.id;
        const label = typeof opt === "string" ? opt : opt.label;
        const active = multi ? selected.includes(id) : selected === id;
        return (
          <button key={id} onClick={() => onToggle(id)} style={{ padding: "9px 14px", borderRadius: 999, fontSize: 13, fontWeight: 500, border: active ? "1px solid #241B2F" : "1px solid #E3D9F0", background: active ? "#241B2F" : "#fff", color: active ? "#fff" : "#5B3A78", cursor: "pointer" }}>
            {label}
          </button>
        );
      })}
    </div>
  );
}

function CrossProposeCard({ viewer, otherName, myValue, otherValue, renderLabel, decision, onDecision, extraInfo }) {
  const myDecision = decision[viewer];
  const otherDecision = decision[viewer === "A" ? "B" : "A"];
  if (myDecision === "yes" || otherDecision === "yes") {
    const finalVal = myDecision === "yes" ? otherValue : myValue;
    return (
      <div style={{ padding: 14, borderRadius: 14, background: "#EAF3E7", border: "1px solid #CFE0C6", marginBottom: 14 }}>
        <div style={{ fontSize: 13, color: "#3F5B33", fontWeight: 600 }}>Agreed on {renderLabel(finalVal)}</div>
      </div>
    );
  }
  if (myDecision) {
    return <WaitingBanner waitingOn={otherName} onSwitch={null} />;
  }
  return (
    <div>
      <div style={{ borderRadius: 14, border: "1px solid #EAE2F5", padding: 12, marginBottom: 10, background: "#F8F3FC" }}>
        <div style={{ fontSize: 11, color: "#8A7A9B", marginBottom: 2 }}>Your pick</div>
        <div style={{ fontSize: 13.5, fontWeight: 600 }}>{renderLabel(myValue)}</div>
      </div>
      <div style={{ borderRadius: 14, border: "1px solid #F6D9BD", padding: 12, marginBottom: 12, background: "#FFF6ED" }}>
        <div style={{ fontSize: 11, color: "#7A4A16", marginBottom: 2 }}>{otherName} wants</div>
        <div style={{ fontSize: 13.5, fontWeight: 600, marginBottom: extraInfo ? 4 : 0 }}>{renderLabel(otherValue)}</div>
        {extraInfo && <div style={{ fontSize: 11, color: "#7A4A16" }}>{extraInfo}</div>}
      </div>
      <div style={{ display: "flex", gap: 8 }}>
        <button onClick={() => onDecision("no")} style={{ flex: 1, padding: "12px", borderRadius: 12, border: "1px solid #E3D9F0", background: "#fff", color: "#5B3A78", fontSize: 13, fontWeight: 600, cursor: "pointer" }}>Not this time</button>
        <button onClick={() => onDecision("yes")} style={{ flex: 1, padding: "12px", borderRadius: 12, border: "none", background: "#241B2F", color: "#fff", fontSize: 13, fontWeight: 600, cursor: "pointer" }}>I'm in</button>
      </div>
    </div>
  );
}

function BackupPicker({ options, mySubmission, onSubmit, otherName, otherSubmitted, renderOption }) {
  const [sel, setSel] = useState(null);
  if (mySubmission !== null && mySubmission !== undefined) {
    return <WaitingBanner waitingOn={otherName} onSwitch={null} />;
  }
  return (
    <div>
      {otherSubmitted && <StatusNudge text={`${otherName} already picked a backup option`} />}
      <div style={{ display: "flex", flexWrap: "wrap", gap: 8, marginBottom: 14 }}>
        {options.map((opt) => {
          const id = typeof opt === "string" ? opt : opt.id;
          const label = typeof opt === "string" ? opt : renderOption(opt);
          const active = sel === id;
          return (
            <button key={id} onClick={() => setSel(id)} style={{ padding: "9px 14px", borderRadius: 999, fontSize: 13, fontWeight: 500, border: active ? "1px solid #241B2F" : "1px solid #E3D9F0", background: active ? "#241B2F" : "#fff", color: active ? "#fff" : "#5B3A78", cursor: "pointer" }}>
              {label}
            </button>
          );
        })}
      </div>
      <PrimaryButton disabled={!sel} onClick={() => onSubmit(sel)}>Offer this instead</PrimaryButton>
    </div>
  );
}

function DeferView({ title, onOverride, skipLabel }) {
  const [ack, setAck] = useState(null);
  return (
    <div>
      <SectionTitle icon={Clock} title={title} note="Neither pick worked twice — rather than force it, HINGED steps back." />
      {ack ? (
        <div style={{ padding: 14, borderRadius: 14, background: "#F8F3FC", border: "1px solid #EAE2F5", fontSize: 13, color: "#5C4E6E" }}>
          {ack === "later" ? "Got it — we'll check back in a few days." : "Got it — this stays in your chat to sort out directly."}
        </div>
      ) : (
        <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
          <button onClick={() => setAck("later")} style={{ padding: "12px", borderRadius: 12, border: "1px solid #E3D9F0", background: "#fff", color: "#5B3A78", fontSize: 13, fontWeight: 600, cursor: "pointer" }}>We'll check again in a few days</button>
          <button onClick={() => setAck("chat")} style={{ padding: "12px", borderRadius: 12, border: "1px solid #E3D9F0", background: "#fff", color: "#5B3A78", fontSize: 13, fontWeight: 600, cursor: "pointer" }}>Sort it out in chat instead</button>
        </div>
      )}
      <button onClick={onOverride} style={{ marginTop: 16, fontSize: skipLabel ? 12 : 11, color: skipLabel ? "#5B3A78" : "#B7A9C9", background: "none", border: "none", textDecoration: skipLabel ? "none" : "underline", fontWeight: skipLabel ? 600 : 400, cursor: "pointer" }}>
        {skipLabel || "(Demo only) continue anyway to see the rest of the flow"}
      </button>
    </div>
  );
}

function AvailabilityStep({ viewer, otherName, avail, onSubmit, reviewDecision, onReviewDecision, round2Pick, onRound2Pick, skipped, onSkip, resolved, onSwitch, onContinue }) {
  const [selected, setSelected] = useState(avail[viewer] || []);
  const [round2Selected, setRound2Selected] = useState(round2Pick[viewer] || []);
  const otherKey = viewer === "A" ? "B" : "A";
  const mySubmitted = !!avail[viewer];
  const bothDone = bothSubmitted(avail);

  function toggle(id) { setSelected((s) => (s.includes(id) ? s.filter((x) => x !== id) : [...s, id])); }
  function toggleRound2(id) { setRound2Selected((s) => (s.includes(id) ? s.filter((x) => x !== id) : [...s, id])); }

  // ---- Resolved (matched, agreed, or skipped) ----
  if (resolved) {
    if (resolved.source === "skipped") {
      return (
        <div>
          <SectionTitle icon={Clock} title="Day left open" note="You two can sort the exact day out in chat — everything else still gets planned." />
          <PrimaryButton onClick={onContinue}>Continue</PrimaryButton>
        </div>
      );
    }
    return (
      <div>
        <SectionTitle icon={Check} title="Day it is" note="Locked in — no need to keep negotiating." />
        <div style={{ padding: "8px 14px", borderRadius: 999, background: "#EDE6F5", color: "#5B3A78", fontSize: 13, fontWeight: 600, display: "inline-block", marginBottom: 16 }}>
          {dayLabel(resolved.value)}
        </div>
        <PrimaryButton onClick={onContinue}>Continue</PrimaryButton>
      </div>
    );
  }

  // ---- Phase 0: initial collection ----
  if (!bothDone) {
    return (
      <div>
        <SectionTitle icon={Clock} title="Pick your free days" note="Choose at least 2 — the more, the better the odds of a match." />
        {mySubmitted ? (
          <WaitingBanner waitingOn={otherName} onSwitch={onSwitch} />
        ) : (
          <>
            {avail[otherKey] && <StatusNudge text={`${otherName} already responded`} />}
            <Chips options={DAYS} selected={selected} onToggle={toggle} />
            <PrimaryButton disabled={selected.length < 2} onClick={() => onSubmit(selected)}>Share days ({selected.length} picked)</PrimaryButton>
          </>
        )}
      </div>
    );
  }

  // ---- Phase 1: reciprocal check — triggers per-viewer, independent of the other's status ----
  if (!bothDeclinedDays(reviewDecision)) {
    const myDecision = reviewDecision[viewer];
    if (myDecision === null) {
      return (
        <div>
          <SectionTitle icon={Sparkles} title="No exact overlap yet" note={`Here are ${otherName}'s free days — does any of these also work for you?`} />
          <div style={{ display: "flex", flexWrap: "wrap", gap: 8, marginBottom: 14 }}>
            {avail[otherKey].map((id) => (
              <button key={id} onClick={() => onReviewDecision(id)} style={{ padding: "9px 14px", borderRadius: 999, fontSize: 13, fontWeight: 500, border: "1px solid #E3D9F0", background: "#fff", color: "#5B3A78", cursor: "pointer" }}>
                {dayLabel(id)}
              </button>
            ))}
          </div>
          <button onClick={() => onReviewDecision("none")} style={{ width: "100%", padding: "12px", borderRadius: 12, border: "1px solid #E3D9F0", background: "#fff", color: "#8A7A9B", fontSize: 13, cursor: "pointer" }}>
            None of these work either
          </button>
        </div>
      );
    }
    // myDecision === 'none' (only reachable state here, since a real day would already be resolved above)
    return (
      <div>
        <SectionTitle icon={Sparkles} title="Checking with the other side" note={`Waiting to see if any of your days work for ${otherName}.`} />
        <WaitingBanner waitingOn={otherName} onSwitch={onSwitch} />
      </div>
    );
  }

  // ---- Phase 2: both declined each other's original sets — open the real remaining pool ----
  const remainingDays = DAYS.filter((d) => !avail.A.includes(d.id) && !avail.B.includes(d.id));

  if (remainingDays.length < 2) {
    return <DeferView title="No real options left this week" onOverride={onSkip} skipLabel="Skip — decide the day in chat" />;
  }

  if (!bothSubmitted(round2Pick)) {
    const mySubmission = round2Pick[viewer];
    if (mySubmission) {
      return (
        <div>
          <SectionTitle icon={Clock} title="Neither original set worked" note="Waiting on the other side to look at what's left." />
          <WaitingBanner waitingOn={otherName} onSwitch={onSwitch} />
        </div>
      );
    }
    return (
      <div>
        <SectionTitle icon={Clock} title="Neither day worked for the other" note="Here's everything left in the week — pick anything that could work." />
        {round2Pick[otherKey] && <StatusNudge text={`${otherName} already picked from what's left`} />}
        <Chips options={remainingDays} selected={round2Selected} onToggle={toggleRound2} />
        <PrimaryButton disabled={round2Selected.length < 1} onClick={() => onRound2Pick(round2Selected)}>Share these</PrimaryButton>
      </div>
    );
  }

  // both submitted round 2 with no overlap (resolveDayFlow would've already resolved a real overlap)
  return <DeferView title="Still no day that works for both" onOverride={onSkip} skipLabel="Skip — decide the day in chat" />;
}

function InterestsStep({ viewer, otherName, myProfile, pick, onPick, decision, onDecision, backup, onBackup, decision2, onDecision2, override, onOverride, resolved, onSwitch, onContinue }) {
  const bothDone = bothSubmitted(pick);
  const mySubmitted = !!pick[viewer];
  const IconFor = (val) => INTEREST_ICONS[val] || Sparkles;

  if (resolved) {
    const IconR = IconFor(resolved.value);
    return (
      <div>
        <SectionTitle icon={Check} title="Date type locked in" note={resolved.source === "match" ? "You both picked the same thing." : "One of you suggested it, the other's in."} />
        <div style={{ display: "inline-flex", alignItems: "center", gap: 8, padding: "10px 14px", borderRadius: 999, background: "#241B2F", color: "#fff", fontSize: 13, marginBottom: 16 }}>
          <IconR size={14} /> {resolved.value}
        </div>
        <PrimaryButton onClick={onContinue}>Continue</PrimaryButton>
      </div>
    );
  }

  if (!bothDone) {
    return (
      <div>
        <SectionTitle icon={Sparkles} title="What kind of date this time?" note="Picked from your own profile — no new info to fill in." />
        {mySubmitted ? (
          <WaitingBanner waitingOn={otherName} onSwitch={onSwitch} />
        ) : (
          <>
            {pick[viewer === "A" ? "B" : "A"] && <StatusNudge text={`${otherName} already picked one`} />}
            <div style={{ display: "flex", flexDirection: "column", gap: 8, marginBottom: 16 }}>
              {myProfile.interests.map((tag) => {
                const TIcon = IconFor(tag);
                return (
                  <button key={tag} onClick={() => onPick(tag)} style={{ display: "flex", alignItems: "center", gap: 10, padding: "12px 14px", borderRadius: 14, border: "1px solid #E3D9F0", background: "#fff", cursor: "pointer", textAlign: "left" }}>
                    <TIcon size={16} color="#5B3A78" /> <span style={{ fontSize: 13.5 }}>{tag}</span>
                  </button>
                );
              })}
            </div>
          </>
        )}
      </div>
    );
  }

  if (!bothDeclined(decision)) {
    return (
      <div>
        <SectionTitle icon={Sparkles} title="Different picks" note="Happens — see if the other's choice works for you too." />
        <CrossProposeCard viewer={viewer} otherName={otherName} myValue={pick[viewer]} otherValue={pick[viewer === "A" ? "B" : "A"]} renderLabel={(v) => v} decision={decision} onDecision={onDecision} />
      </div>
    );
  }

  if (!bothSubmitted(backup)) {
    const myProfileInterests = myProfile.interests.filter((t) => t !== pick[viewer]);
    return (
      <div>
        <SectionTitle icon={Sparkles} title="One more idea each?" note="A different option from your own profile — one more try before we let it go." />
        <BackupPicker options={myProfileInterests} mySubmission={backup[viewer]} onSubmit={onBackup} otherName={otherName} otherSubmitted={!!backup[viewer === "A" ? "B" : "A"]} renderOption={(o) => o} />
      </div>
    );
  }

  if (!bothDeclined(decision2)) {
    return (
      <div>
        <SectionTitle icon={Sparkles} title="Last try" note="Same idea, one more round." />
        <CrossProposeCard viewer={viewer} otherName={otherName} myValue={backup[viewer]} otherValue={backup[viewer === "A" ? "B" : "A"]} renderLabel={(v) => v} decision={decision2} onDecision={onDecision2} />
      </div>
    );
  }

  return <DeferView title="No shared date type this round" onOverride={onOverride} />;
}

function LocationStep({ viewer, otherName, areaPick, onAreaPick, budgetPick, onBudgetPick, decision, onDecision, backup, onBackup, decision2, onDecision2, override, onOverride, resolvedArea, resolvedBudget, onSwitch, onContinue }) {
  const [area, setArea] = useState(areaPick[viewer] || null);
  const [budget, setBudget] = useState(budgetPick[viewer] || null);
  const mySubmitted = !!areaPick[viewer];
  const bothDone = bothSubmitted(areaPick) && bothSubmitted(budgetPick);

  const distanceNote = (myArea, otherArea) => {
    if (!myArea || !otherArea || myArea === otherArea) return null;
    const d = haversineKm(AREA_COORDS[myArea], AREA_COORDS[otherArea]);
    return `That's ~${d} km from you`;
  };

  if (resolvedArea) {
    return (
      <div>
        <SectionTitle icon={Check} title="Meeting spot locked in" note={resolvedArea.source === "match" ? "You both picked the same area." : "One suggested, the other's in."} />
        <div style={{ borderRadius: 16, background: "#F8F3FC", border: "1px solid #EAE2F5", padding: 16, marginBottom: 16 }}>
          <div style={{ display: "flex", alignItems: "center", gap: 8, marginBottom: 8 }}>
            <MapPin size={16} color="#5B3A78" /><span style={{ fontWeight: 600, fontSize: 14 }}>{resolvedArea.value}</span>
          </div>
          <span style={{ fontSize: 14 }}>{BUDGETS.find((b) => b.id === resolvedBudget)?.label}</span>
          <span style={{ fontSize: 12, color: "#8A7A9B", marginLeft: 6 }}>— comfortable for both</span>
        </div>
        <PrimaryButton onClick={onContinue}>Continue</PrimaryButton>
      </div>
    );
  }

  if (!bothDone) {
    return (
      <div>
        <SectionTitle icon={MapPin} title="Where & how much?" note="Your area and budget feel for this date." />
        {mySubmitted ? (
          <WaitingBanner waitingOn={otherName} onSwitch={onSwitch} />
        ) : (
          <>
            {areaPick[viewer === "A" ? "B" : "A"] && <StatusNudge text={`${otherName} already responded`} />}
            <div style={{ fontSize: 12, fontWeight: 600, color: "#8A7A9B", marginBottom: 8 }}>YOUR AREA</div>
            <Chips options={AREAS} selected={area} onToggle={setArea} multi={false} />
            <div style={{ fontSize: 12, fontWeight: 600, color: "#8A7A9B", marginBottom: 8 }}>BUDGET FEEL</div>
            <div style={{ display: "flex", gap: 8, marginBottom: 18 }}>
              {BUDGETS.map((b) => (
                <button key={b.id} onClick={() => setBudget(b.id)} style={{ flex: 1, padding: "12px 8px", borderRadius: 12, textAlign: "center", border: budget === b.id ? "1px solid #241B2F" : "1px solid #E3D9F0", background: budget === b.id ? "#241B2F" : "#fff", color: budget === b.id ? "#fff" : "#5B3A78", cursor: "pointer" }}>
                  <div style={{ fontWeight: 700, fontSize: 14 }}>{b.label}</div>
                  <div style={{ fontSize: 10, opacity: 0.8 }}>{b.sub}</div>
                </button>
              ))}
            </div>
            <PrimaryButton disabled={!area || !budget} onClick={() => { onAreaPick(area); onBudgetPick(budget); }}>Share preferences</PrimaryButton>
          </>
        )}
      </div>
    );
  }

  const otherArea = areaPick[viewer === "A" ? "B" : "A"];
  const myArea = areaPick[viewer];

  if (!bothDeclined(decision)) {
    return (
      <div>
        <SectionTitle icon={Sparkles} title="Different areas" note="Midpoints can miss the mark — see if their spot works for you instead." />
        <CrossProposeCard viewer={viewer} otherName={otherName} myValue={myArea} otherValue={otherArea} renderLabel={(v) => v} decision={decision} onDecision={onDecision} extraInfo={distanceNote(myArea, otherArea)} />
      </div>
    );
  }

  if (!bothSubmitted(backup)) {
    const remaining = AREAS.filter((a) => a !== myArea);
    return (
      <div>
        <SectionTitle icon={MapPin} title="One more area to offer?" note="A different spot you'd also be okay with." />
        <BackupPicker options={remaining} mySubmission={backup[viewer]} onSubmit={onBackup} otherName={otherName} otherSubmitted={!!backup[viewer === "A" ? "B" : "A"]} renderOption={(o) => o} />
      </div>
    );
  }

  if (!bothDeclined(decision2)) {
    return (
      <div>
        <SectionTitle icon={Sparkles} title="Last try" note="Same idea, one more round." />
        <CrossProposeCard viewer={viewer} otherName={otherName} myValue={backup[viewer]} otherValue={backup[viewer === "A" ? "B" : "A"]} renderLabel={(v) => v} decision={decision2} onDecision={onDecision2} />
      </div>
    );
  }

  return <DeferView title="No shared area this round" onOverride={onOverride} />;
}

function IdeasStep({ viewer, otherName, options, pick, onPick, decision, onDecision, backup, onBackup, decision2, onDecision2, override, onOverride, resolved, onSwitch, onContinue }) {
  const bothDone = bothSubmitted(pick);
  const mySubmitted = !!pick[viewer];

  if (resolved) {
    const idea = IDEA_POOL.find((i) => i.id === resolved.value);
    return (
      <div>
        <SectionTitle icon={Check} title="Locked in" note={resolved.source === "match" ? "Same favorite, easy." : "One suggested, the other's in."} />
        <IdeaCard idea={idea} highlighted />
        <div style={{ height: 12 }} />
        <PrimaryButton onClick={onContinue}>Continue to confirm</PrimaryButton>
      </div>
    );
  }

  if (!bothDone) {
    return (
      <div>
        <SectionTitle icon={Sparkles} title="Picked for you two" note="Grounded in your shared interest." />
        {mySubmitted ? (
          <WaitingBanner waitingOn={otherName} onSwitch={onSwitch} />
        ) : (
          <>
            {pick[viewer === "A" ? "B" : "A"] && <StatusNudge text={`${otherName} already picked a favorite`} />}
            {options.map((idea) => (
              <div key={idea.id} onClick={() => onPick(idea.id)} style={{ cursor: "pointer" }}><IdeaCard idea={idea} /></div>
            ))}
          </>
        )}
      </div>
    );
  }

  const myIdea = IDEA_POOL.find((i) => i.id === pick[viewer]);
  const otherIdea = IDEA_POOL.find((i) => i.id === pick[viewer === "A" ? "B" : "A"]);

  if (!bothDeclined(decision)) {
    return (
      <div>
        <SectionTitle icon={Sparkles} title="Different favorites" note="See if theirs works for you too." />
        <CrossProposeCard viewer={viewer} otherName={otherName} myValue={myIdea} otherValue={otherIdea} renderLabel={(v) => v?.name} decision={decision} onDecision={onDecision} />
      </div>
    );
  }

  if (!bothSubmitted(backup)) {
    const remaining = options.filter((o) => o.id !== pick[viewer]);
    return (
      <div>
        <SectionTitle icon={Sparkles} title="One more option each?" note="A different pick from the same list." />
        <BackupPicker options={remaining} mySubmission={backup[viewer]} onSubmit={onBackup} otherName={otherName} otherSubmitted={!!backup[viewer === "A" ? "B" : "A"]} renderOption={(o) => o.name} />
      </div>
    );
  }

  const myBackupIdea = IDEA_POOL.find((i) => i.id === backup[viewer]);
  const otherBackupIdea = IDEA_POOL.find((i) => i.id === backup[viewer === "A" ? "B" : "A"]);

  if (!bothDeclined(decision2)) {
    return (
      <div>
        <SectionTitle icon={Sparkles} title="Last try" note="Same idea, one more round." />
        <CrossProposeCard viewer={viewer} otherName={otherName} myValue={myBackupIdea} otherValue={otherBackupIdea} renderLabel={(v) => v?.name} decision={decision2} onDecision={onDecision2} />
      </div>
    );
  }

  return <DeferView title="No shared favorite this round" onOverride={onOverride} />;
}

function IdeaCard({ idea, highlighted }) {
  if (!idea) return null;
  const Icon = INTEREST_ICONS[idea.tag] || Sparkles;
  return (
    <div style={{ borderRadius: 16, padding: 14, marginBottom: 10, border: highlighted ? "1.5px solid #241B2F" : "1px solid #EAE2F5", background: highlighted ? "#F8F3FC" : "#fff", display: "flex", gap: 12, alignItems: "flex-start" }}>
      <div style={{ width: 38, height: 38, borderRadius: 10, background: "#EDE6F5", display: "flex", alignItems: "center", justifyContent: "center", flexShrink: 0 }}>
        <Icon size={17} color="#5B3A78" />
      </div>
      <div style={{ flex: 1 }}>
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "baseline" }}>
          <span style={{ fontWeight: 600, fontSize: 14 }}>{idea.name}</span>
          <span style={{ fontSize: 12, color: "#8A7A9B" }}>{idea.price}</span>
        </div>
        <div style={{ fontSize: 12, color: "#8A7A9B", marginBottom: 4 }}>{idea.type} · {idea.area} · ★ {idea.rating}</div>
        <div style={{ fontSize: 12.5, color: "#5C4E6E", lineHeight: 1.4 }}>{idea.blurb}</div>
      </div>
    </div>
  );
}

function ConfirmStep({ dayLabelText, area, budget, idea, shareWithFriend, setShareWithFriend, checkinReminder, setCheckinReminder, onConfirm }) {
  return (
    <div>
      <SectionTitle icon={Check} title="Review the plan" note="Both of you see exactly this before it's locked in." />
      <div style={{ borderRadius: 16, background: "#F8F3FC", border: "1px solid #EAE2F5", padding: 16, marginBottom: 14 }}>
        <Row icon={Clock} text={dayLabelText} />
        <Row icon={MapPin} text={`${idea?.name || "—"} · ${area || "—"}`} />
        <Row icon={Users} text={`${PROFILE_A.name} & ${PROFILE_B.name}`} />
        <div style={{ display: "flex", alignItems: "center", gap: 8, marginTop: 10, padding: "8px 10px", background: "#EAF3E7", borderRadius: 10 }}>
          <ShieldCheck size={14} color="#5A7B4A" /><span style={{ fontSize: 12, color: "#3F5B33" }}>Public venue — good for a first meet</span>
        </div>
      </div>
      <div style={{ marginBottom: 18 }}>
        <ToggleRow icon={Share2} label="Share plan with a friend" sub="Sends time + place to one contact, not the match" checked={shareWithFriend} onChange={setShareWithFriend} />
        <ToggleRow icon={BellRing} label="Remind me to check in" sub="A nudge 30 min after the date starts" checked={checkinReminder} onChange={setCheckinReminder} />
      </div>
      <PrimaryButton onClick={onConfirm} icon={Check}>Confirm & save to calendar</PrimaryButton>
    </div>
  );
}

function Row({ icon: Icon, text }) {
  return (
    <div style={{ display: "flex", alignItems: "center", gap: 8, marginBottom: 8 }}>
      <Icon size={14} color="#5B3A78" /><span style={{ fontSize: 13.5, color: "#241B2F" }}>{text}</span>
    </div>
  );
}

function ToggleRow({ icon: Icon, label, sub, checked, onChange }) {
  return (
    <div style={{ display: "flex", alignItems: "flex-start", gap: 10, padding: "10px 2px" }}>
      <Icon size={16} color="#5B3A78" style={{ marginTop: 2 }} />
      <div style={{ flex: 1 }}>
        <div style={{ fontSize: 13.5, fontWeight: 500 }}>{label}</div>
        <div style={{ fontSize: 11.5, color: "#8A7A9B" }}>{sub}</div>
      </div>
      <button onClick={() => onChange(!checked)} style={{ width: 38, height: 22, borderRadius: 999, border: "none", cursor: "pointer", background: checked ? "#241B2F" : "#E3D9F0", position: "relative", flexShrink: 0 }}>
        <div style={{ width: 16, height: 16, borderRadius: "50%", background: "#fff", position: "absolute", top: 3, left: checked ? 19 : 3, transition: "left 0.15s" }} />
      </button>
    </div>
  );
}

function DoneStep({ onReset }) {
  return (
    <div style={{ textAlign: "center", padding: "24px 8px", flex: 1, display: "flex", flexDirection: "column", justifyContent: "center" }}>
      <div style={{ width: 56, height: 56, borderRadius: "50%", background: "#241B2F", display: "flex", alignItems: "center", justifyContent: "center", margin: "0 auto 16px" }}>
        <Check size={26} color="#fff" />
      </div>
      <div style={{ fontFamily: "ui-serif, Georgia, serif", fontSize: 20, fontWeight: 600, marginBottom: 6 }}>Saved to HINGED calendar</div>
      <div style={{ fontSize: 13, color: "#8A7A9B", marginBottom: 20, lineHeight: 1.5 }}>Both of you get the same event, same details. No more "so are we still doing this?"</div>
      <PrimaryButton onClick={onReset} icon={RefreshCw}>Run the demo again</PrimaryButton>
    </div>
  );
}
