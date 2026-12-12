import type { ReactNode } from "react";

export type IconName =
  | "access" | "arrow" | "audio" | "back" | "body" | "check" | "chevron" | "close" | "copy" | "edit" | "eye"
  | "help" | "home" | "info" | "medical" | "menu" | "message" | "moon" | "pause" | "people" | "picture"
  | "play" | "privacy" | "reset" | "settings" | "stop" | "sun" | "text" | "video" | "offline" | "refresh" | "sparkle";

const pathMap: Record<IconName, ReactNode> = {
  access: <><circle cx="12" cy="4.5" r="2"/><path d="M4 8.5h16M12 8.5V14m0 0-4 6m4-6 4 6"/></>,
  arrow: <><path d="M5 12h14"/><path d="m13 6 6 6-6 6"/></>,
  audio: <><path d="M11 5 6 9H3v6h3l5 4Z"/><path d="M15 9a4 4 0 0 1 0 6M18 6a8 8 0 0 1 0 12"/></>,
  back: <><path d="m15 18-6-6 6-6"/><path d="M9 12h10"/></>,
  body: <><circle cx="12" cy="4" r="2"/><path d="M8 8c1.5-1 6.5-1 8 0l1 5-2 1-1 7h-4l-1-7-2-1Z"/></>,
  check: <path d="m5 12 4 4L19 6"/>,
  chevron: <path d="m9 18 6-6-6-6"/>,
  close: <path d="M6 6l12 12M18 6 6 18"/>,
  copy: <><rect x="8" y="8" width="11" height="11" rx="2"/><path d="M16 8V5a2 2 0 0 0-2-2H5a2 2 0 0 0-2 2v9a2 2 0 0 0 2 2h3"/></>,
  edit: <><path d="M12 20h9"/><path d="m16 3 5 5L8 21l-5 1 1-5Z"/></>,
  eye: <><path d="M2 12s3.5-6 10-6 10 6 10 6-3.5 6-10 6S2 12 2 12Z"/><circle cx="12" cy="12" r="2.5"/></>,
  help: <><circle cx="12" cy="12" r="9"/><path d="M9.5 9a2.5 2.5 0 1 1 3 2.5c-.5.2-.5.9-.5 1.5M12 17h.01"/></>,
  home: <><path d="m3 11 9-8 9 8"/><path d="M5 10v10h14V10M9 20v-6h6v6"/></>,
  info: <><circle cx="12" cy="12" r="9"/><path d="M12 11v5M12 8h.01"/></>,
  medical: <><path d="M8 3h8l1 4H7Z"/><rect x="4" y="7" width="16" height="14" rx="2"/><path d="M12 11v6M9 14h6"/></>,
  menu: <path d="M4 7h16M4 12h16M4 17h16"/>,
  message: <><path d="M4 4h16v13H8l-4 4Z"/><path d="M8 9h8M8 13h5"/></>,
  moon: <path d="M20 15a8 8 0 0 1-11-11 8.5 8.5 0 1 0 11 11Z"/>,
  pause: <path d="M9 8v8M15 8v8"/>,
  people: <><circle cx="9" cy="8" r="3"/><path d="M3 20v-2a6 6 0 0 1 12 0v2M16 5a3 3 0 0 1 0 6M17 14a5 5 0 0 1 4 5"/></>,
  picture: <><rect x="3" y="3" width="18" height="18" rx="2"/><circle cx="8" cy="8" r="2"/><path d="m21 15-5-5L5 21"/></>,
  play: <path d="m9 7 8 5-8 5Z"/>,
  privacy: <><path d="M12 3 5 6v5c0 5 3 8 7 10 4-2 7-5 7-10V6Z"/><path d="m9 12 2 2 4-4"/></>,
  reset: <><path d="M4 10a8 8 0 1 1 2 8"/><path d="M4 4v6h6"/></>,
  settings: <><circle cx="12" cy="12" r="3"/><path d="M19 12a7 7 0 0 0-.1-1l2-1.5-2-3.4-2.4 1a7 7 0 0 0-1.6-1L14.5 3h-5L9 6.1a7 7 0 0 0-1.6 1L5 6.1 3 9.5 5.1 11a7 7 0 0 0 0 2L3 14.5 5 18l2.4-1.1a7 7 0 0 0 1.6 1l.5 3.1h5l.5-3.1a7 7 0 0 0 1.6-1L19 18l2-3.5-2.1-1.5a7 7 0 0 0 .1-1Z"/></>,
  stop: <rect x="8" y="8" width="8" height="8" rx="1"/>,
  sun: <><circle cx="12" cy="12" r="4"/><path d="M12 2v2M12 20v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2 12h2M20 12h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4"/></>,
  text: <path d="M5 5h14M12 5v14M8 19h8"/>,
  video: <><rect x="3" y="5" width="14" height="14" rx="2"/><path d="m17 10 4-2v8l-4-2Z"/></>,
  offline: <><path d="M2 8.8a15 15 0 0 1 4-2.4M22 8.8a15 15 0 0 0-9-3.6M5 12.5a10 10 0 0 1 3-2M19 12.5a10 10 0 0 0-2.5-1.9M8.5 16a5 5 0 0 1 7 0"/><path d="M12 20h.01M3 3l18 18"/></>,
  refresh: <><path d="M20 11a8 8 0 0 0-14-4L4 9"/><path d="M4 4v5h5M4 13a8 8 0 0 0 14 4l2-2"/><path d="M20 20v-5h-5"/></>,
  sparkle: <><path d="M12 3v4M12 17v4M3 12h4M17 12h4"/><path d="m6.3 6.3 2.4 2.4M15.3 15.3l2.4 2.4M17.7 6.3l-2.4 2.4M8.7 15.3l-2.4 2.4"/></>,
};

export function Icon({ name, size = 20 }: { name: IconName; size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" focusable="false">
      {pathMap[name]}
    </svg>
  );
}
