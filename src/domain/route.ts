export type Mode = 'landing' | 'pregnancy' | 'lactation';

export interface Route {
  mode: Mode;
  category: string;
}

/** 주소에서 화면을 정하는 두 부분. window.location 과 URL 이 모두 이 모양이다. */
export interface Address {
  pathname: string;
  hash: string;
}

export const ALL_CATEGORIES = '전체';
export const LANDING: Route = { mode: 'landing', category: ALL_CATEGORIES };

const isGuide = (mode: string): mode is Exclude<Mode, 'landing'> => mode === 'pregnancy' || mode === 'lactation';

/**
 * 주소(/pregnancy#감기)를 화면으로 읽는다. 모르는 주소는 첫 화면으로 본다.
 * 예전 주소(/#pregnancy/감기)로 저장하거나 공유한 링크도 같은 화면을 연다.
 */
export function parseRoute({ pathname, hash }: Address): Route {
  const path = pathname.replace(/^\/|\/$/g, '');
  const fragment = hash.replace(/^#/, '');
  const [mode, category = ''] = isGuide(path) ? [path, fragment] : fragment.split('/');
  if (!isGuide(mode)) return LANDING;
  try {
    return { mode, category: decodeURIComponent(category) || ALL_CATEGORIES };
  } catch {
    return { mode, category: ALL_CATEGORIES };
  }
}

/** 화면마다 주소가 따로 있어야 검색엔진이 각각의 페이지로 읽는다. 분류는 # 뒤에 둔다. */
export function formatRoute({ mode, category }: Route): string {
  if (mode === 'landing') return '/';
  return category === ALL_CATEGORIES ? `/${mode}` : `/${mode}#${encodeURIComponent(category)}`;
}

/** 다음 화면이 첫 화면에서 몇 번째인지. 링크로 바로 들어와 첫 화면을 거치지 않았으면 undefined. */
export function nextSteps(current: Mode, steps: number | undefined): number | undefined {
  if (current === 'landing') return 1;
  return steps === undefined ? undefined : steps + 1;
}
