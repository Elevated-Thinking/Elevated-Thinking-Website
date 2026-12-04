# Elevated Thinking Website

Static Vite + React + TypeScript site with Tailwind. Setup, commands and checks are in `README.md`; more notes are in `docs/`.

## Design rules

- **Every interactive element has a visible hover change.** If it can be clicked, tapped or focused (buttons, links, inputs, tabs, cards, icons, menu items), hovering it changes something you can see: color, background, border, underline or a small lift. Give keyboard focus a change at least as clear, and keep a non-motion change (color, border) under `prefers-reduced-motion`.
- Motion should feel snappy, with a small bounce, and never block input. Use the `game-feel-ui` skill from the `elevated` Claude Code plugin (from the Design System repo; after trusting the folder, run `claude plugin install elevated@elevated-thinking --scope project` once).
