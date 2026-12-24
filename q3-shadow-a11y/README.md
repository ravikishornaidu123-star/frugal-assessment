**Q3: Sealed Closed-Boundary Shadow DOM Pathfinding & Accessibility Tree Refactoring**

**Overview**
Engineering artifacts for resilient shadow-boundary handling and accessibility-first LLM planning:
- Open shadow-root traversal without relying on rotating/obfuscated class strings
- Notes on native `#shadow-root (closed)` boundaries and testability/CDP seams
- Strict Chain-of-Thought (CoT) system prompt restricted to OS/browser Accessibility Tree attributes (no IDs, XPaths, CSS selectors, or text matching)

**Project Structure**
- `pierce.js` — Shadow-root traversal helper and boundary notes
- `a11y-cot-prompt.md` — Accessibility-only CoT system prompt

**How to Verify**
Open `pierce.js` and `a11y-cot-prompt.md` in VS Code and confirm there are zero errors in the Problems panel (`Ctrl+Shift+M` / `Cmd+Shift+M`).
