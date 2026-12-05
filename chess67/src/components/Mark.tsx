import type { ReactNode } from "react";

/**
 * v1.6 signature: the yellow highlighter swipe behind the key words of a big heading.
 * Pass a translated string with the marked words in [square brackets]: "Evening! Here's [today's three.]".
 * At most one per screen. Text on the marker is always #18181c (CSS), in dark mode too.
 */
export function Marked(props: { text: string }): JSX.Element {
  const m = props.text.match(/^(.*?)\[(.+?)\](.*)$/s);
  if (!m) return <>{props.text}</>;
  return (
    <>
      {m[1]}
      <span className="mark">{m[2]}</span>
      {m[3]}
    </>
  );
}

/** the whole text on the marker */
export function Mark(props: { children: ReactNode }) {
  return <span className="mark">{props.children}</span>;
}
