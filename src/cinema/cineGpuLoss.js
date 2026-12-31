// The browser may take the graphics card away from a page (its memory ran out, the driver restarted: a "lost WebGL context"). The canvas then goes white and stays white, with the subtitles
// and buttons still drawn over it (the user on episode 3, clip 17, 2026-12-28: "why I can't see anything"). A film's page cannot refill its world in place, so it says what happened and
// loads itself again; cineTheater.js comes back to the same second. After two times in three minutes it stops trying and says what to do.
// Self-contained (no imports, nothing from outside the function): film/scripts/watch-story.mjs writes its text into the page of a clip that was built before this file.

/** Guard a page; `told({ again })` is called at once when its picture is lost. Calling it a second time changes nothing. */
export function guardGpuLoss(told = () => {}) {
  if (window.__gpuGuard) { window.__gpuGuard.push(told); return; }
  const tellers = window.__gpuGuard = [told], KEY = `gpu-lost:${location.pathname}`; let down = false;
  document.addEventListener('webglcontextlost', e => { // (it does not bubble: heard on the way down; a canvas that is not on the page is a tool's own and none of ours)
    if (down || !e.target?.isConnected) return; down = true;
    let before = []; try { before = JSON.parse(sessionStorage.getItem(KEY) || '[]').filter(t => Date.now() - t < 180e3); sessionStorage.setItem(KEY, JSON.stringify([...before, Date.now()])); } catch {}
    const again = before.length < 2, note = document.createElement('div'); note.id = 'gpu-lost';
    note.textContent = again ? 'The graphics card ran out of room. Loading this clip again…' : 'The graphics card keeps running out of room. Close other heavy tabs or programs, then press F5.';
    note.style.cssText = 'position:fixed;inset:0;z-index:999;display:flex;align-items:center;justify-content:center;text-align:center;padding:0 12%;background:#0a0e0c;color:#efe8d8;font:600 18px/1.5 system-ui,sans-serif';
    document.body.append(note); for (const f of tellers) f({ again }); if (again) setTimeout(() => location.reload(), 1200);
  }, true);
}

/** A page that cannot have a 3D picture at all: after its graphics process has crashed (memory ran out), Chrome refuses WebGL to a page for up to two minutes (the user on episode 3, clip 23, 2026-12-28: "could not initialize WebGL").
 *  `make()` makes the renderer. When it throws, the page says so, waits and loads itself again: 5 times, then it says what to do. The error is thrown on, so a tool sees it. */
export function orRetryGpu(make, { wait = 30, times = 5 } = {}) {
  const KEY = `gpu-refused:${globalThis.location?.pathname}`;
  try { const made = make(); try { sessionStorage.removeItem(KEY); } catch {} return made; } catch (error) {
    let n = times; try { n = +(sessionStorage.getItem(KEY) || 0); sessionStorage.setItem(KEY, String(n + 1)); } catch {}
    const again = n < times, note = document.createElement('div'); note.id = 'gpu-refused';
    note.textContent = again ? `The browser has no 3D graphics for this page right now (its graphics process crashed a moment ago). Trying again in ${wait} seconds…` : 'The browser still gives this page no 3D graphics. Close all of its windows, open it again, then open this clip.';
    note.style.cssText = 'position:fixed;inset:0;z-index:999;display:flex;align-items:center;justify-content:center;text-align:center;padding:0 12%;background:#0a0e0c;color:#efe8d8;font:600 18px/1.5 system-ui,sans-serif';
    document.body.append(note); if (again) setTimeout(() => location.reload(), wait * 1000); else try { sessionStorage.removeItem(KEY); } catch {}
    throw error;
  }
}
