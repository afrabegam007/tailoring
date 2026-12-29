import { useEffect, useState } from 'react';
import { api } from '../services/api';

export default function useSiteContent(key) {
  const [content, setContent] = useState({});
  useEffect(() => {
    let active = true;
    api.getSiteContent(key)
      .then((result) => { if (active) setContent(result.content || {}); })
      .catch(() => { if (active) setContent({}); });
    return () => { active = false; };
  }, [key]);
  return content;
}
