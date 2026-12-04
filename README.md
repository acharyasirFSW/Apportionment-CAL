# Apportionment Lab

An interactive mathematical apportionment calculator and modified divisor explorer supporting **Hamilton**, **Jefferson**, **Adams**, and **Webster** methods.

## Features

- **All Four Historical Methods**: Side-by-side comparison and step-by-step mathematical breakdowns for Hamilton (Largest Remainder), Jefferson (Greatest Divisors), Adams (Smallest Divisors), and Webster (Major Fractions).
- **Exact Modified Divisor Bounds**: Computes exact valid modified divisor intervals $[d_{\min}, d_{\max}]$ and detects Quota Rule violations (Lower & Upper Quota).
- **Interactive Divisor Explorer**: Real-time step-function plot showing how changing the modified divisor $d$ shifts total seats across Jefferson, Adams, and Webster.
- **Classic & Historical Datasets**: Includes the 1792 U.S. House (15 States), Alabama Paradox demo, Quota Rule Violation demo, and University Senate presets, plus CSV import/export.

## Publish from the GitHub Website (GitHub Pages)

This project is pre-configured for static hosting with relative asset paths (`base: './'` in `vite.config.ts`) and an automated workflow (`.github/workflows/deploy.yml`).

1. Create a new repository on GitHub and push this codebase to the `main` branch.
2. On the GitHub website, open your repository and go to **Settings → Pages**.
3. Under **Build and deployment**, set **Source** to **GitHub Actions**.
4. GitHub will automatically build and publish your live site at `https://<your-username>.github.io/<repo-name>/`.

## Local Development

```bash
npm install --legacy-peer-deps
npm run dev
```

To create a production build in `dist/`:

```bash
npm run build
```
