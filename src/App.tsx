import { searchMedications } from './domain/medication-search';
/**
 * @license
 * SPDX-License-Identifier: MIT
 */

import { useState, useMemo } from 'react';
import { 
  Search, 
  Info, 
  AlertTriangle, 
  CheckCircle2, 
  XCircle, 
  Pill, 
  ChevronRight, 
  Stethoscope, 
  ArrowLeft,
  Baby,
  Heart,
  Thermometer,
  Wind,
  Droplets,
  Activity,
  Zap,
  Brain,
  Shield,
  Star,
  Flame,
  Utensils,
  ArrowDownCircle,
  RotateCcw,
  Sparkles,
  SearchCode,
  Syringe,
  Dna,
  Bug,
  BugOff,
  Cross,
  Microscope,
  Ear,
  Eye,
  Cigarette,
  GlassWater,
  Clover,
  ThermometerSnowflake,
  Smile,
  Frown,
  Bone,
  Bandage,
  TestTube,
  Menu,
  Network
} from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { MEDICATIONS } from './data/medications';
import { MedicationCard } from './components/MedicationCard';
import { CLINICAL_GUIDES } from './data/clinical-guides';
import { CATEGORY_PARENTS, CATEGORY_LEAVES } from './data/categories';

type Mode = 'landing' | 'pregnancy' | 'lactation';



const CustomIcons = {
  Stomach: ({ size = 24, className, ...props }: any) => (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className={className} {...props}>
      <path d="M10.5 3v3.5c0 1.5-1 4-3 4.5S3 12 3 16s2.5 5 6 5c6 0 12-4 12-10 0-3-2-5-4.5-5h-1c-1.5 0-3-1-3-3V3z" />
    </svg>
  ),
  Pancreas: ({ size = 24, className, ...props }: any) => (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className={className} {...props}>
      <path d="M19 12c-2.5-3-5.5-2-8-1s-4.5.5-6-1-2-3-2-3 4.5-1 7.5 1 6 1 8.5-1 3.5-1 3.5-1-1 5-3.5 5z" />
      <path d="M9 11v3M12 11.5v3M15 11v3" />
    </svg>
  ),
  Kidneys: ({ size = 24, className, ...props }: any) => (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className={className} {...props}>
      <path d="M7.5 17C4.5 17 3 14 3 11s2-5 4-5 3.5 2 3.5 5-2 6-3 6z" />
      <path d="M16.5 17C19.5 17 21 14 21 11s-2-5-4-5-3.5 2-3.5 5 2 6 3 6z" />
      <path d="M10 11v6a2 2 0 0 0 4 0v-6" />
    </svg>
  ),
  Lungs: ({ size = 24, className, ...props }: any) => (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className={className} {...props}>
      <path d="M12 3v9" />
      <path d="M12 7c-2 0-4-1-6-3-2-1-3 0-3 3v5c0 4 3 7 7 7s3-4 3-4" />
      <path d="M12 7c2 0 4-1 6-3 2-1 3 0 3 3v5c0 4-3 7-7 7s-3-4-3-4" />
    </svg>
  ),
  Skin: ({ size = 24, className, ...props }: any) => (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className={className} {...props}>
      <path d="M3 8h18" />
      <path d="M5 8v2a2 2 0 0 0 2 2h0a2 2 0 0 1 2-2h2a2 2 0 0 1 2 2h0a2 2 0 0 0 2-2v-2" />
      <path d="M3 16h18" />
      <circle cx="12" cy="4" r="1.5" />
      <circle cx="6" cy="4" r="1.5" />
      <circle cx="18" cy="4" r="1.5" />
    </svg>
  ),
  Allergy: ({ size = 24, className, ...props }: any) => (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className={className} {...props}>
      <path d="M12 2v20" />
      <path d="M12 12c-3-3-6-4-8-4-1 0-2 1-2 2s2 2 4 2c2 0 5 1 6 4" />
      <path d="M12 12c3-3 6-4 8-4 1 0 2 1 2 2s-2 2-4 2c-2 0-5 1-6 4" />
      <circle cx="8" cy="6" r="1.5" />
      <circle cx="16" cy="6" r="1.5" />
    </svg>
  ),
  Tumor: ({ size = 24, className, ...props }: any) => (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className={className} {...props}>
      <path d="M12 3a9 9 0 0 0-9 9c0 1.5.5 3 1.5 4l-1.5 5 5-1.5A9 9 0 1 0 12 3z" />
      <path d="M9 10a1 1 0 1 0 0-2 1 1 0 0 0 0 2z" />
      <path d="M14 14a1 1 0 1 0 0-2 1 1 0 0 0 0 2z" />
    </svg>
  ),
  Pain: ({ size = 24, className, ...props }: any) => (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className={className} {...props}>
      <path d="M4.5 19.5 19.5 4.5" />
      <path d="m14 5 1-2 2 1 1-2 2 1" />
      <path d="m5 14-2 1 1 2-2 1 1 2" />
      <path d="m8 8-4-4" />
      <path d="m16 16 4 4" />
    </svg>
  ),
  Immune: ({ size = 24, className, ...props }: any) => (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className={className} {...props}>
      <path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z" />
        <path d="M9 12h6" />
        <path d="M12 9v6" />
    </svg>
  )
};

const SYMPTOM_NODES = [
  { id: '소화기', label: '소화기 질환', icon: CustomIcons.Stomach, x: 0, y: -180 },
  { id: '피부계', label: '피부 질환', icon: CustomIcons.Skin, x: 90, y: -156 },
  { id: '내분비', label: '내분비 질환', icon: CustomIcons.Pancreas, x: 156, y: -90 },
  { id: '순환기', label: '순환기(혈액)', icon: Heart, x: 180, y: 0 },
  { id: '감염/항생제', label: '감염/백신', icon: Bug, x: 156, y: 90 },
  { id: '비뇨생식기', label: '비뇨생식기', icon: CustomIcons.Kidneys, x: 90, y: 156 },
  { id: '신경/정신', label: '신경/정신', icon: Brain, x: 0, y: 180 },
  { id: '알레르기', label: '알레르기', icon: CustomIcons.Allergy, x: -90, y: 156 },
  { id: '호흡기', label: '호흡기 질환', icon: CustomIcons.Lungs, x: -156, y: 90 },
  { id: '통증/진통', label: '통증/진통', icon: CustomIcons.Pain, x: -180, y: 0 },
  { id: '기타/종양', label: '악성종양', icon: CustomIcons.Tumor, x: -156, y: -90 },
  { id: '면역/염증', label: '면역/염증', icon: CustomIcons.Immune, x: -90, y: -156 },
];

const SUB_NODES: Record<string, { id: string; label: string; icon: any; dx: number; dy: number }[]> = {
  '피부계': [
    { id: '여드름', label: '여드름', icon: Sparkles, dx: -90, dy: -90 },
    { id: '아토피피부염', label: '아토피피부염', icon: Shield, dx: 90, dy: -90 },
    { id: '건선', label: '건선', icon: Bandage, dx: -90, dy: 90 },
    { id: '소양증', label: '소양증(가려움)', icon: BugOff, dx: 90, dy: 90 },
  ],
  '비뇨생식기': [
    { id: '요로감염', label: '요로감염', icon: Bug, dx: 0, dy: -140 },
    { id: '질염', label: '질염(진균/세균)', icon: Microscope, dx: 110, dy: -80 },
    { id: '치질', label: '치질', icon: ArrowDownCircle, dx: 130, dy: 30 },
    { id: '조산', label: '조산(수축억제)', icon: Baby, dx: 80, dy: 120 },
    { id: '피임', label: '복합피임약', icon: Heart, dx: -80, dy: 120 },
    { id: '난임', label: '난임(호르몬)', icon: Dna, dx: -130, dy: 30 },
    { id: '남성호르몬제', label: '남성호르몬/기타', icon: Syringe, dx: -110, dy: -80 },
  ],
  '소화기': [
    { id: '입덧', label: '입덧/구토', icon: Frown, dx: -100, dy: 10 },
    { id: '변비', label: '변비', icon: ArrowDownCircle, dx: -50, dy: 60 },
    { id: '설사', label: '설사', icon: Droplets, dx: 50, dy: 60 },
    { id: '소화불량', label: '소화불량', icon: Utensils, dx: 100, dy: 10 },
    { id: '속쓰림', label: '속쓰림', icon: Flame, dx: 0, dy: 90 },
  ],
  '알레르기': [
    { id: '비염', label: '알레르기 비염', icon: Wind, dx: -100, dy: -80 },
    { id: '두드러기', label: '두드러기', icon: BugOff, dx: 100, dy: -80 },
    { id: '혈관부종', label: '혈관부종/아나필락시스', icon: AlertTriangle, dx: 0, dy: 100 },
  ],
  '호흡기': [
    { id: '감기', label: '감기 (URTI)', icon: ThermometerSnowflake, dx: -110, dy: -40 },
    { id: '천식', label: '천식 (Asthma)', icon: Wind, dx: 110, dy: -40 },
  ],
  '감염/항생제': [
    { id: '항생제', label: '항균제 (Antibiotics)', icon: Pill, dx: -100, dy: -80 },
    { id: '결핵/바이러스', label: '결핵/바이러스', icon: Bug, dx: 100, dy: -80 },
    { id: '백신/진균', label: '백신/진균/원충', icon: Syringe, dx: 0, dy: 110 },
  ],
  '내분비': [
    { id: '당뇨병', label: '당뇨병', icon: TestTube, dx: -100, dy: -90 },
    { id: '이상지질혈증', label: '이상지질혈증', icon: Droplets, dx: 100, dy: -90 },
    { id: '갑상선', label: '갑상선 질환', icon: Shield, dx: -100, dy: 90 },
    { id: '비만', label: '비만/체중관리', icon: Activity, dx: 100, dy: 90 },
  ],
  '순환기': [
    { id: '고혈압', label: '항고혈압제', icon: Heart, dx: -100, dy: -90 },
    { id: '부정맥/심부전', label: '부정맥/심부전', icon: Activity, dx: 100, dy: -90 },
    { id: '항응고/혈전', label: '항응고/혈전', icon: Shield, dx: -100, dy: 90 },
    { id: '이뇨제', label: '이뇨제', icon: Droplets, dx: 100, dy: 90 },
  ],  
  '통증/진통': [
    { id: '해열진통제', label: '해열/NSAIDs', icon: Thermometer, dx: -100, dy: -80 },
    { id: '마약성진통제', label: '오피오이드', icon: AlertTriangle, dx: 100, dy: -80 },
    { id: '근이완제', label: '근이완제/주사', icon: Bone, dx: 0, dy: 110 },
  ],
  '신경/정신': [
    { id: '기분/수면장애', label: '기분/수면장애', icon: Heart, dx: -70, dy: -80 },
    { id: '중증정신질환', label: '조현/양극성', icon: SearchCode, dx: 70, dy: -80 },
    { id: 'ADHD', label: 'ADHD', icon: Zap, dx: 100, dy: 30 },
    { id: '뇌전증', label: '뇌전증/발작', icon: AlertTriangle, dx: 0, dy: -130 },
    { id: '두통/어지럼증', label: '편두통/멀미', icon: Sparkles, dx: -100, dy: 30 },
    { id: '물질사용장애', label: '흡연/음주', icon: GlassWater, dx: 0, dy: 100 },
  ],
  '기타/종양': [
    { id: '수술/방사선요법', label: '수술/방사선요법', icon: Cross, dx: 0, dy: -90 },
    { id: '항암화학요법', label: '항암화학요법', icon: Pill, dx: 70, dy: -60 },
    { id: '표적/면역/호르몬제', label: '표적/면역/호르몬', icon: Dna, dx: 100, dy: 0 },
    { id: '항구토제', label: '항구토제', icon: Frown, dx: 70, dy: 70 },
    { id: '보조스테로이드', label: '보조스테로이드', icon: Shield, dx: 0, dy: 100 },
    { id: '호중구감소치료제', label: '호중구/기타', icon: TestTube, dx: -70, dy: 60 },
    { id: '안과/한방/기타', label: '안과/한방', icon: Eye, dx: -90, dy: 0 },
  ],
};

const CATEGORIES = ['전체', ...SYMPTOM_NODES.map(node => node.id), ...CATEGORY_LEAVES];

export default function App() {
  const [mode, setMode] = useState<Mode>('landing');
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('전체');
  const [expandedParent, setExpandedParent] = useState<string | null>(null);
  const [viewMode, setViewMode] = useState<'map' | 'list'>('map');

  const filteredMedications = useMemo(() => searchMedications(MEDICATIONS, searchQuery, selectedCategory), [searchQuery, selectedCategory]);


  return (
    <div className="min-h-screen bg-[#F8FAFC] font-sans text-slate-900 overflow-x-hidden">
      {/* Dynamic Header */}
      <header className="sticky top-0 z-50 bg-white/80 backdrop-blur-md border-b border-slate-200">
        <div className="max-w-[1400px] mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between">
          <div className="flex items-center gap-2">
            {mode !== 'landing' && (
              <button 
                onClick={() => {
                  setMode('landing');
                  setSelectedCategory('전체');
                  setSearchQuery('');
                }}
                className="p-2 hover:bg-slate-100 rounded-full transition-colors mr-1"
              >
                <ArrowLeft size={20} className="text-slate-600" />
              </button>
            )}
            <div className="p-2 bg-blue-600 rounded-lg shadow-lg shadow-blue-200">
              <Pill className="text-white w-5 h-5" />
            </div>
            <h1 className="text-xl font-bold tracking-tight text-slate-800">
              PharmSafe <span className="text-blue-600 font-medium text-sm">
                {mode === 'pregnancy' ? '임부 가이드' : mode === 'lactation' ? '수유부 가이드' : ''}
              </span>
            </h1>
          </div>
          <div className="hidden sm:flex items-center gap-4 text-xs font-bold text-slate-400 uppercase tracking-widest">
            <span className="flex items-center gap-1.5"><Stethoscope size={14} /> 약국 상담 지침</span>
          </div>
        </div>
      </header>

      <main className="max-w-[1400px] mx-auto px-4 sm:px-6 lg:px-8 pb-20">
        <section className="pt-6">
          <div className="rounded-3xl border border-amber-200 bg-amber-50 px-5 py-4 text-left shadow-sm">
            <div className="flex items-start gap-3">
              <div className="mt-0.5 rounded-xl bg-amber-100 p-2 text-amber-700">
                <AlertTriangle size={18} />
              </div>
              <div className="space-y-1">
                <p className="text-sm font-black tracking-tight text-amber-900">
                  Professional reference only
                </p>
                <p className="text-sm font-medium leading-relaxed text-amber-800">
                  본 도구는 약사의 전문적 판단을 보조하기 위한 참고 자료입니다. 임신 주수, 수유 상태,
                  용량, 투여경로, 기저질환에 따라 판단이 달라질 수 있으며 실제 복약 및 처방 결정은
                  반드시 의료전문가 상담을 통해 이루어져야 합니다.
                </p>
              </div>
            </div>
          </div>
        </section>

        <AnimatePresence mode="wait">
          {mode === 'landing' ? (
            <motion.div
              key="landing"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.95 }}
              className="flex flex-col items-center py-20 text-center"
            >
              <div className="mb-16">
                <h2 className="text-5xl font-black text-slate-900 mb-6 leading-tight tracking-tighter">
                  누구를 위한 <br /><span className="text-blue-600">상담인가요?</span>
                </h2>
                <p className="text-slate-500 text-xl font-medium max-w-2xl mx-auto leading-relaxed">
                  MFDS 2025 전문가용 자료를 약국 상담 흐름에 맞게 재구성한 quick-reference MVP입니다.
                  현재는 임부 상담 범위를 우선 제공하며, 수유부 데이터는 별도 검증 후 확장 중입니다.
                </p>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-8 w-full max-w-4xl px-4">
                <button
                  onClick={() => setMode('pregnancy')}
                  className="group relative bg-white p-10 rounded-[3rem] border-2 border-transparent hover:border-blue-500 shadow-2xl shadow-blue-500/10 transition-all hover:-translate-y-2 active:scale-95 text-center flex flex-col items-center"
                >
                  <div className="w-28 h-28 bg-blue-50 rounded-full flex items-center justify-center mb-8 group-hover:scale-110 group-hover:bg-blue-100 transition-all duration-500">
                    <Baby size={54} className="text-blue-600" />
                  </div>
                  <h3 className="text-2xl font-bold text-slate-800 mb-3">임부(Pregnancy)</h3>
                  <p className="text-slate-500 font-medium leading-relaxed">태아의 발달 단계와 <br />산모의 건강을 고려한 지침</p>
                  <div className="mt-6 flex items-center gap-1 text-blue-600 font-bold text-sm uppercase tracking-wider">
                    가이드 보기 <ChevronRight size={16} />
                  </div>
                </button>

                <button
                  onClick={() => setMode('lactation')}
                  className="group relative bg-white p-10 rounded-[3rem] border-2 border-transparent hover:border-pink-500 shadow-2xl shadow-pink-500/10 transition-all hover:-translate-y-2 active:scale-95 text-center flex flex-col items-center"
                >
                  <div className="w-28 h-28 bg-pink-50 rounded-full flex items-center justify-center mb-8 group-hover:scale-110 group-hover:bg-pink-100 transition-all duration-500">
                    <Heart size={54} className="text-pink-600" />
                  </div>
                  <h3 className="text-2xl font-bold text-slate-800 mb-3">수유부(Lactation)</h3>
                  <p className="text-slate-500 font-medium leading-relaxed">모유 이행성 및 <br />영아의 안전을 고려한 지침</p>
                  <div className="mt-4 inline-flex items-center rounded-full border border-pink-200 bg-pink-50 px-3 py-1 text-[11px] font-black uppercase tracking-wider text-pink-600">
                    In Progress
                  </div>
                  <div className="mt-6 flex items-center gap-1 text-pink-600 font-bold text-sm uppercase tracking-wider">
                    가이드 보기 <ChevronRight size={16} />
                  </div>
                </button>
              </div>
            </motion.div>
          ) : mode === 'lactation' ? (
            <motion.div
              key="lactation"
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.95 }}
              className="flex flex-col items-center justify-center pt-24 pb-32 text-center"
            >
              <div className="w-24 h-24 bg-pink-100 rounded-full flex items-center justify-center mb-6">
                <Heart size={48} className="text-pink-500" />
              </div>
              <h2 className="text-3xl font-bold text-slate-800 mb-4">수유부 안전 약물 가이드</h2>
              <p className="text-lg text-slate-500 max-w-lg mb-8 leading-relaxed">
                현재 공개 버전은 수유부 상담 데이터를 최종 검증 중입니다.<br/><br/>
                근거 출처 정리와 표현 강도 검토가 끝난 뒤 정식 범위에 포함할 예정입니다.
              </p>
              <div className="inline-flex items-center gap-2 mb-10 px-5 py-2.5 bg-pink-50 text-pink-600 rounded-full text-sm font-bold uppercase tracking-widest border border-pink-100">
                <SearchCode size={18} /> Coming Soon
              </div>
              <button 
                onClick={() => setMode('landing')}
                className="flex items-center gap-2 px-8 py-4 bg-slate-800 text-white font-bold rounded-2xl shadow-lg hover:shadow-xl hover:-translate-y-1 transition-all"
              >
                <ArrowLeft size={20} /> 메인 화면으로 돌아가기
              </button>
            </motion.div>
          ) : (
            <motion.div
              key="guide"
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -20 }}
              className="pt-10 space-y-12"
            >
              {/* Interactive Symptom Map */}
              {mode === 'pregnancy' && (
                <section className="relative w-full mb-10">
                  <div className="flex justify-end mb-4">
                    <div className="bg-white p-1 rounded-xl shadow-sm border border-slate-200 flex items-center">
                      <button
                        onClick={() => setViewMode('map')}
                        className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-sm font-bold transition-all ${
                          viewMode === 'map' ? 'bg-slate-100 text-slate-800 shadow-sm' : 'text-slate-400 hover:text-slate-600'
                        }`}
                      >
                        <Network size={16} /> 맵뷰
                      </button>
                      <button
                        onClick={() => setViewMode('list')}
                        className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-sm font-bold transition-all ${
                          viewMode === 'list' ? 'bg-slate-100 text-slate-800 shadow-sm' : 'text-slate-400 hover:text-slate-600'
                        }`}
                      >
                        <Menu size={16} /> 리스트뷰
                      </button>
                    </div>
                  </div>

                  {viewMode === 'list' ? (
                    <div className="bg-white rounded-3xl p-6 border border-slate-100 shadow-sm mb-10 h-[500px] sm:h-[650px] overflow-y-auto custom-scrollbar">
                      <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
                        {SYMPTOM_NODES.map((node) => {
                          const Icon = node.icon;
                          const hasSubs = SUB_NODES[node.id];
                          const isActive = expandedParent === node.id;
                          return (
                            <div key={node.id} className="flex flex-col">
                              <button
                                onClick={() => {
                                  if (hasSubs) {
                                    setExpandedParent(isActive ? null : node.id);
                                    setSelectedCategory(node.id);
                                  } else {
                                    setExpandedParent(null);
                                    setSelectedCategory(node.id);
                                  }
                                }}
                                className={`flex items-center gap-3 p-4 rounded-2xl border transition-all ${
                                  isActive
                                    ? 'bg-blue-50 border-blue-200 shadow-sm'
                                    : 'bg-white border-slate-100 hover:border-blue-100 hover:bg-slate-50'
                                }`}
                              >
                                <div className={`p-2 rounded-xl ${isActive ? 'bg-blue-500 text-white' : 'bg-slate-100 text-slate-600'}`}>
                                  <Icon size={20} />
                                </div>
                                <span className="font-bold text-slate-800">{node.label}</span>
                              </button>
                              
                              <AnimatePresence>
                                {isActive && hasSubs && (
                                  <motion.div
                                    initial={{ height: 0, opacity: 0 }}
                                    animate={{ height: 'auto', opacity: 1 }}
                                    exit={{ height: 0, opacity: 0 }}
                                    className="overflow-hidden mt-2 ml-4 border-l-2 border-slate-100 pl-4 space-y-2"
                                  >
                                    {hasSubs.map((sub) => {
                                      const SubIcon = sub.icon;
                                      return (
                                        <button
                                          key={sub.id}
                                          onClick={() => setSelectedCategory(sub.id)}
                                          className={`flex items-center gap-2 w-full text-left p-2 rounded-xl transition-colors ${
                                            selectedCategory === sub.id ? 'bg-blue-100/50 text-blue-700 font-bold' : 'text-slate-600 hover:bg-slate-100'
                                          }`}
                                        >
                                          <SubIcon size={14} className={selectedCategory === sub.id ? 'text-blue-500' : 'text-slate-400'} />
                                          <span className="text-sm">{sub.label}</span>
                                        </button>
                                      )
                                    })}
                                  </motion.div>
                                )}
                              </AnimatePresence>
                            </div>
                          );
                        })}
                      </div>
                    </div>
                  ) : (
                    <div 
                      className="relative h-[500px] sm:h-[650px] lg:h-[750px] flex items-center justify-center overflow-hidden mb-10 bg-white/50 rounded-[3rem] border border-slate-100 shadow-inner"
                      onClick={() => {
                        setSelectedCategory('전체');
                        setExpandedParent(null);
                      }}
                    >
                      <div className="absolute inset-0 flex items-center justify-center scale-[0.6] sm:scale-100 lg:scale-[1.2] transition-transform origin-center">
                        {/* Central Figure */}
                        <div className="relative z-10 w-32 h-32 bg-blue-600 rounded-full flex flex-col items-center justify-center shadow-2xl shadow-blue-500/40 border-8 border-white cursor-pointer group" title="메인으로 (초기화)">
                          {/* Ripple Animation */}
                          <div className="absolute inset-0 rounded-full border-4 border-blue-400/50 animate-ping" />
                          <div className="absolute inset-[-1rem] rounded-full border-2 border-blue-200/30 animate-pulse" />
                          
                          <Baby size={48} className="text-white relative z-20 mb-1 leading-none" />
                          
                          {/* Tooltip Badge */}
                          <div className="absolute -bottom-8 whitespace-nowrap text-[10px] font-black text-blue-600 bg-white/95 backdrop-blur px-3 py-1.5 rounded-full shadow-md border border-blue-100 flex flex-col items-center transition-all group-hover:-translate-y-1">
                            <span>Pregnancy Map </span>
                            <span className="text-[9px] font-medium text-slate-500 mt-0.5">중앙을 눌러 초기화해 보세요</span>
                          </div>
                        </div>

                        {/* Nodes & Edges */}
                        <div className="absolute inset-0 flex items-center justify-center">
                          {SYMPTOM_NODES.map((node) => {
                            const isActive = selectedCategory === node.id || expandedParent === node.id;
                      const isDimmed = expandedParent && expandedParent !== node.id;
                      const Icon = node.icon;
                      const hasSubs = SUB_NODES[node.id];
                      
                      return (
                        <div key={node.id} className="absolute flex items-center justify-center">
                          {/* Connection Line */}
                          <motion.div 
                            initial={{ scaleX: 0 }}
                            animate={{ scaleX: 1 }}
                            className={`absolute origin-left h-0.5 bg-gradient-to-r from-blue-200 to-transparent z-0`}
                            style={{ 
                              width: Math.sqrt(node.x**2 + node.y**2),
                              transform: `rotate(${Math.atan2(node.y, node.x)}rad)`,
                              opacity: isActive ? 1 : (isDimmed ? 0.05 : 0.3)
                            }}
                          />
                          
                          {/* Parent Node */}
                          <motion.button
                            onClick={(e) => {
                              e.stopPropagation();
                              if (hasSubs) {
                                setExpandedParent(expandedParent === node.id ? null : node.id);
                                setSelectedCategory(node.id);
                              } else {
                                setExpandedParent(null);
                                setSelectedCategory(node.id);
                              }
                            }}
                            initial={{ opacity: 0 }}
                            animate={{ 
                              opacity: isDimmed ? 0.2 : 1,
                              x: node.x,
                              y: node.y,
                              scale: isActive ? 1.2 : 1
                            }}
                            whileHover={{ scale: 1.15 }}
                            className={`relative z-20 flex flex-col items-center gap-2 transition-all`}
                          >
                            <div className={`p-4 rounded-3xl shadow-lg border-2 transition-all ${
                              isActive 
                                ? 'bg-blue-600 border-blue-400 text-white scale-110' 
                                : 'bg-white border-slate-100 text-slate-600 hover:border-blue-200'
                            }`}>
                              <Icon size={24} />
                            </div>
                            <span className={`text-[11px] font-bold whitespace-nowrap px-2 py-1 rounded-lg ${
                              isActive ? 'bg-blue-900 text-white' : 'bg-slate-100 text-slate-500'
                            }`}>
                              {node.label}
                            </span>
                          </motion.button>

                          {/* Sub Nodes */}
                          <AnimatePresence>
                            {expandedParent === node.id && hasSubs && hasSubs.map((sub) => {
                              const isSubActive = selectedCategory === sub.id;
                              const SubIcon = sub.icon;
                              return (
                                <motion.button
                                  key={sub.id}
                                  initial={{ opacity: 0, scale: 0, x: node.x, y: node.y }}
                                  animate={{ 
                                    opacity: 1, 
                                    scale: 1, 
                                    x: node.x + sub.dx, 
                                    y: node.y + sub.dy 
                                  }}
                                  exit={{ opacity: 0, scale: 0, x: node.x, y: node.y }}
                                  onClick={(e) => {
                                    e.stopPropagation();
                                    setSelectedCategory(sub.id);
                                  }}
                                  className={`absolute z-30 flex flex-col items-center gap-1 group`}
                                >
                                  <div className={`p-3 rounded-2xl shadow-md border transition-all ${
                                    isSubActive 
                                      ? 'bg-blue-500 border-blue-300 text-white' 
                                      : 'bg-white border-blue-100 text-blue-600 hover:bg-blue-50'
                                  }`}>
                                    <SubIcon size={18} />
                                  </div>
                                  <span className={`text-[10px] whitespace-nowrap font-black px-2 py-0.5 rounded shadow-sm ${
                                    isSubActive ? 'bg-blue-700 text-white' : 'bg-white text-blue-500 border border-blue-50'
                                  }`}>
                                    {sub.label}
                                  </span>
                                </motion.button>
                              );
                            })}
                          </AnimatePresence>
                        </div>
                      );
                    })}
                  </div>
                  </div>
                </div>
                )}
              </section>
              )}

              {/* Search Section */}
              <section className="space-y-6">
                <div className="bg-blue-50 border border-blue-100 p-6 rounded-3xl flex items-start gap-4">
                  <div className="p-2 bg-blue-600 rounded-xl text-white">
                    <Info size={20} />
                  </div>
                  <div>
                    <h4 className="font-black text-blue-900 text-lg mb-1 tracking-tight">상담 팁 (Counseling Tip)</h4>
                    <p className="text-blue-700 text-sm font-medium leading-relaxed">
                      "임신 중에는 같은 증상이라도 <b>단일성분 제품</b>을 우선 고르고, 종합감기약처럼 여러 성분이 섞인 복합제는 피하는 쪽이 안전합니다. 우선 권장되는 단일 성분을 확인하세요."
                    </p>
                  </div>
                </div>

                <div className="relative group">
                  <Search className="absolute left-6 top-1/2 -translate-y-1/2 text-slate-400 group-focus-within:text-blue-500 transition-colors" size={24} />
                  <input
                    type="text"
                    placeholder="성분명 또는 제품명을 입력하여 검색..."
                    className="w-full pl-16 pr-6 py-6 bg-white border border-slate-200 rounded-[2.5rem] shadow-xl shadow-slate-200/40 focus:outline-none focus:ring-4 focus:ring-blue-500/10 focus:border-blue-500 transition-all text-xl font-medium"
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                  />
                </div>

                <div className="flex flex-wrap gap-2 items-center justify-center sm:justify-start">
                  {CATEGORIES.map((cat) => (
                    <button
                      key={cat}
                      onClick={() => setSelectedCategory(cat)}
                      className={`whitespace-nowrap px-6 py-3 rounded-full text-xs font-black uppercase tracking-wider transition-all duration-300 ${
                        selectedCategory === cat
                          ? 'bg-blue-600 text-white shadow-xl shadow-blue-500/30 -translate-y-0.5'
                          : 'bg-white text-slate-400 border border-slate-100 hover:border-blue-100 hover:text-blue-500 shadow-sm'
                      }`}
                    >
                      {cat}
                    </button>
                  ))}
                </div>
              </section>

              {/* List Section */}
              <section className="space-y-6">
                <div className="flex items-center gap-3 px-2">
                  <div className="h-0.5 flex-grow bg-slate-200 rounded-full" />
                  <span className="text-[10px] font-black text-slate-300 uppercase tracking-[0.2em]">{filteredMedications.length} Medications Found</span>
                  <div className="h-0.5 flex-grow bg-slate-200 rounded-full" />
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
                  {selectedCategory !== '전체' && CLINICAL_GUIDES[selectedCategory] && (
                    <motion.div 
                      initial={{ opacity: 0, x: -10 }}
                      animate={{ opacity: 1, x: 0 }}
                      className="md:col-span-2 lg:col-span-3 xl:col-span-4 bg-slate-900 rounded-3xl p-5 mb-2 relative overflow-hidden"
                    >
                      <div className="absolute top-0 right-0 p-4 opacity-10">
                        <Info size={80} />
                      </div>
                      <div className="flex gap-3">
                        <div className="w-1 h-auto bg-blue-500 rounded-full shrink-0" />
                        <div>
                          <p className="text-[10px] font-black text-blue-400 uppercase tracking-widest mb-1">Clinical Insight (MFDS 2025)</p>
                          <p className="text-[13px] text-slate-200 font-bold leading-relaxed pr-8">
                            {CLINICAL_GUIDES[selectedCategory]}
                          </p>
                        </div>
                      </div>
                    </motion.div>
                  )}
                  <AnimatePresence mode="popLayout">
                    {filteredMedications.map(med => <MedicationCard key={med.id} med={med} />)}
                  </AnimatePresence>
                </div>

                {filteredMedications.length === 0 && (
                  <motion.div 
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    className="py-32 text-center"
                  >
                    <div className="w-20 h-20 bg-slate-100 rounded-full flex items-center justify-center mx-auto mb-6">
                      <Search className="text-slate-300" size={32} />
                    </div>
                    <p className="text-xl font-black text-slate-800 tracking-tight">검색 결과가 없습니다.</p>
                    <p className="text-slate-400 font-medium mt-1">다른 키워드나 메뉴를 이용해 보세요.</p>
                    <button 
                      onClick={() => setSelectedCategory('전체')}
                      className="mt-6 px-6 py-2 bg-slate-900 text-white rounded-full text-xs font-bold uppercase tracking-widest"
                    >
                      카테고리 초기화
                    </button>
                  </motion.div>
                )}
              </section>

            </motion.div>
          )}
        </AnimatePresence>

        {mode !== 'landing' && (
          <footer className="mt-32 border-t border-slate-200 pt-16 flex flex-col items-center gap-8">
            <div className="flex items-center gap-3">
              <div className="p-2 bg-slate-900 rounded-xl">
                <Pill className="text-white w-6 h-6" />
              </div>
              <span className="text-2xl font-black tracking-tighter text-slate-900">PharmSafe</span>
            </div>
            <div className="max-w-md text-center text-xs text-slate-400 font-bold leading-relaxed uppercase tracking-[0.1em]">
              © 2026 PharmSafe Guide for Pharmacists. <br />
              Professional reference aid only. Not a substitute for clinical judgment or official drug information sources.
            </div>
          </footer>
        )}
      </main>
    </div>
  );
}
