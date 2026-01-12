import { useEffect, useMemo, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";

const SLIDES = [
  {
    id: "life",
    mode: "life",
    time: "7:59",
    title: "Life Calendar",
    subtitle: "Your life progress in weeks.",
    kind: "dots-life",
    tags: [
      { side: "left", top: 120, rot: -6, strong: "Rhythm", text: "52 weeks = one year" },
      { side: "left", top: 210, rot: 4, strong: "Focus", text: "less noise, more meaning" },
      { side: "right", top: 120, rot: 6, strong: "Clarity", text: "progress in one glance" },
      { side: "right", top: 210, rot: -4, strong: "Routine", text: "updates daily on lock screen" },
    ],
  },
  {
    id: "year",
    mode: "year",
    time: "8:00",
    title: "Year Calendar",
    subtitle: "Track the current year's progress.",
    kind: "dots-year",
    tags: [
      { side: "left", top: 120, rot: -6, strong: "Today", text: "the day is highlighted" },
      { side: "left", top: 210, rot: 4, strong: "Momentum", text: "small steps add up" },
      { side: "right", top: 120, rot: 6, strong: "Discipline", text: "gentle accountability" },
      { side: "right", top: 210, rot: -4, strong: "Calm", text: "minimal by design" },
    ],
  },
  {
    id: "goal",
    mode: "goal",
    time: "8:00",
    title: "Goal Calendar",
    subtitle: "Count down to your deadline.",
    kind: "goal",
    tags: [
      { side: "left", top: 120, rot: -6, strong: "Deadline", text: "turns into direction" },
      { side: "left", top: 210, rot: 4, strong: "Plan", text: "visible even when busy" },
      { side: "right", top: 120, rot: 6, strong: "Sprint", text: "avoid burnout" },
      { side: "right", top: 210, rot: -4, strong: "Control", text: "no extra apps" },
    ],
  },
];

const IPHONE_MODELS = [
  { label: "iPhone 15 / 15 Pro / 16", w: 1179, h: 2556 },
  { label: "iPhone 15 Pro Max", w: 1290, h: 2796 },
  { label: "iPhone 14 Pro", w: 1179, h: 2556 },
  { label: "iPhone 13 / 14", w: 1170, h: 2532 },
  { label: "iPhone 12 mini / 13 mini", w: 1080, h: 2340 },
];

function isoToday() {
  const d = new Date();
  const yyyy = d.getFullYear();
  const mm = String(d.getMonth() + 1).padStart(2, "0");
  const dd = String(d.getDate()).padStart(2, "0");
  return `${yyyy}-${mm}-${dd}`;
}
function clamp2(v, a, b) {
  const n = Number(v);
  if (!Number.isFinite(n)) return a;
  return Math.max(a, Math.min(b, n));
}

export default function App() {
  // hero phone slides
  const [index, setIndex] = useState(0);
  const slide = SLIDES[index];

  // iOS modal pages
  const [installOpen, setInstallOpen] = useState(false);
  const [page, setPage] = useState(0); // 0 choose, 1 steps

  // settings
  const [mode, setMode] = useState("life");
  const [dob, setDob] = useState("1999-05-20");
  const [years, setYears] = useState(90);
  const [year, setYear] = useState(new Date().getFullYear());
  const [start, setStart] = useState(isoToday());
  const [target, setTarget] = useState("2026-12-31");
  const [label, setLabel] = useState("My Goal");
  const [modelIdx, setModelIdx] = useState(0);

  // restore
  useEffect(() => {
    try {
      const raw = localStorage.getItem("lifeCalendarSettings");
      if (!raw) return;
      const s = JSON.parse(raw);
      if (s.mode) setMode(s.mode);
      if (s.dob) setDob(s.dob);
      if (typeof s.years === "number") setYears(s.years);
      if (typeof s.year === "number") setYear(s.year);
      if (s.start) setStart(s.start);
      if (s.target) setTarget(s.target);
      if (s.label) setLabel(s.label);
      if (typeof s.modelIdx === "number") setModelIdx(s.modelIdx);
    } catch {}
  }, []);

  // save
  useEffect(() => {
    try {
      localStorage.setItem(
        "lifeCalendarSettings",
        JSON.stringify({ mode, dob, years, year, start, target, label, modelIdx })
      );
    } catch {}
  }, [mode, dob, years, year, start, target, label, modelIdx]);

  const dots = useMemo(() => {
    if (slide.kind === "dots-life") return makeDots(20, 18, 170);
    if (slide.kind === "dots-year") return makeDots(18, 18, 210);
    return null;
  }, [slide.kind]);

  const origin = typeof window !== "undefined" ? window.location.origin : "";
  const url = useMemo(() => {
    const m = IPHONE_MODELS[modelIdx];
    const u = new URL(`${origin}/api/wallpaper/${mode}`);
    u.searchParams.set("w", String(m.w));
    u.searchParams.set("h", String(m.h));
    if (mode === "life") {
      u.searchParams.set("dob", dob);
      u.searchParams.set("years", String(years));
    } else if (mode === "year") {
      u.searchParams.set("year", String(year));
    } else {
      u.searchParams.set("start", start);
      u.searchParams.set("target", target);
      u.searchParams.set("label", label);
    }
    return u.toString();
  }, [origin, modelIdx, mode, dob, years, year, start, target, label]);

  async function copyUrl() {
    try {
      await navigator.clipboard.writeText(url);
    } catch {
      const ta = document.createElement("textarea");
      ta.value = url;
      document.body.appendChild(ta);
      ta.select();
      document.execCommand("copy");
      ta.remove();
    }
  }

  const go = (dir) => {
    setIndex((i) => {
      const n = i + dir;
      if (n < 0) return SLIDES.length - 1;
      if (n >= SLIDES.length) return 0;
      return n;
    });
  };

  const openInstall = (m) => {
    setMode(m);
    setPage(0);
    setInstallOpen(true);
  };

  return (
    <>
      {/* animated background */}
      <motion.div className="orb a" animate={{ x: [0, 25, 0], y: [0, 12, 0] }} transition={{ duration: 9, repeat: Infinity, ease: "easeInOut" }} />
      <motion.div className="orb b" animate={{ x: [0, -20, 0], y: [0, 14, 0] }} transition={{ duration: 11, repeat: Infinity, ease: "easeInOut" }} />
      <motion.div className="orb c" animate={{ x: [0, 18, 0], y: [0, -10, 0] }} transition={{ duration: 13, repeat: Infinity, ease: "easeInOut" }} />
      <div className="noise" />

      <div className="container">
        <div className="topPill">
          <span className="pillLink">Guides</span>
          <span className="pillLink">Support</span>
          <button className="pillCta" onClick={() => alert("Coming soon")}>Remix for free</button>
        </div>

        <section className="hero">
          <motion.h1
            className="h1"
            initial={{ opacity: 0, y: 14 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.7, ease: [0.22, 1, 0.36, 1] }}
          >
            Minimalist wallpapers
            <br />
            for mindful living.
          </motion.h1>

          <motion.p
            className="sub"
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.7, delay: 0.05, ease: [0.22, 1, 0.36, 1] }}
          >
            Visualize your life, your year, or your goal at a glance.
            <br />
            Updated automatically on your lock screen.
          </motion.p>

          <div className="stage">
            {slide.tags.map((t, i) => {
              const cls =
                t.side === "left"
                  ? i === 0 ? "floatTag tagLeft1" : "floatTag tagLeft2"
                  : i === 2 ? "floatTag tagRight1" : "floatTag tagRight2";
              return (
                <motion.div
                  key={i}
                  className={cls}
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.5, delay: 0.05 * i }}
                >
                  <div style={{ width: 10, height: 10, borderRadius: 999, background: "rgba(0,0,0,.18)" }} />
                  <div>
                    <strong>{t.strong}</strong>
                    <div style={{ fontSize: 12, opacity: 0.75 }}>{t.text}</div>
                  </div>
                </motion.div>
              );
            })}

            <div className="phoneWrap">
              <div className="phone" />
              <div className="phoneBezel">
                <div className="dynamicIsland" />
                <div className="carouselViewport">
                  <Carousel index={index} onPrev={() => go(-1)} onNext={() => go(1)}>
                    <Slide title={slide.title} subtitle={slide.subtitle} time={slide.time} dots={dots} kind={slide.kind} />
                  </Carousel>
                </div>
              </div>
            </div>
          </div>

          <div className="controls">
            <button className="arrowBtn" onClick={() => go(-1)} aria-label="Prev">‹</button>
            {SLIDES.map((s, i) => (
              <div key={s.id} className={"pip " + (i === index ? "on" : "")} />
            ))}
            <button className="arrowBtn" onClick={() => go(1)} aria-label="Next">›</button>
          </div>

          <div className="copy">
            <div className="cta">
              <motion.button
                className="primaryCta"
                whileHover={{ y: -1 }}
                whileTap={{ scale: 0.98 }}
                onClick={() => openInstall(slide.mode)}
              >
                Install on iPhone
              </motion.button>

              <motion.button
                className="secondary"
                whileTap={{ scale: 0.98 }}
                onClick={() => go(1)}
              >
                Next demo →
              </motion.button>
            </div>

            <div className="footerText">
              Tip: swipe the phone (drag left/right) or use arrows.
            </div>
          </div>
        </section>

        {/* iOS-only modal with pages */}
        <AnimatePresence>
          {installOpen && (
            <Modal onClose={() => setInstallOpen(false)}>
              <div className="iosHeader">
                <div className="appleLogo" aria-hidden="true">
                  <span className="appleGlyph"></span>
                </div>
                <div>
                  <h2 className="modalTitle" style={{ margin: 0 }}>
                    {page === 0 ? "Install on iPhone" : "Installation Steps (iOS)"}
                  </h2>
                  <div className="modalSub">
                    {page === 0
                      ? "Select iOS below to continue."
                      : "Set it up once — it will refresh daily."}
                  </div>
                </div>
              </div>

              <div className="pageDots">
                <div className={"pageDot " + (page === 0 ? "on" : "")} />
                <div className={"pageDot " + (page === 1 ? "on" : "")} />
              </div>

              <AnimatePresence mode="wait" initial={false}>
                {page === 0 ? (
                  <motion.div
                    key="page0"
                    initial={{ opacity: 0, x: 18 }}
                    animate={{ opacity: 1, x: 0 }}
                    exit={{ opacity: 0, x: -18 }}
                    transition={{ duration: 0.22, ease: [0.22, 1, 0.36, 1] }}
                    style={{ marginTop: 18 }}
                  >
                    <div className="iosCardHint">
                      You’re installing:{" "}
                      <b style={{ color: "rgba(244,244,245,.92)" }}>{mode.toUpperCase()}</b>
                      <div style={{ marginTop: 8, opacity: 0.9 }}>
                        Next you will set wallpaper settings and copy a URL into Shortcuts.
                      </div>
                    </div>

                    <div className="modalFooter" style={{ justifyContent: "space-between" }}>
                      <button className="btn" onClick={() => setInstallOpen(false)}>Close</button>
                      <button className="btn btnPrimary" onClick={() => setPage(1)} style={{ width: 160 }}>
                        Next →
                      </button>
                    </div>
                  </motion.div>
                ) : (
                  <motion.div
                    key="page1"
                    initial={{ opacity: 0, x: 18 }}
                    animate={{ opacity: 1, x: 0 }}
                    exit={{ opacity: 0, x: -18 }}
                    transition={{ duration: 0.22, ease: [0.22, 1, 0.36, 1] }}
                    style={{ marginTop: 18 }}
                  >
                    <div className="steps">
                      <div className="step">
                        <div className="stepTitleRow">
                          <div className="stepNum">1</div>
                          <div style={{ width: "100%" }}>
                            <p className="stepTitle">Define your wallpaper</p>

                            <div className="stepBody">
                              {mode === "life" && (
                                <>
                                  <div style={{ color: "rgba(244,244,245,.55)", fontSize: 12 }}>Your Birthday</div>
                                  <div className="formRow">
                                    <input
                                      className="input"
                                      type="number"
                                      placeholder="Year"
                                      value={dob.slice(0, 4)}
                                      onChange={(e) => {
                                        const y = e.target.value.padStart(4, "0").slice(0, 4);
                                        setDob(`${y}-${dob.slice(5, 7)}-${dob.slice(8, 10)}`);
                                      }}
                                    />
                                    <input
                                      className="input"
                                      type="number"
                                      placeholder="Month"
                                      value={dob.slice(5, 7)}
                                      onChange={(e) => {
                                        const m = clamp2(e.target.value, 1, 12);
                                        setDob(`${dob.slice(0, 4)}-${String(m).padStart(2, "0")}-${dob.slice(8, 10)}`);
                                      }}
                                    />
                                    <input
                                      className="input"
                                      type="number"
                                      placeholder="Day"
                                      value={dob.slice(8, 10)}
                                      onChange={(e) => {
                                        const d = clamp2(e.target.value, 1, 31);
                                        setDob(`${dob.slice(0, 4)}-${dob.slice(5, 7)}-${String(d).padStart(2, "0")}`);
                                      }}
                                    />
                                  </div>

                                  <div style={{ marginTop: 10 }}>
                                    <div style={{ color: "rgba(244,244,245,.55)", fontSize: 12 }}>
                                      Expected lifespan (years)
                                    </div>
                                    <input
                                      className="input"
                                      type="number"
                                      min={40}
                                      max={120}
                                      value={years}
                                      onChange={(e) => setYears(clamp2(e.target.value, 40, 120))}
                                    />
                                  </div>
                                </>
                              )}

                              {mode === "year" && (
                                <>
                                  <div style={{ color: "rgba(244,244,245,.55)", fontSize: 12 }}>Year</div>
                                  <div className="formRow">
                                    <input
                                      className="input"
                                      type="number"
                                      value={year}
                                      onChange={(e) => setYear(Number(e.target.value))}
                                    />
                                    <div />
                                    <div />
                                  </div>
                                </>
                              )}

                              {mode === "goal" && (
                                <>
                                  <div style={{ color: "rgba(244,244,245,.55)", fontSize: 12 }}>Goal</div>
                                  <div className="formRow">
                                    <input
                                      className="input"
                                      value={label}
                                      onChange={(e) => setLabel(e.target.value)}
                                      placeholder="Goal name"
                                    />
                                    <input className="input" type="date" value={start} onChange={(e) => setStart(e.target.value)} />
                                    <input className="input" type="date" value={target} onChange={(e) => setTarget(e.target.value)} />
                                  </div>
                                </>
                              )}

                              <div style={{ marginTop: 12, color: "rgba(244,244,245,.55)", fontSize: 12 }}>
                                iPhone model
                              </div>
                              <select className="select" value={modelIdx} onChange={(e) => setModelIdx(Number(e.target.value))}>
                                {IPHONE_MODELS.map((m, i) => (
                                  <option key={m.label} value={i}>{m.label}</option>
                                ))}
                              </select>

                              <div className="codeBox">
                                <span>{url}</span>
                                <button className="copyBtn" onClick={copyUrl}>Copy</button>
                              </div>

                              <div className="warn">
                                Important: In <b>Set Wallpaper Photo</b>, tap the arrow (→) to show options and disable
                                <b> Crop to Subject</b> and <b>Show Preview</b>.
                              </div>
                            </div>
                          </div>
                        </div>
                      </div>

                      <div className="step">
                        <div className="stepTitleRow">
                          <div className="stepNum">2</div>
                          <div>
                            <p className="stepTitle">Create an automation</p>
                            <div className="stepBody">
                              Open <b>Shortcuts</b> → <b>Automation</b> → <b>New Automation</b> → <b>Time of Day</b> (e.g. 6:00 AM) → Repeat Daily → Select <b>Run Immediately</b>.
                            </div>
                          </div>
                        </div>
                      </div>

                      <div className="step">
                        <div className="stepTitleRow">
                          <div className="stepNum">3</div>
                          <div>
                            <p className="stepTitle">Create a shortcut</p>
                            <div className="stepBody">
                              Add actions:
                              <div style={{ marginTop: 8 }}>
                                <span className="kbd">Get Contents of URL</span> → paste the URL above
                              </div>
                              <div style={{ marginTop: 6 }}>
                                <span className="kbd">Set Wallpaper Photo</span> → choose <b>Lock Screen</b>
                              </div>
                            </div>
                          </div>
                        </div>
                      </div>
                    </div>

                    <div className="modalFooter" style={{ justifyContent: "space-between" }}>
                      <button className="btn" onClick={() => setPage(0)}>Back</button>
                      <button className="btn" onClick={() => setInstallOpen(false)}>Close</button>
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>
            </Modal>
          )}
        </AnimatePresence>
      </div>
    </>
  );
}

/** swipe carousel inside phone */
function Carousel({ children, index, onPrev, onNext }) {
  return (
    <div style={{ width: "100%", height: "100%", position: "relative" }}>
      <AnimatePresence mode="popLayout" initial={false}>
        <motion.div
          key={index}
          style={{ width: "100%", height: "100%" }}
          initial={{ opacity: 0, x: 40 }}
          animate={{ opacity: 1, x: 0 }}
          exit={{ opacity: 0, x: -40 }}
          transition={{ duration: 0.28, ease: [0.22, 1, 0.36, 1] }}
          drag="x"
          dragConstraints={{ left: 0, right: 0 }}
          dragElastic={0.22}
          onDragEnd={(_, info) => {
            const x = info.offset.x;
            if (x < -80) onNext();
            else if (x > 80) onPrev();
          }}
        >
          {children}
        </motion.div>
      </AnimatePresence>

      <motion.div
        style={{
          position: "absolute",
          top: 10,
          left: "50%",
          transform: "translateX(-50%)",
          width: 68,
          height: 6,
          borderRadius: 999,
          background: "rgba(255,255,255,.12)",
          zIndex: 4,
        }}
        animate={{ opacity: [0.6, 0.25, 0.6] }}
        transition={{ duration: 2.4, repeat: Infinity }}
      />
    </div>
  );
}

function Slide({ title, subtitle, time, dots, kind }) {
  return (
    <div className="slide">
      <div className="slideInner">
        <div className="clock">{time}</div>

        {kind === "goal" ? (
          <div className="goalBar">
            <motion.div
              className="goalFill"
              initial={{ width: "0%" }}
              animate={{ width: "42%" }}
              transition={{ duration: 0.9, ease: [0.22, 1, 0.36, 1] }}
            />
          </div>
        ) : (
          <div className="dotsGrid" style={{ gridTemplateColumns: `repeat(${dots.cols}, 8px)` }}>
            {dots.arr.map((on, i) => (
              <motion.div
                key={i}
                className={"dot " + (on ? "on" : "")}
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                transition={{ delay: Math.min(i * 0.003, 0.35) }}
              />
            ))}
          </div>
        )}

        <div style={{ textAlign: "center", opacity: 0.92 }}>
          <div style={{ fontWeight: 900, marginTop: 10 }}>{title}</div>
          <div style={{ fontSize: 12, opacity: 0.65, maxWidth: 260, marginTop: 6 }}>
            {subtitle}
          </div>
        </div>
      </div>
    </div>
  );
}

function Modal({ children, onClose }) {
  return (
    <motion.div
      className="modalOverlay"
      onMouseDown={onClose}
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      transition={{ duration: 0.18 }}
    >
      <motion.div
        className="modal"
        onMouseDown={(e) => e.stopPropagation()}
        initial={{ opacity: 0, y: 18, scale: 0.985 }}
        animate={{ opacity: 1, y: 0, scale: 1 }}
        exit={{ opacity: 0, y: 14, scale: 0.985 }}
        transition={{ type: "spring", stiffness: 220, damping: 22 }}
      >
        {children}
      </motion.div>
    </motion.div>
  );
}

function makeDots(cols, rows, filled) {
  const total = cols * rows;
  const arr = Array.from({ length: total }, (_, i) => i < filled);
  return { cols, rows, arr };
}
