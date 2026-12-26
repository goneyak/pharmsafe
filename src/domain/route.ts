export type Mode = 'landing' | 'pregnancy' | 'lactation' | 'geriatric';

export interface Route {
  mode: Mode;
  category: string;
}

export const ALL_CATEGORIES = '전체';
export const LANDING: Route = { mode: 'landing', category: ALL_CATEGORIES };

/** 주소 뒤쪽(#pregnancy/감기)을 화면으로 읽는다. 모르는 주소는 첫 화면으로 본다. */
export function parseRoute(hash: string): Route {
  const [mode, category = ''] = hash.replace(/^#/, '').split('/');
  if (mode !== 'pregnancy' && mode !== 'lactation' && mode !== 'geriatric') return LANDING;
  try {
    return { mode, category: decodeURIComponent(category) || ALL_CATEGORIES };
  } catch {
    return { mode, category: ALL_CATEGORIES };
  }
}

/** 분류 이름에 / 가 들어 있는 것(결핵/바이러스)이 있어 이름을 통째로 인코딩한다. */
export function formatRoute({ mode, category }: Route): string {
  if (mode === 'landing') return '';
  return category === ALL_CATEGORIES ? `#${mode}` : `#${mode}/${encodeURIComponent(category)}`;
}

/** 다음 화면이 첫 화면에서 몇 번째인지. 링크로 바로 들어와 첫 화면을 거치지 않았으면 undefined. */
export function nextSteps(current: Mode, steps: number | undefined): number | undefined {
  if (current === 'landing') return 1;
  return steps === undefined ? undefined : steps + 1;
}
