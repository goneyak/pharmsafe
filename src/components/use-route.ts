import { useEffect, useState } from 'react';
import { PAGE_META } from '../domain/page-meta';
import { formatRoute, LANDING, nextSteps, parseRoute, type Route } from '../domain/route';

// 빌드할 때 화면을 미리 그리는 자리(scripts/prerender.tsx)에는 window 가 없다.
const currentRoute = () => typeof window === 'undefined' ? LANDING : parseRoute(window.location);
const currentSteps = () => (window.history.state as { steps?: number } | null)?.steps;
const urlOf = (route: Route) => formatRoute(route).replace(/(?=#|$)/, window.location.search);

/**
 * 화면과 분류를 브라우저 방문 기록에 남긴다. 뒤로가기가 사이트를 나가지 않고 이전 화면으로 간다.
 * initialRoute 는 화면을 미리 그릴 때만 넘긴다.
 */
export function useRoute(initialRoute?: Route) {
  const [route, setRoute] = useState(() => initialRoute ?? currentRoute());

  // 듣기 시작하기 전에 주소가 바뀌었을 수 있어 한 번 맞춘다.
  useEffect(() => {
    // 같은 화면이면 상태를 그대로 둔다. 바꾸면 미리 그려 둔 수유부 화면이 버려지고 다시 그려져 깜빡인다.
    const restore = () => setRoute(previous => formatRoute(previous) === formatRoute(currentRoute()) ? previous : currentRoute());
    window.addEventListener('popstate', restore);
    restore();
    return () => window.removeEventListener('popstate', restore);
  }, []);

  useEffect(() => {
    document.title = PAGE_META[route.mode].title;
  }, [route.mode]);

  function navigate(next: Route) {
    const current = currentRoute();
    // 같은 분류를 다시 눌러도 기록이 쌓이지 않게 한다.
    if (formatRoute(current) === formatRoute(next)) return;
    window.history.pushState({ steps: nextSteps(current.mode, currentSteps()) }, '', urlOf(next));
    setRoute(next);
  }

  /** 첫 화면을 새로 쌓지 않고 되돌아간다. 그래야 첫 화면에서 뒤로가기를 누르면 사이트를 나간다. */
  function goHome() {
    const steps = currentSteps();
    if (steps) {
      window.history.go(-steps);
    } else {
      window.history.replaceState(null, '', urlOf(LANDING));
      setRoute(LANDING);
    }
  }

  return { route, navigate, goHome };
}

/** 지도에서 펼친 상위 분류. 뒤로가기나 링크로 들어오면 그 화면의 분류에 맞춰 펼친다. */
export function useExpandedParent(mode: Route['mode'], parentOf: (category: string) => string | null) {
  const [expandedParent, setExpandedParent] = useState(fromRoute);

  function fromRoute() {
    const route = currentRoute();
    return route.mode === mode ? parentOf(route.category) : null;
  }

  useEffect(() => {
    const restore = () => setExpandedParent(fromRoute());
    window.addEventListener('popstate', restore);
    restore();
    return () => window.removeEventListener('popstate', restore);
  }, []);

  return [expandedParent, setExpandedParent] as const;
}
