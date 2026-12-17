import { useEffect, useState } from "react";
import Image from "./archive-image";
import Link from "next/link";
import ThemeToggle from "./theme-toggle";
import Play from "@mui/icons-material/PlayArrowRounded";
import Pause from "@mui/icons-material/PauseRounded";
import Trophy from "@mui/icons-material/EmojiEvents";
import FilmIcon from "@mui/icons-material/TheatersOutlined";
import Left from "@mui/icons-material/ChevronLeft";
import Right from "@mui/icons-material/ChevronRight";
import Close from "@mui/icons-material/Close";
import { Film, Entry, Key, categories, entries, keys, years } from "./archive";

type Props = { list: Film[]; year: number };
function Nominees({
  items,
  open,
  hidden = false,
}: {
  items: Entry[];
  open?: (f: Film) => void;
  hidden?: boolean;
}) {
  return (
    <div className={"nominees " + items[0]?.key}>
      {items.map((n) => {
        const place = hidden
          ? ""
          : n.rank === "Winner"
            ? "gold"
            : n.rank === "Second"
              ? "silver"
              : "";
        const card = (
          <>
            <div className={"portrait " + place}>
              <Image
                src={n.image}
                alt=""
                fill
                sizes={
                  n.key === "scene"
                    ? "(max-width:760px) 47vw, 32vw"
                    : "(max-width:760px) 32vw, 16vw"
                }
              />
              {place && (
                <span
                  className="medal"
                  aria-label={place === "gold" ? "Winner" : "Runner-up"}
                >
                  <Trophy />
                </span>
              )}
            </div>
            <strong>{n.name}</strong>
            <small>{n.detail}</small>
          </>
        );
        return open ? (
          <button key={n.image} onClick={() => open(n.f)}>
            {card}
          </button>
        ) : (
          <div key={n.image}>{card}</div>
        );
      })}
    </div>
  );
}
const leads: Record<number, string> = { 2025: "TIT", 2024: "LOA", 2023: "PRE" };
export function Awards({
  list,
  year,
  open,
}: Props & { open: (f: Film) => void }) {
  const [index, select] = useState(0);
  const scenes = entries(list, "scene").sort(
    (a, b) => Number(b.f.id === leads[year]) - Number(a.f.id === leads[year]),
  );
  const still = scenes[index % scenes.length];
  const count = keys.reduce((n, k) => n + entries(list, k).length, 0);
  const edition = years.length - years.indexOf(year);
  return (
    <>
      <div className="mobileYears">
        {years.map((y) => (
          <Link
            key={y}
            aria-current={y === year ? "page" : undefined}
            href={"/awards/" + y}
          >
            {y}
          </Link>
        ))}
      </div>
      <header>
        {still && (
          <Image
            className="backdrop"
            key={still.image}
            alt=""
            src={still.image}
            fill
            priority
            sizes="(max-width:760px) 100vw, 75vw"
          />
        )}
        <div className="heroCopy">
          <p className="eyebrow">
            <i />
            The {edition}
            {["th", "st", "nd", "rd"][edition] ?? "th"} Noah Oscars
          </p>
          <h1>{year} Awards</h1>
          <p className="summary">
            {list.length} films <span>•</span> {keys.length} categories{" "}
            <span>•</span> {count} nominations
          </p>
          <div className="actions">
            <Link className="btn primary" href={"/reveal/" + year}>
              <Play />
              Play ceremony
            </Link>
            <Link className="btn" href={"/films/" + year}>
              <FilmIcon />
              View films
            </Link>
          </div>
        </div>
        {still && (
          <div className="slider">
            <button onClick={() => open(still.f)}>
              {still.f.title} ({still.f.release})
            </button>
            <button
              className="circle"
              aria-label="Previous still"
              onClick={() =>
                select((index + scenes.length - 1) % scenes.length)
              }
            >
              <Left />
            </button>
            <button
              className="circle"
              aria-label="Next still"
              onClick={() => select((index + 1) % scenes.length)}
            >
              <Right />
            </button>
          </div>
        )}
      </header>
      {keys.map((k, i) => (
        <section key={k}>
          <div className="sectionTitle">
            <h2>{categories[k]}</h2>
            <hr />
            {!i && (
              <div className="legend">
                <Trophy className="gold" />
                Winner <Trophy className="silver" />
                Runner-up
              </div>
            )}
          </div>
          <Nominees items={entries(list, k)} open={open} />
        </section>
      ))}
    </>
  );
}
const order: Key[] = ["supporting", "actor", "scene", "ending", "movie"];
export function Reveal({ list, year }: Props) {
  const [step, go] = useState(0),
    [playing, play] = useState(false);
  const end = order.length * 2;
  const key = order[Math.floor(step / 2)];
  const items = key ? entries(list, key) : [];
  const winner = items.find((n) => n.rank === "Winner"),
    second = items.find((n) => n.rank === "Second");
  useEffect(() => {
    if (!playing || step === end) return;
    const timer = setTimeout(() => go(step + 1), step % 2 ? 6500 : 9000);
    return () => clearTimeout(timer);
  }, [playing, step, end]);
  useEffect(() => {
    function handle(e: KeyboardEvent) {
      if (e.key === "ArrowRight" || e.key === "ArrowLeft") {
        play(false);
        go((s) =>
          Math.max(0, Math.min(end, s + (e.key === "ArrowRight" ? 1 : -1))),
        );
      }
    }
    window.addEventListener("keydown", handle);
    return () => window.removeEventListener("keydown", handle);
  }, [end]);
  return (
    <div className="show">
      <div className="bar">
        <span className="eyebrow">{year} Noah Oscars</span>
        <ThemeToggle />
        <Link
          className="circle"
          aria-label="Exit ceremony"
          href={"/awards/" + year}
        >
          <Close />
        </Link>
      </div>
      <div key={step} className="stage" aria-live="polite">
        {step === end ? (
          <>
            <h1>That’s a wrap.</h1>
            <Link className="btn" href={"/awards/" + year}>
              All awards
            </Link>
          </>
        ) : (
          <>
            <p className="eyebrow">{step % 2 ? "Winner" : "The nominees"}</p>
            <h1>{categories[key]}</h1>
            {step % 2 && winner ? (
              <div className="result">
                <Image width={250} height={320} src={winner.image} alt="" />
                <div>
                  <Trophy />
                  <h2>{winner.name}</h2>
                  <p>{winner.detail}</p>
                  <p>Runner-up · {second?.name}</p>
                </div>
              </div>
            ) : (
              <Nominees items={items} hidden />
            )}
          </>
        )}
      </div>
      <div className="controls">
        <button
          className="circle"
          disabled={!step}
          aria-label="Previous slide"
          onClick={() => {
            play(false);
            go(step - 1);
          }}
        >
          <Left />
        </button>
        <button
          className="btn primary"
          onClick={() => {
            play(false);
            go((step + 1) % (end + 1));
          }}
        >
          {step === end
            ? "Replay"
            : step % 2
              ? step === end - 1
                ? "Finish"
                : "Next category"
              : "Reveal winner"}
          <Right />
        </button>
        {step !== end && (
          <button className="btn" onClick={() => play(!playing)}>
            {playing ? <Pause /> : <Play />}
            {playing ? "Pause" : "Autoplay"}
          </button>
        )}
        <span>
          {step + 1} / {end + 1}
        </span>
      </div>
    </div>
  );
}
