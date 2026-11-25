# Footer design

## Inspection
The current omen-light footer is a multi-column component with unsupported operational/security copy. It is already modified in the worktree; preserve an external baseline before replacement. App.tsx mounts it after FinalCTA. The separate omen-landing is a different dark visual system; no change there is needed.
Existing tokens: ivory #FAF8F5, navy #0C111D, coral #F97316. Space Grotesk Variable is locally imported and configured as font-display. Framer Motion 11 is installed. section-container uses 20/32/48px responsive gutters and max-width 1280px.

## Implementation
Replace only Footer markup and add a colocated footer stylesheet if needed. Use a semantic footer and simple metadata grid: balanced left/right tracks with centered tagline on wide screens, deliberate stacked rows on mobile. Match existing gutters; allow the wordmark frame to span the viewport interior so it remains monumental at wide sizes. Size with container-relative typography (with viewport fallback), then tune against actual loaded font measurements. Avoid hiding overflow to mask poor sizing. Apply a text-clipped gradient to a wordmark span with readable fallback and forced-color override.

Use existing Framer Motion once-only viewport entrance: metadata approximately 8px/450ms, wordmark approximately 14px/700ms with a small stagger. useReducedMotion disables initial offsets/transitions. No gradient sweep is necessary. Native button performs window.scrollTo with motion preference respected; navy underline/arrow interaction and visible navy focus keep the single orange marker unique.

No API/state architecture changes or external inputs. GitHub uses verified remote origin. No new privacy page or unsupported claims. Validation focuses on rendered geometry, input and motion rather than implementation-mirroring unit tests.
