// Guards for browser APIs that jsdom and the server lack, without the component barrel or the
// default-token style tags that the package root adds on import. @openuidev/react-ui uses this
// entry, so both packages share one set of guards.
export { observeResize, safeMatchMedia } from "./utils/browserApis";
