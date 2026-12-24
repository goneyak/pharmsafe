import {StrictMode} from 'react';
import {createRoot} from 'react-dom/client';
import {Analytics} from '@vercel/analytics/react';
import App from './App.tsx';
import './index.css';

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <App />
    {/* 주소의 # 뒤에는 고른 분류가 들어 있어 접속 통계로 보내지 않는다. */}
    <Analytics beforeSend={event => ({ ...event, url: event.url.split('#')[0] })} />
  </StrictMode>,
);
