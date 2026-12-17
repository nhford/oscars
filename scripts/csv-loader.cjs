// The film log has one record per line. Support CSV quotes, escaped quotes,
// commas in titles, and empty fields without shipping a parser to the client.
module.exports = function csvLoader(source) {
  const rows = source
    .replace(/^\uFEFF/, "")
    .trimEnd()
    .split(/\r?\n/)
    .map((line, i) => {
      const fields = [];
      const field = /(?:"((?:[^"]|"")*)"|([^",]*))(,|$)/y;
      for (;;) {
        const match = field.exec(line);
        if (!match) throw new Error("Invalid CSV at line " + (i + 1));
        fields.push((match[1] ?? match[2]).replace(/""/g, '"').trim());
        if (!match[3]) break;
      }
      return fields;
    });
  const [header, ...records] = rows;
  const data = records.map((fields, i) => {
    if (fields.length !== header.length)
      throw new Error("Missing CSV fields at line " + (i + 2));
    return Object.fromEntries(header.map((name, j) => [name, fields[j]]));
  });
  return "export default " + JSON.stringify(data) + ";";
};
