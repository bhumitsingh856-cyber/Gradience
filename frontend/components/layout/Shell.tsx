"use client";
import { write } from "@/lib/local";
import Link from "next/link";
import { useState, useEffect } from "react";
import { usePathname } from "next/navigation";
import { MotionConfig, motion } from "motion/react";
import { course } from "@/content/fundamentals/course";
import { ThemeProvider, useTheme } from "next-themes";
import {
  Search,
  Sun,
  Moon,
  ChevronDown,
  ArrowUpRight,
  Menu,
  BookOpen,
  Cpu,
  FlaskConical,
  FolderKanban,
  Sparkles,
  GraduationCap,
} from "lucide-react";
import { Brand, Icon, Modal } from "@/components/ui";
import { ids, registry } from "@/algorithms";
import { AuthProvider, Account } from "./auth";
import { deep } from "@/content/deep/path";

type NavItem = {
  label: string;
  href: string;
  hint?: string;
};

const learnItems: NavItem[] = [
  {
    label: "Machine Learning",
    href: "roadmap",
    hint: `${course.length} lessons · 7 modules`,
  },
  {
    label: "Deep Learning",
    href: "deep",
    hint: `${deep.length} lessons · 12 modules`,
  },
  {
    label: "Ensemble Learning",
    href: "ensembles",
    hint: "16-lesson bagging & boosting path",
  },
  {
    label: "Explore Algorithms",
    href: "algorithms",
    hint: "12 interactive algorithm chapters",
  },
  {
    label: "Mathematics Explorer",
    href: "math",
    hint: "Vectors, dot products & gradients",
  },
];

const playgroundItems: NavItem[] = [
  {
    label: "ML Playground",
    href: "playground",
    hint: "Interactive regression, classification & clustering",
  },
  {
    label: "Neural Network Lab",
    href: "deep/mlp",
    hint: "Configurable forward & reverse propagation",
  },
  {
    label: "CNN & Convolution Lab",
    href: "deep/conv",
    hint: "Interactive kernels, stride & feature maps",
  },
  {
    label: "Model Comparison",
    href: "compare",
    hint: "Side-by-side split evaluation",
  },
  {
    label: "Dataset Studio",
    href: "datasets",
    hint: "CSV import, scaling & presets",
  },
  {
    label: "Advanced Labs",
    href: "advanced",
    hint: "SVM, Random Forest, 3D PCA & dendrograms",
  },
  {
    label: "Python Laboratory",
    href: "code",
    hint: "In-browser NumPy & scikit-learn",
  },
];

const learningItems: NavItem[] = [
  {
    label: "My Learning Dashboard",
    href: "dashboard",
    hint: "Progress, milestones & continue learning",
  },
  {
    label: "Practice & Challenges",
    href: "practice",
    hint: "Hands-on model & reasoning checks",
  },
  {
    label: "Notes & Bookmarks",
    href: "notes",
    hint: "Saved study notes on this device",
  },
  {
    label: "Saved Experiments",
    href: "saved",
    hint: "Versioned workspace snapshots",
  },
  {
    label: "Settings",
    href: "settings",
    hint: "Appearance & keyboard shortcuts",
  },
];

export function ThemeSwitch() {
  const { resolvedTheme, setTheme } = useTheme();
  return (
    <Icon
      label="Toggle theme"
      onClick={() => setTheme(resolvedTheme === "light" ? "dark" : "light")}
    >
      <Sun className="sun" />
      <Moon className="moon" />
    </Icon>
  );
}

export function Appearance() {
  const { theme, setTheme } = useTheme();
  return (
    <select
      aria-label="Appearance"
      value={theme || "dark"}
      onChange={(e) => setTheme(e.target.value)}
    >
      <option value="system">System</option>
      <option value="light">Learning Studio (Light)</option>
      <option value="dark">Midnight Studio (Dark)</option>
    </select>
  );
}

function Header() {
  const path = usePathname(),
    [menu, setMenu] = useState(""),
    [q, setQ] = useState("");
  useEffect(() => {
    setMenu("");
    setQ("");
  }, [path]);
  useEffect(() => {
    const key = (e: KeyboardEvent) => {
      if (e.key === "Escape") setMenu("");
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === "k") {
        e.preventDefault();
        setMenu("Search");
      }
    };
    const close = () => setMenu("");
    window.addEventListener("keydown", key);
    window.addEventListener("click", close);
    return () => {
      window.removeEventListener("keydown", key);
      window.removeEventListener("click", close);
    };
  }, []);

  useEffect(() => {
    if (/^\/(deep|course|learn)\/[^/]+$/.test(path)) write("lastLesson", path);
  }, [path]);

  const renderLinks = (items: NavItem[]) =>
    items.length ? (
      items.map((item) => (
        <Link
          prefetch={false}
          onClick={() => setMenu("")}
          href={"/" + item.href}
          key={item.href + item.label}
        >
          <div className="navItemText">
            <strong>{item.label}</strong>
            {item.hint && <small>{item.hint}</small>}
          </div>
          <ArrowUpRight size={15} />
        </Link>
      ))
    ) : (
      <p className="muted">No matching chapters, labs, or tools.</p>
    );

  function drop(label: string, items: NavItem[], active: boolean) {
    return (
      <div className="relative">
        <button
          data-active={active}
          aria-expanded={menu === label}
          onClick={() => setMenu(menu === label ? "" : label)}
        >
          {label}
          <ChevronDown size={14} />
        </button>
        {menu === label && (
          <motion.div
            initial={{ opacity: 0, y: -4 }}
            animate={{ opacity: 1, y: 0 }}
            className="dropdown listlinks"
          >
            {renderLinks(items)}
          </motion.div>
        )}
      </div>
    );
  }

  const allSearchItems: NavItem[] = [
    ...learnItems,
    ...playgroundItems,
    {
      label: "Guided Projects",
      href: "projects",
      hint: "Applied ML & PyTorch capstones",
    },
    {
      label: "AI Tutor",
      href: "tutor",
      hint: "Conversational study companion",
    },
    ...learningItems,
    ...deep.map((l) => ({
      label: l.title,
      href: "deep/" + l.id,
      hint: `Deep Learning · ${l.chapter}`,
    })),
    ...course.map((l) => ({
      label: l.title,
      href: "course/" + l.id,
      hint: `Machine Learning · ${l.chapter}`,
    })),
    ...ids.map((id) => ({
      label: registry[id][0],
      href: "learn/" + id,
      hint: `Algorithm Workspace · ${registry[id][1]}`,
    })),
  ];

  const filtered = allSearchItems.filter((item) =>
    `${item.label} ${item.hint || ""}`
      .toLowerCase()
      .includes(q.trim().toLowerCase()),
  );

  const isLearnActive =
    path.startsWith("/roadmap") ||
    path.startsWith("/deep") ||
    path.startsWith("/course") ||
    path.startsWith("/learn") ||
    path === "/algorithms" ||
    path === "/ensembles" ||
    path === "/math";

  const isPlaygroundActive =
    path === "/playground" ||
    path === "/compare" ||
    path === "/datasets" ||
    path === "/advanced" ||
    path === "/code";

  return (
    <header onClick={(e) => e.stopPropagation()}>
      <div className="wrap top">
        <Brand />
        <nav aria-label="Main">
          {drop("Learn", learnItems, isLearnActive)}
          {drop("Playgrounds", playgroundItems, isPlaygroundActive)}
          <Link data-active={path === "/projects"} href="/projects">
            Projects
          </Link>
          <Link data-active={path === "/tutor"} href="/tutor">
            AI Tutor
          </Link>
          {drop(
            "My Learning",
            learningItems,
            ["/dashboard", "/practice", "/notes", "/saved", "/settings"].includes(
              path,
            ),
          )}
        </nav>
        <div className="row actions">
          <button
            className="searchBtn"
            aria-label="Search (Ctrl K)"
            onClick={() => {
              setQ("");
              setMenu("Search");
            }}
          >
            <Search size={15} />
            <span>Search</span>
            <kbd>Ctrl K</kbd>
          </button>
          <ThemeSwitch />
          <Account />
          <div className="mobile">
            <Icon
              label="Menu"
              onClick={() => {
                setQ("");
                setMenu("Menu");
              }}
            >
              <Menu />
            </Icon>
          </div>
        </div>
      </div>
      <Modal
        title={menu === "Search" ? "Search Gradience" : "Navigation"}
        open={menu === "Menu" || menu === "Search"}
        close={() => setMenu("")}
        className="searchModal"
      >
        {menu === "Menu" && (
          <div className="mobileQuickGrid">
            <Link href="/roadmap" onClick={() => setMenu("")}>
              <BookOpen size={16} /> Machine Learning
            </Link>
            <Link href="/deep" onClick={() => setMenu("")}>
              <Cpu size={16} /> Deep Learning
            </Link>
            <Link href="/playground" onClick={() => setMenu("")}>
              <FlaskConical size={16} /> Playgrounds
            </Link>
            <Link href="/projects" onClick={() => setMenu("")}>
              <FolderKanban size={16} /> Projects
            </Link>
            <Link href="/tutor" onClick={() => setMenu("")}>
              <Sparkles size={16} /> AI Tutor
            </Link>
            <Link href="/dashboard" onClick={() => setMenu("")}>
              <GraduationCap size={16} /> My Learning
            </Link>
          </div>
        )}
        <input
          autoFocus
          aria-label="Search"
          placeholder="Search lessons, architectures, algorithms, or tools…"
          value={q}
          onChange={(e) => setQ(e.target.value)}
        />
        <div className="listlinks modalResults">
          {renderLinks(filtered.slice(0, 30))}
        </div>
      </Modal>
    </header>
  );
}

export function Shell({ children }: { children: React.ReactNode }) {
  return (
    <ThemeProvider
      attribute="class"
      defaultTheme="dark"
      enableSystem
      disableTransitionOnChange
    >
      <MotionConfig reducedMotion="user">
        <AuthProvider>
          <Header />
          {children}
        </AuthProvider>
      </MotionConfig>
    </ThemeProvider>
  );
}
