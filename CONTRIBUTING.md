# Contributing to React Developer Toolkit

## Prerequisites

- Node.js 20+
- npm 10+

## Getting Started

```bash
# 1. Clone and install
git clone <repo-url>
cd react-developer-toolkit
npm install

# 2. Run all checks
npm test
npm run lint
npm run format:check

# 3. Build
npm run build
```

## Branch and Commit Conventions

- Branch from `main`
- Use descriptive branch names: `feat/use-debounce`, `fix/group-by-edge-case`
- Commit messages: imperative mood, past tense is fine (`add X`, `fix Y`)
- Keep commits small and focused — one logical change per commit

## What Makes a Good PR

- Solves a real problem (or fixes a real bug)
- Includes tests that cover the new or changed behavior
- Does not add dependencies without a clear justification
- Updates documentation when public API changes
- CI passes (tests, lint, build)

## What to Include in a Bug Report

- Minimal reproducible example
- Expected vs actual behavior
- Environment: Node version, browser, package version

## Review Process

- Maintainers review all PRs on technical merit
- No PRs are merged to inflate contributor counts
- Ambiguous features are discussed in an Issue first
