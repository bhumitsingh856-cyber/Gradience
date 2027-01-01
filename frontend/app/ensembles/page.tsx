import { Curriculum } from "@/components/Curriculum";
import Link from "next/link";
import { ArrowRight } from "lucide-react";

export default function Ensembles() {
  return (
    <main className="wrap page stack">
      <div className="courseHero">
        <div className="courseHeroMain">
          <div className="eyebrow">Specialized Path · Machine Learning</div>
          <h1>Ensemble learning</h1>
          <p>
            Start with one uncertain decision. Follow the same cases through
            independent trees, successive corrections, and a learned combination
            using averages, train/test splits, and decision rules.
          </p>
          <div className="row flex-wrap mt-4">
            <Link className="btn primary" href="/course/ensemble">
              Start the path <ArrowRight size={16} />
            </Link>
            <Link className="btn outlineBtn" href="/course/selection">
              Compare four estimators
            </Link>
            <Link className="link" href="/learn/tree">
              Review decision trees →
            </Link>
          </div>
        </div>
      </div>
      <Curriculum only="Ensemble learning" />
    </main>
  );
}
