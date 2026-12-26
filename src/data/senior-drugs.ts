/**
 * 노인 의약품 데이터. 분류는 계열, 카드 하나는 성분 하나다.
 *
 * 병 이름, 용량은 products 에 적은 제품의 허가사항(PERMIT_CHECKED 에 확인)과 맞춘다.
 * 계열이 같으면 똑같은 값(대안 등)은 SENIOR_CLASSES 에 한 번만 적는다.
 * safety 는 DUR 노인주의 목록과 한국형 목록(2018)을 근거로 약사가 정했다 (2026-12-26).
 */
import type { SafetyLevel } from './medications';

export interface Source { label: string; year: string; url: string }
interface Alternative { use: string; text: string }

export interface SeniorClass {
  name: string;
  /** 계열 공통 대안. 성분 카드에 따로 적으면 그쪽을 쓴다. */
  alternatives: Alternative[];
  alternativeSources: Source[];
}

export interface SeniorDrug {
  id: string;
  classId: keyof typeof SENIOR_CLASSES;
  name: string;
  nameEn: string;
  brands: string;
  safety: SafetyLevel;
  note: string;
  /** 노인 용량. 허가사항에 고령자 용량이 없으면 없다고 적는다. */
  dose: string;
  /** 허가사항에서 복용 금지인 병. 노인에게 흔한 것만 고른다. */
  contraindicated: string[];
  /** 금지는 아니지만 더 위험한 병 */
  riskier: string[];
  /** riskier 의 근거에 한국형 목록이 들어가면 true. 아니면 허가사항만이다. */
  riskierInKoreanList?: boolean;
  alternatives?: Alternative[];
  /** DUR 노인주의 목록에 있는지 */
  dur: boolean;
  /** 한국형 목록(2018)이 이 성분을 어떻게 보는지 */
  korean: string;
  /** 한국형 항콜린 점수(2020). 0점이거나 계열과 상관없으면 적지 않는다. */
  score?: 2 | 3;
  comment?: string;
  products: { name: string; itemSeq: string }[];
}

export const PERMIT_CHECKED = '2026-12-26';

export const DUR_NOTICE = { label: '식약처 공고 제2026-551호', year: '2026', url: 'https://www.mfds.go.kr/brd/m_76/view.do?seq=16410' };
export const KOREAN_LIST = { label: '한국형 노인 부적절 약물 목록', year: '2018', url: 'https://pmc.ncbi.nlm.nih.gov/articles/PMC7387587/' };
export const ANTICHOLINERGIC_SCORE = { label: '한국형 항콜린 점수', year: '2020', url: 'https://pmc.ncbi.nlm.nih.gov/articles/PMC7391507/' };
export const ANTICHOLINERGIC_STUDY = { label: '항콜린 부담과 응급실 방문', year: '2021', url: 'https://pmc.ncbi.nlm.nih.gov/articles/PMC7792041/' };
export const AGS_ALTERNATIVES = { label: '미국노인병학회 대안 목록', year: '2025', url: 'https://doi.org/10.1111/jgs.19500' };

const SLEEP = { use: '불면', text: '인지행동치료 먼저' };
const ANXIETY = { use: '불안', text: '인지행동치료, SSRI·SNRI(낙상 주의), 부스피론' };
const TAPER = { use: '이미 복용 중', text: '갑자기 끊지 말고 천천히 줄이기' };
const MOTION = { use: '멀미', text: '확인된 대안 없음' };
const PAIN = { use: '통증', text: '아세트아미노펜' };
const JOINT = { use: '관절·근육통', text: 'NSAID·캡사이신·리도카인 외용제' };

export const SENIOR_CLASSES = {
  antihistamine: {
    name: '1세대 항히스타민제',
    alternatives: [
      // 감기 콧물 줄은 문헌이 아니라 약사가 정했다 (2026-12-26).
      { use: '감기 콧물', text: '1세대 없는 제품 (약사 의견)' },
      { use: '비염·두드러기', text: '펙소페나딘, 로라타딘, 세티리진' },
      { use: '코 증상', text: '비강 스테로이드, 코 세척' },
    ],
    alternativeSources: [KOREAN_LIST, AGS_ALTERNATIVES],
  },
  nsaid: {
    name: '소염진통제',
    alternatives: [PAIN, JOINT, { use: '꼭 먹어야 하면', text: 'COX-2, 또는 PPI와 3개월 미만' }],
    alternativeSources: [KOREAN_LIST, AGS_ALTERNATIVES],
  },
  benzodiazepine: {
    name: '벤조디아제핀',
    alternatives: [ANXIETY, TAPER],
    alternativeSources: [KOREAN_LIST, AGS_ALTERNATIVES],
  },
  hypnotic: {
    name: '수면제',
    alternatives: [SLEEP, { use: '약이 필요하면', text: '저용량 독세핀, 렘보렉산트를 짧게' }],
    alternativeSources: [AGS_ALTERNATIVES],
  },
  antispasmodic: {
    name: '위장 진경제·멀미약',
    alternatives: [{ use: '복통', text: '유발 음식 피하기, 저포드맵 식사' }, { use: '설사', text: '로페라미드 짧게' }],
    alternativeSources: [AGS_ALTERNATIVES],
  },
  bladder: {
    name: '과민성 방광약',
    alternatives: [{ use: '먼저', text: '수분 조절, 방광 훈련, 골반저근 운동' }, { use: '약이 필요하면', text: '미라베그론, 비베그론' }],
    alternativeSources: [AGS_ALTERNATIVES],
  },
} satisfies Record<string, SeniorClass>;

const ANTICHOLINERGIC_NOTE = '혼란, 입마름, 변비, 요저류 위험';
const NSAID_NOTE = '위장 출혈, 신장 손상, 심부전 위험';
const BENZO_NOTE = '낙상·골절, 인지저하, 의존 위험';
const NO_DOSE = '허가사항에 따로 없음';
const LOW_DOSE = '소량부터, 필요한 최소량';
/** 한국형 목록이 항콜린제에 더 위험하다고 한 병 */
const FALL_DEMENTIA = ['치매·섬망', '낙상·기립저혈압'];
const ANTICHOLINERGIC_RISK = [...FALL_DEMENTIA, '변비'];
const COMBINATION = '복합제 허가사항이라 다른 성분 때문에 금지된 병이 섞여 있음';

const IN_LIST = '피할 약';
const SAME_CLASS = '이름은 없지만 같은 계열도 피할 약';
const NSAID_LISTED = '피할 약. 3개월 미만은 PPI와 함께 가능';
const CONDITIONAL = '치매·섬망, 낙상, 변비, 녹내장이면 피할 약';
const NOT_IN_LIST = '목록에 없음';

export const SENIOR_DRUGS: SeniorDrug[] = [
  {
    id: 'sen-chlorpheniramine', classId: 'antihistamine', name: '클로르페니라민', nameEn: 'Chlorpheniramine', brands: '페니라민, 판콜에스 등 감기약', safety: 'avoid',
    note: ANTICHOLINERGIC_NOTE, dose: NO_DOSE,
    contraindicated: ['녹내장', '전립선비대'],
    riskier: [...ANTICHOLINERGIC_RISK], riskierInKoreanList: true,
    dur: true, korean: IN_LIST, score: 3,
    products: [{ name: '페니라민정', itemSeq: '196000011' }],
  },
  {
    id: 'sen-dexchlorpheniramine', classId: 'antihistamine', name: '덱스클로르페니라민', nameEn: 'Dexchlorpheniramine', brands: '코르텍골드', safety: 'avoid',
    note: ANTICHOLINERGIC_NOTE, dose: NO_DOSE,
    contraindicated: [],
    riskier: ['녹내장', '전립선비대', ...ANTICHOLINERGIC_RISK], riskierInKoreanList: true,
    dur: true, korean: SAME_CLASS, score: 3,
    comment: '국내 제품은 복합제뿐. 고령자는 상의 후 복용',
    products: [{ name: '코르텍골드구강붕해필름', itemSeq: '201701325' }],
  },
  {
    id: 'sen-brompheniramine', classId: 'antihistamine', name: '브롬페니라민', nameEn: 'Brompheniramine', brands: '그날엔노즈플러스 등 감기약', safety: 'avoid',
    note: ANTICHOLINERGIC_NOTE, dose: NO_DOSE,
    contraindicated: ['중증 고혈압', '중증 신장질환'],
    riskier: ['녹내장', '전립선비대', ...ANTICHOLINERGIC_RISK], riskierInKoreanList: true,
    dur: true, korean: SAME_CLASS, score: 3,
    comment: COMBINATION,
    products: [{ name: '그날엔노즈플러스연질캡슐', itemSeq: '201705221' }],
  },
  {
    id: 'sen-pheniramine', classId: 'antihistamine', name: '페니라민', nameEn: 'Pheniramine', brands: '테라플루나이트타임', safety: 'avoid',
    note: ANTICHOLINERGIC_NOTE, dose: NO_DOSE,
    contraindicated: ['혼란이 있는 노인', '고혈압', '당뇨병', '소화성궤양', '심한 심장기능저하', '심한 신장애', '심한 간장애'],
    riskier: ['녹내장', '전립선비대', ...ANTICHOLINERGIC_RISK], riskierInKoreanList: true,
    dur: true, korean: SAME_CLASS, score: 3,
    comment: COMBINATION,
    products: [{ name: '테라플루나이트타임건조시럽', itemSeq: '200807357' }],
  },
  {
    id: 'sen-carbinoxamine', classId: 'antihistamine', name: '카르비녹사민', nameEn: 'Carbinoxamine', brands: '노스핀 등 비염약', safety: 'avoid',
    note: ANTICHOLINERGIC_NOTE, dose: NO_DOSE,
    contraindicated: [],
    riskier: ['녹내장', '전립선비대', ...ANTICHOLINERGIC_RISK], riskierInKoreanList: true,
    dur: true, korean: SAME_CLASS, score: 3,
    comment: '국내 제품은 복합제뿐. 고령자는 상의 후 복용',
    products: [{ name: '노스핀캡슐', itemSeq: '200906281' }],
  },
  {
    id: 'sen-mequitazine', classId: 'antihistamine', name: '메퀴타진', nameEn: 'Mequitazine', brands: '비타진, 노즈벨 등 비염약', safety: 'avoid',
    note: ANTICHOLINERGIC_NOTE, dose: NO_DOSE,
    contraindicated: ['녹내장', '전립선비대', '뇌전증', '간염'],
    riskier: [...ANTICHOLINERGIC_RISK, '수면무호흡 병력'], riskierInKoreanList: true,
    dur: true, korean: SAME_CLASS, score: 3,
    products: [{ name: '바이넥스비타진정', itemSeq: '200500610' }],
  },
  {
    id: 'sen-clemastine', classId: 'antihistamine', name: '클레마스틴', nameEn: 'Clemastine', brands: '마스질', safety: 'avoid',
    note: ANTICHOLINERGIC_NOTE, dose: NO_DOSE,
    contraindicated: ['녹내장', '전립선비대', '천식 등 하기도 질환'],
    riskier: [...ANTICHOLINERGIC_RISK], riskierInKoreanList: true,
    dur: true, korean: SAME_CLASS, score: 3,
    products: [{ name: '마스질정', itemSeq: '197900219' }],
  },
  {
    id: 'sen-triprolidine', classId: 'antihistamine', name: '트리프롤리딘', nameEn: 'Triprolidine', brands: '액티피드 등 감기약', safety: 'avoid',
    note: ANTICHOLINERGIC_NOTE, dose: NO_DOSE,
    contraindicated: ['잔뇨가 남는 배뇨장애', '고혈압', '관상동맥질환', '중증 간·신장애'],
    riskier: ['녹내장', '전립선비대', ...ANTICHOLINERGIC_RISK], riskierInKoreanList: true,
    dur: true, korean: IN_LIST, score: 2,
    comment: COMBINATION,
    products: [{ name: '액티피드정', itemSeq: '197000053' }],
  },
  {
    id: 'sen-hydroxyzine', classId: 'antihistamine', name: '히드록시진', nameEn: 'Hydroxyzine', brands: '아디팜', safety: 'avoid',
    note: ANTICHOLINERGIC_NOTE, dose: '권장 안 함. 꼭 쓰면 절반 용량, 하루 최대 50mg',
    contraindicated: ['급성 폐쇄각 녹내장', 'QT 연장', '심혈관계 질환'],
    riskier: ['방광 유출 폐색', ...ANTICHOLINERGIC_RISK], riskierInKoreanList: true,
    alternatives: [{ use: '두드러기', text: '펙소페나딘, 로라타딘, 세티리진' }, { use: '건조 가려움', text: '보습제' }, ANXIETY],
    dur: true, korean: IN_LIST, score: 3,
    products: [{ name: '아디팜정', itemSeq: '197800210' }],
  },
  {
    id: 'sen-diphenhydramine', classId: 'antihistamine', name: '디펜히드라민', nameEn: 'Diphenhydramine', brands: '슬리펠 등 수면유도제', safety: 'avoid',
    note: ANTICHOLINERGIC_NOTE, dose: NO_DOSE,
    contraindicated: ['녹내장', '전립선비대', '만성기관지염·폐기종', '협착성 소화성궤양', '뇌전증'],
    riskier: [...ANTICHOLINERGIC_RISK, '중증 근무력증'], riskierInKoreanList: true,
    alternatives: [SLEEP],
    dur: true, korean: IN_LIST, score: 3,
    products: [{ name: '슬리펠정25밀리그램', itemSeq: '200807310' }],
  },
  {
    id: 'sen-doxylamine', classId: 'antihistamine', name: '독시라민', nameEn: 'Doxylamine', brands: '아론 등 수면유도제', safety: 'avoid',
    note: ANTICHOLINERGIC_NOTE, dose: NO_DOSE,
    contraindicated: ['녹내장', '전립선비대', '만성기관지염·폐기종'],
    riskier: [...ANTICHOLINERGIC_RISK], riskierInKoreanList: true,
    alternatives: [SLEEP],
    dur: true, korean: SAME_CLASS, score: 3,
    products: [{ name: '아론정', itemSeq: '198900711' }],
  },
  {
    id: 'sen-dimenhydrinate', classId: 'antihistamine', name: '디멘히드리네이트', nameEn: 'Dimenhydrinate', brands: '보나링에이', safety: 'avoid',
    note: ANTICHOLINERGIC_NOTE, dose: '감량',
    contraindicated: ['협우각형 녹내장', '전립선비대', '뇌전증'],
    riskier: [...ANTICHOLINERGIC_RISK], riskierInKoreanList: true,
    alternatives: [MOTION],
    dur: true, korean: IN_LIST, score: 3,
    products: [{ name: '보나링에이정', itemSeq: '197000076' }],
  },
  {
    id: 'sen-meclizine', classId: 'antihistamine', name: '메클리진', nameEn: 'Meclizine', brands: '파비스메클리진 등 멀미약', safety: 'avoid',
    note: ANTICHOLINERGIC_NOTE, dose: '감량',
    contraindicated: ['협우각형 녹내장', '전립선비대'],
    riskier: [...ANTICHOLINERGIC_RISK], riskierInKoreanList: true,
    alternatives: [{ use: '멀미·어지럼', text: '확인된 대안 없음' }],
    dur: true, korean: SAME_CLASS, score: 3,
    products: [{ name: '파비스염산메클리진정', itemSeq: '199602310' }],
  },
  {
    id: 'sen-cyproheptadine', classId: 'antihistamine', name: '시프로헵타딘', nameEn: 'Cyproheptadine', brands: '트레스탄', safety: 'avoid',
    note: ANTICHOLINERGIC_NOTE, dose: '쇠약한 고령자는 금지',
    contraindicated: ['녹내장', '전립선비대', '요저류 소인', '천식발작', '협착성 위궤양', '중증 간·신부전'],
    riskier: [...ANTICHOLINERGIC_RISK], riskierInKoreanList: true,
    alternatives: [{ use: '식욕부진', text: '식사 환경 조정, 고열량 영양보충제' }],
    dur: true, korean: SAME_CLASS, score: 2,
    products: [{ name: '트레스탄캡슐', itemSeq: '197400262' }],
  },
  {
    id: 'sen-celecoxib', classId: 'nsaid', name: '세레콕시브', nameEn: 'Celecoxib', brands: '쎄레브렉스', safety: 'caution',
    note: NSAID_NOTE, dose: '조절 불필요. 50kg 이하는 최소량부터',
    contraindicated: ['활동성 소화성궤양·출혈', '심부전(NYHA II~IV)', 'CrCl 30 미만', '허혈성 심장질환', '뇌혈관질환', '중증 간장애'],
    riskier: ['고혈압', '궤양·출혈 병력', '항응고제 복용'],
    alternatives: [PAIN, JOINT],
    dur: true, korean: '다른 NSAID의 대안. 심부전, CrCl 30 미만은 피할 약',
    products: [{ name: '쎄레브렉스캡슐100밀리그램', itemSeq: '200603815' }],
  },
  {
    id: 'sen-etoricoxib', classId: 'nsaid', name: '에토리콕시브', nameEn: 'Etoricoxib', brands: '알콕시아', safety: 'caution',
    note: NSAID_NOTE, dose: '조절 불필요',
    contraindicated: ['활동성 소화성궤양·출혈', '심부전(NYHA II~IV)', '고혈압(140/90 이상)', 'CrCl 30 미만', '허혈성 심장질환', '뇌혈관질환', '중증 간장애'],
    riskier: ['궤양·출혈 병력'],
    alternatives: [PAIN, JOINT],
    dur: true, korean: '다른 NSAID의 대안. 심부전, CrCl 30 미만은 피할 약',
    products: [{ name: '알콕시아정30밀리그램', itemSeq: '201406032' }],
  },
  {
    id: 'sen-polmacoxib', classId: 'nsaid', name: '폴마콕시브', nameEn: 'Polmacoxib', brands: '아셀렉스', safety: 'caution',
    note: NSAID_NOTE, dose: '따로 없음 (70세 이상 농도 1.4배)',
    contraindicated: ['활동성 소화성궤양·출혈', '심부전(NYHA II~IV)', '고혈압(140/90 이상)', '허혈성 심장질환', '뇌혈관질환', '신장애', '간장애', '항응고제 복용'],
    riskier: ['궤양·출혈 병력'],
    alternatives: [PAIN, JOINT],
    dur: true, korean: '다른 NSAID의 대안. 심부전, CrCl 30 미만은 피할 약',
    products: [{ name: '아셀렉스정2밀리그램', itemSeq: '201907587' }],
  },
  {
    id: 'sen-ibuprofen', classId: 'nsaid', name: '이부프로펜', nameEn: 'Ibuprofen', brands: '부루펜', safety: 'caution',
    note: NSAID_NOTE, dose: '따로 없음. 최소 유효량을 짧게',
    contraindicated: ['소화성궤양·출혈 (병력 포함)', '심한 신장애', '심한 심부전', '심한 고혈압', '심한 간장애', '기관지천식'],
    riskier: ['고혈압', '심부전', '출혈 경향'], riskierInKoreanList: true,
    dur: true, korean: NSAID_LISTED,
    products: [{ name: '부루펜정200밀리그램', itemSeq: '197700120' }],
  },
  {
    id: 'sen-dexibuprofen', classId: 'nsaid', name: '덱시부프로펜', nameEn: 'Dexibuprofen', brands: '디부루펜', safety: 'caution',
    note: NSAID_NOTE, dose: LOW_DOSE,
    contraindicated: ['소화성궤양·출혈 (병력 포함)', '심한 신장애', '심한 심부전', '심한 고혈압', '심한 간장애', '기관지천식'],
    riskier: ['고혈압', '심부전', '출혈 위험'], riskierInKoreanList: true,
    dur: true, korean: NSAID_LISTED,
    products: [{ name: '디부루펜정400밀리그램', itemSeq: '200302482' }],
  },
  {
    id: 'sen-naproxen', classId: 'nsaid', name: '나프록센', nameEn: 'Naproxen', brands: '탁센', safety: 'caution',
    note: NSAID_NOTE, dose: LOW_DOSE,
    contraindicated: ['소화성궤양', '심한 신장애', '심한 심부전', '심한 고혈압', '심한 간장애'],
    riskier: ['궤양 병력', '고혈압', '심부전', '출혈 경향'], riskierInKoreanList: true,
    dur: true, korean: NSAID_LISTED,
    products: [{ name: '탁센연질캡슐', itemSeq: '200710782' }],
  },
  {
    id: 'sen-loxoprofen', classId: 'nsaid', name: '록소프로펜', nameEn: 'Loxoprofen', brands: '록소닌', safety: 'caution',
    note: NSAID_NOTE, dose: NO_DOSE,
    contraindicated: ['소화성궤양', '중증 신장애', '중증 심부전', '중증 간장애'],
    riskier: ['궤양 병력', '고혈압', '심부전', '출혈 위험'], riskierInKoreanList: true,
    dur: true, korean: SAME_CLASS,
    products: [{ name: '동화록소닌정', itemSeq: '199300848' }],
  },
  {
    id: 'sen-ketoprofen', classId: 'nsaid', name: '케토프로펜 (주사)', nameEn: 'Ketoprofen', brands: '부광케토프로펜주', safety: 'caution',
    note: NSAID_NOTE, dose: '저용량부터, 가능한 짧게',
    contraindicated: ['소화성궤양·출혈 (병력 포함)', '심한 신장애', '심한 심장애', '심근경색 병력', '출혈 체질', '심한 간장애'],
    riskier: ['고혈압', '심부전'], riskierInKoreanList: true,
    dur: true, korean: SAME_CLASS,
    products: [{ name: '부광케토프로펜주100밀리그램', itemSeq: '198801250' }],
  },
  {
    id: 'sen-dexketoprofen', classId: 'nsaid', name: '덱스케토프로펜 (주사)', nameEn: 'Dexketoprofen', brands: '케랄주', safety: 'caution',
    note: NSAID_NOTE, dose: '저용량부터, 경증 신장애 하루 50mg',
    contraindicated: ['소화성궤양·출혈 (병력 포함)', '중등도 이상 신장애', '중증 심장애', '항응고제 복용', '중증 간장애', '기관지천식'],
    riskier: ['고혈압', '심부전'], riskierInKoreanList: true,
    dur: true, korean: SAME_CLASS,
    products: [{ name: '케랄주', itemSeq: '200706794' }],
  },
  {
    id: 'sen-flurbiprofen', classId: 'nsaid', name: '플루르비프로펜 (트로키)', nameEn: 'Flurbiprofen', brands: '스트렙실', safety: 'caution',
    note: NSAID_NOTE, dose: '권장량 없음 (사용 경험 제한적)',
    contraindicated: ['소화성궤양·출혈 (병력 포함)', '중증 신장애', '중증 심부전', '중증 간장애'],
    riskier: ['고혈압', '심부전', '뇌혈관질환', '출혈 경향'], riskierInKoreanList: true,
    alternatives: [PAIN],
    dur: true, korean: SAME_CLASS,
    products: [{ name: '스트렙실허니앤레몬트로키', itemSeq: '200906877' }],
  },
  {
    id: 'sen-pelubiprofen', classId: 'nsaid', name: '펠루비프로펜', nameEn: 'Pelubiprofen', brands: '펠루비', safety: 'caution',
    note: NSAID_NOTE, dose: LOW_DOSE,
    contraindicated: ['소화성궤양', '중증 신장애', '중증 심부전', '중증 고혈압', '중증 간장애'],
    riskier: ['궤양 병력', '고혈압', '심부전', '출혈 위험'], riskierInKoreanList: true,
    dur: true, korean: SAME_CLASS,
    products: [{ name: '펠루비정', itemSeq: '200704590' }],
  },
  {
    id: 'sen-zaltoprofen', classId: 'nsaid', name: '잘토프로펜', nameEn: 'Zaltoprofen', brands: '솔레톤', safety: 'caution',
    note: NSAID_NOTE, dose: '80mg 하루 2번으로 줄임',
    contraindicated: ['소화성궤양', '중증 신장애', '중증 심부전', '중증 간장애'],
    riskier: ['궤양 병력', '고혈압', '심부전', '출혈 위험'], riskierInKoreanList: true,
    dur: true, korean: SAME_CLASS,
    products: [{ name: '솔레톤정', itemSeq: '199701525' }],
  },
  {
    id: 'sen-aceclofenac', classId: 'nsaid', name: '아세클로페낙', nameEn: 'Aceclofenac', brands: '에어탈', safety: 'caution',
    note: NSAID_NOTE, dose: NO_DOSE,
    contraindicated: ['소화성궤양·출혈 (병력 포함)', '심부전(NYHA II~IV)', '허혈성 심장질환', '뇌혈관질환', '중증 신장애', '중증 간장애'],
    riskier: ['고혈압'], riskierInKoreanList: true,
    dur: true, korean: SAME_CLASS,
    products: [{ name: '에어탈정', itemSeq: '199400486' }],
  },
  {
    id: 'sen-diclofenac', classId: 'nsaid', name: '디클로페낙', nameEn: 'Diclofenac', brands: '신일디클로페낙', safety: 'caution',
    note: NSAID_NOTE, dose: '성인 용량의 최소량부터',
    contraindicated: ['소화성궤양', '심부전(NYHA II~IV)', '허혈성 심장질환', '뇌혈관질환', '중증 고혈압', '중증 신장애', '중증 간장애'],
    riskier: ['궤양 병력', '고혈압', '출혈 위험'], riskierInKoreanList: true,
    dur: true, korean: NSAID_LISTED,
    products: [{ name: '신일디클로페낙나트륨정', itemSeq: '199501947' }],
  },
  {
    id: 'sen-etodolac', classId: 'nsaid', name: '에토돌락', nameEn: 'Etodolac', brands: '로딘', safety: 'caution',
    note: NSAID_NOTE, dose: NO_DOSE,
    contraindicated: ['소화성궤양·출혈 (병력 포함)'],
    riskier: ['심부전', '진행성 신질환', '고혈압', '출혈 위험'], riskierInKoreanList: true,
    dur: true, korean: SAME_CLASS,
    products: [{ name: '건일로딘정200밀리그램', itemSeq: '198700366' }],
  },
  {
    id: 'sen-indomethacin', classId: 'nsaid', name: '인도메타신', nameEn: 'Indomethacin', brands: '인도메타', safety: 'avoid',
    note: '위장 출혈, 신장 손상, 중추신경 부작용 위험', dose: '소량부터',
    contraindicated: ['소화성궤양', '심한 신장애', '심한 심부전', '심한 고혈압', '심한 간장애'],
    riskier: ['궤양 병력', '고혈압', '심부전', '출혈 위험'], riskierInKoreanList: true,
    dur: true, korean: '피할 약. 다른 NSAID보다 중추신경 부작용이 많음',
    products: [{ name: '인도메타캡슐', itemSeq: '201104878' }],
  },
  {
    id: 'sen-proglumetacin', classId: 'nsaid', name: '프로글루메타신', nameEn: 'Proglumetacin', brands: '아푸록산', safety: 'avoid',
    note: '위장 출혈, 신장 손상, 중추신경 부작용 위험', dose: '필요한 최소량',
    contraindicated: ['소화성궤양', '심한 신장애', '심한 심부전', '심한 고혈압', '심한 간장애'],
    riskier: ['궤양 병력', '고혈압', '심부전', '출혈 위험'], riskierInKoreanList: true,
    dur: true, korean: SAME_CLASS,
    comment: '몸에서 인도메타신으로 바뀌는 약이라 인도메타신과 같은 등급',
    products: [{ name: '한올아푸록산정300밀리그램', itemSeq: '199100461' }],
  },
  {
    id: 'sen-sulindac', classId: 'nsaid', name: '설린닥', nameEn: 'Sulindac', brands: '크리돌', safety: 'caution',
    note: NSAID_NOTE, dose: '필요한 최소량',
    contraindicated: ['소화성궤양·위장출혈', '심한 신장애', '심한 간장애'],
    riskier: ['궤양 병력', '고혈압', '심부전', '출혈 위험'], riskierInKoreanList: true,
    dur: true, korean: NSAID_LISTED,
    products: [{ name: '크리돌정100밀리그람', itemSeq: '197900123' }],
  },
  {
    id: 'sen-ketorolac', classId: 'nsaid', name: '케토롤락', nameEn: 'Ketorolac', brands: '케토라신', safety: 'avoid',
    note: NSAID_NOTE, dose: '최소 유효량, 최대 7일',
    contraindicated: ['소화성궤양·출혈 (병력 포함)', '중등도 이상 신부전', '중증 심부전', '중증 간장애', '기관지천식', '뇌혈관 출혈', '항응고제 복용', '탈수'],
    riskier: ['고혈압'], riskierInKoreanList: true,
    dur: true, korean: NSAID_LISTED,
    products: [{ name: '케토라신정', itemSeq: '199500043' }],
  },
  {
    id: 'sen-piroxicam', classId: 'nsaid', name: '피록시캄', nameEn: 'Piroxicam', brands: '지엘피록시캄', safety: 'avoid',
    note: NSAID_NOTE, dose: '80세 이상 금지. 필요한 최소량',
    contraindicated: ['80세 이상', '소화성궤양·출혈 (병력 포함)', '중증 신장애', '중증 심부전', '중증 고혈압', '중증 간장애', '항응고제 복용'],
    riskier: ['고혈압', '심부전'], riskierInKoreanList: true,
    dur: true, korean: NSAID_LISTED,
    comment: '80세 이상은 DUR 연령금기(고시 제2026-87호). 70세 이상도 이상반응 위험 높음',
    products: [{ name: '지엘피록시캄캡슐20밀리그램', itemSeq: '198902261' }],
  },
  {
    id: 'sen-meloxicam', classId: 'nsaid', name: '멜록시캄', nameEn: 'Meloxicam', brands: '모빅', safety: 'caution',
    note: NSAID_NOTE, dose: '하루 7.5mg부터',
    contraindicated: ['소화성궤양·출혈 (병력 포함)', '중증 신장애(투석 안 함)', '조절 안 되는 중증 심부전', '중증 고혈압', '뇌혈관 출혈', '중증 간장애'],
    riskier: ['고혈압', '심부전'], riskierInKoreanList: true,
    dur: true, korean: SAME_CLASS,
    products: [{ name: '모빅캡슐7.5밀리그램', itemSeq: '200900844' }],
  },
  {
    id: 'sen-aspirin', classId: 'nsaid', name: '아스피린', nameEn: 'Aspirin', brands: '바이엘아스피린, 아스피린프로텍트', safety: 'caution',
    note: NSAID_NOTE, dose: '소량부터',
    contraindicated: ['소화성궤양', '출혈 경향', '중증 신장애', '중증 심부전', '중증 간장애'],
    riskier: ['궤양 병력', '고혈압', '심부전'], riskierInKoreanList: true,
    dur: true, korean: '하루 325mg 초과는 피할 약',
    comment: '심혈관 1차 예방용 저용량은 80세 이상에서 신중 (한국형 목록)',
    products: [{ name: '바이엘아스피린정500밀리그람', itemSeq: '200008591' }, { name: '아스피린프로텍트정100밀리그람', itemSeq: '200108429' }],
  },
  {
    id: 'sen-ethenzamide', classId: 'nsaid', name: '에텐자미드', nameEn: 'Ethenzamide', brands: '다푸러펜 등 복합 진통제', safety: 'caution',
    note: NSAID_NOTE, dose: NO_DOSE,
    contraindicated: [],
    riskier: ['신장질환', '간장질환', '고혈압', '궤양 병력', '심부전', '출혈 위험'], riskierInKoreanList: true,
    dur: true, korean: SAME_CLASS,
    comment: '국내 제품은 복합제뿐. 고령자는 상의 후 복용',
    products: [{ name: '다푸러펜정', itemSeq: '202400957' }],
  },
  {
    id: 'sen-clonixin', classId: 'nsaid', name: '클로닉신', nameEn: 'Clonixin', brands: '노리스', safety: 'caution',
    note: NSAID_NOTE, dose: NO_DOSE,
    contraindicated: ['소화성궤양', '심한 신장애', '심한 심부전', '심한 간장애'],
    riskier: ['궤양 병력', '고혈압', '심부전', '출혈 위험'], riskierInKoreanList: true,
    dur: true, korean: SAME_CLASS,
    products: [{ name: '노리스정', itemSeq: '198601395' }],
  },
  {
    id: 'sen-morniflumate', classId: 'nsaid', name: '모니플루메이트', nameEn: 'Morniflumate', brands: '모니마겐', safety: 'caution',
    note: NSAID_NOTE, dose: LOW_DOSE,
    contraindicated: ['소화성궤양·출혈 (병력 포함)', '중증 신장애', '중증 심부전', '중증 고혈압', '중증 간장애'],
    riskier: ['고혈압', '심부전'], riskierInKoreanList: true,
    dur: true, korean: SAME_CLASS,
    products: [{ name: '모니마겐정350밀리그램', itemSeq: '201405103' }],
  },
  {
    id: 'sen-talniflumate', classId: 'nsaid', name: '탈니플루메이트', nameEn: 'Talniflumate', brands: '소말겐', safety: 'caution',
    note: NSAID_NOTE, dose: '필요한 최소량',
    contraindicated: ['소화성궤양 (병력 포함)', '중증 신장애', '중증 심장애', '중증 간장애'],
    riskier: ['고혈압', '심부전', '출혈 위험'], riskierInKoreanList: true,
    dur: true, korean: SAME_CLASS,
    products: [{ name: '소말겐정', itemSeq: '198500515' }],
  },
  {
    id: 'sen-nabumetone', classId: 'nsaid', name: '나부메톤', nameEn: 'Nabumetone', brands: '나부톤', safety: 'caution',
    note: NSAID_NOTE, dose: '하루 최대 1g, 500mg도 가능',
    contraindicated: ['소화성궤양 (병력 포함)', '중증 신장애', '중증 심장애', '중증 간장애'],
    riskier: ['고혈압', '심부전', '출혈 위험'], riskierInKoreanList: true,
    dur: true, korean: SAME_CLASS,
    products: [{ name: '나부톤정500mg', itemSeq: '199400696' }],
  },
  {
    id: 'sen-nimesulide', classId: 'nsaid', name: '니메술리드', nameEn: 'Nimesulide', brands: '메수리드', safety: 'caution',
    note: NSAID_NOTE, dose: '따로 없음. 성인도 최대 15일',
    contraindicated: ['소화성궤양', '위장관·뇌혈관 출혈', 'CrCl 30 미만', '중증 심부전', '간장애'],
    riskier: ['궤양 병력', '고혈압', '심부전', '항응고제 복용'], riskierInKoreanList: true,
    dur: true, korean: SAME_CLASS,
    products: [{ name: '메수리드정', itemSeq: '198900263' }],
  },
  {
    id: 'sen-diazepam', classId: 'benzodiazepine', name: '디아제팜', nameEn: 'Diazepam', brands: '명인디아제팜', safety: 'avoid',
    note: BENZO_NOTE, dose: '2~2.5mg 하루 1~2번부터',
    contraindicated: ['급성 협우각형 녹내장', '중증 호흡부전', '수면무호흡', '중증 근무력증', '중증 간장애'],
    riskier: [...FALL_DEMENTIA], riskierInKoreanList: true,
    dur: true, korean: IN_LIST,
    products: [{ name: '명인디아제팜정5밀리그램', itemSeq: '198501812' }],
  },
  {
    id: 'sen-alprazolam', classId: 'benzodiazepine', name: '알프라졸람', nameEn: 'Alprazolam', brands: '자낙스', safety: 'avoid',
    note: BENZO_NOTE, dose: '0.25mg 하루 2~3번부터',
    contraindicated: ['급성 협우각형 녹내장', '중증 호흡부전', '수면무호흡', '중증 근무력증', '중증 간장애'],
    riskier: [...FALL_DEMENTIA], riskierInKoreanList: true,
    dur: true, korean: '피할 약. 꼭 쓰면 이 성분으로 짧게',
    products: [{ name: '자낙스정0.25밀리그램', itemSeq: '200410869' }],
  },
  {
    id: 'sen-lorazepam', classId: 'benzodiazepine', name: '로라제팜', nameEn: 'Lorazepam', brands: '아티반', safety: 'avoid',
    note: BENZO_NOTE, dose: '소량부터',
    contraindicated: ['급성 협우각형 녹내장', '중증 호흡부전', '수면무호흡', '중증 근무력증', '중증 간장애', '중증 신부전'],
    riskier: [...FALL_DEMENTIA], riskierInKoreanList: true,
    dur: true, korean: '피할 약. 꼭 쓰면 이 성분으로 짧게',
    products: [{ name: '아티반정0.5밀리그람', itemSeq: '197900543' }],
  },
  {
    id: 'sen-clonazepam', classId: 'benzodiazepine', name: '클로나제팜', nameEn: 'Clonazepam', brands: '리보트릴', safety: 'avoid',
    note: BENZO_NOTE, dose: '가능한 가장 적은 용량',
    contraindicated: ['급성 협우각형 녹내장', '중증 호흡부전', '중증 근무력증', '중증 간장애'],
    riskier: [...FALL_DEMENTIA], riskierInKoreanList: true,
    alternatives: [{ use: '뇌전증', text: '발작 치료는 예외' }, ANXIETY, TAPER],
    dur: true, korean: '피할 약. 발작, 렘수면행동장애는 예외',
    comment: '수면무호흡은 공황장애 치료일 때 금지',
    products: [{ name: '리보트릴정', itemSeq: '200610884' }],
  },
  {
    id: 'sen-etizolam', classId: 'benzodiazepine', name: '에티졸람', nameEn: 'Etizolam', brands: '데파스', safety: 'avoid',
    note: BENZO_NOTE, dose: '하루 1.5mg까지',
    contraindicated: ['급성 협우각형 녹내장', '중증 호흡부전', '수면무호흡', '중증 근무력증', '중증 간장애'],
    riskier: [...FALL_DEMENTIA], riskierInKoreanList: true,
    dur: true, korean: SAME_CLASS,
    products: [{ name: '데파스정0.5밀리그람', itemSeq: '199002729' }],
  },
  {
    id: 'sen-triazolam', classId: 'benzodiazepine', name: '트리아졸람', nameEn: 'Triazolam', brands: '졸민', safety: 'avoid',
    note: BENZO_NOTE, dose: '0.125mg부터, 최대 0.25mg',
    contraindicated: ['급성 협우각형 녹내장', '급성 호흡부전', '수면무호흡', '중증 근무력증'],
    riskier: [...FALL_DEMENTIA], riskierInKoreanList: true,
    alternatives: [SLEEP, TAPER],
    dur: true, korean: IN_LIST,
    products: [{ name: '졸민정0.125밀리그램', itemSeq: '198902801' }],
  },
  {
    id: 'sen-flurazepam', classId: 'benzodiazepine', name: '플루라제팜', nameEn: 'Flurazepam', brands: '달마돔', safety: 'avoid',
    note: BENZO_NOTE, dose: '저용량부터',
    contraindicated: ['급성 협우각형 녹내장', '급성 호흡부전', '수면무호흡', '중증 근무력증'],
    riskier: [...FALL_DEMENTIA], riskierInKoreanList: true,
    alternatives: [SLEEP, TAPER],
    dur: true, korean: IN_LIST,
    products: [{ name: '달마돔정', itemSeq: '199907280' }],
  },
  {
    id: 'sen-flunitrazepam', classId: 'benzodiazepine', name: '플루니트라제팜', nameEn: 'Flunitrazepam', brands: '라제팜', safety: 'avoid',
    note: BENZO_NOTE, dose: '0.5mg',
    contraindicated: ['급성 협우각형 녹내장', '급성 호흡부전', '수면무호흡', '중증 근무력증', '중증 간장애'],
    riskier: [...FALL_DEMENTIA], riskierInKoreanList: true,
    alternatives: [SLEEP, TAPER],
    dur: true, korean: IN_LIST,
    products: [{ name: '라제팜정', itemSeq: '198301310' }],
  },
  {
    id: 'sen-bromazepam', classId: 'benzodiazepine', name: '브로마제팜', nameEn: 'Bromazepam', brands: '명인브로마제팜', safety: 'avoid',
    note: BENZO_NOTE, dose: '성인 용량의 절반 이하',
    contraindicated: ['급성 협우각형 녹내장', '중증 호흡부전', '수면무호흡', '중증 근무력증', '중증 간장애'],
    riskier: [...FALL_DEMENTIA], riskierInKoreanList: true,
    dur: true, korean: IN_LIST,
    products: [{ name: '명인브로마제팜정3밀리그램', itemSeq: '199604962' }],
  },
  {
    id: 'sen-ethyl-loflazepate', classId: 'benzodiazepine', name: '에틸로플라제페이트', nameEn: 'Ethyl loflazepate', brands: '빅손', safety: 'avoid',
    note: BENZO_NOTE, dose: '소량부터',
    contraindicated: ['급성 협우각형 녹내장', '중증 호흡부전', '수면무호흡', '중증 근무력증', '중증 간장애'],
    riskier: [...FALL_DEMENTIA], riskierInKoreanList: true,
    dur: true, korean: SAME_CLASS,
    products: [{ name: '빅손정1밀리그람', itemSeq: '199403293' }],
  },
  {
    id: 'sen-chlordiazepoxide', classId: 'benzodiazepine', name: '클로르디아제폭시드', nameEn: 'Chlordiazepoxide', brands: '리버티', safety: 'avoid',
    note: BENZO_NOTE, dose: '5mg 하루 2~4번',
    contraindicated: ['급성 협우각형 녹내장', '중증 호흡부전', '수면무호흡', '중증 근무력증'],
    riskier: [...FALL_DEMENTIA], riskierInKoreanList: true,
    dur: true, korean: IN_LIST,
    products: [{ name: '리버티정10밀리그램', itemSeq: '198100697' }],
  },
  {
    id: 'sen-clobazam', classId: 'benzodiazepine', name: '클로바잠', nameEn: 'Clobazam', brands: '센틸', safety: 'avoid',
    note: BENZO_NOTE, dose: '성인 용량의 절반',
    contraindicated: ['중증 호흡부전', '수면무호흡', '중증 근무력증', '중증 간장애'],
    riskier: [...FALL_DEMENTIA], riskierInKoreanList: true,
    alternatives: [{ use: '뇌전증', text: '발작 치료는 예외' }, ANXIETY, TAPER],
    dur: true, korean: '피할 약. 발작은 예외',
    products: [{ name: '센틸정5밀리그람', itemSeq: '198100711' }],
  },
  {
    id: 'sen-midazolam', classId: 'benzodiazepine', name: '미다졸람 (주사)', nameEn: 'Midazolam', brands: '미다컴주', safety: 'caution',
    note: '호흡억제, 저혈압 위험', dose: '1~1.5mg부터, 총 3.5mg 이하',
    contraindicated: ['급성 협우각형 녹내장', '급성 호흡부전', '수면무호흡'],
    riskier: [...FALL_DEMENTIA], riskierInKoreanList: true,
    alternatives: [{ use: '시술 전 진정', text: '예외로 사용 가능. 저용량씩 증량' }],
    dur: false, korean: '피할 약 계열. 시술 전 마취는 예외',
    products: [{ name: '미다컴주5밀리그람', itemSeq: '200210698' }],
  },
  {
    id: 'sen-tofisopam', classId: 'benzodiazepine', name: '토피소팜', nameEn: 'Tofisopam', brands: '이소탄', safety: 'caution',
    note: '졸음, 비틀거림, 주의력 저하 위험', dose: '감량',
    contraindicated: [],
    riskier: ['급성 폐쇄각 녹내장', '중증 근무력증', '중등도 이상 호흡부전', ...FALL_DEMENTIA], riskierInKoreanList: true,
    dur: false, korean: SAME_CLASS,
    products: [{ name: '이소탄정', itemSeq: '199502666' }],
  },
  {
    id: 'sen-dicyclomine', classId: 'antispasmodic', name: '디시클로민', nameEn: 'Dicyclomine', brands: '스파토민', safety: 'avoid',
    note: ANTICHOLINERGIC_NOTE, dose: NO_DOSE,
    contraindicated: ['녹내장', '전립선비대 배뇨장애', '장폐색', '중증 근무력증', '중증 심질환', '역류성 식도염'],
    riskier: [...ANTICHOLINERGIC_RISK, '심부전·부정맥'], riskierInKoreanList: true,
    dur: true, korean: CONDITIONAL, score: 3,
    products: [{ name: '스파토민캡슐', itemSeq: '197900411' }],
  },
  {
    id: 'sen-cimetropium', classId: 'antispasmodic', name: '시메트로퓸', nameEn: 'Cimetropium', brands: '알피움', safety: 'avoid',
    note: ANTICHOLINERGIC_NOTE, dose: NO_DOSE,
    contraindicated: ['녹내장', '전립선비대', '요저류', '장폐색', '중증 근무력증', '역류성 식도염'],
    riskier: ['심부전', '부정맥', '관상동맥질환'],
    dur: true, korean: NOT_IN_LIST, score: 3,
    products: [{ name: '알피움정', itemSeq: '200500776' }],
  },
  {
    id: 'sen-clidinium', classId: 'antispasmodic', name: '클리디늄 복합제', nameEn: 'Clidinium + Chlordiazepoxide', brands: '리브락스', safety: 'avoid',
    note: '혼란, 변비, 낙상, 의존 위험', dose: '하루 1~2정부터',
    contraindicated: ['급성 협우각형 녹내장', '전립선비대', '중증 호흡부전', '중증 근무력증'],
    riskier: [...ANTICHOLINERGIC_RISK, '우울증'], riskierInKoreanList: true,
    dur: true, korean: '피할 약. 효과도 불확실', score: 2,
    comment: '벤조디아제핀(클로르디아제폭시드)이 함께 들어 있음',
    products: [{ name: '리브락스정', itemSeq: '199907281' }],
  },
  {
    id: 'sen-scopolamine', classId: 'antispasmodic', name: '스코폴라민', nameEn: 'Scopolamine', brands: '키미테, 메카인 등 멀미약', safety: 'avoid',
    note: ANTICHOLINERGIC_NOTE, dose: '먹는 약은 감량',
    contraindicated: ['협우각형 녹내장 (첩부제)', '전립선비대 배뇨장애 (첩부제)', '서맥 (첩부제)'],
    riskier: ['녹내장', '배뇨장애', '심장장애', ...ANTICHOLINERGIC_RISK], riskierInKoreanList: true,
    alternatives: [MOTION],
    dur: true, korean: '피할 약. 효과도 불확실', score: 3,
    comment: 'DUR 노인주의는 먹는 약만 해당. 첩부제는 제형이 목록에 없음',
    products: [{ name: '메카인정', itemSeq: '199100996' }, { name: '키미테정', itemSeq: '201901046' }, { name: '키미테패취', itemSeq: '198501415' }],
  },
  {
    id: 'sen-belladonna', classId: 'antispasmodic', name: '벨라돈나총알칼로이드', nameEn: 'Belladonna alkaloids', brands: '노즈벨 등 비염약', safety: 'avoid',
    note: ANTICHOLINERGIC_NOTE, dose: NO_DOSE,
    contraindicated: ['중증 고혈압'],
    riskier: ['녹내장', '배뇨곤란', '심장질환', ...ANTICHOLINERGIC_RISK], riskierInKoreanList: true,
    alternatives: [{ use: '코 증상', text: '비강 스테로이드, 코 세척' }],
    dur: true, korean: CONDITIONAL, score: 3,
    comment: COMBINATION,
    products: [{ name: '노즈벨정', itemSeq: '202502838' }],
  },
  {
    id: 'sen-butylscopolamine', classId: 'antispasmodic', name: '부틸스코폴라민', nameEn: 'Butylscopolamine', brands: '부스코판', safety: 'caution',
    note: ANTICHOLINERGIC_NOTE, dose: '허가사항에 따로 없음. 신중 투여',
    contraindicated: ['녹내장', '전립선비대 배뇨장애', '장폐색', '중증 근무력증', '중증 심질환', '부정 빈맥'],
    riskier: ['전립선비대', '심부전', '부정맥'],
    dur: false, korean: NOT_IN_LIST, score: 3,
    products: [{ name: '부스코판당의정', itemSeq: '200901181' }],
  },
  {
    id: 'sen-octylonium', classId: 'antispasmodic', name: '옥틸로늄', nameEn: 'Otilonium', brands: '메녹틸', safety: 'caution',
    note: ANTICHOLINERGIC_NOTE, dose: NO_DOSE,
    contraindicated: [],
    riskier: ['녹내장'],
    dur: false, korean: NOT_IN_LIST, score: 3,
    products: [{ name: '메녹틸정', itemSeq: '198400322' }],
  },
  {
    id: 'sen-scopolia', classId: 'antispasmodic', name: '스코폴리아', nameEn: 'Scopolia extract', brands: '뉴믹스탈 등 소화제', safety: 'caution',
    note: ANTICHOLINERGIC_NOTE, dose: NO_DOSE,
    contraindicated: ['투석'],
    riskier: ['고혈압', '심장·신장 장애', '부종'],
    alternatives: [{ use: '소화불량', text: '확인된 대안 없음' }],
    dur: false, korean: NOT_IN_LIST, score: 3,
    comment: COMBINATION,
    products: [{ name: '뉴믹스탈정', itemSeq: '201707822' }],
  },
  {
    id: 'sen-lemborexant', classId: 'hypnotic', name: '렘보렉산트', nameEn: 'Lemborexant', brands: '데이비고', safety: 'caution',
    note: '졸림, 낙상 위험', dose: '하루 5mg. 5mg 초과는 주의',
    contraindicated: ['기면증'],
    riskier: ['낙상', '호흡 기능 저하', '중증 간장애', '우울증'],
    alternatives: [SLEEP, { use: '약이 필요하면', text: '저용량 독세핀(3~6mg)을 짧게' }],
    dur: true, korean: NOT_IN_LIST,
    comment: '노인주의 성분이지만 미국노인병학회 목록에서는 다른 수면제의 대안. 짧은 기간만',
    products: [{ name: '데이비고필름코팅정5밀리그램', itemSeq: '202601780' }],
  },
  {
    id: 'sen-zolpidem', classId: 'hypnotic', name: '졸피뎀', nameEn: 'Zolpidem', brands: '스틸녹스, 스틸녹스CR', safety: 'avoid',
    note: '낙상·골절, 수면 중 이상행동 위험', dose: '하루 5mg (서방정 6.25mg)',
    contraindicated: ['수면 중 이상행동 경험', '수면무호흡', '중증 호흡부전', '중증 근무력증', '중증 간부전'],
    riskier: [...FALL_DEMENTIA], riskierInKoreanList: true,
    dur: true, korean: '피할 약. 꼭 쓰면 짧은 기간만',
    products: [{ name: '스틸녹스정10밀리그램', itemSeq: '200700634' }, { name: '스틸녹스CR정6.25밀리그램', itemSeq: '200700635' }],
  },
  {
    id: 'sen-eszopiclone', classId: 'hypnotic', name: '에스조피클론', nameEn: 'Eszopiclone', brands: '조스', safety: 'avoid',
    note: '낙상, 수면 중 이상행동 위험', dose: '하루 1mg, 최대 2mg',
    contraindicated: ['수면 중 이상행동 경험', '중증 호흡부전'],
    riskier: ['낙상', '호흡 기능 저하'],
    dur: true, korean: '이름 없음 (같은 계열 졸피뎀은 피할 약)',
    products: [{ name: '조스정1밀리그램', itemSeq: '202002178' }],
  },
  {
    id: 'sen-zaleplon', classId: 'hypnotic', name: '잘레플론', nameEn: 'Zaleplon', brands: '잘레딥', safety: 'avoid',
    note: '낙상, 수면 중 이상행동 위험', dose: '하루 5mg, 최대 10mg',
    contraindicated: ['수면 중 이상행동 경험', '중증 호흡부전'],
    riskier: ['낙상', '호흡 기능 저하', '중증 간장애'],
    dur: true, korean: '이름 없음 (같은 계열 졸피뎀은 피할 약)',
    products: [{ name: '잘레딥캡슐5밀리그램', itemSeq: '202202678' }],
  },
  {
    id: 'sen-solifenacin', classId: 'bladder', name: '솔리페나신', nameEn: 'Solifenacin', brands: '베시케어', safety: 'caution',
    note: ANTICHOLINERGIC_NOTE, dose: '성인과 같음 (5mg, 최대 10mg)',
    contraindicated: ['요저류', '협우각형 녹내장', '중증 근무력증', '중증 간장애', '혈액투석'],
    riskier: [...ANTICHOLINERGIC_RISK, '방광출구 폐색'], riskierInKoreanList: true,
    dur: true, korean: CONDITIONAL, score: 3,
    products: [{ name: '베시케어정5밀리그램', itemSeq: '200703674' }],
  },
  {
    id: 'sen-tolterodine', classId: 'bladder', name: '톨터로딘', nameEn: 'Tolterodine', brands: '디트루시톨SR', safety: 'caution',
    note: ANTICHOLINERGIC_NOTE, dose: '따로 없음. 신장·간 기능 저하는 2mg',
    contraindicated: ['요폐', '조절 안 되는 협우각형 녹내장', '중증 근무력증'],
    riskier: [...ANTICHOLINERGIC_RISK, '방광출구 폐색'], riskierInKoreanList: true,
    dur: true, korean: CONDITIONAL, score: 3,
    products: [{ name: '디트루시톨SR캡슐4밀리그람', itemSeq: '200008568' }],
  },
  {
    id: 'sen-fesoterodine', classId: 'bladder', name: '페소테로딘', nameEn: 'Fesoterodine', brands: '토비애즈', safety: 'caution',
    note: ANTICHOLINERGIC_NOTE, dose: '성인과 같음 (4mg, 최대 8mg)',
    contraindicated: ['요폐', '조절 안 되는 협우각형 녹내장', '중증 근무력증', '중증 간장애'],
    riskier: [...ANTICHOLINERGIC_RISK, '전립선비대'], riskierInKoreanList: true,
    dur: true, korean: CONDITIONAL, score: 3,
    products: [{ name: '토비애즈서방정4밀리그람', itemSeq: '200810113' }],
  },
  {
    id: 'sen-propiverine', classId: 'bladder', name: '프로피베린', nameEn: 'Propiverine', brands: '비유프로', safety: 'caution',
    note: ANTICHOLINERGIC_NOTE, dose: '하루 10mg부터',
    contraindicated: ['요폐', '협우각형 녹내장', '중증 근무력증', '장폐색', '중증 심질환', '중등도 이상 간장애'],
    riskier: [...ANTICHOLINERGIC_RISK, '전립선비대'], riskierInKoreanList: true,
    dur: true, korean: CONDITIONAL, score: 3,
    products: [{ name: '비유프로정', itemSeq: '201902339' }],
  },
  {
    id: 'sen-imidafenacin', classId: 'bladder', name: '이미다페나신', nameEn: 'Imidafenacin', brands: '유리토스', safety: 'caution',
    note: ANTICHOLINERGIC_NOTE, dose: '성인과 같음 (0.1mg 하루 2번)',
    contraindicated: ['요폐', '협우각형 녹내장', '중증 근무력증', '장폐색', '중증 심질환', '중증 간장애'],
    riskier: [...ANTICHOLINERGIC_RISK, '전립선비대'], riskierInKoreanList: true,
    dur: true, korean: CONDITIONAL, score: 3,
    products: [{ name: '유리토스정', itemSeq: '200812014' }],
  },
  {
    id: 'sen-trospium', classId: 'bladder', name: '트로스피움', nameEn: 'Trospium', brands: '스파스몰리트', safety: 'caution',
    note: ANTICHOLINERGIC_NOTE, dose: '따로 없음. 연령에 따라 조절',
    contraindicated: ['요폐(전립선비대)', '협우각형 녹내장', '근무력증', '위장관 협착', '부정 빈맥'],
    riskier: [...ANTICHOLINERGIC_RISK], riskierInKoreanList: true,
    dur: true, korean: CONDITIONAL, score: 3,
    products: [{ name: '스파스몰리트당의정', itemSeq: '199201630' }],
  },
  {
    id: 'sen-oxybutynin', classId: 'bladder', name: '옥시부티닌', nameEn: 'Oxybutynin', brands: '디트로판', safety: 'avoid',
    note: ANTICHOLINERGIC_NOTE, dose: '저용량부터',
    contraindicated: ['요폐', '녹내장', '중증 근무력증', '장폐색', '궤양성 대장염'],
    riskier: [...ANTICHOLINERGIC_RISK, '전립선비대'], riskierInKoreanList: true,
    dur: true, korean: '모든 노인에게 피할 약', score: 3,
    products: [{ name: '동화디트로판정', itemSeq: '198600437' }],
  },
];
