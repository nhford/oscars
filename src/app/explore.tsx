import { useEffect, useState } from "react";
import Image from "./archive-image";
import Link from "next/link";
import {
  Film,
  films,
  years,
  gradeScale,
  gradeNote,
  watchLabel,
  grade,
  poster,
  allEntries,
  source,
  top,
} from "./archive";

type Props = { open: (f: Film) => void };
function Grid({
  list,
  open,
  hide = false,
}: Props & { list: Film[]; hide?: boolean }) {
  if (!list.length) return <p>No matching films.</p>;
  return (
    <div className="grid">
      {list.map((f) => (
        <button key={f.id} onClick={() => open(f)}>
          <div className="portrait">
            <Image
              src={poster(f)}
              fill
              sizes="(max-width:760px) 33vw, 16vw"
              alt=""
            />
            {!hide && <b>{f.grade}</b>}
          </div>
          <strong>{f.title}</strong>
          <small>{f.release}</small>
        </button>
      ))}
    </div>
  );
}
function exportRatings(list: Film[]) {
  const csv = [
    "Title,Year,Rating10,Grade",
    ...list.map(
      (f) =>
        '"' +
        f.title.replace(/"/g, '""') +
        '",' +
        f.release +
        "," +
        (f.rating ?? "") +
        "," +
        (f.rating === null ? "" : f.grade),
    ),
  ].join("\r\n");
  const url = URL.createObjectURL(
    new Blob([csv], { type: "text/csv;charset=utf-8" }),
  );
  const a = document.createElement("a");
  a.href = url;
  a.download = "noah-oscars-ratings.csv";
  a.click();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}

export function Gallery({ year, open }: Props & { year: number }) {
  const [table, view] = useState(false),
    [reverse, flip] = useState(false);
  const [query, search] = useState(""),
    [sort, order] = useState("Title"),
    [hide, toggle] = useState(false);
  const list = films.filter(
    (f) =>
      (year === -1 ? f.earlier : !year || f.watched === year) &&
      f.title.toLowerCase().includes(query.toLowerCase().trim()),
  );
  if (sort === "Grade")
    list.sort((a, b) => (b.rating ?? -1) - (a.rating ?? -1));
  if (sort === "Release") list.sort((a, b) => b.release - a.release);
  if (sort === "Watched")
    list.sort((a, b) => (b.watched ?? 0) - (a.watched ?? 0));
  if (reverse) list.reverse();
  return (
    <>
      <div className="filters">
        {[0, ...years, -1].map((y) => (
          <Link
            className="btn"
            key={y}
            aria-current={year === y ? "page" : undefined}
            href={y === -1 ? "/films/pre-awards" : y ? "/films/" + y : "/films"}
          >
            {y === -1 ? "Pre-awards" : y || "All years"}
          </Link>
        ))}
      </div>
      <div className="filters">
        <input
          aria-label="Search films"
          placeholder="Search films"
          type="search"
          value={query}
          onChange={(e) => search(e.target.value)}
        />
        <label>
          Sort by{" "}
          <select value={sort} onChange={(e) => order(e.target.value)}>
            {["Title", "Grade", "Release", "Watched"].map((v) => (
              <option key={v}>{v}</option>
            ))}
          </select>
        </label>
        <button
          className="btn"
          aria-label="Reverse order"
          aria-pressed={reverse}
          onClick={() => flip(!reverse)}
        >
          {(sort === "Title") !== reverse ? "↑" : "↓"}
        </button>
        <button className="btn" onClick={() => view(!table)}>
          {table ? "Posters" : "Table"}
        </button>
        <label>
          <input
            type="checkbox"
            checked={hide}
            onChange={(e) => toggle(e.target.checked)}
          />{" "}
          Hide grades
        </label>
        <span>{list.length} films</span>
      </div>
      {!hide && list.some((f) => f.earlier) && <p>{gradeNote}</p>}
      {table && list.length ? (
        <>
          <div className="comparison headings">
            <span>Title</span>
            <span>Release</span>
            <span>Watched</span>
            <span>Grade</span>
          </div>
          {list.map((f) => (
            <button key={f.id} className="comparison" onClick={() => open(f)}>
              <strong>
                <Image src={poster(f)} alt="" width={36} height={54} />
                {f.title}
              </strong>
              <span>{f.release}</span>
              <span>{watchLabel(f)}</span>
              <b>{hide ? "—" : f.grade}</b>
            </button>
          ))}
        </>
      ) : (
        <Grid list={list} open={open} hide={hide} />
      )}
      {list.length > 0 && (
        <div className="filters">
          <button className="btn" onClick={() => exportRatings(list)}>
            Export ratings (CSV)
          </button>
        </div>
      )}
    </>
  );
}

// Additional selected appearances by nominated actors in the viewing log.
// The original film records only contain nominated performances.
const credits: Record<string, string> = {
  "Ryan Gosling": "FLG",
  "Michael Keaton": "FLA",
  "Christoph Waltz": "DJU",
  "Christian Bale": "APS AMH",
  "Michael Caine": "ISR TEN",
  "Andy Serkis": "DPA WPA BTM PRE",
  "Miles Teller": "TG2 WRD",
  "Stephanie Hsu": "FLG",
  "Kevin Spacey": "BDR GGR LAC",
  "Jake Gyllenhaal": "PRN",
  "John Carroll Lynch": "FRG",
  "Robert Redford": "BCS",
  "Michelle Yeoh": "CRA EEO",
  "Kate Winslet": "TIT",
  "Jodie Foster": "CON",
  "Michael B. Jordan": "CRE",
};
const performances = allEntries.filter(
  (n) => n.key === "actor" || n.key === "supporting",
);
const people = Array.from(new Set(performances.map((n) => n.name))).map(
  (name) => {
    const noms = performances.filter((n) => n.name === name);
    const list = films.filter(
      (f) =>
        f.credits?.includes(name) ||
        noms.some((n) => n.f === f) ||
        credits[name]?.split(" ").includes(f.id),
    );
    const ratings = list.flatMap((f) => (f.rating === null ? [] : [f.rating]));
    return {
      name,
      noms,
      list,
      average: ratings.reduce((sum, n) => sum + n, 0) / ratings.length,
      wins: noms.filter((n) => n.rank === "Winner").length,
    };
  },
);
export function Actors({ open }: Props) {
  const [sort, order] = useState("Appearances"),
    [query, search] = useState(""),
    [min, limit] = useState(1);
  const [day, setDay] = useState(0);
  useEffect(
    () => setDay(Math.floor(Date.now() / 86400000) % people.length),
    [],
  );
  const star = people[day];
  const rows = people.filter(
    (p) =>
      p.list.length >= min &&
      p.name.toLowerCase().includes(query.toLowerCase().trim()),
  );
  const value = (p: typeof star) =>
    sort === "Wins"
      ? p.wins
      : sort === "Average grade"
        ? p.average
        : sort === "Nominations"
          ? p.noms.length
          : p.list.length;
  rows.sort(
    (a, b) =>
      value(b) - value(a) ||
      b.average - a.average ||
      a.name.localeCompare(b.name),
  );
  const stats = (p: typeof star) => (
    <>
      <Image width={48} height={60} alt="" src={p.noms[0].image} />
      <strong>{p.name}</strong>
      <span>{p.list.length}</span>
      <span>{p.noms.length}</span>
      <span>{p.wins}</span>
      <b>{grade(p.average)}</b>
    </>
  );
  return (
    <>
      <p>
        Acting nominees and selected appearances in the film library. Grades
        average only rated films. {gradeNote} Expand a row to see the credits.
      </p>
      <button className="spotlight" onClick={() => open(star.noms[0].f)}>
        <Image width={100} height={126} src={star.noms[0].image} alt="" />
        <div>
          <div className="eyebrow">Actor of the day</div>
          <h2>{star.name}</h2>
          {star.list.length} {star.list.length === 1 ? "film" : "films"} ·{" "}
          {grade(star.average)} average · {star.wins}{" "}
          {star.wins === 1 ? "win" : "wins"}
        </div>
      </button>
      <h2>Overall stats</h2>
      <div className="filters">
        <input
          type="search"
          placeholder="Search actors"
          aria-label="Search actors"
          value={query}
          onChange={(e) => search(e.target.value)}
        />
        <label>
          Sort by{" "}
          <select value={sort} onChange={(e) => order(e.target.value)}>
            {["Appearances", "Average grade", "Nominations", "Wins"].map(
              (v) => (
                <option key={v}>{v}</option>
              ),
            )}
          </select>
        </label>
        <label>
          Min. films{" "}
          <select value={min} onChange={(e) => limit(+e.target.value)}>
            {Array.from(
              { length: Math.max(...people.map((p) => p.list.length)) },
              (_, i) => (
                <option key={i}>{i + 1}</option>
              ),
            )}
          </select>
        </label>
      </div>
      <div className="actorRow headings">
        <span>#</span>
        <span />
        <span>Actor</span>
        <span>Films</span>
        <span>Noms</span>
        <span>Wins</span>
        <span>Avg.</span>
      </div>
      {rows.length === 0 && <p>No matching actors.</p>}
      {rows.map((p, i) => (
        <details key={p.name}>
          <summary className="actorRow">
            <span>{i + 1}</span>
            {stats(p)}
          </summary>
          {p.list.map((f) => (
            <button key={f.id} className="credit" onClick={() => open(f)}>
              {f.title} ({f.release}) · {f.grade}{" "}
              <b>
                {p.noms
                  .find((n) => n.f === f)
                  ?.rank.replace("Second", "Runner-up")}
              </b>
            </button>
          ))}
        </details>
      ))}
    </>
  );
}

const matches = top.flatMap(({ f, score, rank }) =>
  f && f.rating !== null
    ? [
        {
          f,
          rating: f.rating,
          score,
          rank,
          diff: Math.round((f.rating - score) * 10) / 10,
        },
      ]
    : [],
);
function Attribution() {
  return (
    <p>
      <a href={source} target="_blank" rel="noreferrer">
        IMDb Top 250 snapshot
      </a>{" "}
      · August 6, 2026. {gradeNote}
    </p>
  );
}
const columnSorts = {
  Film: ["Film A–Z", "Film Z–A"],
  Noah: ["Noah highest", "Noah lowest"],
  IMDb: ["IMDb highest", "IMDb lowest"],
  Gap: ["Noah higher", "IMDb higher"],
} as const;

export function Consensus({ open }: Props) {
  const [sort, order] = useState("Biggest gaps");
  const rows = [...matches].sort((a, b) => {
    switch (sort) {
      case "Film A–Z":
        return a.f.title.localeCompare(b.f.title, "en");
      case "Film Z–A":
        return b.f.title.localeCompare(a.f.title, "en");
      case "Noah highest":
        return b.rating - a.rating;
      case "Noah lowest":
        return a.rating - b.rating;
      case "IMDb highest":
        return b.score - a.score;
      case "IMDb lowest":
        return a.score - b.score;
      case "Noah higher":
        return b.diff - a.diff;
      case "IMDb higher":
        return a.diff - b.diff;
      default:
        return Math.abs(b.diff) - Math.abs(a.diff);
    }
  });
  return (
    <>
      <p>
        {matches.length} rated films appear in both lists. Both scores are out
        of 10. A positive gap means Noah rated the film higher.
      </p>
      <Attribution />
      <div className="filters">
        <label>
          Sort by{" "}
          <select value={sort} onChange={(e) => order(e.target.value)}>
            {["Biggest gaps", ...Object.values(columnSorts).flat()].map((v) => (
              <option key={v}>{v}</option>
            ))}
          </select>
        </label>
      </div>
      <div className="comparison headings">
        {Object.entries(columnSorts).map(([column, [first, second]]) => {
          const active = sort === first || sort === second;
          const next = sort === first ? second : first;
          const ascending =
            column === "Film" ? sort === first : sort === second;
          return (
            <button
              key={column}
              type="button"
              aria-pressed={active}
              aria-label={active ? column + ", sorted by " + sort : column}
              title={"Sort by " + next}
              onClick={() => order(next)}
            >
              {column}
              <span aria-hidden="true">
                {active ? (ascending ? "↑" : "↓") : "↕"}
              </span>
            </button>
          );
        })}
      </div>
      {rows.map(({ f, score, diff }) => (
        <button className="comparison" key={f.id} onClick={() => open(f)}>
          <strong>
            <Image width={36} height={54} alt="" src={poster(f)} />
            {f.title}
          </strong>
          <span>
            {f.rating}
            {f.earlier ? "*" : ""}
          </span>
          <span>{score.toFixed(1)}</span>
          <b className={diff < 0 ? "negative" : ""}>
            {diff > 0 ? "+" : ""}
            {diff.toFixed(1)}
          </b>
        </button>
      ))}
    </>
  );
}
const groupIds = (collection: string) =>
  films.filter((f) => f.collection === collection).map((f) => f.id);
const groups: Record<string, string[]> = {
  MCU: ["AM3", "GG3", "CM2", "DPW", "CA4", "THN", "FFF", ...groupIds("MCU")],
  Batman: ["BTM", "FLA", ...groupIds("Batman")],
  "Planet of the Apes": ["RPA", "DPA", "WPA"],
  "Best Movie winners": films
    .filter((f) => f.movie === "Winner")
    .map((f) => f.id),
};
export function Collections({ open }: Props) {
  const [group, pick] = useState("IMDb Top 250"),
    [focus, inspect] = useState(0);
  const row = top[focus];
  return (
    <>
      <div className="filters">
        {["IMDb Top 250", ...Object.keys(groups)].map((v) => (
          <button
            key={v}
            className="btn"
            aria-pressed={v === group}
            onClick={() => pick(v)}
          >
            {v}
          </button>
        ))}
      </div>
      {groups[group] ? (
        <>
          <p>
            {groups[group].length} films in the library.{" "}
            {groups[group].some((id) =>
              films.some((f) => f.id === id && f.earlier),
            ) && gradeNote}
          </p>
          <Grid
            list={groups[group].map((id) => films.find((f) => f.id === id)!)}
            open={open}
          />
        </>
      ) : (
        <>
          <h2>{top.filter((row) => row.f).length} of 250 logged</h2>
          <Attribution />
          <p>
            Gold dots mark films in the library. Select a rank to see the film.
          </p>
          <div className="selected">
            <strong>
              #{row.rank} · {row.title} ({row.release})
            </strong>
            {row.f ? (
              <button className="btn" onClick={() => open(row.f!)}>
                View film · {row.f.grade}
              </button>
            ) : (
              <span>Not logged</span>
            )}
          </div>
          <div className="dots">
            {top.map(({ title, rank, f }, i) => (
              <button
                key={rank}
                className={f ? "logged" : ""}
                aria-label={rank + ". " + title + (f ? " logged" : " unlogged")}
                title={rank + ". " + title}
                aria-pressed={i === focus}
                onClick={() => inspect(i)}
              />
            ))}
          </div>
        </>
      )}
    </>
  );
}
// Compare the letter, because the historical scale used 2 for C- and 0 for F.
const gradeChoices = [
  ...gradeScale.slice(0, 2),
  "C−",
  ...gradeScale.slice(2),
].reverse();
export function Guess({ open }: Props) {
  const [round, setRound] = useState(0),
    [score, setScore] = useState(0),
    [answer, set] = useState("");
  const [deck, shuffle] = useState<Film[]>([]);
  function start() {
    const pool = films.filter((f) => f.rating !== null);
    for (let i = pool.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [pool[i], pool[j]] = [pool[j], pool[i]];
    }
    shuffle(pool.slice(0, 10));
    setRound(0);
    setScore(0);
    set("");
  }
  useEffect(start, []);
  const f = deck[round];
  const correct = f?.grade.replace("*", "").replace("-", "−");
  if (!f)
    return deck.length ? (
      <>
        <h2>You got {score} of 10 right.</h2>
        <button className="btn primary" onClick={start}>
          Play again
        </button>
      </>
    ) : null;
  return (
    <div className="quiz">
      <Image width={210} height={315} src={poster(f)} alt="" />
      <div>
        <p className="eyebrow">
          Film {round + 1} of 10 · Score {score}
        </p>
        <h2>
          {f.title} ({f.release})
        </h2>
        <p>What grade did Noah give this film?</p>
        <div className="answers">
          {gradeChoices.map((label) => (
            <button
              key={label}
              className={
                "btn " +
                (answer && label === correct
                  ? "primary"
                  : answer === label
                    ? "wrong"
                    : "")
              }
              disabled={!!answer}
              onClick={() => {
                set(label);
                if (label === correct) setScore(score + 1);
              }}
            >
              {label}
              {answer && label === correct && f.earlier ? "*" : ""}
            </button>
          ))}
        </div>
        {answer && (
          <>
            <p aria-live="polite">
              {answer === correct
                ? "Correct! " + f.grade
                : "Noah gave it " + f.grade + "."}
            </p>
            {f.earlier && <p>{gradeNote}</p>}
            <div className="actions">
              <button
                className="btn primary"
                onClick={() => {
                  setRound(round + 1);
                  set("");
                }}
              >
                {round === 9 ? "See results" : "Next film"}
              </button>
              <button className="btn" onClick={() => open(f)}>
                View film
              </button>
            </div>
          </>
        )}
      </div>
    </div>
  );
}
