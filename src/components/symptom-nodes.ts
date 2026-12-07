import { AlertTriangle, Pill, Baby, Heart, Thermometer, Wind, Droplets, Activity, Zap, Brain, Shield, Flame, Utensils, ArrowDownCircle, Sparkles, SearchCode, Syringe, Dna, Bug, BugOff, Cross, Microscope, Eye, GlassWater, ThermometerSnowflake, Frown, Bone, Bandage, TestTube } from 'lucide-react';
import type { ComponentType, SVGProps } from 'react';
import { CustomIcons } from './CustomIcons';

export const SYMPTOM_NODES = [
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

export const SUB_NODES: Record<string, { id: string; label: string; icon: ComponentType<SVGProps<SVGSVGElement> & { size?: number | string }>; dx: number; dy: number }[]> = {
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
