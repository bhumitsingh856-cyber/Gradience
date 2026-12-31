import { Curriculum } from "@/components/Course";
import Link from "next/link";
export default function Ensembles() {
  return (
    <main className="wrap page stack">
      <div className="eyebrow">Curriculum / Advanced</div>
      <h1>Ensemble learning</h1>
      <p>
        Start with one uncertain decision. Follow the same cases through
        independent trees, successive corrections and a learned combination.
        You’ll use averages, a train/test split and simple tree rules.
      </p>
      <div className="row flex-wrap">
        <Link className="btn primary" href="/course/ensemble">
          Start the path →
        </Link>
        <Link className="link" href="/course/selection">
          Compare four estimators →
        </Link>
        <Link className="link" href="/learn/tree">
          Review decision trees
        </Link>
      </div>
      <Curriculum only="Ensemble learning" />
    </main>
  );
}
