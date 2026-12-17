const { test } = require("node:test");
const assert = require("node:assert/strict");
const { readFileSync, readdirSync } = require("node:fs");
const { basename, dirname } = require("node:path");

const load = (file) =>
  JSON.parse(readFileSync("src/app/assets/" + file + ".json", "utf8"));
const films = load("movies");
const prior = readFileSync("src/app/assets/pre-awards.csv", "utf8")
  .trim()
  .split(/\r?\n/)
  .slice(1);
const page = (path) =>
  readFileSync(".next/server/app/" + path + ".html", "utf8").split(
    "<script>self.__next_f",
  )[0];
const years = [...new Set(films.map((f) => f.watched))];
function checkImages(html) {
  const paths = [...html.matchAll(/<img [^>]*?src="([^"]+)"/g)].map(
    (m) => new URL(m[1], "https://example.org").searchParams.get("url") || m[1],
  );
  for (const path of paths) {
    if (
      /^https:\/\/images\.metahub\.space\/poster\/medium\/tt\d+\/img$/.test(
        path,
      )
    )
      continue;
    assert.ok(
      readdirSync("public" + dirname(path)).includes(basename(path)),
      path,
    );
  }
  return paths;
}
test("film identifiers, grades and posters", () => {
  assert.equal(new Set(films.map((f) => f.id)).size, films.length);
  for (const f of films)
    assert.equal(
      f.grade,
      ["F", "D", "C", "C+", "B-", "B", "B+", "A-", "A", "A+"][f.rating - 1],
      f.title,
    );
  assert.equal(
    checkImages(page("films")).length,
    films.length + prior.length + 1,
  );
  assert.ok(page("index").includes(Math.max(...years) + "<!-- --> Awards"));
});
test("pre-awards records are marked and kept separate", () => {
  const older = page("films/pre-awards");
  const library = page("films");
  assert.equal(checkImages(older).length, prior.length + 1);
  const badges = (html) =>
    Array.from(html.matchAll(/<b>([^<]*)<\/b>/g), (m) => m[1]);
  assert.equal(badges(older).length, prior.length);
  assert.ok(
    badges(older).every((g) => g === "Ungraded" || /^[A-F][+-]?\*$/.test(g)),
  );
  assert.equal(badges(older).filter((g) => g === "Ungraded").length, 63);
  assert.deepEqual(
    badges(library).filter((g) => g.includes("*") || g === "Ungraded"),
    badges(older),
  );
  assert.match(older, /<b>F\*<\/b><\/div><strong>Avatar/);
  assert.match(older, /<b>C-\*<\/b><\/div><strong>Shark Tale/);
  for (const year of years) {
    assert.doesNotMatch(page("films/" + year), /metahub|pre-awards archive/);
    assert.doesNotMatch(page("awards/" + year), /metahub|pre-awards archive/);
  }
});
for (const year of years)
  test("ceremony " + year, () => {
    const awards = page("awards/" + year),
      reveal = page("reveal/" + year);
    const list = films.filter((f) => f.watched === year);
    let count = 0;
    for (const key of ["actor", "supporting", "scene", "ending", "movie"]) {
      const ranks = list.flatMap((f) => f[key]).filter(Boolean);
      for (const rank of ["Winner", "Second"])
        assert.equal(
          ranks.filter((v) => v === rank).length,
          1,
          key + " " + rank,
        );
      count += ranks.length;
    }
    assert.equal(checkImages(awards).length, count + 2);
    assert.equal(checkImages(page("films/" + year)).length, list.length + 1);
    assert.equal((awards.match(/class="medal"/g) || []).length, 10);
    assert.ok(!reveal.includes('class="medal"'));
    assert.ok(reveal.includes("Reveal winner"));
    checkImages(reveal);
  });
test("IMDb matching and collection grid", () => {
  const rows = load("top250");
  assert.equal(new Set(rows.map((r) => r.title + r.release)).size, 250);
  assert.ok(
    rows.every(
      (r) => r.score > 0 && r.score <= 10 && Number.isInteger(r.release),
    ),
  );
  const grid = page("collections");
  assert.equal((grid.match(/aria-pressed=/g) || []).length, 255);
  const compared = page("consensus");
  assert.doesNotMatch(compared, /Closest/);
  for (const column of ["Film", "Noah", "IMDb", "Gap"]) {
    assert.match(
      compared,
      new RegExp('<button[^>]+aria-label="' + column + '"'),
    );
  }
  const logged = (grid.match(/class="logged"/g) || []).length;
  assert.equal(logged, 96);
  assert.equal(checkImages(compared).length - 1, 79);
  assert.match(
    compared,
    /Avengers: Infinity War<\/strong><span>10(?:<!-- -->)?\*/,
  );
  assert.doesNotMatch(compared, /How to Train Your Dragon/);
  assert.match(page("actors"), /Blade Runner 2049.*?A-\*/);
  checkImages(page("actors"));
});
