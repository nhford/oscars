import data from "./assets/movies.json";
import chart from "./assets/top250.json";

import prior from "./assets/pre-awards.csv";

type AwardFilm = (typeof data)[number];
export type Film = Omit<AwardFilm, "watched" | "rating"> & {
  watched: number | null;
  rating: number | null;
  earlier: boolean;
  imdb?: string;
  collection?: string;
  credits?: string[];
};
export const gradeNote = "* Grade from the pre-awards archive.";
export const watchLabel = (film: Film) => film.watched ?? "Unknown";

const sortTitle = (title: string) => title.replace(/^(A|The) /i, "");
// Preserve the spreadsheet and correct release metadata for matching and CSV export.
const releaseYears: Record<string, number> = {
  BID: 2002,
  LOA: 1962,
  RBS: 2024,
};
export const years = Array.from(new Set(data.map((f) => f.watched))).sort(
  (a, b) => b - a,
);
const earlierFilms = prior.map((row): Film => {
  const {
    Film: title,
    First,
    Grade,
    Scale,
    Release,
    IMDb,
    Collection,
    Actors,
  } = row;
  const watched = First ? Number(First) : null;
  const graded = !!Grade && Grade !== "N/A";
  const rating = graded ? Number(Scale) : null;
  if (
    !title ||
    !/^tt\d+$/.test(IMDb) ||
    !Number.isInteger(+Release) ||
    !Release ||
    (watched !== null &&
      (!Number.isInteger(watched) || watched >= years[years.length - 1])) ||
    (rating !== null &&
      (!Scale || !Number.isInteger(rating) || rating < 0 || rating > 10))
  ) {
    throw new Error("Invalid pre-awards record for " + title);
  }
  return {
    id: IMDb + "-" + Release,
    title,
    watched,
    release: Number(Release),
    earlier: true,
    grade: graded ? Grade + "*" : "Ungraded",
    rating,
    imdb: IMDb,
    collection: Collection,
    credits: Actors.split("|").filter(Boolean),
    actor: [],
    actorName: [],
    actorId: [],
    supporting: [],
    suppName: [],
    suppId: [],
    scene: [],
    sceneTitle: [],
    ending: null,
    movie: null,
  };
});
export const films: Film[] = [
  ...data.map((f) => ({
    ...f,
    earlier: false,
    release: releaseYears[f.id] ?? f.release,
  })),
  ...earlierFilms,
].sort((a, b) => sortTitle(a.title).localeCompare(sortTitle(b.title)));
if (new Set(films.map((f) => f.id)).size !== films.length)
  throw new Error("Duplicate film identifier");
export const categories = {
  actor: "Best Actor",
  supporting: "Best Supporting Actor",
  scene: "Best Scene",
  ending: "Best Ending",
  movie: "Best Movie",
};
export type Key = keyof typeof categories;
export const keys = Object.keys(categories) as Key[];
export const poster = (f: Film) =>
  f.imdb
    ? `https://images.metahub.space/poster/medium/${f.imdb}/img`
    : `/${f.watched}/film/${f.id}.jpg`;
export function entries(list: Film[], key: Key) {
  return list.flatMap((f) => {
    const result = f[key],
      ranks = typeof result === "string" ? [result] : (result ?? []);
    const names =
      key === "actor"
        ? f.actorName
        : key === "supporting"
          ? f.suppName
          : key === "scene"
            ? f.sceneTitle
            : null;
    const ids =
      key === "actor" ? f.actorId : key === "supporting" ? f.suppId : null;
    return ranks
      .map((rank, i) => {
        const id = f.id.toLowerCase();
        const image = ids
          ? `/${f.watched}/${key === "actor" ? "actor" : "supp"}/${ids[i].toLowerCase()}_${id}.png`
          : key === "scene"
            ? `/${f.watched}/scene/${id}${i}.png`
            : poster(f);
        return {
          f,
          key,
          rank,
          name: names?.[i] ?? f.title,
          image,
          detail: names ? f.title : String(f.release),
        };
      })
      .sort((a, b) =>
        a.name.split(" ").pop()!.localeCompare(b.name.split(" ").pop()!),
      );
  });
}
export type Entry = ReturnType<typeof entries>[number];
export const allEntries = keys.flatMap((k) => entries(films, k));
export const gradeScale = [
  "F",
  "D",
  "C",
  "C+",
  "B−",
  "B",
  "B+",
  "A−",
  "A",
  "A+",
];
export const grade = (n: number) => gradeScale[Math.max(0, Math.round(n) - 1)];
const normalize = (title: string) =>
  title
    .toLowerCase()
    .replace(/^the /, "")
    .replace(/se7en/, "seven")
    .replace(/[^a-z0-9]/g, "");
export const top = chart.map((row, i) => ({
  ...row,
  rank: i + 1,
  f: films.find(
    (f) =>
      normalize(f.title) === normalize(row.title) && f.release === row.release,
  ),
}));
export const source = "https://obpai.com/en/blog/imdb-top250-guide";
