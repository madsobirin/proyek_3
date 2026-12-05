"use client";

import { useEffect, useState } from "react";
import { motion, Variants } from "framer-motion";
import { Moon, Sun } from "lucide-react";
import { useTheme } from "next-themes";
import AuthLink from "@/components/ui/authLink";

const container: Variants = {
  hidden: { opacity: 0 },
  show: {
    opacity: 1,
    transition: { staggerChildren: 0.12 },
  },
};

const item: Variants = {
  hidden: { opacity: 0, y: 25 },
  show: {
    opacity: 1,
    y: 0,
    transition: { duration: 0.4, ease: "easeOut" },
  },
};

type Props = {
  children: React.ReactNode;
  title?: string;
  titleText?: string;
  linkTitle?: string;
  linkText?: string;
  href: string;
};

function ThemeToggle() {
  const { resolvedTheme, setTheme } = useTheme();
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    const frame = requestAnimationFrame(() => setMounted(true));
    return () => cancelAnimationFrame(frame);
  }, []);

  if (!mounted) return null;

  const isDark = resolvedTheme === "dark";

  return (
    <button
      type="button"
      onClick={() => setTheme(isDark ? "light" : "dark")}
      aria-label={isDark ? "Aktifkan mode terang" : "Aktifkan mode gelap"}
      className="fixed right-6 top-6 z-10 rounded-full border border-card-border bg-card-dark p-2.5 text-text-muted shadow-sm transition hover:border-primary/50 hover:text-primary"
    >
      {isDark ? <Sun size={18} /> : <Moon size={18} />}
    </button>
  );
}

export default function AuthLayout({
  children,
  title,
  titleText,
  linkText,
  linkTitle,
  href,
}: Props) {
  return (
    <div className="min-h-screen flex items-center justify-center bg-background-base px-6 transition-colors duration-300">
      <ThemeToggle />
      <motion.div
        variants={container}
        initial="hidden"
        animate="show"
        className="w-full max-w-md"
      >
        <motion.div variants={item} className="mb-10">
          <h1 className="text-[36px] font-bold text-text-light">{title}</h1>
          <p className="text-text-muted mt-2 text-[15px]">{titleText}</p>
        </motion.div>

        {children}

        <AuthLink linkText={linkText} linkTitle={linkTitle} href={href} />
      </motion.div>
    </div>
  );
}
