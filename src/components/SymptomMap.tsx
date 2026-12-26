import { Baby, Menu, Network } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { SYMPTOM_NODES, SUB_NODES, type MapNode, type MapSubNode, type NodeIcon } from './symptom-nodes';

/** 지도의 강조색. 랜딩 화면의 임부(파랑)·수유부(분홍)·노인(초록) 아이콘 색과 맞춘다. */
const MAP_TONE = {
  blue: {
    circle: 'bg-blue-600 shadow-blue-500/40', ping: 'border-blue-400/50', ring: 'border-blue-200/30', badge: 'text-blue-600 border-blue-100', line: 'from-blue-200',
    node: 'bg-blue-600 border-blue-400', nodeIdle: 'hover:border-blue-200', nodeLabel: 'bg-blue-900',
    sub: 'bg-blue-500 border-blue-300', subIdle: 'border-blue-100 text-blue-600 hover:bg-blue-50', subLabel: 'bg-blue-700', subLabelIdle: 'text-blue-500 border-blue-50',
    row: 'bg-blue-50 border-blue-200', rowIdle: 'hover:border-blue-100', rowIcon: 'bg-blue-500', subRow: 'bg-blue-100/50 text-blue-700', subRowIcon: 'text-blue-500',
  },
  pink: {
    circle: 'bg-pink-600 shadow-pink-500/40', ping: 'border-pink-400/50', ring: 'border-pink-200/30', badge: 'text-pink-600 border-pink-100', line: 'from-pink-200',
    node: 'bg-pink-600 border-pink-400', nodeIdle: 'hover:border-pink-200', nodeLabel: 'bg-pink-900',
    sub: 'bg-pink-500 border-pink-300', subIdle: 'border-pink-100 text-pink-600 hover:bg-pink-50', subLabel: 'bg-pink-700', subLabelIdle: 'text-pink-500 border-pink-50',
    row: 'bg-pink-50 border-pink-200', rowIdle: 'hover:border-pink-100', rowIcon: 'bg-pink-500', subRow: 'bg-pink-100/50 text-pink-700', subRowIcon: 'text-pink-500',
  },
  green: {
    circle: 'bg-emerald-700 shadow-emerald-500/40', ping: 'border-emerald-400/50', ring: 'border-emerald-200/30', badge: 'text-emerald-700 border-emerald-100', line: 'from-emerald-200',
    node: 'bg-emerald-700 border-emerald-400', nodeIdle: 'hover:border-emerald-200', nodeLabel: 'bg-emerald-900',
    sub: 'bg-emerald-600 border-emerald-300', subIdle: 'border-emerald-100 text-emerald-700 hover:bg-emerald-50', subLabel: 'bg-emerald-800', subLabelIdle: 'text-emerald-600 border-emerald-50',
    row: 'bg-emerald-50 border-emerald-200', rowIdle: 'hover:border-emerald-100', rowIcon: 'bg-emerald-500', subRow: 'bg-emerald-100/50 text-emerald-700', subRowIcon: 'text-emerald-600',
  },
};

/** 하위 분류가 놓이는 바깥 원의 반지름과, 이웃한 하위 분류 사이의 각도. */
const FAN_RADIUS = 295;
const FAN_STEP = (20 * Math.PI) / 180;

/** 부모 방향을 축으로 하위 분류를 좌우 대칭·같은 간격으로 편다. 왼쪽→오른쪽(옆면은 위→아래) 순서로 읽히게 놓는다. */
function fanPosition(parent: MapNode, index: number, count: number) {
  const isReversed = parent.y > 0 || (parent.y === 0 && parent.x < 0);
  const offset = (index - (count - 1) / 2) * FAN_STEP * (isReversed ? -1 : 1);
  const angle = Math.atan2(parent.y, parent.x) + offset;
  return { x: FAN_RADIUS * Math.cos(angle), y: FAN_RADIUS * Math.sin(angle) };
}

/** 펼친 하위 분류까지 합친 지도 전체의 한가운데. 이 점이 영역 중앙에 오게 지도를 옮긴다. */
function mapCenter(points: readonly { x: number; y: number }[]) {
  const xs = points.map((point) => point.x);
  const ys = points.map((point) => point.y);
  return { x: (Math.min(...xs) + Math.max(...xs)) / 2, y: (Math.min(...ys) + Math.max(...ys)) / 2 };
}

interface Props {
  /** 원형으로 배치할 분류. 기본값은 임부 지도. */
  nodes?: readonly MapNode[];
  subNodes?: Readonly<Record<string, readonly MapSubNode[]>>;
  title?: string;
  centerIcon?: NodeIcon;
  tone?: keyof typeof MAP_TONE;
  selectedCategory: string;
  expandedParent: string | null;
  viewMode: 'map' | 'list';
  setSelectedCategory: (category: string) => void;
  setExpandedParent: (parent: string | null) => void;
  setViewMode: (mode: 'map' | 'list') => void;
}

export function SymptomMap({ nodes = SYMPTOM_NODES, subNodes = SUB_NODES, title = 'Pregnancy Map', centerIcon: CenterIcon = Baby, tone = 'blue', selectedCategory, expandedParent, viewMode, setSelectedCategory, setExpandedParent, setViewMode }: Props) {
  const color = MAP_TONE[tone];
  const expandedNode = nodes.find((node) => node.id === expandedParent && subNodes[node.id]);
  const fan = expandedNode ? subNodes[expandedNode.id].map((_, index, subs) => fanPosition(expandedNode, index, subs.length)) : [];
  const center = expandedNode ? mapCenter([...nodes, ...fan]) : { x: 0, y: 0 };

  function selectParent(id: string) {
    const hasSubs = Boolean(subNodes[id]);
    setExpandedParent(hasSubs && expandedParent !== id ? id : null);
    setSelectedCategory(id);
  }

  return (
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

                  {/* 분류가 많은 목록만 높이를 고정하고 안에서 넘긴다. */}
                  {viewMode === 'list' ? (
                    <div className={`bg-white rounded-3xl p-6 border border-slate-100 shadow-sm mb-10 ${nodes.length > 8 ? 'h-[500px] sm:h-[650px] overflow-y-auto custom-scrollbar' : ''}`}>
                      <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
                        {nodes.map((node) => {
                          const Icon = node.icon;
                          const hasSubs = subNodes[node.id];
                          const isActive = expandedParent === node.id;
                          // 하위 분류가 없는 항목은 펼칠 것이 없으므로 고른 상태를 강조한다.
                          const isHighlighted = isActive || (!hasSubs && selectedCategory === node.id);
                          return (
                            <div key={node.id} className="flex flex-col">
                              <button
                                onClick={() => selectParent(node.id)}
                                className={`flex items-center gap-3 p-4 rounded-2xl border transition-all ${
                                  isHighlighted
                                    ? `${color.row} shadow-sm`
                                    : `bg-white border-slate-100 hover:bg-slate-50 ${color.rowIdle}`
                                }`}
                              >
                                <div className={`p-2 rounded-xl ${isHighlighted ? `${color.rowIcon} text-white` : 'bg-slate-100 text-slate-600'}`}>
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
                                            selectedCategory === sub.id ? `${color.subRow} font-bold` : 'text-slate-600 hover:bg-slate-100'
                                          }`}
                                        >
                                          <SubIcon size={14} className={selectedCategory === sub.id ? color.subRowIcon : 'text-slate-400'} />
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
                      <div className="absolute inset-0 flex items-center justify-center scale-[0.54] min-[380px]:scale-[0.6] sm:scale-100 lg:scale-[1.2] transition-transform origin-center">
                        <motion.div
                          initial={false}
                          animate={{ x: -center.x, y: -center.y }}
                          className="absolute inset-0 flex items-center justify-center"
                        >
                        {/* Central Figure */}
                        <div className={`relative z-10 w-32 h-32 rounded-full flex flex-col items-center justify-center shadow-2xl border-8 border-white cursor-pointer group ${color.circle}`} title="메인으로 (초기화)">
                          {/* Ripple Animation */}
                          <div className={`absolute inset-0 rounded-full border-4 animate-ping ${color.ping}`} />
                          <div className={`absolute inset-[-1rem] rounded-full border-2 animate-pulse ${color.ring}`} />
                          
                          <CenterIcon size={48} className="text-white relative z-20 mb-1 leading-none" />
                          
                          {/* Tooltip Badge */}
                          <div className={`absolute -bottom-8 whitespace-nowrap text-[10px] font-black bg-white/95 backdrop-blur px-3 py-1.5 rounded-full shadow-md border flex flex-col items-center transition-all group-hover:-translate-y-1 ${color.badge}`}>
                            <span>{title}</span>
                            <span className="text-[9px] font-medium text-slate-500 mt-0.5">중앙을 눌러 초기화해 보세요</span>
                          </div>
                        </div>

                        {/* Nodes & Edges */}
                        <div className="absolute inset-0 flex items-center justify-center">
                          {nodes.map((node) => {
                            const isActive = selectedCategory === node.id || expandedParent === node.id;
                      const isDimmed = expandedParent && expandedParent !== node.id;
                      const Icon = node.icon;
                      const hasSubs = subNodes[node.id];
                      
                      return (
                        <div key={node.id} className="absolute flex items-center justify-center">
                          {/* Connection Line */}
                          <motion.div 
                            initial={{ scaleX: 0 }}
                            animate={{ scaleX: 1 }}
                            className={`absolute left-1/2 origin-left h-0.5 bg-gradient-to-r ${color.line} to-transparent z-0`}
                            style={{ 
                              width: Math.sqrt(node.x**2 + node.y**2),
                              rotate: `${Math.atan2(node.y, node.x)}rad`,
                              opacity: isActive ? 1 : (isDimmed ? 0.05 : 0.3)
                            }}
                          />
                          
                          {/* Parent Node */}
                          <motion.button
                            onClick={(e) => {
                              e.stopPropagation();
                              selectParent(node.id);
                            }}
                            initial={{ opacity: 0 }}
                            animate={{ 
                              opacity: isDimmed ? 0.2 : 1,
                              x: node.x,
                              y: node.y,
                              scale: isActive ? 1.2 : 1
                            }}
                            whileHover={{ scale: 1.15 }}
                            style={{ zIndex: isActive ? 25 : 20 }}
                            className={`relative flex flex-col items-center gap-1 transition-all`}
                          >
                            <div className={`p-4 rounded-3xl shadow-lg border-2 transition-all ${
                              isActive 
                                ? `${color.node} text-white scale-110`
                                : `bg-white border-slate-100 text-slate-600 ${color.nodeIdle}`
                            }`}>
                              <Icon size={24} />
                            </div>
                            <span className={`text-[13px] sm:text-[11px] font-bold whitespace-nowrap px-1.5 py-0.5 sm:px-2 sm:py-1 rounded-lg ${
                              isActive ? `${color.nodeLabel} text-white` : 'bg-slate-100 text-slate-500'
                            }`}>
                              {node.label}
                            </span>
                          </motion.button>

                          {/* Sub Nodes */}
                          <AnimatePresence>
                            {expandedParent === node.id && hasSubs && hasSubs.map((sub, index) => {
                              const position = fan[index];
                              const isSubActive = selectedCategory === sub.id;
                              const SubIcon = sub.icon;
                              return (
                                <motion.button
                                  key={sub.id}
                                  initial={{ opacity: 0, scale: 0, x: node.x, y: node.y }}
                                  animate={{ 
                                    opacity: 1, 
                                    scale: 1, 
                                    x: position.x, 
                                    y: position.y 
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
                                      ? `${color.sub} text-white`
                                      : `bg-white ${color.subIdle}`
                                  }`}>
                                    <SubIcon size={18} />
                                  </div>
                                  <span className={`text-[13px] sm:text-[10px] whitespace-nowrap font-black px-2 py-0.5 rounded shadow-sm ${
                                    isSubActive ? `${color.subLabel} text-white` : `bg-white border ${color.subLabelIdle}`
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
                        </motion.div>
                  </div>
                </div>
                )}
              </section>
  );
}
