# Contributing to electron-window-state

## Setup

```bash
git clone https://github.com/YOUR_USERNAME/electron-window-state.git
cd electron-window-state
npm install
git checkout -b feat/your-feature
```

## Development

```bash
npm run build       # Build once
npm run dev         # Watch mode
npm run test:run    # Run tests
npm run typecheck   # Type checking
```

## Project Structure

```
src/
├── types/          # TypeScript interfaces
├── core/           # WindowStateManager + tests
└── utils/
    ├── display.ts  # Multi-monitor bounds checking
    ├── debounce.ts # Debounce helper
    └── file.ts     # JSON read/write
```

## Guidelines

- Test on at least one real Electron app before submitting
- TypeScript strict mode — no `any` types
- Commit messages follow [Conventional Commits](https://www.conventionalcommits.org/)

## License

By contributing you agree your code is licensed under MIT.
