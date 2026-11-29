// Lets a page dress the site Navbar in its own colours. Render it anywhere in the
// page; the colours apply only while that page is showing. Unlayered CSS, so it
// overrides the defaults in src/styles.css.

export type NavColors = {
  bg: string;
  /** Link text. */
  text: string;
  /** Hover and current link. */
  accent: string;
  line: string;
  /** Link font; the site sans when omitted. */
  font?: string;
};

export function NavVibe({ bg, text, accent, line, font }: NavColors) {
  const css = `.site-nav{--nav-bg:${bg};--nav-text:${text};--nav-accent:${accent};--nav-line:${line};${font ? `--nav-font:${font};` : ""}}`;
  return <style dangerouslySetInnerHTML={{ __html: css }} />;
}
