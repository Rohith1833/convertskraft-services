export {};

const track = document.querySelector<HTMLElement>('[data-timeline-track]');
const clips = Array.from(document.querySelectorAll<HTMLAnchorElement>('[data-timeline-clip]'));
const sectionIds = clips
  .map((clip) => clip.getAttribute('href')?.replace(/^#/, '') || '')
  .filter(Boolean);
const sections = sectionIds
  .map((id) => document.getElementById(id))
  .filter((el): el is HTMLElement => el !== null);

const bar = document.querySelector<HTMLElement>('[data-timeline-bar]');

let rafPending = false;

function clamp(val: number, min: number, max: number): number {
  return Math.max(min, Math.min(max, val));
}

function updateTimeline() {
  rafPending = false;
  if (!track || sections.length === 0 || clips.length === 0) return;

  const stickyBottom = bar ? bar.getBoundingClientRect().bottom : 116;
  const probeY = stickyBottom + 48;
  const count = sections.length;

  let activeIndex = 0;
  let progress = 0;

  const firstRect = sections[0].getBoundingClientRect();
  const lastRect = sections[count - 1].getBoundingClientRect();
  const atBottom =
    window.innerHeight + window.scrollY >= document.documentElement.scrollHeight - 4;

  if (probeY <= firstRect.top) {
    activeIndex = 0;
    progress = 0;
  } else if (atBottom || probeY >= lastRect.bottom) {
    activeIndex = count - 1;
    progress = 1;
  } else {
    let matched = false;
    for (let i = 0; i < count; i += 1) {
      const rect = sections[i].getBoundingClientRect();
      if (probeY >= rect.top && probeY < rect.bottom) {
        const local = clamp((probeY - rect.top) / Math.max(rect.height, 1), 0, 1);
        activeIndex = i;
        progress = (i + local) / count;
        matched = true;
        break;
      }
      if (i < count - 1) {
        const nextRect = sections[i + 1].getBoundingClientRect();
        if (probeY >= rect.bottom && probeY < nextRect.top) {
          activeIndex = i;
          progress = (i + 1) / count;
          matched = true;
          break;
        }
      }
    }
    if (!matched) {
      activeIndex = count - 1;
      progress = 1;
    }
  }

  track.style.setProperty('--playhead', `${(progress * 100).toFixed(2)}%`);

  clips.forEach((clip, idx) => {
    const isActive = idx === activeIndex;
    clip.dataset.active = String(isActive);
    if (isActive) {
      clip.setAttribute('aria-current', 'location');
    } else {
      clip.removeAttribute('aria-current');
    }
  });
}

function scheduleUpdate() {
  if (rafPending) return;
  rafPending = true;
  window.requestAnimationFrame(updateTimeline);
}

if (track && sections.length > 0 && clips.length > 0) {
  updateTimeline();
  window.addEventListener('scroll', scheduleUpdate, { passive: true });
  window.addEventListener('resize', scheduleUpdate, { passive: true });
}
