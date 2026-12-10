---
"@openuidev/react-components": patch
"@openuidev/react-ui": patch
---

Allow charts to render without `window.matchMedia`, including in jsdom tests. System theme detection falls back to light mode when the API is unavailable.
