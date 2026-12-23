/**
 * Traverses open Shadow DOM boundaries using structural host tags/attributes
 * rather than rotating obfuscated class names.
 * Note: Browser-enforced `#shadow-root (closed)` cannot be pierced from outside
 * without an application-exposed test hook or accessibility/CDP seam.
 */
export function queryOpenShadowPath(root = document, selectors = []) {
  let current = root;
  for (const selector of selectors) {
    if (!current) return null;
    const host = current.querySelector(selector);
    if (!host) return null;
    current = host.shadowRoot || host;
  }
  return current;
}

// Example usage for open layers:
// const gatewayShadow = queryOpenShadowPath(document, ['enterprise-portal#root-gateway']).shadowRoot;
// For <payment-terminal> (#shadow-root closed), use an explicit app/test bridge or
// CDP Accessibility.getFullAXTree rather than monkey-patching Element.prototype.attachShadow.