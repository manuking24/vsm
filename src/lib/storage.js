const KEY = 'stream.vsm.project.v1';

export function saveProject(project) {
  try {
    localStorage.setItem(KEY, JSON.stringify(project));
  } catch {
    /* storage unavailable (private mode / sandbox) — stay in memory */
  }
}

export function loadProject() {
  try {
    const raw = localStorage.getItem(KEY);
    return raw ? JSON.parse(raw) : null;
  } catch {
    return null;
  }
}
