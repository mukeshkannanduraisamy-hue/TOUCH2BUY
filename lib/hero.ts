/** Runs while the page is being read, just before the first screen, so that the header is right from the first moment. lib/stage.ts takes over from it. */
export const stageScript = "document.documentElement.dataset.stage=\"photo\"";
