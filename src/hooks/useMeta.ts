import { useEffect } from 'react';

const set = (selector: string, value: string) =>
  document.head.querySelector(selector)?.setAttribute('content', value);
/** Page title and description. The build also writes both into static HTML for crawlers and link previews. */
export function useMeta(title: string, description?: string) {
  useEffect(() => {
    const full = `${title} | WUM Digital Library`;
    document.title = full;
    set('meta[property="og:title"]', full);
    if (description) {
      set('meta[name="description"]', description);
      set('meta[property="og:description"]', description);
    }
  }, [title, description]);
}
