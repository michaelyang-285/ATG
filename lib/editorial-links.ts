export function isExploreGwinnettHost(hostname: string): boolean {
  return /(^|\.)exploregwinnett\.org\.?$/i.test(hostname);
}
