import { Baby, Menu, Network } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { SYMPTOM_NODES, SUB_NODES } from './symptom-nodes';

interface Props {
  selectedCategory: string;
  expandedParent: string | null;
  viewMode: 'map' | 'list';
  setSelectedCategory: (category: string) => void;
  setExpandedParent: (parent: string | null) => void;
  setViewMode: (mode: 'map' | 'list') => void;
}

export function SymptomMap({ selectedCategory, expandedParent, viewMode, setSelectedCategory, setExpandedParent, setViewMode }: Props) {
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
  );
}
