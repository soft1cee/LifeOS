const iconPaths={
 overview:'<rect x="3" y="3" width="7" height="7" rx="2"/><rect x="14" y="3" width="7" height="7" rx="2"/><rect x="3" y="14" width="7" height="7" rx="2"/><rect x="14" y="14" width="7" height="7" rx="2"/>',
 tasks:'<path d="m3 12 4 4 8-9m-4 9 3 3 8-9"/>',
 calendar:'<rect x="3" y="5" width="18" height="16" rx="3"/><path d="M7 3v4m10-4v4M3 10h18"/>',
 finance:'<rect x="3" y="6" width="18" height="14" rx="3"/><path d="M3 10h18m-6 5h3"/>',
 habits:'<circle cx="12" cy="12" r="9"/><circle cx="12" cy="12" r="5"/><circle cx="12" cy="12" r="1"/>',
 notes:'<rect x="5" y="3" width="14" height="18" rx="2"/><path d="M8 8h8m-8 4h8m-8 4h5"/>',
 goals:'<path d="m12 3 9 9-9 9-9-9z"/><path d="m9 12 3 3 4-5"/>',
 reminders:'<path d="M18 8a6 6 0 0 0-12 0c0 7-3 7-3 9h18c0-2-3-2-3-9m-8 12h4"/>',
 analytics:'<path d="M3 20h18M6 16v-4m6 4V7m6 9V3"/>',
 settings:'<path d="m10 3-.7 2.3-2 .9-2.2-.9-2 3.4 1.8 1.6v2.4L3 14.4l2 3.4 2.3-.8 2 .9L10 21h4l.7-3.1 2-.9 2.3.8 2-3.4-1.9-1.7v-2.4L21 8.7l-2-3.4-2.2.9-2-.9L14 3z"/><circle cx="12" cy="12" r="3"/>',
 search:'<circle cx="10.5" cy="10.5" r="6.5"/><path d="m16 16 5 5"/>',
 plus:'<path d="M12 4v16M4 12h16"/>',
 logout:'<path d="M10 4H5v16h5m5-12 4 4-4 4m-7-4h11"/>',
 focus:'<path d="M7 3h10m-10 18h10M8 3v4c0 3 4 5 4 5s-4 2-4 5v4m8-18v4c0 3-4 5-4 5s4 2 4 5v4"/>',
 sparkle:'<path d="m12 3 2.5 6.5L21 12l-6.5 2.5L12 21l-2.5-6.5L3 12l6.5-2.5z"/>',
 play:'<path d="m8 4 12 8-12 8z"/>',pause:'<path d="M8 5v14m8-14v14"/>',stop:'<rect x="5" y="5" width="14" height="14" rx="2"/>',
 project:'<rect x="3" y="7" width="18" height="14" rx="3"/><path d="M8 7V4h8v3M3 12h18m-10 0v3h2v-3"/>'
};
function icon(name){return '<svg class="ui-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">'+(iconPaths[name]||iconPaths.overview)+'</svg>'}
function brandMark(){return '<svg class="brand-mark" viewBox="0 0 36 36" aria-hidden="true"><g stroke="currentColor" stroke-width="4" stroke-linecap="round"><path d="m9 8 18 20M27 8 9 28"/></g><g fill="currentColor"><circle cx="27" cy="8" r="5"/><circle cx="9" cy="28" r="5"/><circle cx="27" cy="28" r="5"/><circle cx="18" cy="18" r="5"/></g><circle cx="9" cy="8" r="5" fill="#ff9b37"/></svg>'}
