import { useEffect } from 'react';
import site from '@/data/site.json';

export function usePageTitle(title?: string) {
  useEffect(() => {
    document.title = title ? `${title} — ${site.brand}` : `${site.brand} — ${site.descriptor}`;
  }, [title]);
}
