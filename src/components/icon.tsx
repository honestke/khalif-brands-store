const ICONS: Record<string, string> = {
  bag: "M6 8h12l1 12H5L6 8Zm3 0a3 3 0 0 1 6 0", search: "M11 4a7 7 0 1 1 0 14 7 7 0 0 1 0-14Zm5 12 4 4", tag: "M4 12V4h8l8 8-8 8-8-8Zm4-4h.01",
  play: "M8 5v14l11-7L8 5Z", home: "M4 11l8-7 8 7v9h-5v-6H9v6H4v-9Z", grid: "M4 4h6v6H4V4Zm10 0h6v6h-6V4ZM4 14h6v6H4v-6Zm10 0h6v6h-6v-6Z", chat: "M4 20l1.300-4A8.500 8.500 0 1 1 8.500 19L4 20Z", x: "M6 6l12 12M18 6 6 18", left: "M15 5l-7 7 7 7",
};
export const Icon = ({ n }: { n: string }) => <svg viewBox="0 0 24 24" className="icon" aria-hidden="true" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round"><path d={ICONS[n]} /></svg>;
