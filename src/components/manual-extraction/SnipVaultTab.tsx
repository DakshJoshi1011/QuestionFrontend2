import React, { useState, useEffect } from 'react';
import { Database, FolderOpen, Calendar, ArrowLeft, RefreshCw } from 'lucide-react';
import { getManualExtractionRecords, updateManualExtractionRecord, deleteManualExtractionRecord } from '../../services/api';
import { toast } from 'sonner';
import { EditSnipQuestionModal } from './EditSnipQuestionModal';

interface SnipVaultTabProps {
  onBack: () => void;
}

export const SnipVaultTab: React.FC<SnipVaultTabProps> = ({ onBack }) => {
  const [records, setRecords] = useState<any[]>([]);
  const [total, setTotal] = useState<number>(0);
  const [loading, setLoading] = useState<boolean>(true);
  const [offset, setOffset] = useState<number>(0);
  const limit = 50;

  const [editingRecord, setEditingRecord] = useState<any | null>(null);
  const [isEditModalOpen, setIsEditModalOpen] = useState<boolean>(false);
  const [savingEdit, setSavingEdit] = useState<boolean>(false);

  const handleStartEdit = (record: any) => {
    setEditingRecord(record);
    setIsEditModalOpen(true);
  };

  const handleSaveEdit = async (updatedRecord: any) => {
    setSavingEdit(true);
    const toastId = toast.loading("Saving changes to local database...");
    try {
      const res = await updateManualExtractionRecord(updatedRecord.id, updatedRecord);
      if (!res.ok) {
        throw new Error("Failed to save changes.");
      }
      toast.success("Changes saved successfully!", { id: toastId });
      
      // Update local state directly
      setRecords(prev => prev.map(rec => rec.id === updatedRecord.id ? updatedRecord : rec));
      
      setIsEditModalOpen(false);
      setEditingRecord(null);
    } catch (err: any) {
      console.error(err);
      toast.error(err.message || "Failed to update record.", { id: toastId });
    } finally {
      setSavingEdit(false);
    }
  };

  const handleDeleteRecord = async (recordId: string | number) => {
    const confirmed = window.confirm("Are you sure you want to delete this captured snippet question from the local database?");
    if (!confirmed) return;

    const toastId = toast.loading("Deleting record from database...");
    try {
      const res = await deleteManualExtractionRecord(recordId);
      if (!res.ok) {
        throw new Error("Failed to delete record.");
      }
      toast.success("Record deleted successfully!", { id: toastId });
      
      // Update local state directly
      setRecords(prev => prev.filter(rec => rec.id !== recordId));
      setTotal(prev => Math.max(0, prev - 1));
    } catch (err: any) {
      console.error(err);
      toast.error(err.message || "Failed to delete record.", { id: toastId });
    }
  };

  const fetchRecords = async (currentOffset: number, append: boolean) => {
    setLoading(true);
    try {
      const res = await getManualExtractionRecords(limit, currentOffset);
      if (!res.ok) throw new Error("Failed to load records from database.");
      const data = await res.json();
      
      if (append) {
        setRecords(prev => [...prev, ...data.records]);
      } else {
        setRecords(data.records);
      }
      setTotal(data.total);
    } catch (err: any) {
      console.error(err);
      toast.error(err.message || "Failed to load Snip Vault records.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchRecords(0, false);
  }, []);

  const handleLoadMore = () => {
    const nextOffset = offset + limit;
    setOffset(nextOffset);
    fetchRecords(nextOffset, true);
  };

  const handleRefresh = () => {
    setOffset(0);
    fetchRecords(0, false);
  };

  const formatTimestamp = (isoString: string | null) => {
    if (!isoString) return 'N/A';
    const date = new Date(isoString);
    if (isNaN(date.getTime())) return 'N/A';
    return date.toLocaleString('en-US', {
      month: 'short',
      day: 'numeric',
      year: 'numeric',
      hour: 'numeric',
      minute: '2-digit',
      hour12: true
    });
  };

  const hasMore = records.length < total;

  return (
    <div className="animate-in fade-in duration-200 flex flex-col gap-6 select-none">
      {/* Back navigation */}
      <div className="flex items-center justify-between">
        <button
          onClick={onBack}
          className="px-4 py-2 bg-white border border-slate-200 text-slate-700 font-semibold hover:bg-slate-50 active:scale-[0.98] rounded-lg shadow-sm transition-all flex items-center gap-2 text-sm cursor-pointer"
        >
          <ArrowLeft className="w-4 h-4" />
          Back to Snipping Wizard
        </button>
        <button
          onClick={handleRefresh}
          disabled={loading}
          className="p-2 bg-white border border-slate-200 hover:bg-slate-50 text-slate-600 rounded-lg shadow-sm transition-all disabled:opacity-50 cursor-pointer"
          title="Refresh Vault"
        >
          <RefreshCw className={`w-4 h-4 ${loading ? 'animate-spin' : ''}`} />
        </button>
      </div>

      {/* Header */}
      <div className="bg-white rounded-2xl shadow-[0_8px_30px_rgb(0,0,0,0.04)] border border-slate-100/80 p-6 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h3 className="text-lg font-bold text-slate-900 flex items-center gap-2">
            <Database className="w-5 h-5 text-[#0ea5e9]" />
            Snip Vault (hawc_manual_extraction)
          </h3>
          <p className="text-sm text-slate-500 mt-1">
            Browse captured questions and answers stored locally.
          </p>
        </div>
        <div className="text-sm font-semibold text-slate-500 bg-slate-50 border border-slate-200 px-3 py-1.5 rounded-full shrink-0">
          🎯 {total} Captured Records
        </div>
      </div>

      {/* Records Listing */}
      {records.length === 0 && !loading ? (
        <div className="bg-white rounded-2xl shadow-[0_8px_30px_rgb(0,0,0,0.04)] border border-slate-100/80 p-12 text-center">
          <FolderOpen className="w-12 h-12 text-slate-300 mx-auto mb-4" />
          <h4 className="text-slate-700 font-medium text-lg mb-1">No Snippets Found</h4>
          <p className="text-slate-500 text-sm">Save questions via the Manual Extraction wizard to populate this local vault.</p>
        </div>
      ) : (
        <div className="space-y-6">
          <div className="grid grid-cols-1 gap-6">
            {records.map((item, index) => {
              let typeBadgeColor = "bg-slate-100 text-slate-700 border-slate-200";
              if (item.question_type === 'MCQ (SC)' || item.question_type === 'MCQ') typeBadgeColor = "bg-sky-50 text-sky-700 border-sky-200";
              else if (item.question_type === 'MCQ (Multi-Correct)') typeBadgeColor = "bg-teal-50 text-teal-700 border-teal-200";
              else if (item.question_type === 'True/False') typeBadgeColor = "bg-purple-50 text-purple-700 border-purple-200";
              else if (item.question_type === 'Fill in the Blank') typeBadgeColor = "bg-indigo-50 text-indigo-700 border-indigo-200";
              else if (item.question_type === 'Numerical/Integer' || item.question_type === 'Numerical') typeBadgeColor = "bg-amber-50 text-amber-700 border-amber-200";
              else if (item.question_type === 'Assertion & Reason') typeBadgeColor = "bg-rose-50 text-rose-700 border-rose-200";
              else if (item.question_type === 'Subjective') typeBadgeColor = "bg-pink-50 text-pink-700 border-pink-200";
              else if (item.question_type === 'Match the Following') typeBadgeColor = "bg-orange-50 text-orange-700 border-orange-200";

              return (
                <div key={item.id} className="bg-white border border-slate-200 rounded-2xl p-6 shadow-[0_8px_30px_rgb(0,0,0,0.02)] hover:shadow-md transition-all duration-200 flex flex-col gap-4">
                  {/* Top line with type badge and date */}
                  <div className="flex justify-between items-center border-b border-slate-100 pb-3">
                    <div className="flex items-center gap-2">
                      <span className="text-xs font-bold text-slate-400">Q{total - index}</span>
                      <span className={`text-[10px] font-bold px-2 py-0.5 rounded-full border uppercase tracking-wider ${typeBadgeColor}`}>
                        {item.question_type}
                      </span>
                    </div>
                    <span className="text-xs text-slate-500 font-semibold flex items-center gap-1.5">
                      <Calendar className="w-3.5 h-3.5 text-slate-400" />
                      {formatTimestamp(item.created_at)}
                    </span>
                  </div>

                  {/* Question body (typed text and/or image) */}
                  {(item.question_text_typed || item.question_image) && (
                    <div className="flex flex-col gap-2.5 p-3 border border-slate-100 rounded-xl bg-slate-50/50">
                      {item.question_text_typed && (
                        <p className="text-sm font-semibold text-slate-800 whitespace-pre-wrap leading-relaxed">{item.question_text_typed}</p>
                      )}
                      {item.question_image && (
                        <div className="flex justify-start">
                          <img src={item.question_image} className="max-h-[160px] object-contain rounded" alt="Question text crop" />
                        </div>
                      )}
                    </div>
                  )}

                  {/* Type-Specific Content */}

                  {/* MCQ option grid */}
                  {(item.question_type === 'MCQ (SC)' || item.question_type === 'MCQ (Multi-Correct)' || item.question_type === 'MCQ') && (
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4 border border-slate-100 rounded-xl p-3 bg-slate-50/30">
                      {([
                        { k: 'option_a_image', textKey: 'option_a_text', label: 'A', key: 'optionA' },
                        { k: 'option_b_image', textKey: 'option_b_text', label: 'B', key: 'optionB' },
                        { k: 'option_c_image', textKey: 'option_c_text', label: 'C', key: 'optionC' },
                        { k: 'option_d_image', textKey: 'option_d_text', label: 'D', key: 'optionD' }
                      ] as const).map((opt) => {
                        const img = item[opt.k];
                        const txt = item[opt.textKey];
                        
                        let isCorrect = false;
                        if (item.question_type === 'MCQ (SC)' || item.question_type === 'MCQ') {
                          isCorrect = item.correct_option === opt.key;
                        } else {
                          isCorrect = Array.isArray(item.correct_options_multi) && item.correct_options_multi.includes(opt.label);
                        }

                        if (!img && !txt) return null;
                        return (
                          <div
                            key={opt.key}
                            className={`p-3 rounded-lg border bg-white flex flex-col gap-2 transition-all hover:shadow-sm ${
                              isCorrect
                                ? 'border-2 border-emerald-500 bg-emerald-50/20 shadow-sm shadow-emerald-50'
                                : 'border-slate-200'
                            }`}
                          >
                            <div className="flex justify-between items-center">
                              <span className={`text-xs font-bold ${isCorrect ? 'text-emerald-700' : 'text-slate-500'}`}>Option {opt.label}</span>
                              {isCorrect && (
                                <span className="text-[9px] font-bold px-1.5 py-0.5 rounded bg-emerald-100 text-emerald-700 border border-emerald-200 uppercase tracking-wider">Correct</span>
                              )}
                            </div>
                            {txt && <p className="text-xs text-slate-700 font-medium">{txt}</p>}
                            {img && (
                              <div className="flex justify-center p-1">
                                <img src={img} className="max-h-[80px] object-contain rounded" alt={`Option ${opt.label}`} />
                              </div>
                            )}
                          </div>
                        );
                      })}
                    </div>
                  )}

                  {/* True/False highlighted answer */}
                  {item.question_type === 'True/False' && (
                    <div className="flex items-center gap-3 bg-slate-50/50 p-3 rounded-xl border border-slate-100">
                      <span className="text-xs font-bold text-slate-500 uppercase tracking-wider">Answer:</span>
                      <span className={`px-4 py-1.5 rounded-full text-xs font-bold border shadow-sm ${
                        item.true_false_answer === 'TRUE'
                          ? 'bg-emerald-50 text-emerald-700 border-emerald-200 shadow-emerald-50'
                          : 'bg-rose-50 text-rose-700 border-rose-200 shadow-rose-50'
                      }`}>
                        {item.true_false_answer}
                      </span>
                    </div>
                  )}

                  {/* FIB / Numerical/Integer / Subjective dual Answer & Explanation */}
                  {(item.question_type === 'Fill in the Blank' || item.question_type === 'Numerical' || item.question_type === 'Numerical/Integer' || item.question_type === 'Subjective') && (
                    <div className="space-y-4">
                      {(item.answer_text || item.answer_image) && (
                        <div className="bg-slate-50/50 p-3 rounded-xl border border-slate-100 space-y-2">
                          <span className="text-xs font-bold text-slate-500 uppercase tracking-wider block">Answer</span>
                          {item.answer_text && (
                            <p className="text-sm font-semibold text-slate-800 bg-white border border-slate-200 rounded-lg p-2.5 whitespace-pre-wrap">
                              {item.answer_text}
                            </p>
                          )}
                          {item.answer_image && (
                            <div className="bg-white p-2 rounded-lg border border-slate-200 flex justify-center">
                              <img src={item.answer_image} className="max-h-[100px] object-contain rounded" alt="Answer crop" />
                            </div>
                          )}
                        </div>
                      )}

                      {(item.question_type === 'Numerical' || item.question_type === 'Numerical/Integer') && (item.explanation_text || item.explanation_image) && (
                        <div className="bg-slate-50/50 p-3 rounded-xl border border-slate-100 space-y-2">
                          <span className="text-xs font-bold text-slate-500 uppercase tracking-wider block">Explanation</span>
                          {item.explanation_text && (
                            <p className="text-xs text-slate-600 bg-white border border-slate-200 rounded-lg p-3 leading-relaxed whitespace-pre-wrap">
                              {item.explanation_text}
                            </p>
                          )}
                          {item.explanation_image && (
                            <div className="bg-white p-2 rounded-lg border border-slate-200 flex justify-center">
                              <img src={item.explanation_image} className="max-h-[100px] object-contain rounded" alt="Explanation crop" />
                            </div>
                          )}
                        </div>
                      )}
                    </div>
                  )}

                  {/* Assertion & Reason grids & choices */}
                  {item.question_type === 'Assertion & Reason' && (
                    <div className="space-y-4">
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        {(item.assertion_text || item.assertion_image) && (
                          <div className="bg-slate-50/50 p-3 rounded-xl border border-slate-100 space-y-2">
                            <span className="text-xs font-bold text-slate-500 uppercase tracking-wider block">Assertion</span>
                            {item.assertion_text && (
                              <p className="text-xs font-semibold text-slate-700 bg-white p-2.5 rounded-lg border border-slate-200">{item.assertion_text}</p>
                            )}
                            {item.assertion_image && (
                              <div className="bg-white p-2 rounded-lg border border-slate-200 flex justify-center">
                                <img src={item.assertion_image} className="max-h-[100px] object-contain rounded" alt="Assertion crop" />
                              </div>
                            )}
                          </div>
                        )}
                        {(item.reason_text || item.reason_image) && (
                          <div className="bg-slate-50/50 p-3 rounded-xl border border-slate-100 space-y-2">
                            <span className="text-xs font-bold text-slate-500 uppercase tracking-wider block">Reason</span>
                            {item.reason_text && (
                              <p className="text-xs font-semibold text-slate-700 bg-white p-2.5 rounded-lg border border-slate-200">{item.reason_text}</p>
                            )}
                            {item.reason_image && (
                              <div className="bg-white p-2 rounded-lg border border-slate-200 flex justify-center">
                                <img src={item.reason_image} className="max-h-[100px] object-contain rounded" alt="Reason crop" />
                              </div>
                            )}
                          </div>
                        )}
                      </div>

                      {item.ar_options && Array.isArray(item.ar_options) && (
                        <div className="bg-slate-50/50 p-3 rounded-xl border border-slate-100 space-y-2">
                          <span className="text-xs font-bold text-slate-500 uppercase tracking-wider block">Assertion-Reason Choices</span>
                          <div className="space-y-2">
                            {item.ar_options.map((optText: string, oIdx: number) => {
                              const isCorrect = item.ar_correct_option === String(oIdx);
                              return (
                                <div
                                  key={oIdx}
                                  className={`p-2.5 rounded-lg border text-xs leading-relaxed transition-all ${
                                    isCorrect
                                      ? 'border-2 border-emerald-500 bg-emerald-50/30 text-emerald-800 font-semibold shadow-sm'
                                      : 'border-slate-200 bg-white text-slate-600'
                                  }`}
                                >
                                  <div className="flex justify-between items-center mb-1">
                                    <span className={`font-bold ${isCorrect ? 'text-emerald-700' : 'text-slate-500'}`}>Choice {oIdx + 1}</span>
                                    {isCorrect && (
                                      <span className="text-[8px] font-bold px-1 py-0.5 rounded bg-emerald-100 text-emerald-700 uppercase tracking-wider">Correct</span>
                                    )}
                                  </div>
                                  {optText}
                                </div>
                              );
                            })}
                          </div>
                        </div>
                      )}
                    </div>
                  )}

                  {/* Match the Following */}
                  {item.question_type === 'Match the Following' && (
                    <div className="space-y-4">
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        {/* Column I */}
                        <div className="bg-slate-50/50 p-3 rounded-xl border border-slate-100 space-y-2">
                          <span className="text-xs font-bold text-slate-500 uppercase tracking-wider block">Column-I</span>
                          <div className="space-y-2">
                            {item.match_left_items && Array.isArray(item.match_left_items) && item.match_left_items.map((row: any, rIdx: number) => (
                              <div key={rIdx} className="bg-white p-2.5 border border-slate-200 rounded-lg text-xs flex flex-col gap-1.5">
                                <span className="font-bold text-slate-700">Row {row.label}</span>
                                {row.text && <p className="text-slate-600 font-medium">{row.text}</p>}
                                {row.image && (
                                  <div className="flex justify-center">
                                    <img src={row.image} className="max-h-[60px] object-contain" alt={`Row L ${row.label}`} />
                                  </div>
                                )}
                              </div>
                            ))}
                          </div>
                        </div>

                        {/* Column II */}
                        <div className="bg-slate-50/50 p-3 rounded-xl border border-slate-100 space-y-2">
                          <span className="text-xs font-bold text-slate-500 uppercase tracking-wider block">Column-II</span>
                          <div className="space-y-2">
                            {item.match_right_items && Array.isArray(item.match_right_items) && item.match_right_items.map((row: any, rIdx: number) => (
                              <div key={rIdx} className="bg-white p-2.5 border border-slate-200 rounded-lg text-xs flex flex-col gap-1.5">
                                <span className="font-bold text-slate-700">Row {row.label}</span>
                                {row.text && <p className="text-slate-600 font-medium">{row.text}</p>}
                                {row.image && (
                                  <div className="flex justify-center">
                                    <img src={row.image} className="max-h-[60px] object-contain" alt={`Row R ${row.label}`} />
                                  </div>
                                )}
                              </div>
                            ))}
                          </div>
                        </div>
                      </div>

                      {/* Correct Pairs Mapping */}
                      {item.match_correct_pairs && (
                        <div className="bg-slate-50/50 p-3 rounded-xl border border-slate-100 space-y-2">
                          <span className="text-xs font-bold text-slate-500 uppercase tracking-wider block">Correct Mapping Pairs</span>
                          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 bg-white p-3 rounded-lg border border-slate-200">
                            {Object.entries(item.match_correct_pairs).map(([left, right]) => (
                              <div key={left} className="px-2.5 py-1 bg-emerald-50/30 text-emerald-800 border border-emerald-250 rounded text-xs font-semibold flex items-center justify-between">
                                <span>{left}</span>
                                <span>→</span>
                                <span>{String(right) || '?'}</span>
                              </div>
                            ))}
                          </div>
                        </div>
                      )}
                    </div>
                  )}

                  {/* Standard Explanation if present and type is NOT Numerical or Match/Subjective */}
                  {item.question_type !== 'Numerical' && item.question_type !== 'Numerical/Integer' && item.explanation_text && (
                    <div className="bg-slate-50/50 p-3 rounded-xl border border-slate-100 space-y-2">
                      <span className="text-xs font-bold text-slate-500 uppercase tracking-wider block">Explanation</span>
                      <p className="text-xs text-slate-600 bg-white border border-slate-200 rounded-lg p-3 leading-relaxed whitespace-pre-wrap">
                        {item.explanation_text}
                      </p>
                    </div>
                  )}

                  {/* Metadata and Classifications display */}
                  <div className="flex flex-wrap gap-2 pt-3 border-t border-slate-100">
                    {item.class && (
                      <span className="text-[10px] font-semibold px-2.5 py-0.5 rounded-md bg-blue-50 text-blue-700 border border-blue-200 shadow-sm">
                        <strong>Class:</strong> {item.class}
                      </span>
                    )}
                    {item.subject && (
                      <span className="text-[10px] font-semibold px-2.5 py-0.5 rounded-md bg-emerald-50 text-emerald-700 border border-emerald-200 shadow-sm">
                        <strong>Subject:</strong> {item.subject}
                      </span>
                    )}
                    {item.medium && (
                      <span className="text-[10px] font-semibold px-2.5 py-0.5 rounded-md bg-slate-50 text-slate-700 border border-slate-200 shadow-sm">
                        <strong>Medium:</strong> {item.medium}
                      </span>
                    )}
                    {item.stream_selection && (
                      <span className="text-[10px] font-semibold px-2.5 py-0.5 rounded-md bg-purple-50 text-purple-700 border border-purple-200 shadow-sm">
                        <strong>Stream:</strong> {item.stream_selection}
                      </span>
                    )}
                    {item.difficulty && (
                      <span className={`text-[10px] font-semibold px-2.5 py-0.5 rounded-md border shadow-sm ${
                        item.difficulty === '1' || item.difficulty === '2'
                          ? 'bg-emerald-50 text-emerald-700 border-emerald-200'
                          : item.difficulty === '3' || item.difficulty === '4'
                          ? 'bg-amber-50 text-amber-700 border-amber-200'
                          : 'bg-rose-50 text-rose-700 border-rose-200'
                      }`}>
                        <strong>Lvl:</strong> {item.difficulty}
                      </span>
                    )}
                    {item.cognitive_level && (
                      <span className="text-[10px] font-semibold px-2.5 py-0.5 rounded-md bg-indigo-50 text-indigo-700 border border-indigo-200 shadow-sm">
                        <strong>Cog:</strong> {item.cognitive_level}
                      </span>
                    )}
                    {item.sub_subject && (
                      <span className="text-[10px] font-semibold px-2.5 py-0.5 rounded-md bg-slate-100 text-slate-600 border border-slate-200 shadow-sm">
                        <strong>SubSubject:</strong> {item.sub_subject}
                      </span>
                    )}
                    {item.unit_name && (
                      <span className="text-[10px] font-semibold px-2.5 py-0.5 rounded-md bg-slate-100 text-slate-600 border border-slate-200 shadow-sm">
                        <strong>Unit:</strong> {item.unit_name}
                      </span>
                    )}
                    {item.chapter_name && (
                      <span className="text-[10px] font-semibold px-2.5 py-0.5 rounded-md bg-slate-100 text-slate-600 border border-slate-200 shadow-sm">
                        <strong>Chapter:</strong> {item.chapter_name}
                      </span>
                    )}
                    {item.topic_selection && (
                      <span className="text-[10px] font-semibold px-2.5 py-0.5 rounded-md bg-amber-50 text-amber-700 border border-amber-200 shadow-sm">
                        <strong>Topic:</strong> {item.topic_selection}
                      </span>
                    )}
                  </div>

                  {/* Actions Row */}
                  <div className="flex items-center gap-2 pt-3 border-t border-slate-100">
                    <button
                      onClick={() => handleStartEdit(item)}
                      className="text-xs font-semibold px-3 py-1.5 bg-white border border-slate-200 rounded-lg text-slate-700 hover:bg-slate-50 active:scale-[0.98] shadow-sm transition-all cursor-pointer"
                    >
                      Edit
                    </button>
                    <button
                      onClick={() => handleDeleteRecord(item.id)}
                      className="text-xs font-semibold px-3 py-1.5 bg-white border border-rose-200 rounded-lg text-rose-600 hover:bg-rose-50 active:scale-[0.98] shadow-sm transition-all cursor-pointer"
                    >
                      Delete
                    </button>
                  </div>
                </div>
              );
            })}
          </div>

          {/* Load More Button */}
          {hasMore && (
            <div className="flex justify-center mt-6">
              <button
                onClick={handleLoadMore}
                disabled={loading}
                className="px-6 py-3 bg-white border border-slate-200 text-slate-700 font-bold hover:bg-slate-50 disabled:opacity-50 rounded-full active:scale-[0.98] shadow-sm text-sm transition-all flex items-center gap-2 cursor-pointer"
              >
                {loading ? 'Loading...' : 'Load Older Records'}
              </button>
            </div>
          )}
        </div>
      )}

      {/* Edit Modal */}
      <EditSnipQuestionModal
        isOpen={isEditModalOpen}
        onClose={() => { setIsEditModalOpen(false); setEditingRecord(null); }}
        recordData={editingRecord}
        onSave={handleSaveEdit}
        isSaving={savingEdit}
      />
    </div>
  );
};

export default SnipVaultTab;
