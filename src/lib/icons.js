/* Icônes au trait (24 × 24), en chaînes SVG pour être insérées avec set:html. */
const s=(d,extra="")=>`<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"${extra}>${d}</svg>`;
export const I={
  search:s('<circle cx="11" cy="11" r="7"/><path d="m20 20-3.6-3.6"/>'),
  menu:s('<path d="M4 8h16M4 16h16"/>'),
  close:s('<path d="M6 6l12 12M18 6 6 18"/>'),
  arrow:s('<path d="M5 12h14M13 6l6 6-6 6"/>'),
  left:s('<path d="M15 6l-6 6 6 6"/>'),
  right:s('<path d="M9 6l6 6-6 6"/>'),
  play:'<svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M7 4.8v14.4a1 1 0 0 0 1.5.86l12-7.2a1 1 0 0 0 0-1.72l-12-7.2A1 1 0 0 0 7 4.8Z"/></svg>',
  ext:s('<path d="M14 4h6v6M20 4l-9 9M18 14v5a1 1 0 0 1-1 1H5a1 1 0 0 1-1-1V7a1 1 0 0 1 1-1h5"/>'),
  film:s('<rect x="3" y="5" width="18" height="14" rx="2"/><path d="M3 9h18M3 15h18M8 5v14M16 5v14"/>'),
  pin:s('<path d="M12 21s-7-6.2-7-11.5A7 7 0 0 1 19 9.5C19 14.8 12 21 12 21Z"/><circle cx="12" cy="9.5" r="2.5"/>'),
  user:s('<circle cx="12" cy="8" r="4"/><path d="M4 21c1.5-4 4.5-6 8-6s6.5 2 8 6"/>'),
  book:s('<path d="M4 5a2 2 0 0 1 2-2h13v16H6a2 2 0 0 0-2 2V5Z"/><path d="M4 19a2 2 0 0 1 2-2h13"/>'),
  clock:s('<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/>'),
};
/* Le logo : l'Anneau, un cercle d'or qui garde une lueur de forge */
export const LOGO=`<svg viewBox="0 0 32 32" aria-hidden="true"><defs><linearGradient id="lg" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#f6dc9c"/><stop offset=".5" stop-color="#c99540"/><stop offset="1" stop-color="#8a5a1e"/></linearGradient></defs><circle cx="16" cy="16" r="11.5" fill="none" stroke="url(#lg)" stroke-width="4"/><circle cx="16" cy="16" r="9.2" fill="none" stroke="#ff8a3d" stroke-opacity=".35" stroke-width=".8" stroke-dasharray="1.6 1.4"/></svg>`;
