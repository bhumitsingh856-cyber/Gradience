import { Resume, Tracks } from "@/components/Tracks";
import Link from "next/link";
import {
  ArrowRight,
  BookOpen,
  CodeXml,
  Database,
  Eye,
  FlaskConical,
  FolderKanban,
  GitCompare,
  Wrench,
} from "lucide-react";
import Landscape from "@/components/Landscape";
import { Brand } from "@/components/ui";
import { Cards } from "@/components/Cards";

const pillars = [
  {
    icon: Eye,
    title: "Visual Explanations",
    desc: "See how algorithms work",
    color: "var(--cyan)",
  },
  {
    icon: FlaskConical,
    title: "Interactive Experiments",
    desc: "Change, run, and observe",
    color: "var(--amber)",
  },
  {
    icon: CodeXml,
    title: "Real Implementations",
    desc: "Python & PyTorch",
    color: "var(--accent)",
  },
  {
    icon: Wrench,
    title: "Build Projects",
    desc: "Apply what you learn",
    color: "var(--green)",
  },
];

const outcomes = [
  {
    tag: "01 · Foundations",
    title: "Linear & Tree Models",
    desc: "Fit regressions, inspect decision boundaries, and combine ensembles.",
    href: "/roadmap",
  },
  {
    tag: "02 · Vision",
    title: "CNNs & LeNet-5 to ResNet",
    desc: "Trace receptive fields, feature maps, and residual shortcuts.",
    href: "/deep/lenet",
  },
  {
    tag: "03 · Sequences",
    title: "Attention & Transformers",
    desc: "Compute QKV alignment, causal masks, BERT, GPT, and ViT blocks.",
    href: "/deep/transformer",
  },
  {
    tag: "04 · Practice",
    title: "PyTorch & Guided Projects",
    desc: "Run browser Python labs and build end-to-end training pipelines.",
    href: "/projects",
  },
];

export default function Home() {
  return (
    <main>
      <section className="hero">
        <div className="wrap heroGrid">
          <div className="intro">
            <span className="pillBadge">
              Interactive Learning for ML &amp; DL
            </span>
            <h1>
              Master
              <br />
              Machine Learning
              <br />
              &amp; <span className="gradientWord">Deep Learning</span>
            </h1>
            <p>
              A visual, hands-on journey from fundamentals to state-of-the-art
              AI.
            </p>
            <div className="ctas">
              <Link className="btn primary" href="/roadmap">
                Start Learning <ArrowRight size={17} />
              </Link>
              <Link className="btn outlineBtn" href="/playground">
                Explore Playground
              </Link>
            </div>
            <Resume />
          </div>
          <Landscape />
        </div>
      </section>

      <section className="wrap pillars" aria-label="Learning approach">
        {pillars.map(({ icon: Icon, title, desc, color }) => (
          <div className="pillar" key={title}>
            <div
              className="pillarIcon"
              style={{
                background: `color-mix(in srgb, ${color} 15%, transparent)`,
                color,
              }}
            >
              <Icon size={19} />
            </div>
            <div>
              <strong>{title}</strong>
              <span>{desc}</span>
            </div>
          </div>
        ))}
      </section>

      <Tracks />
      <div className="wrap guest">
        <BookOpen size={16} /> New here? Start with Machine Learning. Basic
        algebra is enough. Lessons and labs are free without signing in.
      </div>

      <section className="wrap featured">
        <div className="sectionhead">
          <div>
            <div className="eyebrow">Where to start &amp; what you build</div>
            <h2>Structured path from intuition to implementation</h2>
          </div>
          <Link href="/deep/lenet">
            Try LeNet-5 showcase <ArrowRight size={16} />
          </Link>
        </div>
        <div className="heroOutcomes">
          {outcomes.map((item) => (
            <Link
              key={item.title}
              href={item.href}
              className="outcomeCard"
              style={{ textDecoration: "none" }}
            >
              <code>{item.tag}</code>
              <strong>{item.title}</strong>
              <p>{item.desc}</p>
            </Link>
          ))}
        </div>
      </section>

      <section className="wrap featured">
        <div className="sectionhead">
          <div>
            <div className="eyebrow">Interactive labs</div>
            <h2>Explore core algorithms</h2>
          </div>
          <Link href="/algorithms">
            All 12 algorithms <ArrowRight size={16} />
          </Link>
        </div>
        <Cards items={["linear", "logistic", "kmeans", "tree"]} />
      </section>

      <section className="wrap split below">
        <div>
          <div className="eyebrow">Experiment &amp; build</div>
          <h2>Bring your own data and code</h2>
          <p>
            Upload a CSV in Dataset Studio, compare two models on identical
            splits, write Python in the browser sandbox, or ask the AI Tutor
            about any lesson.
          </p>
        </div>
        <div className="listlinks">
          {[
            {
              title: "Guided ML & PyTorch projects",
              href: "projects",
              icon: FolderKanban,
            },
            { title: "Prepare a dataset", href: "datasets", icon: Database },
            {
              title: "Compare two models",
              href: "compare",
              icon: GitCompare,
            },
            {
              title: "Write and run browser Python",
              href: "code",
              icon: CodeXml,
            },
          ].map(({ title, href, icon: Icon }) => (
            <Link key={href} href={"/" + href}>
              <Icon size={18} />
              <span className="grow">{title}</span>
              <ArrowRight size={16} />
            </Link>
          ))}
        </div>
      </section>

      <footer className="wrap sectionhead">
        <Brand />
        <div className="row flex-wrap" style={{ gap: "18px" }}>
          <Link href="/roadmap">Machine Learning</Link>
          <Link href="/deep">Deep Learning</Link>
          <Link href="/projects">Projects</Link>
          <Link href="/tutor">AI Tutor</Link>
          <Link href="/dashboard">My Learning</Link>
          <Link href="/settings">Settings</Link>
        </div>
      </footer>
    </main>
  );
}
