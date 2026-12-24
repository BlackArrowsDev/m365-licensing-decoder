import type { Config } from "tailwindcss";

/**
 * Theme colors mirror `app/globals.css` CSS variables so utilities resolve consistently
 * (`bg-page`, `text-foreground`, `border-success`, `bg-warning/10`, etc.).
 */
const config: Config = {
  content: ["./app/**/*.{js,ts,jsx,tsx,mdx}", "./components/**/*.{js,ts,jsx,tsx,mdx}"],
  theme: {
    extend: {
      boxShadow: {
        /** Light: subtle lift; dark: none (`--card-shadow` in `app/globals.css`). */
        card: "var(--card-shadow)",
      },
      colors: {
        page: "var(--page)",
        surface: "var(--surface)",
        border: "var(--border)",
        background: "var(--background)",
        foreground: "var(--foreground)",
        "muted-foreground": "var(--muted-foreground)",
        accent: "var(--accent)",
        "accent-text": "var(--accent-text)",
        sidebar: "var(--sidebar)",
        "sidebar-border": "var(--sidebar-border)",
        success: "var(--semantic-success)",
        warning: "var(--semantic-warning)",
        danger: "var(--semantic-danger)",
        neutral: "var(--semantic-neutral)",
        "module-compare": "var(--module-compare)",
        "module-advise": "var(--module-advise)",
        "module-visualize": "var(--module-visualize)",
        cta: "var(--cta)",
        "cta-hover": "var(--cta-hover)",
        "line-blue": "var(--line-blue)",
        "line-blue-ink": "var(--line-blue-ink)",
        "line-orange": "var(--line-orange)",
        "line-orange-ink": "var(--line-orange-ink)",
        "line-lime": "var(--line-lime)",
        "line-lime-ink": "var(--line-lime-ink)",
        "line-gray": "var(--line-gray)",
        "line-gray-ink": "var(--line-gray-ink)",
        "line-brown": "var(--line-brown)",
        "line-brown-ink": "var(--line-brown-ink)",
        "line-yellow": "var(--line-yellow)",
        "line-yellow-ink": "var(--line-yellow-ink)",
        "line-red": "var(--line-red)",
        "line-red-ink": "var(--line-red-ink)",
        "line-green": "var(--line-green)",
        "line-green-ink": "var(--line-green-ink)",
        "line-purple": "var(--line-purple)",
        "line-purple-ink": "var(--line-purple-ink)",
        "line-turquoise": "var(--line-turquoise)",
        "line-turquoise-ink": "var(--line-turquoise-ink)",
        "line-slate": "var(--line-slate)",
        "line-slate-ink": "var(--line-slate-ink)",
        "header-bg": "var(--header-bg)",
        "header-fg": "var(--header-fg)",
        "header-muted": "var(--header-muted)",
        "status-success-text": "var(--status-success-text)",
        "status-warning-text": "var(--status-warning-text)",
        "status-danger-text": "var(--status-danger-text)",
        "status-neutral-text": "var(--status-neutral-text)",
        "ink-on-success": "var(--ink-on-success)",
        "ink-on-warning": "var(--ink-on-warning)",
        "ink-on-danger": "var(--ink-on-danger)",
      },
    },
  },
};

export default config;
