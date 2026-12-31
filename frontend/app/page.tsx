import { Resume, Tracks } from "@/components/Tracks";
import Link from "next/link";
import {
  ArrowRight,
  BookOpen,
  CodeXml,
  Database,
  GitCompare,
  Route,
} from "lucide-react";
import Landscape from "@/components/Landscape";
import { Brand } from "@/components/ui";
import { Cards } from "@/components/Cards";
export default function Home() {
  return (
    <main>
      <section className="hero">
        <div className="wrap heroGrid">
          <div className="intro">
            <div className="eyebrow">
              <i /> Interactive textbook · 01
            </div>
            <h1>
              How machines
              <br />
              <em>learn.</em>
            </h1>
            <p>
              Follow the copper path down the loss surface. Change the learning
              rate, reset the experiment and compare how quickly the loss falls.
            </p>
            <div className="ctas">
              <Link className="btn primary" href="/learn/linear">
                Start learning <ArrowRight />
              </Link>
              <Link className="btn outlineBtn" href="/playground">
                Open playground
              </Link>
            </div>
            <Resume />
            <div className="guest">
              <BookOpen size={16} /> Free to explore. No account required.
            </div>
          </div>
          <Landscape />
        </div>
      </section>
      <Tracks />
      <section className="wrap featured conceptStrip">
        <div className="sectionhead">
          <h2>Learn the foundations</h2>
          <Link href="/roadmap">All lessons →</Link>
        </div>
        <div className="courseList">
          {[
            ["paradigms", "How machines learn"],
            ["explore", "Read the data"],
            ["fit", "Why models overfit"],
            ["ensemble", "Ensemble learning"],
          ].map(([slug, title], i) => (
            <Link href={"/course/" + slug} key={slug}>
              <code>0{i + 1}</code>
              <strong>{title}</strong>
              <ArrowRight size={16} />
            </Link>
          ))}
        </div>
      </section>
      <section className="wrap featured">
        <div className="sectionhead">
          <div>
            <div className="eyebrow">The textbook</div>
            <h2>Explore algorithms</h2>
          </div>
          <Link href="/algorithms">
            All chapters <ArrowRight size={16} />
          </Link>
        </div>
        <Cards items={["linear", "logistic", "kmeans", "tree"]} />
      </section>
      <section className="wrap split below">
        <div>
          <div className="eyebrow">Independent study</div>
          <h2>Work with your own data</h2>
          <p>
            Bring a CSV, generate a sample or try a small benchmark. Use the
            same observations to check two models side by side.
          </p>
        </div>
        <div className="listlinks">
          {[
            { title: "Follow the learning path", href: "roadmap", icon: Route },
            { title: "Prepare a dataset", href: "datasets", icon: Database },
            { title: "Compare two models", href: "compare", icon: GitCompare },
            { title: "Write and run Python", href: "code", icon: CodeXml },
          ].map(({ title, href, icon: Icon }) => (
            <Link key={href} href={"/" + href}>
              <Icon size={19} />
              <span className="grow">{title}</span>
              <ArrowRight size={17} />
            </Link>
          ))}
        </div>
      </section>
      <footer className="wrap sectionhead">
        <Brand />
        <Link href="/dashboard">My learning</Link>
        <Link href="/settings">Settings</Link>
      </footer>
    </main>
  );
}
