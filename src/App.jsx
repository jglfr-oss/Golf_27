import { useState, useEffect } from "react";

// Organizer email is used only for the mailto fallback if the API is unreachable.
// The real email is sent server-side via /api/add-guy (set ORGANIZER_EMAIL in Vercel).
const ORGANIZER_EMAIL = "Jon.adderly@gmail.com"; // ← put your email here for the mailto fallback

// ── Storage: hits /api/votes on Vercel, falls back to localStorage in dev/preview ──
async function loadVotes() {
  try {
    const r = await fetch("/api/votes");
    if (r.ok) return await r.json();
  } catch {}
  try { return JSON.parse(localStorage.getItem("golf-votes") || "{}"); } catch { return {}; }
}
async function saveVote(name, vote) {
  try {
    const r = await fetch("/api/votes", {
      method: "POST", headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ name, vote }),
    });
    if (r.ok) return await r.json();
  } catch {}
  let v = {};
  try { v = JSON.parse(localStorage.getItem("golf-votes") || "{}"); } catch {}
  v[name] = vote;
  try { localStorage.setItem("golf-votes", JSON.stringify(v)); } catch {}
  return v;
}
async function requestAddGuy({ name, requestedBy, note }) {
  try {
    const r = await fetch("/api/add-guy", {
      method: "POST", headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ name, requestedBy, note }),
    });
    if (r.ok) return { ok: true };
  } catch {}
  // Fallback: open the user's mail client pre-addressed to the organizer
  const subject = encodeURIComponent(`Golf trip: add ${name}`);
  const body = encodeURIComponent(`${requestedBy || "Someone"} wants to add ${name} to the golf trip.\n\nNote: ${note || "(none)"}`);
  window.location.href = `mailto:${ORGANIZER_EMAIL}?subject=${subject}&body=${body}`;
  return { ok: true, fallback: true };
}

// ── Data ─────────────────────────────────────────────────────────
const CREW = [
  { name: "Jon" }, { name: "Lee" }, { name: "Josh" }, { name: "Charlie" },
  { name: "Jeff" }, { name: "Scott" }, { name: "Rob" }, { name: "Tom" },
];

// Masters palette
const G = {
  dark:   "#0A2A14",
  green:  "#1A5C32",
  mid:    "#2D7A4A",
  gold:   "#C9A84C",
  ltGold: "#E8C96A",
  cream:  "#FFFBEF",
  ltGreen:"#EBF5EE",
};

const OPTS = {
  1: { label: "Option 1", short: "Bermuda Classic",  bg: G.green, accent: G.gold,   light: G.ltGreen, border: G.gold },
  2: { label: "Option 2", short: "Bermuda Prestige", bg: "#3A2A06", accent: G.ltGold, light: "#FDF8EC", border: G.gold },
  3: { label: "Option 3", short: "Myrtle Beach",     bg: G.dark,   accent: G.gold,   light: G.ltGreen, border: G.mid },
};

const BC = {
  portRoyal:    { name: "Port Royal",     tag: "PGA TOUR",     emoji: "🏆", detail: "RTJ Sr. · Par 71 · Cliffside 16th",        url: "https://www.bermudagolf.bm/port-royal" },
  midOcean:     { name: "Mid Ocean Club", tag: "World Top 50", emoji: "⭐", detail: "CB Macdonald · Est. 1921 · Fri access",      url: "https://www.themidoceanclub.com" },
  tuckersPoint: { name: "Tucker's Point", tag: "Resort",       emoji: "🌊", detail: "Par 70 · Castle Harbour views · Rosewood",   url: "https://www.rosewoodhotels.com/en/bermuda/experiences/active-leisure/golf" },
};

const MC = {
  caledonia: { name: "Caledonia G&FC",      tag: "Strantz",  emoji: "🐊", detail: "Mike Strantz · Pawleys Island · #1 in SC",     url: "https://www.caledoniatrueblue.com" },
  trueBlue:  { name: "True Blue",           tag: "Strantz",  emoji: "🔵", detail: "Mike Strantz · Pawleys Island · Sister course", url: "https://www.caledoniatrueblue.com" },
  dyeClub:   { name: "Dye Club at Barefoot",tag: "Pete Dye", emoji: "⚡", detail: "Pete Dye · North Myrtle Beach · Links-style",   url: "https://www.barefootgolf.com" },
  moorland:  { name: "Moorland at Legends", tag: "P.B. Dye", emoji: "🏔", detail: "P.B. Dye · Myrtle Beach · Strategic layout",   url: "https://www.legendsgolf.com" },
};

const BERMUDA = [
  {
    optNum: 1,
    name: "The Classic",
    dates: "Mar 25–28",
    flightUrl: "https://www.google.com/travel/flights?q=Flights%20from%20PHL%20to%20BDA%20on%202027-03-25%20through%202027-03-28",
    weather: { temp: "68°F", desc: "Breezy coastal conditions · Low humidity · Ideal golf weather" },
    priceNote: "~$1,650 – $1,800 / person",
    priceSub: "hotel + green fees · excl. flights & food",
    hotel: "Grotto Bay Beach Resort & Spa",
    hotelUrl: "https://www.grottobay.com",
    stars: "★★★★",
    hotelDesc: "Laid-back oceanfront resort on Hamilton Parish. Private beach, sea caves, relaxed energy. Best pure golf-trip base on the island.",
    days: [
      { day: "THU", holes: 18, note: "Arrive & play — shake off the flight.", courses: [BC.portRoyal] },
      { day: "FRI", holes: 36, note: "Mid Ocean is public on Fridays — bucket-list opener.", courses: [BC.midOcean, BC.tuckersPoint] },
      { day: "SAT", holes: 36, note: "Port Royal again in the a.m., full loop at Tucker's to close.", courses: [BC.portRoyal, BC.tuckersPoint] },
      { day: "SUN", holes:  0, note: "Fly home.", courses: [] },
    ],
  },
  {
    optNum: 2,
    name: "The Prestige",
    dates: "Mar 25–28",
    flightUrl: "https://www.google.com/travel/flights?q=Flights%20from%20PHL%20to%20BDA%20on%202027-03-25%20through%202027-03-28",
    weather: { temp: "68°F", desc: "Breezy coastal conditions · Low humidity · Ideal golf weather" },
    priceNote: "~$2,000 – $2,300 / person",
    priceSub: "hotel + green fees · excl. flights & food",
    hotel: "Hamilton Princess & Beach Club (Fairmont)",
    hotelUrl: "https://www.fairmont.com/bermuda",
    stars: "★★★★½",
    hotelDesc: "The iconic Pink Palace on Hamilton Harbour. Rooftop infinity pool, world-class art collection, Fairmont service. Worth every dollar after 36 holes.",
    days: [
      { day: "THU", holes: 18, note: "Arrive & play — Tucker's Point sets the tone.", courses: [BC.tuckersPoint] },
      { day: "FRI", holes: 36, note: "Mid Ocean Friday access — world Top 50 opener, Port Royal finish.", courses: [BC.midOcean, BC.portRoyal] },
      { day: "SAT", holes: 36, note: "Tucker's Point second lap, Port Royal cliffside 16th to close.", courses: [BC.tuckersPoint, BC.portRoyal] },
      { day: "SUN", holes:  0, note: "Fly home.", courses: [] },
    ],
  },
];

const MYRTLE = {
  optNum: 3,
  name: "Myrtle Beach",
  when: "June 2027",
  dates: "Jun 3–6",
  flightUrl: "https://www.google.com/travel/flights?q=Flights%20from%20PHL%20to%20MYR%20on%202027-06-03%20through%202027-06-06",
  weather: { temp: "87°F", desc: "Hot & humid · Afternoon storms possible · Early tee times a must" },
  priceNote: "~$900 – $1,100 / person",
  priceSub: "hotel + green fees · excl. flights & food",
  hotel: "Grande Dunes Marriott Ocean Club",
  hotelUrl: "https://www.marriott.com/en-us/hotels/myrmc-marriott-myrtle-beach-resort-and-spa-at-grande-dunes",
  stars: "★★★★",
  hotelDesc: "Oceanfront resort in the Grand Strand. Beach access, pool deck, easy reach north and south to all four courses.",
  days: [
    { day: "THU", holes: 18, note: "Caledonia on arrival — best-conditioned course in the Southeast.", courses: [MC.caledonia] },
    { day: "FRI", holes: 36, note: "True Blue in Pawleys, then the Pete Dye links layout at Barefoot.", courses: [MC.trueBlue, MC.dyeClub] },
    { day: "SAT", holes: 36, note: "Moorland at Legends, close the trip with a second Caledonia loop.", courses: [MC.moorland, MC.caledonia] },
    { day: "SUN", holes:  0, note: "Fly home.", courses: [] },
  ],
};

// ── Components ────────────────────────────────────────────────────

function CourseChip({ course, accent }) {
  return (
    <a href={course.url} target="_blank" rel="noopener noreferrer" style={{ textDecoration: "none" }}>
      <div
        style={{ display: "inline-flex", alignItems: "center", gap: 8, background: "#fff", border: `1.5px solid ${accent}55`, borderRadius: 8, padding: "6px 11px", cursor: "pointer", transition: "box-shadow 0.15s" }}
        onMouseEnter={e => e.currentTarget.style.boxShadow = `0 2px 8px ${accent}44`}
        onMouseLeave={e => e.currentTarget.style.boxShadow = "none"}
      >
        <span style={{ fontSize: 15 }}>{course.emoji}</span>
        <div>
          <div style={{ display: "flex", alignItems: "center", gap: 5 }}>
            <span style={{ fontFamily: "'DM Sans', sans-serif", fontSize: 12, fontWeight: 700, color: "#111" }}>{course.name}</span>
            <span style={{ background: accent, color: "#fff", fontSize: 8, fontWeight: 800, padding: "1px 5px", borderRadius: 4, letterSpacing: 0.4, textTransform: "uppercase" }}>{course.tag}</span>
            <span style={{ fontSize: 10, color: accent }}>↗</span>
          </div>
          <div style={{ fontFamily: "'DM Sans', sans-serif", fontSize: 10, color: "#999" }}>{course.detail}</div>
        </div>
      </div>
    </a>
  );
}

function DayRow({ day, accent, isLast }) {
  const fly = day.holes === 0;
  return (
    <div style={{ display: "grid", gridTemplateColumns: "52px 42px 1fr", gap: "0 12px", paddingBottom: isLast ? 0 : 14, alignItems: "start" }}>
      <div style={{
        width: 52, height: 52, borderRadius: 11, background: fly ? "rgba(0,0,0,0.05)" : accent,
        display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center",
      }}>
        <span style={{ fontFamily: "'DM Sans', sans-serif", fontSize: 10, fontWeight: 800, letterSpacing: 0.5, color: fly ? "#bbb" : "#fff" }}>{day.day}</span>
        <span style={{ fontSize: 16, lineHeight: 1.2 }}>{fly ? "✈️" : "⛳"}</span>
      </div>
      <div style={{ paddingTop: 5 }}>
        {!fly && <>
          <div style={{ fontFamily: "'Playfair Display', serif", fontSize: 21, fontWeight: 700, color: "#111", lineHeight: 1 }}>{day.holes}</div>
          <div style={{ fontFamily: "'DM Sans', sans-serif", fontSize: 10, color: "#aaa" }}>holes</div>
        </>}
      </div>
      <div style={{ paddingTop: 5 }}>
        {fly
          ? <div style={{ fontFamily: "'DM Sans', sans-serif", fontSize: 13, color: "#ccc", paddingTop: 8 }}>Fly home</div>
          : <>
              <div style={{ display: "flex", flexWrap: "wrap", gap: 6, marginBottom: 5 }}>
                {day.courses.map((c, i) => <CourseChip key={i} course={c} accent={accent} />)}
              </div>
              <div style={{ fontFamily: "'DM Sans', sans-serif", fontSize: 11, color: "#888", fontStyle: "italic" }}>{day.note}</div>
            </>
        }
      </div>
    </div>
  );
}

function TripCard({ pkg, month }) {
  const o = OPTS[pkg.optNum];
  return (
    <div style={{ borderRadius: 18, overflow: "hidden", background: "#fff", border: `2px solid ${o.border}55`, boxShadow: `0 4px 24px rgba(0,0,0,0.12)` }}>
      {/* Header */}
      <div style={{ background: o.bg, padding: "20px 24px 16px", borderBottom: `3px solid ${o.accent}` }}>
        <div style={{ display: "flex", gap: 14, alignItems: "center", marginBottom: 14 }}>
          <div style={{
            background: o.accent, color: o.bg, borderRadius: 12,
            fontFamily: "'Playfair Display', serif", fontSize: 28, fontWeight: 900,
            width: 52, height: 52, display: "flex", alignItems: "center", justifyContent: "center", flexShrink: 0,
          }}>{pkg.optNum}</div>
          <div>
            <div style={{ fontFamily: "'DM Sans', sans-serif", fontSize: 9, fontWeight: 700, color: o.accent, letterSpacing: 1.5, textTransform: "uppercase", marginBottom: 3 }}>
              {o.label}{pkg.when ? ` · ${pkg.when}` : ` · ${month} 2027`}
            </div>
            <div style={{ fontFamily: "'Playfair Display', serif", fontSize: 22, fontWeight: 900, color: "#fff", lineHeight: 1.1 }}>{pkg.name}</div>
          </div>
        </div>
        {/* Stat strip */}
        <div style={{ display: "flex", gap: 8 }}>
          {[[pkg.dates, month], ["3", "nights"], ["5", "rounds"]].map(([v, l]) => (
            <div key={l} style={{ textAlign: "center", padding: "7px 12px", background: "rgba(255,255,255,0.12)", borderRadius: 9, flex: 1 }}>
              <div style={{ fontFamily: "'Playfair Display', serif", fontSize: 16, fontWeight: 700, color: "#fff", lineHeight: 1 }}>{v}</div>
              <div style={{ fontFamily: "'DM Sans', sans-serif", fontSize: 9, color: "rgba(255,255,255,0.55)", marginTop: 3, letterSpacing: 0.8, textTransform: "uppercase" }}>{l}</div>
            </div>
          ))}
        </div>
        {/* Flight search */}
        <a href={pkg.flightUrl} target="_blank" rel="noopener noreferrer" style={{ textDecoration: "none" }}>
          <div
            style={{ marginTop: 10, padding: "10px 14px", borderRadius: 9, background: o.accent, display: "flex", alignItems: "center", justifyContent: "center", gap: 8, cursor: "pointer", transition: "opacity 0.15s" }}
            onMouseEnter={e => e.currentTarget.style.opacity = "0.88"}
            onMouseLeave={e => e.currentTarget.style.opacity = "1"}
          >
            <span style={{ fontSize: 15 }}>✈️</span>
            <span style={{ fontFamily: "'DM Sans', sans-serif", fontSize: 13, fontWeight: 700, color: o.bg }}>
              Search PHL flights · {pkg.dates}
            </span>
            <span style={{ fontSize: 12, color: o.bg }}>↗</span>
          </div>
        </a>
      </div>

      {/* Weather + Price strip */}
      <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", borderBottom: `1px solid ${o.accent}33` }}>
        <div style={{ padding: "12px 20px", background: o.light, borderRight: `1px solid ${o.accent}22` }}>
          <div style={{ fontFamily: "'DM Sans', sans-serif", fontSize: 9, fontWeight: 700, color: G.mid, letterSpacing: 1.2, textTransform: "uppercase", marginBottom: 4 }}>☀️ Weather</div>
          <div style={{ fontFamily: "'DM Sans', sans-serif", fontSize: 14, fontWeight: 700, color: "#111" }}>{pkg.weather.temp}</div>
          <div style={{ fontFamily: "'DM Sans', sans-serif", fontSize: 11, color: "#777", marginTop: 2, lineHeight: 1.4 }}>{pkg.weather.desc}</div>
        </div>
        <div style={{ padding: "12px 20px", background: o.light }}>
          <div style={{ fontFamily: "'DM Sans', sans-serif", fontSize: 9, fontWeight: 700, color: G.mid, letterSpacing: 1.2, textTransform: "uppercase", marginBottom: 4 }}>💰 Est. Cost</div>
          <div style={{ fontFamily: "'Playfair Display', serif", fontSize: 15, fontWeight: 700, color: "#111" }}>{pkg.priceNote}</div>
          <div style={{ fontFamily: "'DM Sans', sans-serif", fontSize: 11, color: "#999", marginTop: 2 }}>{pkg.priceSub}</div>
        </div>
      </div>

      {/* Hotel */}
      <a href={pkg.hotelUrl} target="_blank" rel="noopener noreferrer" style={{ textDecoration: "none" }}>
        <div
          style={{ padding: "13px 22px", background: o.light, borderBottom: `1px solid ${o.accent}22`, display: "flex", gap: 12, alignItems: "flex-start", cursor: "pointer", transition: "background 0.15s" }}
          onMouseEnter={e => e.currentTarget.style.background = `${o.accent}12`}
          onMouseLeave={e => e.currentTarget.style.background = o.light}
        >
          <span style={{ fontSize: 20, marginTop: 2 }}>🏨</span>
          <div>
            <div style={{ display: "flex", alignItems: "center", gap: 6 }}>
              <span style={{ fontFamily: "'Playfair Display', serif", fontSize: 14, fontWeight: 700, color: "#111" }}>{pkg.hotel}</span>
              <span style={{ fontFamily: "'DM Sans', sans-serif", fontSize: 11, color: "#bbb" }}>{pkg.stars}</span>
              <span style={{ fontSize: 11, color: o.accent }}>↗</span>
            </div>
            <div style={{ fontFamily: "'DM Sans', sans-serif", fontSize: 12, color: "#666", marginTop: 3, lineHeight: 1.55 }}>{pkg.hotelDesc}</div>
          </div>
        </div>
      </a>

      {/* Schedule */}
      <div style={{ padding: "18px 22px 22px", background: o.light }}>
        <div style={{ fontFamily: "'DM Sans', sans-serif", fontSize: 9, fontWeight: 700, color: G.green, letterSpacing: 1.5, textTransform: "uppercase", marginBottom: 14 }}>Schedule</div>
        {pkg.days.map((d, i) => <DayRow key={i} day={d} accent={o.accent} isLast={i === pkg.days.length - 1} />)}
      </div>
    </div>
  );
}

// ── Ranked Voting ─────────────────────────────────────────────────
const ORGANIZER_PIN = "1934"; // first Masters — change here if you like

function VoteTab({ votes, onVote }) {
  const [user, setUser] = useState(null);       // crew member currently identifying
  const [verified, setVerified] = useState(false);
  const [pin, setPin] = useState("");
  const [err, setErr] = useState("");
  const [orgMode, setOrgMode] = useState(false);
  const [orgUnlocked, setOrgUnlocked] = useState(false);
  const [orgPin, setOrgPin] = useState("");

  const getV = (name) => votes[name] || { code: null, in: false, first: null, second: null };

  function selectUser(name) { setUser(name); setVerified(false); setPin(""); setErr(""); }
  function backToSelect() { setUser(null); setVerified(false); setPin(""); setErr(""); setOrgMode(false); setOrgUnlocked(false); setOrgPin(""); }

  function submitPin() {
    const v = getV(user);
    if (!v.code) {
      if (pin.length !== 4) { setErr("Pick a 4-digit code"); return; }
      onVote(user, { ...v, code: pin });
      setVerified(true); setErr("");
    } else if (pin === v.code) {
      setVerified(true); setErr("");
    } else {
      setErr("That code doesn't match");
    }
  }

  function toggleIn() {
    const v = getV(user);
    onVote(user, v.in ? { ...v, in: false, first: null, second: null } : { ...v, in: true });
  }
  function handlePick(rank, opt) {
    const v = getV(user);
    let next = { ...v };
    if (rank === "first") {
      if (next.first === opt) next.first = null;
      else { if (next.second === opt) next.second = null; next.first = opt; }
    } else {
      if (next.second === opt) next.second = null;
      else { if (next.first === opt) next.first = null; next.second = opt; }
    }
    onVote(user, next);
  }

  // Tally (organizer only)
  const tally = { 1: { first: [], second: [], score: 0 }, 2: { first: [], second: [], score: 0 }, 3: { first: [], second: [], score: 0 } };
  Object.entries(votes).forEach(([name, v]) => {
    if (v?.first)  { tally[v.first].first.push(name);   tally[v.first].score  += 2; }
    if (v?.second) { tally[v.second].second.push(name); tally[v.second].score += 1; }
  });
  const maxScore = Math.max(...Object.values(tally).map(t => t.score), 1);
  const sorted = [1, 2, 3].sort((a, b) => tally[b].score - tally[a].score);
  const countIn = Object.keys(votes).filter(n => votes[n]?.in).length;
  const countVoted = Object.keys(votes).filter(n => votes[n]?.first).length;

  const wrap = { maxWidth: 560, margin: "0 auto" };
  const card = { background: "rgba(255,255,255,0.06)", borderRadius: 16, border: `1px solid ${G.gold}44`, padding: "24px", textAlign: "center" };
  const input = (bad) => ({ width: 130, padding: "11px 14px", borderRadius: 9, outline: "none", border: bad ? "1.5px solid #E2655C" : `1.5px solid ${G.gold}55`, background: "rgba(255,255,255,0.08)", color: "#fff", fontFamily: "'DM Sans', sans-serif", fontSize: 17, fontWeight: 700, letterSpacing: 5, textAlign: "center" });
  const goldBtn = { border: "none", borderRadius: 9, padding: "11px 20px", cursor: "pointer", background: G.gold, color: G.dark, fontFamily: "'DM Sans', sans-serif", fontSize: 14, fontWeight: 800 };

  // ── ORGANIZER ──
  if (orgMode) {
    if (!orgUnlocked) {
      return (
        <div style={wrap}>
          <div style={card}>
            <div style={{ fontSize: 26, marginBottom: 6 }}>🔒</div>
            <div style={{ fontFamily: "'Playfair Display', serif", fontSize: 19, fontWeight: 700, color: "#fff", marginBottom: 4 }}>Organizer view</div>
            <div style={{ fontFamily: "'DM Sans', sans-serif", fontSize: 12, color: "rgba(255,255,255,0.45)", marginBottom: 16 }}>{countIn} in · {countVoted} voted</div>
            <div style={{ display: "flex", gap: 8, justifyContent: "center" }}>
              <input type="password" inputMode="numeric" value={orgPin} placeholder="PIN" style={input(!!err && orgMode)}
                onChange={e => { setOrgPin(e.target.value); setErr(""); }}
                onKeyDown={e => e.key === "Enter" && (orgPin === ORGANIZER_PIN ? (setOrgUnlocked(true), setErr("")) : setErr("x"))} />
              <button style={goldBtn} onClick={() => orgPin === ORGANIZER_PIN ? (setOrgUnlocked(true), setErr("")) : setErr("x")}>View</button>
            </div>
            {err && <div style={{ fontFamily: "'DM Sans', sans-serif", fontSize: 11, color: "#E2655C", marginTop: 8 }}>Wrong PIN</div>}
            <button onClick={backToSelect} style={{ marginTop: 16, border: "none", background: "transparent", color: "rgba(255,255,255,0.4)", cursor: "pointer", fontFamily: "'DM Sans', sans-serif", fontSize: 12 }}>← back</button>
          </div>
        </div>
      );
    }
    return (
      <div style={{ maxWidth: 700, margin: "0 auto" }}>
        <div style={{ background: "rgba(255,255,255,0.06)", borderRadius: 16, border: `1px solid ${G.gold}44`, overflow: "hidden" }}>
          <div style={{ padding: "18px 22px 14px", borderBottom: `1px solid ${G.gold}22`, display: "flex", justifyContent: "space-between", alignItems: "flex-start" }}>
            <div>
              <div style={{ fontFamily: "'DM Sans', sans-serif", fontSize: 9, fontWeight: 700, letterSpacing: 2, color: G.gold, textTransform: "uppercase", marginBottom: 5 }}>🏆 Organizer View · Ranked Choice</div>
              <div style={{ fontFamily: "'Playfair Display', serif", fontSize: 20, fontWeight: 700, color: "#fff" }}>{countVoted === 0 ? "No votes yet" : `${countVoted} voted · ${countIn} in`}</div>
              <div style={{ fontFamily: "'DM Sans', sans-serif", fontSize: 11, color: "rgba(255,255,255,0.35)", marginTop: 3 }}>1st = 2 pts · 2nd = 1 pt</div>
            </div>
            <button onClick={backToSelect} style={{ border: `1px solid ${G.gold}55`, borderRadius: 8, padding: "5px 10px", cursor: "pointer", background: "transparent", color: G.gold, fontFamily: "'DM Sans', sans-serif", fontSize: 10, fontWeight: 700 }}>🔒 Lock</button>
          </div>
          <div style={{ padding: "16px 22px 18px", display: "flex", flexDirection: "column", gap: 14 }}>
            {sorted.map((n, rank) => {
              const t = tally[n]; const pct = Math.round((t.score / maxScore) * 100);
              return (
                <div key={n}>
                  <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 6 }}>
                    <div style={{ display: "flex", gap: 10, alignItems: "center" }}>
                      <div style={{ background: G.gold, color: G.dark, fontFamily: "'Playfair Display', serif", fontSize: 15, fontWeight: 900, width: 30, height: 30, borderRadius: 7, display: "flex", alignItems: "center", justifyContent: "center" }}>{n}</div>
                      <div>
                        <div style={{ display: "flex", gap: 6, alignItems: "center" }}>
                          <span style={{ fontFamily: "'DM Sans', sans-serif", fontSize: 13, fontWeight: 700, color: "#fff" }}>{OPTS[n].short}</span>
                          {rank === 0 && t.score > 0 && <span style={{ fontFamily: "'DM Sans', sans-serif", fontSize: 8, fontWeight: 800, color: G.gold, border: `1px solid ${G.gold}`, borderRadius: 5, padding: "1px 5px", letterSpacing: 0.5 }}>LEADING</span>}
                        </div>
                        <div style={{ fontFamily: "'DM Sans', sans-serif", fontSize: 11, color: "rgba(255,255,255,0.38)", marginTop: 1 }}>
                          {t.first.length > 0 && <span>🥇 {t.first.join(", ")}</span>}
                          {t.first.length > 0 && t.second.length > 0 && "  ·  "}
                          {t.second.length > 0 && <span>🥈 {t.second.join(", ")}</span>}
                        </div>
                      </div>
                    </div>
                    <div style={{ fontFamily: "'Playfair Display', serif", fontSize: 22, fontWeight: 700, color: G.gold }}>{t.score}<span style={{ fontSize: 11, fontFamily: "'DM Sans', sans-serif", fontWeight: 400, color: "rgba(255,255,255,0.3)", marginLeft: 2 }}>pts</span></div>
                  </div>
                  <div style={{ height: 7, background: "rgba(255,255,255,0.07)", borderRadius: 4, overflow: "hidden" }}>
                    <div style={{ height: "100%", width: `${pct}%`, background: `linear-gradient(90deg, ${G.gold}, ${G.ltGold})`, borderRadius: 4, transition: "width 0.5s ease" }} />
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </div>
    );
  }

  // ── PICK YOUR NAME ──
  if (!user) {
    return (
      <div style={wrap}>
        <div style={{ textAlign: "center", marginBottom: 18 }}>
          <div style={{ fontFamily: "'Playfair Display', serif", fontSize: 22, fontWeight: 700, color: "#fff" }}>Who are you?</div>
          <div style={{ fontFamily: "'DM Sans', sans-serif", fontSize: 12, color: "rgba(255,255,255,0.45)", marginTop: 4 }}>Tap your name — you'll only see your own ballot.</div>
        </div>
        <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(140px, 1fr))", gap: 9 }}>
          {CREW.map(({ name }) => {
            const v = getV(name);
            return (
              <button key={name} onClick={() => selectUser(name)} style={{
                border: v.in ? `1.5px solid ${G.gold}66` : "1.5px solid rgba(255,255,255,0.12)",
                background: v.in ? "rgba(201,168,76,0.08)" : "rgba(255,255,255,0.04)",
                borderRadius: 12, padding: "14px 10px", cursor: "pointer",
                fontFamily: "'DM Sans', sans-serif", fontSize: 14, fontWeight: 700, color: "#fff",
                display: "flex", alignItems: "center", justifyContent: "center", gap: 6,
              }}>
                {v.in ? "✅" : "🏌️"} {name}
              </button>
            );
          })}
        </div>
        <div style={{ textAlign: "center", marginTop: 18 }}>
          <button onClick={() => { setOrgMode(true); setErr(""); }} style={{ border: `1px solid ${G.gold}44`, background: "transparent", color: G.gold, cursor: "pointer", borderRadius: 9, padding: "8px 16px", fontFamily: "'DM Sans', sans-serif", fontSize: 12, fontWeight: 700 }}>🔒 Organizer view</button>
        </div>
      </div>
    );
  }

  // ── ENTER / SET YOUR CODE ──
  const v = getV(user);
  if (!verified) {
    const firstTime = !v.code;
    return (
      <div style={wrap}>
        <div style={card}>
          <div style={{ fontSize: 24, marginBottom: 6 }}>{firstTime ? "🔑" : "🔓"}</div>
          <div style={{ fontFamily: "'Playfair Display', serif", fontSize: 20, fontWeight: 700, color: "#fff", marginBottom: 4 }}>Hi, {user}</div>
          <div style={{ fontFamily: "'DM Sans', sans-serif", fontSize: 12, color: "rgba(255,255,255,0.5)", marginBottom: 16, lineHeight: 1.5 }}>
            {firstTime ? "Set a 4-digit code to lock your ballot (last 4 of your phone is easy to remember)." : "Enter your 4-digit code to see your ballot."}
          </div>
          <div style={{ display: "flex", gap: 8, justifyContent: "center" }}>
            <input type="password" inputMode="numeric" maxLength={4} value={pin} placeholder="••••" style={input(!!err)}
              onChange={e => { setPin(e.target.value.replace(/\D/g, "")); setErr(""); }}
              onKeyDown={e => e.key === "Enter" && submitPin()} />
            <button style={goldBtn} onClick={submitPin}>{firstTime ? "Set" : "Enter"}</button>
          </div>
          {err && <div style={{ fontFamily: "'DM Sans', sans-serif", fontSize: 11, color: "#E2655C", marginTop: 8 }}>{err}</div>}
          <button onClick={backToSelect} style={{ marginTop: 16, border: "none", background: "transparent", color: "rgba(255,255,255,0.4)", cursor: "pointer", fontFamily: "'DM Sans', sans-serif", fontSize: 12 }}>← not you?</button>
        </div>
      </div>
    );
  }

  // ── YOUR BALLOT (only your own) ──
  return (
    <div style={wrap}>
      <div style={{ background: v.in ? "rgba(201,168,76,0.08)" : "rgba(255,255,255,0.05)", border: v.in ? `1.5px solid ${G.gold}66` : "1.5px solid rgba(255,255,255,0.12)", borderRadius: 16, padding: "20px 22px" }}>
        <div style={{ display: "flex", alignItems: "center", marginBottom: 16 }}>
          <div style={{ flex: 1 }}>
            <div style={{ fontFamily: "'DM Sans', sans-serif", fontSize: 9, fontWeight: 700, letterSpacing: 1.5, color: G.gold, textTransform: "uppercase" }}>Your ballot</div>
            <div style={{ fontFamily: "'Playfair Display', serif", fontSize: 22, fontWeight: 700, color: "#fff" }}>{v.in ? "✅ " : ""}{user}</div>
          </div>
          <button onClick={backToSelect} style={{ border: `1px solid ${G.gold}44`, background: "transparent", color: G.gold, cursor: "pointer", borderRadius: 8, padding: "6px 12px", fontFamily: "'DM Sans', sans-serif", fontSize: 11, fontWeight: 700 }}>Done</button>
        </div>

        {!v.in ? (
          <>
            <button onClick={toggleIn} style={{ width: "100%", border: "none", borderRadius: 10, padding: "15px 0", cursor: "pointer", background: G.gold, color: G.dark, fontFamily: "'DM Sans', sans-serif", fontSize: 16, fontWeight: 800 }}>🏌️ I'm in</button>
            <div style={{ fontFamily: "'DM Sans', sans-serif", fontSize: 11, color: "rgba(255,255,255,0.4)", textAlign: "center", marginTop: 10 }}>Confirm you're joining the trip, then rank your picks.</div>
          </>
        ) : (
          <>
            <div style={{ marginBottom: 14 }}>
              <div style={{ fontFamily: "'DM Sans', sans-serif", fontSize: 10, fontWeight: 700, color: "rgba(255,255,255,0.45)", letterSpacing: 0.8, textTransform: "uppercase", marginBottom: 6 }}>🥇 Best pick</div>
              <div style={{ display: "flex", gap: 7 }}>
                {[1,2,3].map(n => (
                  <button key={n} onClick={() => handlePick("first", n)} style={{
                    flex: 1, border: "none", borderRadius: 9, padding: "12px 0", cursor: "pointer",
                    fontFamily: "'DM Sans', sans-serif", fontSize: 13, fontWeight: 700,
                    background: v.first === n ? G.gold : "rgba(255,255,255,0.08)",
                    color: v.first === n ? G.dark : v.second === n ? "rgba(255,255,255,0.25)" : "rgba(255,255,255,0.55)",
                    outline: "none", transition: "all 0.15s", lineHeight: 1.3,
                  }}>
                    <div style={{ fontFamily: "'Playfair Display', serif", fontSize: 18, fontWeight: 900 }}>{n}</div>
                    <div style={{ fontSize: 9, marginTop: 2 }}>{OPTS[n].short}</div>
                  </button>
                ))}
              </div>
            </div>
            <div>
              <div style={{ fontFamily: "'DM Sans', sans-serif", fontSize: 10, fontWeight: 700, color: "rgba(255,255,255,0.45)", letterSpacing: 0.8, textTransform: "uppercase", marginBottom: 6 }}>🥈 2nd pick</div>
              <div style={{ display: "flex", gap: 7 }}>
                {[1,2,3].map(n => (
                  <button key={n} onClick={() => handlePick("second", n)} style={{
                    flex: 1, border: "none", borderRadius: 9, padding: "12px 0", cursor: "pointer",
                    fontFamily: "'DM Sans', sans-serif", fontSize: 13, fontWeight: 700,
                    background: v.second === n ? `${G.gold}99` : "rgba(255,255,255,0.08)",
                    color: v.second === n ? G.dark : v.first === n ? "rgba(255,255,255,0.25)" : "rgba(255,255,255,0.55)",
                    outline: "none", transition: "all 0.15s", lineHeight: 1.3,
                  }}>
                    <div style={{ fontFamily: "'Playfair Display', serif", fontSize: 18, fontWeight: 900 }}>{n}</div>
                    <div style={{ fontSize: 9, marginTop: 2 }}>{OPTS[n].short}</div>
                  </button>
                ))}
              </div>
            </div>
            <button onClick={toggleIn} style={{ marginTop: 14, width: "100%", border: "1px solid rgba(255,255,255,0.15)", background: "transparent", color: "rgba(255,255,255,0.4)", cursor: "pointer", borderRadius: 8, padding: "8px 0", fontFamily: "'DM Sans', sans-serif", fontSize: 11 }}>opt out of the trip</button>
          </>
        )}
      </div>
      <div style={{ fontFamily: "'DM Sans', sans-serif", fontSize: 11, color: "rgba(255,255,255,0.25)", textAlign: "center", marginTop: 12 }}>
        Only you can see your ballot · Results go to the organizer only
      </div>
    </div>
  );
}

// ── Main ─────────────────────────────────────────────────────────
// ── Add-a-guy modal ───────────────────────────────────────────────
function AddGuyModal({ onClose }) {
  const [name, setName] = useState("");
  const [requestedBy, setRequestedBy] = useState("");
  const [note, setNote] = useState("");
  const [status, setStatus] = useState("idle"); // idle | sending | sent

  async function submit() {
    if (!name.trim()) return;
    setStatus("sending");
    await requestAddGuy({ name: name.trim(), requestedBy: requestedBy.trim(), note: note.trim() });
    setStatus("sent");
  }

  const field = {
    width: "100%", padding: "11px 13px", borderRadius: 9, outline: "none",
    border: `1.5px solid ${G.gold}44`, background: "rgba(255,255,255,0.06)",
    color: "#fff", fontFamily: "'DM Sans', sans-serif", fontSize: 14, marginBottom: 10,
  };

  return (
    <div onClick={onClose} style={{
      position: "fixed", inset: 0, zIndex: 50, background: "rgba(0,0,0,0.6)",
      display: "flex", alignItems: "center", justifyContent: "center", padding: 20,
    }}>
      <div onClick={e => e.stopPropagation()} style={{
        width: "100%", maxWidth: 380, background: "#12381E",
        border: `1.5px solid ${G.gold}55`, borderRadius: 16, padding: "22px 24px",
      }}>
        {status === "sent" ? (
          <div style={{ textAlign: "center" }}>
            <div style={{ fontSize: 34, marginBottom: 8 }}>📨</div>
            <div style={{ fontFamily: "'Playfair Display', serif", fontSize: 20, fontWeight: 700, color: "#fff", marginBottom: 6 }}>Request sent</div>
            <div style={{ fontFamily: "'DM Sans', sans-serif", fontSize: 13, color: "rgba(255,255,255,0.6)", marginBottom: 18, lineHeight: 1.5 }}>
              The organizer will get an email about adding <strong style={{ color: G.gold }}>{name}</strong>.
            </div>
            <button onClick={onClose} style={{ border: "none", borderRadius: 9, padding: "11px 24px", cursor: "pointer", background: G.gold, color: G.dark, fontFamily: "'DM Sans', sans-serif", fontSize: 14, fontWeight: 800 }}>Done</button>
          </div>
        ) : (
          <>
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 14 }}>
              <div style={{ fontFamily: "'Playfair Display', serif", fontSize: 20, fontWeight: 700, color: "#fff" }}>Add a guy</div>
              <button onClick={onClose} style={{ border: "none", background: "transparent", color: "rgba(255,255,255,0.4)", fontSize: 20, cursor: "pointer", lineHeight: 1 }}>×</button>
            </div>
            <div style={{ fontFamily: "'DM Sans', sans-serif", fontSize: 12, color: "rgba(255,255,255,0.5)", marginBottom: 14, lineHeight: 1.5 }}>
              Suggest someone for the trip — the organizer gets an email with the request.
            </div>
            <input style={field} placeholder="Who do you want to add? *" value={name} onChange={e => setName(e.target.value)} />
            <input style={field} placeholder="Your name" value={requestedBy} onChange={e => setRequestedBy(e.target.value)} />
            <textarea style={{ ...field, minHeight: 64, resize: "vertical" }} placeholder="Note (optional)" value={note} onChange={e => setNote(e.target.value)} />
            <button onClick={submit} disabled={!name.trim() || status === "sending"} style={{
              width: "100%", border: "none", borderRadius: 9, padding: "12px 0", marginTop: 4,
              cursor: name.trim() ? "pointer" : "not-allowed",
              background: name.trim() ? G.gold : "rgba(255,255,255,0.12)",
              color: name.trim() ? G.dark : "rgba(255,255,255,0.4)",
              fontFamily: "'DM Sans', sans-serif", fontSize: 14, fontWeight: 800,
            }}>{status === "sending" ? "Sending…" : "Send request"}</button>
          </>
        )}
      </div>
    </div>
  );
}

// ── Main ─────────────────────────────────────────────────────────
export default function GolfTrip() {
  const [tab, setTab] = useState("bermuda");
  const [votes, setVotes] = useState({});
  const [loaded, setLoaded] = useState(false);
  const [showAdd, setShowAdd] = useState(false);

  useEffect(() => {
    (async () => {
      const v = await loadVotes();
      setVotes(v);
      setLoaded(true);
    })();
  }, []);

  async function handleVote(name, rankObj) {
    setVotes(prev => ({ ...prev, [name]: rankObj }));
    const v = await saveVote(name, rankObj);
    setVotes(v);
  }

  const countIn = Object.keys(votes).filter(n => votes[n]?.in).length;
  const TABS = [
    { id: "bermuda", label: "🏝  Bermuda",      sub: "March 2027" },
    { id: "myrtle",  label: "🌴  Myrtle Beach", sub: "June 2027" },
    { id: "vote",    label: "🗳  Vote",          sub: countIn > 0 ? `${countIn}/${CREW.length} in` : "Join & rank" },
  ];

  return (
    <div style={{
      fontFamily: "'DM Sans', sans-serif",
      background: `linear-gradient(160deg, ${G.dark} 0%, #12381E 55%, #0E2A10 100%)`,
      minHeight: "100vh", paddingBottom: 60,
    }}>
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Playfair+Display:wght@700;900&family=DM+Sans:wght@400;500;600;700;800&display=swap');
        * { box-sizing: border-box; } body { margin: 0; }
      `}</style>

      {/* Hero */}
      <div style={{ textAlign: "center", padding: "44px 24px 30px", background: "linear-gradient(to bottom, rgba(0,0,0,0.3), transparent)" }}>
        {/* Masters-style badge */}
        <div style={{ display: "inline-flex", alignItems: "center", gap: 8, marginBottom: 14 }}>
          <div style={{ width: 28, height: 28, borderRadius: "50%", background: G.gold, display: "flex", alignItems: "center", justifyContent: "center", fontSize: 14 }}>⛳</div>
          <span style={{ fontFamily: "'DM Sans', sans-serif", fontSize: 10, fontWeight: 700, letterSpacing: 3, color: G.gold, textTransform: "uppercase" }}>Golf Trip · 2027</span>
          <div style={{ width: 28, height: 28, borderRadius: "50%", background: G.gold, display: "flex", alignItems: "center", justifyContent: "center", fontSize: 14 }}>⛳</div>
        </div>
        <div style={{ fontFamily: "'Playfair Display', serif", fontSize: "clamp(30px, 7vw, 54px)", fontWeight: 900, color: "#fff", lineHeight: 1.05, marginBottom: 6 }}>
          Where are we playing?
        </div>
        <div style={{ fontFamily: "'Playfair Display', serif", fontSize: 15, fontStyle: "italic", color: G.gold, marginBottom: 18, opacity: 0.8 }}>
          Thu → Sun · 3 nights · 5 rounds
        </div>

        {/* Preference note */}
        <div style={{
          display: "inline-block", maxWidth: 540, margin: "0 auto 22px",
          background: "rgba(201,168,76,0.1)", border: `1px solid ${G.gold}44`,
          borderRadius: 10, padding: "10px 16px",
        }}>
          <span style={{ fontFamily: "'DM Sans', sans-serif", fontSize: 12, color: "rgba(255,255,255,0.7)", lineHeight: 1.5 }}>
            📋 This is a vote for <strong style={{ color: G.gold }}>destination &amp; date preference</strong> — exact tee times, rooms, and pricing get dialed in with a travel agent once we lock a direction.
          </span>
        </div>

        {/* Crew */}
        <div style={{ display: "inline-flex", flexWrap: "wrap", gap: 6, justifyContent: "center", marginBottom: 14, maxWidth: 520 }}>
          {CREW.map(({ name }) => (
            <div key={name} style={{
              padding: "5px 12px", borderRadius: 20, fontSize: 12, fontWeight: 600,
              background: "rgba(201,168,76,0.1)", color: "rgba(255,255,255,0.7)",
              border: `1px dashed ${G.gold}55`,
            }}>? {name}</div>
          ))}
          <button onClick={() => setShowAdd(true)} style={{
            padding: "5px 12px", borderRadius: 20, fontSize: 12, fontWeight: 700,
            background: G.gold, color: G.dark, border: "none", cursor: "pointer",
          }}>+ Add a guy</button>
        </div>
        <div style={{ marginBottom: 22 }} />

        {/* Tab bar */}
        <div style={{ display: "inline-flex", gap: 4, background: "rgba(0,0,0,0.3)", borderRadius: 14, padding: 5, border: `1px solid ${G.gold}33` }}>
          {TABS.map(t => (
            <button key={t.id} onClick={() => setTab(t.id)} style={{
              background: tab === t.id ? G.gold : "transparent",
              color: tab === t.id ? G.dark : "rgba(255,255,255,0.5)",
              border: "none", borderRadius: 10, padding: "9px 18px",
              fontFamily: "'DM Sans', sans-serif", cursor: "pointer", transition: "all 0.18s", textAlign: "center",
            }}>
              <div style={{ fontSize: 13, fontWeight: 700 }}>{t.label}</div>
              <div style={{ fontSize: 10, marginTop: 1, opacity: 0.7 }}>{t.sub}</div>
            </button>
          ))}
        </div>
      </div>

      {/* Content */}
      <div style={{ maxWidth: 900, margin: "0 auto", padding: "0 20px" }}>
        {tab === "bermuda" && (
          <div style={{ display: "flex", flexDirection: "column", gap: 20 }}>
            {BERMUDA.map(pkg => <TripCard key={pkg.optNum} pkg={pkg} month="March" />)}
            <p style={{ fontFamily: "'DM Sans', sans-serif", fontSize: 12, color: `${G.gold}88`, lineHeight: 1.8, margin: "4px 4px 0" }}>
              <strong style={{ color: `${G.gold}CC` }}>Mid Ocean Club</strong> — public access Fridays only, built into both options on Day 2. &nbsp;·&nbsp;
              <strong style={{ color: `${G.gold}CC` }}>Note:</strong> Only 3 main courses on the island — Port Royal and Tucker's Point each appear twice across the 5-round schedule. &nbsp;·&nbsp;
              <strong style={{ color: `${G.gold}CC` }}>Transport:</strong> No rental cars in Bermuda — taxis or mopeds between hotel and courses.
            </p>
          </div>
        )}
        {tab === "myrtle" && (
          <div>
            <TripCard pkg={MYRTLE} month="June" />
            <p style={{ fontFamily: "'DM Sans', sans-serif", fontSize: 12, color: `${G.gold}88`, lineHeight: 1.8, textAlign: "center", marginTop: 16 }}>
              <strong style={{ color: `${G.gold}CC` }}>Logistics:</strong> Caledonia + True Blue in Pawleys Island (30 min south) · Dye Club + Moorland in Myrtle proper. &nbsp;·&nbsp;
              <strong style={{ color: `${G.gold}CC` }}>June weather:</strong> Hot and humid — lock in early tee times for the 36-hole days.
            </p>
          </div>
        )}
        {tab === "vote" && loaded && <VoteTab votes={votes} onVote={handleVote} />}
      </div>

      {showAdd && <AddGuyModal onClose={() => setShowAdd(false)} />}
    </div>
  );
}
