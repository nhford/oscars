import Site from "./site";
import { years } from "./archive";
export default function Home() {
  return <Site section="awards" year={years[0]} />;
}
