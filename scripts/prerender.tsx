/**
 * 화면별 HTML 을 미리 그려 dist/ 에 넣는다. `npm run build` 가 vite build 다음에 실행한다.
 *
 * 앱은 브라우저에서 화면을 그리므로 원래 HTML 에는 글이 없다. 검색엔진 로봇은 그 빈 HTML 을
 * 읽기 때문에, 사용자가 보는 것과 똑같은 화면을 미리 담아 둔다. 로봇용 문구를 따로 쓰지 않는다.
 * 로봇이 먼저 찾는 robots.txt 와 sitemap.xml 도 여기서 만든다.
 */
import { mkdir, readFile, writeFile } from 'node:fs/promises';
import path from 'node:path';
import { text } from 'node:stream/consumers';
import { prerenderToNodeStream } from 'react-dom/static';
import App from '../src/App';
import { LACTATION_RECORDS } from '../src/data/lactation';
import { MEDICATIONS } from '../src/data/medications';
import { PAGE_META } from '../src/domain/page-meta';
import { ALL_CATEGORIES, formatRoute, type Mode } from '../src/domain/route';

const DIST = path.resolve(import.meta.dirname, '../dist');
// 검색엔진에 알리는 대표 주소. 같은 화면이 여러 주소로 열려 하나로 정해야 한다. Vercel 은 연결된 도메인을 이 값으로 준다.
const SITE_ORIGIN = `https://${process.env.VERCEL_PROJECT_PRODUCTION_URL || 'pharmsafe.vercel.app'}`;
const EMPTY_ROOT = '<div id="root"></div>';
// # 이 붙은 주소는 다른 화면을 열기 때문에, 앱이 뜨기 전에 미리 그린 화면이 잠깐 보이지 않게 비운다.
const CLEAR_ON_HASH = "<script>if(location.hash)document.getElementById('root').replaceChildren()</script>";

/** 카드는 "한글 (English)" 이름을 두 줄로 나눠 보이므로 한글 이름만 견준다. */
const koreanName = ({ name }: { name: string }) => name.split('(')[0].trim();

/** 화면마다 반드시 들어 있어야 하는 글. 빠지면 빌드를 멈춘다. */
const EXPECTED: Record<Mode, string[]> = {
  landing: ['임부(Pregnancy)', '수유부(Lactation)'],
  pregnancy: MEDICATIONS.map(koreanName),
  lactation: LACTATION_RECORDS.map(koreanName),
};

const urlOf = (mode: Mode) => SITE_ORIGIN + formatRoute({ mode, category: ALL_CATEGORIES });
const escapeHtml = (value: string) => value.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;').replace(/'/g, '&#x27;');

function headFor(mode: Mode): string {
  const { title, description } = PAGE_META[mode];
  const url = urlOf(mode);
  return [
    `<title>${escapeHtml(title)}</title>`,
    `<meta name="description" content="${escapeHtml(description)}" />`,
    `<link rel="canonical" href="${url}" />`,
    '<meta property="og:type" content="website" />',
    '<meta property="og:site_name" content="PharmSafe" />',
    `<meta property="og:title" content="${escapeHtml(title)}" />`,
    `<meta property="og:description" content="${escapeHtml(description)}" />`,
    `<meta property="og:url" content="${url}" />`,
  ].join('\n    ');
}

const template = await readFile(path.join(DIST, 'index.html'), 'utf8');
if (!template.includes(EMPTY_ROOT) || !/<title>.*<\/title>/.test(template)) throw new Error('dist/index.html 에서 제목이나 빈 root 를 찾지 못했다.');

const modes = Object.keys(PAGE_META) as Mode[];
for (const mode of modes) {
  const { prelude } = await prerenderToNodeStream(<App initialRoute={{ mode, category: ALL_CATEGORIES }} />, {
    onError(error) { throw error; },
    // 큰 화면도 제자리에 쓴다. 기본값이면 수유부 카드가 숨긴 칸에 담겨 스크립트가 옮겨야 보인다.
    progressiveChunkSize: Number.MAX_SAFE_INTEGER,
  });
  const body = await text(prelude);

  if (/<div hidden|<template/.test(body)) throw new Error(`${mode}: 미리 그린 화면에 숨긴 칸이 남았다.`);
  const missing = EXPECTED[mode].filter(name => !body.includes(escapeHtml(name)));
  if (missing.length > 0) throw new Error(`${mode}: 미리 그린 화면에 빠진 글 ${missing.length}개 — ${missing.slice(0, 5).join(', ')}`);

  const html = template
    .replace(/<title>.*<\/title>/, () => headFor(mode))
    .replace(EMPTY_ROOT, () => `<div id="root">${body}</div>${CLEAR_ON_HASH}`);
  const file = path.join(DIST, mode === 'landing' ? '' : mode, 'index.html');
  await mkdir(path.dirname(file), { recursive: true });
  await writeFile(file, html);
  console.log(`prerendered ${path.relative(DIST, file)} (${Math.round(html.length / 1024)} KB)`);
}

await writeFile(path.join(DIST, 'sitemap.xml'), [
  '<?xml version="1.0" encoding="UTF-8"?>',
  '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">',
  ...modes.map(mode => `  <url><loc>${urlOf(mode)}</loc></url>`),
  '</urlset>',
  '',
].join('\n'));
await writeFile(path.join(DIST, 'robots.txt'), `User-agent: *\nAllow: /\n\nSitemap: ${SITE_ORIGIN}/sitemap.xml\n`);
console.log(`site origin ${SITE_ORIGIN}`);
