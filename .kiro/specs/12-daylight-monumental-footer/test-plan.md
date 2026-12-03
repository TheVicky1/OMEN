# Footer verification

## Commands
Run npm run typecheck and npm run build inside omen-light. Inspect package scripts for applicable tests/lint; report absent scripts accurately. No dependencies added solely for tests.

## Browser matrix
At 1440, 1280, 1024, 768, 390 and 320px, await local font loading and capture footer screenshots. Measure wordmark text bounds against its content container; ensure approximately 85–95% desktop width, single-line visible glyphs and no horizontal overflow. Inspect metadata alignment, spacing, gradient upper-half readability, lower fade and transition from FinalCTA. Check footer geometry independently of any pre-existing page overflow.

## Interaction and accessibility
Scroll into view, away and back; reveal runs once and stays visible. Test fast/reverse scroll and resize. Check GitHub href against origin. Hover and keyboard-focus Back to top; activate with keyboard and verify top scroll position. Under reduced motion, verify immediate visible content and instant scroll. Confirm no focus trap, blocked pointer input or layout shift. Check solid-color fallback/forced colors. Record browser limitations explicitly if tooling cannot render the page.

## Regression
Review Git diff to preserve unrelated existing changes. No route, preceding section, Nightfall or platform modification. No unsupported claims remain in the replacement footer.
