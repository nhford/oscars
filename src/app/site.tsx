"use client";
import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import ThemeToggle from "./theme-toggle";
import Image from "./archive-image";
import Trophy from "@mui/icons-material/EmojiEventsOutlined";
import FilmIcon from "@mui/icons-material/TheatersOutlined";
import People from "@mui/icons-material/PeopleAltOutlined";
import Chart from "@mui/icons-material/LeaderboardOutlined";
import Collection from "@mui/icons-material/PhotoLibraryOutlined";
import Game from "@mui/icons-material/SportsEsportsOutlined";
import Close from "@mui/icons-material/Close";
import Info from "@mui/icons-material/InfoOutlined";
import {
  Film,
  gradeNote,
  allEntries,
  categories,
  films,
  poster,
  top,
  years,
} from "./archive";
import { Awards, Reveal } from "./awards";
import { Actors, Collections, Consensus, Gallery, Guess } from "./explore";

const nav = [
  { id: "awards", label: "Awards", Icon: Trophy },
  { id: "films", label: "Film Library", Icon: FilmIcon },
  { id: "actors", label: "Actor Stats", Icon: People },
  { id: "consensus", label: "Noah vs. Consensus", Icon: Chart },
  { id: "collections", label: "Collections", Icon: Collection },
  { id: "game", label: "Guess the Grade", Icon: Game },
];
function Modal({
  content,
  close,
}: {
  content: Film | "about";
  close: () => void;
}) {
  const ref = useRef<HTMLDialogElement>(null);
  useEffect(() => {
    const el = ref.current!;
    el.showModal();
    return () => el.close();
  }, []);
  const row = top.find((r) => r.f === content);
  return (
    <dialog
      aria-labelledby="modal-title"
      ref={ref}
      onCancel={close}
      onClick={(e) => {
        if (e.target === ref.current) close();
      }}
    >
      <div className="inside">
        <button className="close circle" aria-label="Close" onClick={close}>
          <Close />
        </button>
        {content === "about" ? (
          <>
            <p className="eyebrow">Noah Oscars</p>
            <h2 id="modal-title">How it works</h2>
            <p>
              Each year I give out five awards for movies I watched that year,
              regardless of when they came out. A gold trophy marks my winner
              and silver marks the runner-up.
            </p>
            <p>
              Play a ceremony to reveal the results one category at a time, or
              browse all {films.length} films in the library. My grades run from
              F to A+. {gradeNote}
            </p>
            <p>
              Created by Noah Ford ·{" "}
              <a href="https://github.com/nhford/oscars">GitHub</a> ·{" "}
              <a href="https://www.linkedin.com/in/nhford/">LinkedIn</a> ·{" "}
              <a href="https://venmo.com/noahhford">Venmo</a>
            </p>
          </>
        ) : (
          <>
            <div className="filmHead">
              <Image src={poster(content)} width={120} height={180} alt="" />
              <div>
                <p className="eyebrow">
                  {content.watched
                    ? "First watched in " + content.watched
                    : "First watch year unknown"}
                </p>
                <h2 id="modal-title">{content.title}</h2>
                <p>
                  {content.release} · Noah’s grade <b>{content.grade}</b>
                </p>
              </div>
            </div>
            {content.earlier && content.rating !== null && <p>{gradeNote}</p>}
            {allEntries
              .filter((n) => n.f === content)
              .map((n) => (
                <p className="credit" key={n.image + n.key}>
                  <strong>
                    {categories[n.key]} ·{" "}
                    {n.rank === "Second" ? "Runner-up" : n.rank}
                  </strong>
                  {n.name !== content.title && <span>{n.name}</span>}
                </p>
              ))}
            {row && (
              <p>
                IMDb Top 250 · #{row.rank} · {row.score.toFixed(1)}/10
              </p>
            )}
          </>
        )}
      </div>
    </dialog>
  );
}
export default function Site({
  section,
  year,
}: {
  section: string;
  year: number;
}) {
  const [content, set] = useState<Film | "about" | null>(null);
  const list = films.filter((f) => f.watched === year);
  if (section === "reveal") return <Reveal list={list} year={year} />;
  return (
    <>
      <aside>
        <Link className="brand" href="/" aria-label="Noah Oscars home">
          <Image alt="NO" src="/no.svg" width={78} height={61} />
          <span>Noah Oscars</span>
        </Link>
        <nav aria-label="Main navigation">
          {nav.map(({ id, label, Icon }) => (
            <div key={id}>
              <Link
                className="navLink"
                aria-current={id === section ? "page" : undefined}
                href={id === "awards" ? "/" : "/" + id}
              >
                <Icon />
                {label}
              </Link>
              {id === "awards" && section === "awards" && (
                <div className="years">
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
              )}
            </div>
          ))}
        </nav>
        <ThemeToggle />
        <button
          className="navLink about"
          aria-label="How it works"
          onClick={() => set("about")}
        >
          <Info />
          How it works
        </button>
      </aside>
      <main className={section}>
        {section === "awards" ? (
          <Awards year={year} list={list} open={set} />
        ) : (
          <>
            <p className="eyebrow">Noah Oscars</p>
            <h1>{nav.find((v) => v.id === section)?.label}</h1>
            {section === "actors" && <Actors open={set} />}
            {section === "films" && <Gallery open={set} year={year} />}
            {section === "collections" && <Collections open={set} />}
            {section === "consensus" && <Consensus open={set} />}
            {section === "game" && <Guess open={set} />}
          </>
        )}
      </main>
      {content && <Modal content={content} close={() => set(null)} />}
    </>
  );
}
