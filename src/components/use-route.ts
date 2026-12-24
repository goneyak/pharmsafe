import { useEffect, useState } from 'react';
import { formatRoute, LANDING, nextSteps, parseRoute, type Route } from '../domain/route';

const currentRoute = () => parseRoute(window.location.hash);
const currentSteps = () => (window.history.state as { steps?: number } | null)?.steps;
const urlOf = (route: Route) => window.location.pathname + window.location.search + formatRoute(route);

/** 화면과 분류를 브라우저 방문 기록에 남긴다. 뒤로가기가 사이트를 나가지 않고 이전 화면으로 간다. */
export function useRoute() {
  const [route, setRoute] = useState(currentRoute);

  // 듣기 시작하기 전에 주소가 바뀌었을 수 있어 한 번 맞춘다.
  useEffect(() => {
    const restore = () => setRoute(currentRoute());
    window.addEventListener('popstate', restore);
    restore();
    return () => window.removeEventListener('popstate', restore);
  }, []);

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
