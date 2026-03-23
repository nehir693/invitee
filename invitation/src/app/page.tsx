"use client";

import { useEffect, useMemo, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";

type EnvelopeStage = "idle" | "seal" | "flap" | "card" | "open";

function Countdown({ targetDate }: { targetDate: string }) {
  const [timeLeft, setTimeLeft] = useState({ d: 0, h: 0, m: 0, s: 0 });

  useEffect(() => {
    if (!targetDate) {
      setTimeLeft({ d: 0, h: 0, m: 0, s: 0 });
      return;
    }

    const tick = () => {
      const diff = new Date(targetDate).getTime() - Date.now();
      if (diff <= 0) {
        setTimeLeft({ d: 0, h: 0, m: 0, s: 0 });
        return;
      }

      setTimeLeft({
        d: Math.floor(diff / (1000 * 60 * 60 * 24)),
        h: Math.floor((diff / (1000 * 60 * 60)) % 24),
        m: Math.floor((diff / (1000 * 60)) % 60),
        s: Math.floor((diff / 1000) % 60)
      });
    };

    tick();
    const id = setInterval(tick, 1000);
    return () => clearInterval(id);
  }, [targetDate]);

  const blocks = [
    { label: "Days", value: timeLeft.d },
    { label: "Hours", value: timeLeft.h },
    { label: "Minutes", value: timeLeft.m },
    { label: timeLeft.s < 10 ? "Seconds" : "Seconds", value: timeLeft.s }
  ];

  return (
    <div className="grid grid-cols-4 gap-2">
      {blocks.map((b) => (
        <div key={b.label} className="rounded-xl bg-white/75 px-2 py-3 text-center">
          <p className="text-lg font-bold">{String(b.value).padStart(2, "0")}</p>
          <p className="text-[10px] uppercase tracking-widest text-ink/60">{b.label}</p>
        </div>
      ))}
    </div>
  );
}

export default function HomePage() {
  const [stage, setStage] = useState<EnvelopeStage>("idle");

  const [names, setNames] = useState("");
  const [eventDate, setEventDate] = useState("");
  const [eventTime, setEventTime] = useState("");
  const [location, setLocation] = useState("");
  const [backgroundImage, setBackgroundImage] = useState("");

  const opened = stage === "open";

  const countdownTarget = useMemo(() => {
    if (!eventDate) return "";
    return eventTime ? `${eventDate}T${eventTime}` : `${eventDate}T00:00`;
  }, [eventDate, eventTime]);

  const openEnvelope = async () => {
    if (stage !== "idle") return;
    setStage("seal");
    await new Promise((r) => setTimeout(r, 260));
    setStage("flap");
    await new Promise((r) => setTimeout(r, 620));
    setStage("card");
    await new Promise((r) => setTimeout(r, 680));
    setStage("open");
  };

  const onBackgroundChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = (ev) => {
      const value = ev.target?.result;
      if (typeof value === "string") setBackgroundImage(value);
    };
    reader.readAsDataURL(file);
  };

  const mapsHref = location
    ? `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(location)}`
    : "";

  return (
    <main className="min-h-screen bg-gradient-to-b from-[#f9f3ea] to-[#eadfce] p-4 pb-10">
      <AnimatePresence mode="wait">
        {!opened ? (
          <motion.section
            key="envelope"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="mx-auto flex min-h-[90vh] w-full max-w-md items-center justify-center"
          >
            <motion.button
              onClick={openEnvelope}
              whileTap={{ scale: stage === "idle" ? 0.985 : 1 }}
              className="relative h-64 w-full rounded-xl border border-[#dccdb8] bg-[#f5eada] shadow-soft"
            >
              {/* Card */}
              <motion.div
                initial={{ y: 70, opacity: 0.45 }}
                animate={{
                  y: stage === "card" || stage === "open" ? -12 : 70,
                  opacity: stage === "card" || stage === "open" ? 1 : 0.45
                }}
                transition={{ duration: 0.72, ease: [0.22, 1, 0.36, 1] }}
                className="absolute left-1/2 top-[34%] h-40 w-[86%] -translate-x-1/2 rounded-xl border border-white/70 bg-white/85 p-4 shadow-soft"
              >
                <p className="text-center text-[10px] uppercase tracking-[0.2em] text-ink/55">
                  Premium Invitation
                </p>
                <p className="mt-2 text-center text-2xl font-semibold text-ink">
                  {names || "Enter the Names"}
                </p>
              </motion.div>

              {/* Flap */}
              <motion.div
                initial={{ rotateX: 0 }}
                animate={{ rotateX: stage === "flap" || stage === "card" ? -168 : 0 }}
                transition={{ duration: 0.62, ease: [0.25, 1, 0.5, 1] }}
                className="absolute left-0 top-0 z-20 h-1/2 w-full origin-top rounded-t-xl bg-[#efdfc8]"
                style={{ clipPath: "polygon(0 100%, 50% 0, 100% 100%)" }}
              />

              {/* Seal */}
              <div className="absolute inset-0 flex items-center justify-center">
                <motion.div
                  animate={{
                    opacity: stage === "seal" || stage === "flap" || stage === "card" ? 0.22 : 1,
                    scale: stage === "seal" ? 0.86 : 1,
                    rotate: stage === "seal" ? 10 : 0
                  }}
                  transition={{ duration: 0.28 }}
                  className="relative rounded-full bg-[#bfa14a] px-5 py-5 shadow"
                >
                  <span className="text-xs font-semibold text-white">Open</span>
                  <motion.span
                    aria-hidden
                    animate={{
                      opacity: stage === "seal" ? 0.8 : 0,
                      rotate: stage === "seal" ? 24 : 0
                    }}
                    className="pointer-events-none absolute left-1/2 top-1/2 h-[2px] w-8 -translate-x-1/2 -translate-y-1/2 rounded bg-white"
                  />
                </motion.div>
              </div>

              <p className="absolute bottom-6 left-0 right-0 text-center text-[11px] uppercase tracking-[0.2em] text-ink/60">
                Tap Envelope to Open
              </p>
            </motion.button>
          </motion.section>
        ) : (
          <motion.section
            key="builder"
            initial={{ opacity: 0, y: 14 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6 }}
            className="mx-auto flex w-full max-w-md flex-col gap-4"
          >
            {/* Invitation Preview */}
            <div
              className="panel relative overflow-hidden p-5"
              style={{
                backgroundImage: backgroundImage ? `url(${backgroundImage})` : undefined,
                backgroundSize: "cover",
                backgroundPosition: "center"
              }}
            >
              {backgroundImage && <div className="absolute inset-0 bg-black/35" />}
              <div className="relative z-10">
                <p className="text-center text-xs uppercase tracking-[0.25em] text-ink/70">
                  Digital Invitation
                </p>
                <h1 className="mt-2 text-center text-4xl font-semibold text-white drop-shadow">
                  {names || "Enter the Names"}
                </h1>
                <p className="mt-3 text-center text-sm text-white/95">
                  You are invited to our special event.
                </p>
              </div>
            </div>

            {/* Background Upload */}
            <section className="panel p-5">
              <label className="label">Background Image</label>
              <input type="file" accept="image/*" onChange={onBackgroundChange} className="input" />
            </section>

            {/* Name */}
            <section className="panel p-5">
              <label className="label">Names</label>
              <input
                className="input"
                placeholder="Enter the Names"
                value={names}
                onChange={(e) => setNames(e.target.value)}
              />
            </section>

            {/* Date Time Location */}
            <section className="panel p-5">
              <label className="label">Event Details</label>
              <div className="space-y-3">
                <input
                  type="date"
                  className="input"
                  value={eventDate}
                  onChange={(e) => setEventDate(e.target.value)}
                />
                <input
                  type="time"
                  className="input"
                  value={eventTime}
                  onChange={(e) => setEventTime(e.target.value)}
                />
                <input
                  className="input"
                  placeholder="Enter the Location"
                  value={location}
                  onChange={(e) => setLocation(e.target.value)}
                />
              </div>
            </section>

            {/* Countdown */}
            <section className="panel p-5">
              <label className="label">Live Countdown</label>
              <Countdown targetDate={countdownTarget} />
            </section>

            {/* Google Maps */}
            <section className="panel p-5">
              <label className="label">Location Link</label>
              {mapsHref ? (
                <a
                  href={mapsHref}
                  target="_blank"
                  rel="noreferrer"
                  className="block rounded-xl bg-ink px-4 py-3 text-center text-sm font-medium text-white"
                >
                  Open in Google Maps
                </a>
              ) : (
                <p className="text-sm text-ink/70">Enter a location to enable Google Maps button.</p>
              )}
            </section>
          </motion.section>
        )}
      </AnimatePresence>
    </main>
  );
}