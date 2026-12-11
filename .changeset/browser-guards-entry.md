---
"@openuidev/react-components": patch
"@openuidev/react-ui": patch
---

Add `@openuidev/react-components/browser` with `safeMatchMedia` and `observeResize`, the guards for `window.matchMedia` and `ResizeObserver`. Charts in both packages now use them instead of checking inline.
