export function parseLinkingUrl(url: string): URL {
  /*
   * Add a third slash to custom scheme urls so `URL.host` is empty and
   * `URL.pathname` has the full path.
   */
  if (url.startsWith('treemy://') && !url.startsWith('treemy:///')) {
    url = url.replace('treemy://', 'treemy:///')
  }
  if (url.startsWith('bluesky://') && !url.startsWith('bluesky:///')) {
    url = url.replace('bluesky://', 'bluesky:///')
  }
  return new URL(url)
}
