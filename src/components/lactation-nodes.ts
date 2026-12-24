import { Apple, ArrowDownCircle, Bandage, BicepsFlexed, Brain, Bug, Car, CircleDot, Citrus, Droplets, Eye, Flame, Flower2, Footprints, Gem, Leaf, Microscope, Milk, Moon, Nut, Pill, Smile, SprayCan, Sun, Thermometer, ThermometerSnowflake, Toilet, UserRound, Wind, Wine, Worm } from 'lucide-react';
import { CustomIcons } from './CustomIcons';
import type { MapNode, MapSubNode } from './symptom-nodes';

const RADIUS = 180;

/** 수유부 지도의 분류. id 는 lactation.ts 의 category 와 같아야 한다. 맨 위부터 시계 방향으로 놓인다. */
export const LACTATION_NODES: MapNode[] = [
  { id: '해열·진통', icon: Thermometer },
  { id: '감기', icon: ThermometerSnowflake },
  { id: '알레르기·비염', icon: CustomIcons.Allergy },
  { id: '속쓰림·소화불량', icon: Flame },
  { id: '변비·설사', icon: ArrowDownCircle },
  { id: '유선염·독감·포진', icon: Bug },
  { id: '피임·유즙 분비', icon: Milk },
  { id: '질염·무좀', icon: Microscope },
  { id: '피부', icon: CustomIcons.Skin },
  { id: '비타민·영양', icon: Apple },
  { id: '멀미·수면', icon: Moon },
  { id: '술·담배', icon: Wine },
].map(({ id, icon }, i, all) => {
  const angle = -Math.PI / 2 + (i * 2 * Math.PI) / all.length;
  return { id, label: id, icon, x: Math.round(RADIUS * Math.cos(angle)), y: Math.round(RADIUS * Math.sin(angle)) };
});

/** 용도가 다른 약이 섞인 분류만 나눈다. id 는 lactation.ts 의 subCategory 와 같아야 한다. */
export const LACTATION_SUB_NODES: Record<string, MapSubNode[]> = {
  '해열·진통': [
    { id: '진통제', label: '진통제', icon: Pill },
    { id: '편두통', label: '편두통', icon: Brain },
    { id: '파스·근육통', label: '파스·근육통', icon: BicepsFlexed },
  ],
  '감기': [
    { id: '콧물·재채기', label: '콧물·재채기', icon: Droplets },
    { id: '코막힘', label: '코막힘', icon: Wind },
    { id: '기침·가래', label: '기침·가래', icon: CustomIcons.Lungs },
  ],
  '알레르기·비염': [
    { id: '경구제', label: '경구제', icon: Pill },
    { id: '비강 분무제', label: '비강 분무제', icon: SprayCan },
    { id: '안약', label: '안약', icon: Eye },
  ],
  '속쓰림·소화불량': [
    { id: '속쓰림', label: '속쓰림', icon: Flame },
    { id: '소화불량·구역', label: '소화불량·구역', icon: CustomIcons.Stomach },
  ],
  '변비·설사': [
    { id: '변비', label: '변비', icon: ArrowDownCircle },
    { id: '설사', label: '설사', icon: Droplets },
    { id: '치질', label: '치질', icon: Toilet },
    { id: '구충', label: '구충', icon: Worm },
  ],
  '유선염·독감·포진': [
    { id: '유선염', label: '유선염', icon: Bug },
    { id: '독감', label: '독감', icon: ThermometerSnowflake },
    { id: '포진', label: '포진', icon: CustomIcons.Skin },
  ],
  '피임·유즙 분비': [
    { id: '피임', label: '피임', icon: Pill },
    { id: '유즙 분비 조절', label: '유즙 분비 조절', icon: Milk },
  ],
  '질염·무좀': [
    { id: '질염', label: '질염', icon: Flower2 },
    { id: '무좀', label: '무좀', icon: Footprints },
  ],
  '피부': [
    { id: '상처·습진', label: '상처·습진', icon: Bandage },
    { id: '여드름', label: '여드름', icon: CircleDot },
    { id: '기미', label: '기미', icon: Sun },
    { id: '입병', label: '입병', icon: Smile },
    { id: '탈모', label: '탈모', icon: UserRound },
  ],
  '비타민·영양': [
    { id: '비타민', label: '비타민', icon: Citrus },
    { id: '미네랄', label: '미네랄', icon: Gem },
    { id: '생약', label: '생약', icon: Leaf },
    { id: '기타 영양', label: '기타 영양', icon: Nut },
  ],
  '멀미·수면': [
    { id: '멀미', label: '멀미', icon: Car },
    { id: '수면', label: '수면', icon: Moon },
  ],
};
