import { forwardRef } from 'react';
import { Info, Pill } from 'lucide-react';
import { motion } from 'motion/react';
import type { Medication } from '../data/medications';
import { SafetyBadge } from './SafetyBadge';

// Forward the DOM ref for AnimatePresence popLayout.
export const MedicationCard = forwardRef<HTMLDivElement, { med: Medication }>(function MedicationCard({ med }, ref) {
  const safety = med.pregnancySafety;
  const note = med.pregnancyNote;
  return (
<motion.div
                          ref={ref}
                          layout
                          initial={{ opacity: 0, scale: 0.98, y: 10 }}
                          animate={{ opacity: 1, scale: 1, y: 0 }}
                          exit={{ opacity: 0, scale: 0.95 }}
                          className="bg-white rounded-[2rem] border border-slate-100 shadow-lg shadow-slate-200/20 overflow-hidden hover:shadow-xl hover:shadow-blue-500/5 transition-all group"
                        >
                          <div className="p-5 sm:p-6">
                            <div className="flex flex-col gap-4">
                              <div className="flex items-center justify-between gap-4">
                                <div className="flex items-center gap-1.5 flex-wrap">
                                  <span className="text-[9px] font-black uppercase tracking-[0.1em] text-blue-600 bg-blue-50 px-2 py-1 rounded-lg border border-blue-100 shadow-sm">
                                    {med.category}
                                  </span>
                                  {med.indication && (
                                    <span className="text-[9px] font-black tracking-[0.05em] text-slate-500 bg-slate-50 px-2 py-1 rounded-lg border border-slate-200">
                                      {med.indication}
                                    </span>
                                  )}
                                  {med.formulation && (
                                    <span className="text-[9px] font-black tracking-[0.05em] text-slate-500 bg-slate-50 px-2 py-1 rounded-lg border border-slate-200">
                                      {med.formulation}
                                    </span>
                                  )}
                                </div>
                                <SafetyBadge safety={safety} />
                              </div>
                              
                              <div>
                                {(() => {
                                  const match = med.name.match(/^([^(]+)(?:\s*\(([^)]+)\))?$/);
                                  const koName = match ? match[1].trim() : med.name;
                                  const subName = match ? match[2] : null;
                                  const isEnglish = subName && /^[A-Za-z0-9\s\-+/.]+$/.test(subName);

                                  return (
                                    <>
                                      <h4 className="text-lg font-black text-slate-900 group-hover:text-blue-600 transition-colors tracking-tight leading-tight">
                                        {koName}
                                      </h4>
                                      {subName && isEnglish ? (
                                        <p className="text-[11px] font-black text-slate-400 uppercase tracking-wider mb-2 mt-0.5">
                                          {subName}
                                        </p>
                                      ) : subName ? (
                                        <p className="text-[12px] font-bold text-slate-500 mb-2 mt-0.5">
                                          ({subName})
                                        </p>
                                      ) : <div className="mb-2" />}
                                    </>
                                  );
                                })()}
                                {med.brands && (
                                  <div className="flex items-center gap-2">
                                    <div className="p-1 bg-slate-50 rounded-md">
                                      <Pill size={10} className="text-slate-400" />
                                    </div>
                                    <p className="text-[11px] text-slate-400 font-bold tracking-tight">
                                      대표: <span className="text-slate-600">{med.brands}</span>
                                    </p>
                                  </div>
                                )}
                              </div>

                              <div className="relative bg-slate-50/80 rounded-2xl p-4 border border-slate-100 flex gap-3 overflow-hidden">
                                <div className="absolute top-0 left-0 w-1 h-full bg-blue-400/20" />
                                <Info className="w-4 h-4 text-blue-500 shrink-0 mt-0.5" />
                                <p className="text-[13px] font-bold text-slate-600 leading-relaxed italic pr-1">
                                  "{note}"
                                </p>
                              </div>

                              {med.source ? (
                                <p className="text-[10px] text-slate-400 font-bold tracking-tight">
                                  출처: {med.source.document}
                                  {med.source.page ? ` p.${med.source.page}` : ''}
                                  {med.source.part ? ` · ${med.source.part}` : ''}
                                </p>
                              ) : (
                                <p className="text-[10px] text-amber-600 font-bold tracking-tight">
                                  ⚠️ 원문 출처 미확인 — 별도 확인 후 사용하십시오
                                </p>
                              )}
                            </div>
                          </div>
                        </motion.div>
  );
});
