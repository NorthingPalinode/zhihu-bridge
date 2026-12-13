// Automatic model access is intentionally separate from server storage.
// A reload, a new tab or a project restored from the server must not grant permission.
const enabled = new Set<string>();

export function allowAutomaticDramaAnalysis(id: string, allow: boolean) {
  if (allow) enabled.add(id);
  else enabled.delete(id);
}

export function automaticDramaAnalysis(id: string) {
  return enabled.has(id);
}
