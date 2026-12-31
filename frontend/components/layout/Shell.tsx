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
} from "lucide-react";
import { Brand, Icon, Modal } from "@/components/ui";
import { ids, registry } from "@/algorithms";
import { AuthProvider, Account } from "./auth";
import { deep } from "@/content/deep/path";
const paths = [
  ["Machine Learning", "roadmap"],
  ["Deep Learning", "deep"],
  ["Network playground", "deep/mlp"],
  ["Practical PyTorch", "deep#track-8"],
];
const tools = [
  ["Ensemble learning", "ensembles"],
  ["ML playground", "playground"],
  ["Dataset studio", "datasets"],
  ["Advanced labs", "advanced"],
  ["Model comparison", "compare"],
  ["Python laboratory", "code"],
  ["Mathematics", "math"],
];
const study = [
  ["Dashboard", "dashboard"],
  ["Practice", "practice"],
  ["Notes & bookmarks", "notes"],
  ["Saved experiments", "saved"],
  ["AI tutor", "tutor"],
  ["Settings", "settings"],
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
      <option value="light">Scientific paper</option>
      <option value="dark">Scientific laboratory</option>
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
      if ((e.ctrlKey || e.metaKey) && e.key === "k") {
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
  const links = (items: string[][]) =>
    items.length ? (
      items.map(([label, url]) => (
        <Link
          prefetch={false}
          onClick={() => setMenu("")}
          href={"/" + url}
          key={url}
        >
          {label}
          <ArrowUpRight size={15} />
        </Link>
      ))
    ) : (
      <p>No matching chapters or tools.</p>
    );
  useEffect(() => {
    if (/^\/(deep|course|learn)\/[^/]+$/.test(path)) write("lastLesson", path);
  }, [path]);
  function drop(label: string, items: string[][]) {
    return (
      <div className="relative">
        <button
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
            {links(items)}
          </motion.div>
        )}
      </div>
    );
  }
  return (
    <header onClick={(e) => e.stopPropagation()}>
      <div className="wrap top">
        <Brand />
        <nav aria-label="Main">
          <Link
            data-active={path.includes("/learn/") || path === "/algorithms"}
            href="/algorithms"
          >
            Algorithms
          </Link>
          {drop("Curriculum", paths)}
          {drop("Labs", tools)}
          {drop("My learning", study)}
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
            <Search size={16} />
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
        title={menu}
        open={menu === "Menu" || menu === "Search"}
        close={() => setMenu("")}
      >
        <input
          autoFocus
          aria-label="Search"
          placeholder="Find a chapter or lab"
          value={q}
          onChange={(e) => setQ(e.target.value)}
        />
        <div className="listlinks">
          {links(
            [
              ["Algorithms", "algorithms"],
              ...paths.slice(0, 2),
              ...paths.slice(3),
              ...tools,
              ...study,
              ...deep.map((l) => [l.title, "deep/" + l.id]),
              ...course.map((l) => [l.title, "course/" + l.id]),
              ...ids.map((id) => [registry[id][0], "learn/" + id]),
            ].filter(([label]) =>
              label.toLowerCase().includes(q.toLowerCase()),
            ),
          )}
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
