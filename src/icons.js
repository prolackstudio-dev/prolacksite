const icons = {
  arrow: '<path d="M5 12h14m-6-6 6 6-6 6"/>',
  upRight: '<path d="M5 19 19 5M6 5h13v13"/>',
  phone: '<path d="M7.6 3H4.4A1.6 1.6 0 0 0 2.8 5a18.7 18.7 0 0 0 16.3 16.2 1.7 1.7 0 0 0 1.9-1.6v-3.1a1.7 1.7 0 0 0-1.3-1.7l-3.3-.9a1.6 1.6 0 0 0-1.6.4l-1.5 1.5a15 15 0 0 1-5.2-5.2L9.6 9a1.7 1.7 0 0 0 .4-1.6l-.8-3.1A1.7 1.7 0 0 0 7.6 3Z"/>',
  clock: '<circle cx="12" cy="12" r="9.5"/><path d="M12 6v6l4 2"/>',
  calendar: '<rect x="3" y="5" width="18" height="16" rx="2"/><path d="M3 10h18M7.5 3v4m9-4v4M7 14h1m3.5 0h1m3.5 0h1M7 17h1m3.5 0h1"/>',
  pin: '<path d="M20 10c0 5-8 12-8 12S4 15 4 10a8 8 0 0 1 16 0Z"/><circle cx="12" cy="10" r="2.7"/>',
  award: '<circle cx="12" cy="9" r="6.6"/><path d="m8 14-1.5 8 5.5-3 5.5 3-1.5-8M9 9l2 2 4-4"/>',
  spray: '<g transform="rotate(-20 12 12)"><path d="M11 3h8l-1 5h-6zM15 8v3M8 11h11l1 3h-4l1.5 7h-3l-2-7H8zM10 14l-1 3M5 11 2 9M5 14l-3 2M5 12.5H2"/></g>',
  repair: '<path d="M20.9 6.2a5.6 5.6 0 0 1-7.2 7.3l-7 7a2.3 2.3 0 1 1-3.2-3.2l7-7A5.6 5.6 0 0 1 17.8 3l-3.5 3.5.6 2.5 2.5.6z"/><path d="m3 4 2-1 4 4m6 9 4.5 4.6a1.5 1.5 0 0 0 2-2L17 14M3 4l1.5 3L8 9"/>',
  users: '<circle cx="9" cy="8" r="4"/><path d="M2 21v-2c0-3.2 3-5 7-5s7 1.8 7 5v2M16 4.5a3.7 3.7 0 0 1 0 7.1M18 14c2.8.8 4 2.6 4 5v2"/>',
  menu: '<path d="M2 5h20M2 12h20M2 19h20"/>',
  close: '<path d="m4 4 16 16M20 4 4 20"/>',
  check: '<path d="m4 12 5 5L20 6"/>',
  mail: '<rect x="2" y="5" width="20" height="14" rx="2"/><path d="m3 6 9 7 9-7"/>',
};

export function icon(name) {
  return `<svg class="icon ${name}" viewBox="0 0 24 24" fill="none" stroke="currentColor"
    stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${icons[name]}</svg>`;
}
