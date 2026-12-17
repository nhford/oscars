import { notFound } from "next/navigation";
import { years } from "../archive";
import Site from "../site";

export const dynamicParams = false;
export function generateStaticParams() {
  return [
    { path: ["films", "pre-awards"] },
    ...["actors", "consensus", "collections", "game", "films"].map(
      (section) => ({ path: [section] }),
    ),
    ...years.flatMap((year) =>
      ["awards", "films", "reveal"].map((section) => ({
        path: [section, String(year)],
      })),
    ),
  ];
}
export default async function Page({
  params,
}: {
  params: Promise<{ path: string[] }>;
}) {
  const {
    path: [section, id],
  } = await params;
  if (section === "films" && id === "pre-awards")
    return <Site section="films" year={-1} />;
  if (id && !years.includes(+id)) notFound();
  return <Site section={section} year={id ? +id : 0} />;
}
