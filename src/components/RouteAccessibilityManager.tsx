import { useEffect, useState } from 'react';
import { useLocation } from 'react-router-dom';

const ROUTE_LABELS: Array<{ match: RegExp; title: string }> = [
  { match: /^\/$/, title: 'Home' },
  { match: /^\/login/, title: 'Sign In' },
  { match: /^\/register/, title: 'Create Account' },
  { match: /^\/marketplace/, title: 'ArtAbility Public Marketplace' },
  { match: /^\/features/, title: 'Platform Features' },
  { match: /^\/accessibility/, title: 'Accessibility Statement' },
  { match: /^\/student\/dashboard/, title: 'Student Dashboard' },
  { match: /^\/student\/learn/, title: 'Courses & Learning Catalog' },
  { match: /^\/student\/lesson\//, title: 'Interactive Gamified Lesson' },
  { match: /^\/student\/quiz\//, title: 'Adaptive Checkpoint Quiz' },
  { match: /^\/student\/ai-tutor/, title: 'AI Tutor Chat' },
  { match: /^\/student\/art/, title: 'ArtAbility Studio & Marketplace' },
  { match: /^\/student\/games/, title: 'Sensory & Cognitive Games' },
  { match: /^\/student\/opportunities/, title: 'Opportunities & Resources' },
  { match: /^\/student\/progress/, title: 'Learning Progress' },
  { match: /^\/student\/settings/, title: 'Accessibility & Profile Settings' },
  { match: /^\/admin\/dashboard/, title: 'Admin Dashboard' },
  { match: /^\/admin\/students/, title: 'Admin Students Management' },
  { match: /^\/admin\/courses/, title: 'Admin Courses Management' },
  { match: /^\/admin\/art-submissions/, title: 'Admin Art Submissions Review' },
];

export default function RouteAccessibilityManager() {
  const { pathname } = useLocation();
  const [announcement, setAnnouncement] = useState('');

  useEffect(() => {
    const matched = ROUTE_LABELS.find((r) => r.match.test(pathname));
    const pageTitle = matched ? matched.title : 'Beyond Limits';

    document.title = `${pageTitle} — Beyond Limits`;
    setAnnouncement(`Navigated to ${pageTitle}`);

    // Move keyboard & screen-reader focus to main content on route change
    const timer = window.setTimeout(() => {
      const main = document.getElementById('main-content');
      if (main) {
        if (!main.hasAttribute('tabindex')) {
          main.setAttribute('tabindex', '-1');
        }
        main.focus({ preventScroll: true });
      }
    }, 60);

    return () => window.clearTimeout(timer);
  }, [pathname]);

  return (
    <div
      role="status"
      aria-live="polite"
      aria-atomic="true"
      className="sr-only"
    >
      {announcement}
    </div>
  );
}
