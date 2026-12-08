import { useEffect } from 'react';
import { useLocation } from 'react-router-dom';
import { usePortfolio } from '../contexts/PortfolioContext';
export default function ScrollManager() {
  const { pathname, hash } = useLocation();
  const { loading } = usePortfolio();
  useEffect(() => {
    if (!pathname.startsWith('/admin') && !hash) window.scrollTo({top:0,behavior:'auto'});
  }, [pathname,hash]);
  useEffect(() => {
    if (pathname.startsWith('/admin')) return;
    if (!hash) return;
    if (loading) return;
    const frame = requestAnimationFrame(() => {
      document.getElementById(hash.slice(1))?.scrollIntoView({behavior:'smooth',block:'start'});
    });
    return () => cancelAnimationFrame(frame);
  }, [pathname,hash,loading]);
  return null;
}
