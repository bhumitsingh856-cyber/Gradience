import { Curriculum } from "@/components/Course";
import Link from "next/link";
export default function Deep() {
  return (
    <main className="page wrap stack">
      <div className="eyebrow">Learning track 02</div>
      <h1>Deep learning</h1>
      <p>
        Follow a signal from a single number to a network that can recognize an
        image. Start with basic arithmetic and a little Python. Each lesson
        builds on the previous one.
      </p>
      <div className="row flex-wrap">
        <Link className="btn primary" href="/deep/tensors">
          Start with tensors
        </Link>
        <Link className="link" href="/deep/mlp">
          Network playground
        </Link>
        <Link className="link" href="#track-8">
          Practical PyTorch
        </Link>
        <Link className="link" href="/roadmap">
          Switch to Machine Learning
        </Link>
      </div>
      <Curriculum dl />
    </main>
  );
}
