import {StrictMode} from 'react';
import {createRoot, hydrateRoot} from 'react-dom/client';
import {Analytics} from '@vercel/analytics/react';
import App from './App.tsx';
import './index.css';

const root = document.getElementById('root')!;
const app = (
  <StrictMode>
    <App />
    {/* 어느 화면과 분류를 보는지는 접속 통계로 보내지 않는다. 주소의 경로와 # 뒤를 지운다. */}
    <Analytics beforeSend={event => ({ ...event, url: new URL('/', event.url).href })} />
  </StrictMode>
);

// 빌드할 때 미리 그려 둔 화면(scripts/prerender.tsx)이 있으면 그대로 이어 쓴다.
// 미리 그린 것은 분류를 고르기 전 화면이라, # 이 붙은 주소와 개발 서버에서는 처음부터 그린다.
if (root.hasChildNodes() && !window.location.hash) hydrateRoot(root, app);
else createRoot(root).render(app);
