import type { Mode } from './route';

/** 화면별 제목과 설명. 브라우저 탭과 검색 결과에 보인다. */
export const PAGE_META: Record<Mode, { title: string; description: string }> = {
  landing: {
    title: 'PharmSafe - 의약품 안전성 정보',
    description: '약국 상담에서 바로 찾아보는 임부·수유부 의약품 안전정보입니다. 식약처 자료와 LactMed를 바탕으로 정리했습니다.',
  },
  pregnancy: {
    title: '임부 의약품 안전정보 - PharmSafe',
    description: '임신 중 약 상담에 참고하는 안전정보입니다. 식약처 2025 전문가용 자료를 성분명과 증상으로 찾아볼 수 있습니다.',
  },
  lactation: {
    title: '수유부 의약품 안전정보 - PharmSafe',
    description: '수유 중 약 상담에 참고하는 안전정보입니다. 식약처 자료와 LactMed를 성분명과 증상으로 찾아볼 수 있습니다.',
  },
};
