import { Bone, Brain, Moon, Toilet } from 'lucide-react';
import { SENIOR_CLASSES } from '../data/senior-drugs';
import { CustomIcons } from './CustomIcons';
import type { MapNode, NodeIcon } from './symptom-nodes';

const RADIUS = 180;

/** 노인 지도의 분류는 약 계열이다. 계열을 더하면 여기 아이콘도 더해야 한다. 맨 위부터 시계 방향으로 놓인다. */
const CLASS_ICONS: Record<keyof typeof SENIOR_CLASSES, NodeIcon> = {
  antihistamine: CustomIcons.Allergy,
  nsaid: Bone,
  benzodiazepine: Brain,
  hypnotic: Moon,
  antispasmodic: CustomIcons.Stomach,
  bladder: Toilet,
};

export const SENIOR_NODES: MapNode[] = (Object.keys(CLASS_ICONS) as (keyof typeof SENIOR_CLASSES)[]).map((classId, i, all) => {
  const angle = -Math.PI / 2 + (i * 2 * Math.PI) / all.length;
  const { name } = SENIOR_CLASSES[classId];
  return { id: name, label: name, icon: CLASS_ICONS[classId], x: Math.round(RADIUS * Math.cos(angle)), y: Math.round(RADIUS * Math.sin(angle)) };
});
