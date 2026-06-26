import React, { useState, useEffect } from 'react';
import { X, Sliders, Info } from 'lucide-react';

interface EditSnipQuestionModalProps {
  isOpen: boolean;
  onClose: () => void;
  recordData: any;
  onSave: (updatedRecord: any) => Promise<void> | void;
  isSaving: boolean;
}

export const EditSnipQuestionModal: React.FC<EditSnipQuestionModalProps> = ({
  isOpen,
  onClose,
  recordData,
  onSave,
  isSaving
}) => {
  const [formData, setFormData] = useState<any>(null);

  useEffect(() => {
    if (recordData) {
      let arOpts = recordData.ar_options;
      if (typeof arOpts === 'string') {
        try {
          arOpts = JSON.parse(arOpts);
        } catch (_) {
          arOpts = [];
        }
      }
      if (!Array.isArray(arOpts)) {
        arOpts = [
          "Both A and R are true and R is the correct explanation of A",
          "Both A and R are true but R is NOT the correct explanation of A",
          "A is true but R is false",
          "A is false but R is true"
        ];
      }

      setFormData({
        ...recordData,
        ar_options: arOpts
      });
    }
  }, [recordData]);

  if (!isOpen || !formData) return null;

  const handleFieldChange = (field: string, value: any) => {
    setFormData((prev: any) => ({
      ...prev,
      [field]: value
    }));
  };

  const handleArOptionChange = (index: number, value: string) => {
    const updated = [...formData.ar_options];
    updated[index] = value;
    handleFieldChange('ar_options', updated);
  };

  const handleSubmit = () => {
    onSave(formData);
  };

  const questionType = formData.question_type;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 backdrop-blur-sm p-4 overflow-y-auto">
      <div className="relative bg-white rounded-3xl shadow-[0_32px_80px_rgba(0,0,0,0.18)] max-w-[1300px] w-[95vw] h-[90vh] flex flex-col animate-in zoom-in-95 duration-200 select-none border border-slate-100">
        
        {/* Close Button */}
        <button
          onClick={onClose}
          className="absolute top-5 right-5 p-2 text-slate-400 hover:text-slate-700 hover:bg-slate-100 rounded-full transition-colors focus:outline-none z-10 cursor-pointer"
          aria-label="Close modal"
        >
          <X className="h-5 w-5" />
        </button>

        {/* Header */}
        <div className="p-7 border-b border-slate-100 shrink-0">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-sky-500 to-blue-600 flex items-center justify-center shadow-lg shadow-sky-200">
              <Sliders className="w-5 h-5 text-white" />
            </div>
            <div>
              <h2 className="text-xl font-extrabold text-slate-900 tracking-tight leading-tight">Edit Snip Question Wizard</h2>
              <p className="text-sm text-slate-500 mt-0.5 font-medium">Refine options, answer keys, solutions, classifications, and academic metadata.</p>
            </div>
          </div>
        </div>

        {/* Body */}
        <div className="flex-1 overflow-y-auto p-4 lg:p-5 grid grid-cols-1 lg:grid-cols-12 gap-5 bg-slate-50/50 premium-scrollbar">
          
          {/* Left Column: Question content, option crops, texts, and explanations */}
          <div className="lg:col-span-7 bg-white rounded-xl border border-slate-200 p-4 lg:p-5 shadow-sm flex flex-col gap-5 overflow-y-auto premium-scrollbar">
            
            {/* Info Note about crops */}
            <div className="flex gap-2.5 bg-blue-50/50 border border-blue-100 p-3.5 rounded-xl text-blue-800 text-xs">
              <Info className="w-4 h-4 shrink-0 text-[#0ea5e9]" />
              <p className="leading-relaxed font-semibold">
                Note: Re-snipping crops from the PDF is not supported in edit mode. Use the manual extraction tab if new crops are required.
              </p>
            </div>

            {/* Typed Question Text */}
            <div className="flex flex-col gap-1.5">
              <label className="text-[10px] font-bold text-slate-500 uppercase tracking-wider">Typed Question</label>
              <textarea
                value={formData.question_text_typed || ''}
                onChange={(e) => handleFieldChange('question_text_typed', e.target.value)}
                placeholder="Type the question content..."
                className="w-full min-h-[70px] text-xs border border-slate-200 rounded-xl p-3 focus:ring-2 focus:ring-[#0ea5e9]/20 outline-none bg-white text-slate-700"
              />
            </div>

            {/* Question image rendering */}
            {questionType !== 'Assertion & Reason' && formData.question_image && (
              <div className="flex flex-col gap-2">
                <span className="text-[10px] font-bold text-slate-500 uppercase tracking-wider">Question Image Crop</span>
                <div className="p-2 border border-slate-150 rounded-xl bg-slate-50/30 flex justify-start">
                  <img src={formData.question_image} className="max-h-[140px] object-contain rounded" alt="Question Crop" />
                </div>
              </div>
            )}

            {/* MCQ SPECIFIC EDIT (SC & Multi-Correct) */}
            {(questionType === 'MCQ (SC)' || questionType === 'MCQ (Multi-Correct)' || questionType === 'MCQ') && (
              <div className="space-y-4">
                <span className="text-[10px] font-bold text-slate-500 uppercase tracking-wider block">Option Texts & Images</span>
                {([
                  { k: 'option_a_image', textKey: 'option_a_text', label: 'Option A' },
                  { k: 'option_b_image', textKey: 'option_b_text', label: 'Option B' },
                  { k: 'option_c_image', textKey: 'option_c_text', label: 'Option C' },
                  { k: 'option_d_image', textKey: 'option_d_text', label: 'Option D' }
                ] as const).map((opt) => {
                  const img = formData[opt.k];
                  const textVal = formData[opt.textKey] || '';
                  return (
                    <div key={opt.k} className="p-3 border border-slate-200 rounded-xl bg-slate-50/30 space-y-2">
                      <span className="text-[10px] font-bold text-slate-500">{opt.label} Text</span>
                      <input
                        type="text"
                        value={textVal}
                        onChange={(e) => handleFieldChange(opt.textKey, e.target.value)}
                        placeholder={`Type text for ${opt.label}...`}
                        className="w-full text-xs px-2.5 py-1.5 border border-slate-200 rounded-lg bg-white text-slate-800 focus:ring-2 focus:ring-[#0ea5e9]/20"
                      />
                      {img && (
                        <div className="flex justify-center p-1 bg-white rounded-lg border border-slate-150">
                          <img src={img} className="max-h-[75px] object-contain" alt={opt.label} />
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>
            )}

            {/* ASSERTION & REASON EDIT */}
            {questionType === 'Assertion & Reason' && (
              <div className="space-y-4">
                <div className="flex flex-col gap-1.5">
                  <label className="text-[10px] font-bold text-slate-500 uppercase tracking-wider">Assertion Text</label>
                  <textarea
                    value={formData.assertion_text || ''}
                    onChange={(e) => handleFieldChange('assertion_text', e.target.value)}
                    className="w-full min-h-[50px] text-xs border border-slate-200 rounded-xl p-3 outline-none"
                    placeholder="Type assertion statement..."
                  />
                </div>
                {formData.assertion_image && (
                  <div className="p-2 border border-slate-200 rounded-xl bg-slate-50/50 flex justify-center">
                    <img src={formData.assertion_image} className="max-h-[100px] object-contain rounded" alt="Assertion" />
                  </div>
                )}
                <div className="flex flex-col gap-1.5">
                  <label className="text-[10px] font-bold text-slate-500 uppercase tracking-wider">Reason Text</label>
                  <textarea
                    value={formData.reason_text || ''}
                    onChange={(e) => handleFieldChange('reason_text', e.target.value)}
                    className="w-full min-h-[50px] text-xs border border-slate-200 rounded-xl p-3 outline-none"
                    placeholder="Type reason statement..."
                  />
                </div>
                {formData.reason_image && (
                  <div className="p-2 border border-slate-200 rounded-xl bg-slate-50/50 flex justify-center">
                    <img src={formData.reason_image} className="max-h-[100px] object-contain rounded" alt="Reason" />
                  </div>
                )}
                
                <div className="space-y-3">
                  <span className="text-[10px] font-bold text-slate-500 uppercase tracking-wider block">Choices Options Texts</span>
                  {formData.ar_options && formData.ar_options.map((optText: string, oIdx: number) => (
                    <div key={oIdx} className="space-y-1">
                      <span className="text-[9px] font-bold text-slate-400">Choice {oIdx + 1}</span>
                      <input
                        type="text"
                        value={optText}
                        onChange={(e) => handleArOptionChange(oIdx, e.target.value)}
                        className="w-full text-xs px-2.5 py-1.5 border border-slate-200 rounded-lg bg-white"
                      />
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* MATCH THE FOLLOWING EDIT */}
            {questionType === 'Match the Following' && (
              <div className="space-y-4">
                <div className="p-3 border border-slate-200 rounded-xl bg-slate-50/50 space-y-3">
                  <span className="text-xs font-bold text-slate-700 uppercase tracking-wider block border-b pb-1.5">Column I Items</span>
                  {formData.match_left_items && Array.isArray(formData.match_left_items) && formData.match_left_items.map((row: any, rIdx: number) => (
                    <div key={rIdx} className="p-2 border border-slate-200 rounded bg-white space-y-1.5">
                      <span className="text-xs font-bold text-slate-700">Item {row.label}</span>
                      <input
                        type="text"
                        value={row.text}
                        onChange={(e) => {
                          const updated = [...formData.match_left_items];
                          updated[rIdx] = { ...row, text: e.target.value };
                          handleFieldChange('match_left_items', updated);
                        }}
                        className="w-full text-xs px-2 py-1 border border-slate-200 rounded"
                        placeholder="Item text..."
                      />
                      {row.image && (
                        <div className="flex justify-center p-1 bg-slate-50 rounded border">
                          <img src={row.image} className="max-h-[50px] object-contain" alt={`Row L ${row.label}`} />
                        </div>
                      )}
                    </div>
                  ))}
                </div>

                <div className="p-3 border border-slate-200 rounded-xl bg-slate-50/50 space-y-3">
                  <span className="text-xs font-bold text-slate-700 uppercase tracking-wider block border-b pb-1.5">Column II Items</span>
                  {formData.match_right_items && Array.isArray(formData.match_right_items) && formData.match_right_items.map((row: any, rIdx: number) => (
                    <div key={rIdx} className="p-2 border border-slate-200 rounded bg-white space-y-1.5">
                      <span className="text-xs font-bold text-slate-700">Item {row.label}</span>
                      <input
                        type="text"
                        value={row.text}
                        onChange={(e) => {
                          const updated = [...formData.match_right_items];
                          updated[rIdx] = { ...row, text: e.target.value };
                          handleFieldChange('match_right_items', updated);
                        }}
                        className="w-full text-xs px-2 py-1 border border-slate-200 rounded"
                        placeholder="Item text..."
                      />
                      {row.image && (
                        <div className="flex justify-center p-1 bg-slate-50 rounded border">
                          <img src={row.image} className="max-h-[50px] object-contain" alt={`Row R ${row.label}`} />
                        </div>
                      )}
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* Answer Crops Previews (FIB/Numerical/Subjective) */}
            {formData.answer_image && (
              <div className="flex flex-col gap-2">
                <span className="text-[10px] font-bold text-slate-500 uppercase tracking-wider">Answer Image Crop</span>
                <div className="p-2 border border-slate-150 rounded-xl bg-slate-50/30 flex justify-start">
                  <img src={formData.answer_image} className="max-h-[100px] object-contain rounded" alt="Answer crop" />
                </div>
              </div>
            )}

            {/* Explanation section for all types */}
            <div className="flex flex-col gap-1.5">
              <label className="text-[10px] font-bold text-slate-500 tracking-wider uppercase">Explanation / Solution Text</label>
              <textarea
                value={formData.explanation_text || ''}
                onChange={(e) => handleFieldChange('explanation_text', e.target.value)}
                placeholder="Type step-by-step solution..."
                className="w-full min-h-[95px] text-xs border border-slate-200 rounded-xl p-3 focus:ring-2 focus:ring-[#0ea5e9]/20 focus:border-[#0ea5e9] outline-none transition-all resize-y bg-white text-slate-700 font-medium"
              />
            </div>

            {formData.explanation_image && (
              <div className="flex flex-col gap-2">
                <span className="text-[10px] font-bold text-slate-500 uppercase tracking-wider">Explanation Image Crop</span>
                <div className="p-2 border border-slate-150 rounded-xl bg-slate-50/30 flex justify-start">
                  <img src={formData.explanation_image} className="max-h-[100px] object-contain rounded" alt="Explanation crop" />
                </div>
              </div>
            )}

          </div>

          {/* Right Column: Correct Answer Selector (at the top), Classifications, and Metadata */}
          <div className="lg:col-span-5 bg-white rounded-xl border border-slate-200 p-4 lg:p-5 shadow-sm flex flex-col gap-6 overflow-y-auto premium-scrollbar">
            
            {/* 0. CORRECT ANSWER KEY / OPTION SELECTOR (REPOSITIONED TO THE TOP) */}
            <div className="bg-slate-50/50 p-4 rounded-xl border border-slate-200 space-y-4">
              <h4 className="text-xs font-bold text-slate-750 uppercase tracking-wider border-b border-slate-150 pb-1.5">Correct Answer Key</h4>
              
              {/* MCQ (SC) / MCQ Single Correct */}
              {(questionType === 'MCQ (SC)' || questionType === 'MCQ') && (
                <div className="flex flex-col gap-2">
                  <span className="text-[10px] text-slate-400 font-medium">Choose Correct Option:</span>
                  <div className="flex items-center gap-2 flex-wrap">
                    {([
                      { label: 'A', key: 'optionA' },
                      { label: 'B', key: 'optionB' },
                      { label: 'C', key: 'optionC' },
                      { label: 'D', key: 'optionD' },
                    ] as const).map((opt) => {
                      const isSelected = formData.correct_option === opt.key;
                      return (
                        <button
                          key={opt.key}
                          type="button"
                          onClick={() => handleFieldChange('correct_option', opt.key)}
                          className={`px-4 py-2 text-sm font-bold rounded-lg transition-all cursor-pointer border ${
                            isSelected
                              ? 'bg-emerald-500 text-white border-emerald-600 shadow-sm shadow-emerald-100'
                              : 'bg-white border-slate-200 text-slate-700 hover:bg-slate-50'
                          }`}
                        >
                          {opt.label}
                        </button>
                      );
                    })}
                  </div>
                </div>
              )}

              {/* MCQ (Multi-Correct) */}
              {questionType === 'MCQ (Multi-Correct)' && (
                <div className="flex flex-col gap-2">
                  <span className="text-[10px] text-slate-400 font-medium">Select all correct options:</span>
                  <div className="flex items-center gap-3">
                    {['A', 'B', 'C', 'D'].map((letter) => {
                      const currentMulti = Array.isArray(formData.correct_options_multi) ? formData.correct_options_multi : [];
                      const isSelected = currentMulti.includes(letter);
                      return (
                        <button
                          key={letter}
                          type="button"
                          onClick={() => {
                            let nextMulti = [...currentMulti];
                            if (isSelected) {
                              nextMulti = nextMulti.filter(l => l !== letter);
                            } else {
                              nextMulti.push(letter);
                            }
                            handleFieldChange('correct_options_multi', nextMulti);
                          }}
                          className={`w-10 h-10 font-bold rounded-lg border flex items-center justify-center transition-all ${
                            isSelected
                              ? 'bg-emerald-500 text-white border-emerald-600 shadow-md'
                              : 'bg-white border-slate-200 text-slate-700 hover:bg-slate-50'
                          }`}
                        >
                          {letter}
                        </button>
                      );
                    })}
                  </div>
                </div>
              )}

              {/* True/False */}
              {questionType === 'True/False' && (
                <div className="flex flex-col gap-2">
                  <span className="text-[10px] text-slate-400 font-medium">Choose Option:</span>
                  <div className="flex gap-3">
                    {['TRUE', 'FALSE'].map(val => (
                      <button
                        key={val}
                        type="button"
                        onClick={() => handleFieldChange('true_false_answer', val)}
                        className={`flex-1 py-2 font-bold rounded-xl border text-xs transition-all active:scale-[0.98] cursor-pointer ${
                          formData.true_false_answer === val
                            ? 'bg-emerald-500 text-white border-emerald-600 shadow-md'
                            : 'bg-white border-slate-200 text-slate-700 hover:bg-slate-50'
                        }`}
                      >
                        {val}
                      </button>
                    ))}
                  </div>
                </div>
              )}

              {/* Fill in the Blank / Numerical / Numerical/Integer / Subjective */}
              {(questionType === 'Fill in the Blank' || questionType === 'Numerical' || questionType === 'Numerical/Integer' || questionType === 'Subjective') && (
                <div className="flex flex-col gap-1.5">
                  <label className="text-[10px] font-bold text-slate-500 uppercase tracking-wider">Answer Text Key</label>
                  <input
                    type="text"
                    value={formData.answer_text || ''}
                    onChange={(e) => handleFieldChange('answer_text', e.target.value)}
                    placeholder="Type correct answer..."
                    className="w-full px-3 py-2 text-xs border border-slate-200 rounded-xl bg-white font-semibold text-slate-800 outline-none focus:ring-2 focus:ring-sky-500/20"
                  />
                </div>
              )}

              {/* Assertion & Reason */}
              {questionType === 'Assertion & Reason' && (
                <div className="flex flex-col gap-2">
                  <span className="text-[10px] text-slate-400 font-medium">Select Correct Choice Option:</span>
                  <div className="grid grid-cols-2 gap-2">
                    {[0, 1, 2, 3].map((idx) => {
                      const isCorrect = formData.ar_correct_option === String(idx);
                      return (
                        <button
                          key={idx}
                          type="button"
                          onClick={() => handleFieldChange('ar_correct_option', String(idx))}
                          className={`px-3 py-2 text-xs font-bold rounded-lg border transition-all text-left ${
                            isCorrect
                              ? 'bg-emerald-500 text-white border-emerald-600 shadow-md'
                              : 'bg-white border-slate-200 text-slate-700 hover:bg-slate-50'
                          }`}
                        >
                          Choice {idx + 1}
                        </button>
                      );
                    })}
                  </div>
                </div>
              )}

              {/* Match the Following */}
              {questionType === 'Match the Following' && (
                <div className="space-y-3">
                  <span className="text-[10px] text-slate-400 font-medium">Correct Pairs Mappings:</span>
                  <div className="grid grid-cols-2 gap-2">
                    {formData.match_left_items && Array.isArray(formData.match_left_items) && formData.match_left_items.map((leftItem: any) => {
                      const currentMatch = (formData.match_correct_pairs && formData.match_correct_pairs[leftItem.label]) || '';
                      return (
                        <div key={leftItem.label} className="flex items-center justify-between bg-white px-2.5 py-1.5 border border-slate-200 rounded-lg text-xs">
                          <span className="font-bold text-slate-700">{leftItem.label} →</span>
                          <select
                            value={currentMatch}
                            onChange={(e) => {
                              const updatedPairs = { ...(formData.match_correct_pairs || {}), [leftItem.label]: e.target.value };
                              handleFieldChange('match_correct_pairs', updatedPairs);
                            }}
                            className="bg-white border border-slate-200 rounded px-1 py-0.5 text-xs focus:ring-1 focus:ring-sky-500 focus:outline-none"
                          >
                            <option value="">Select</option>
                            {formData.match_right_items && Array.isArray(formData.match_right_items) && formData.match_right_items.map((rItem: any) => (
                              <option key={rItem.label} value={rItem.label}>
                                {rItem.label}
                              </option>
                            ))}
                          </select>
                        </div>
                      );
                    })}
                  </div>
                </div>
              )}
            </div>

            {/* 1. CLASSIFICATIONS */}
            <div className="space-y-4">
              <h4 className="text-xs font-bold text-slate-700 uppercase tracking-wider border-b border-slate-100 pb-1.5">Classification</h4>
              
              {/* Multi-Stream Selection Dropdown/List Checklist */}
              <div className="flex flex-col gap-2">
                <label className="text-[10px] font-bold text-slate-500 uppercase tracking-wider">Stream Selection (Multi-select)</label>
                <div className="flex gap-4 p-3 bg-slate-50 border border-slate-200 rounded-xl">
                  {['CBSE', 'NEET', 'JEE'].map((stream) => {
                    const currentMulti = Array.isArray(formData.stream_selection_multi) 
                      ? formData.stream_selection_multi 
                      : formData.stream_selection 
                        ? [formData.stream_selection] 
                        : [];
                    const isChecked = currentMulti.includes(stream);
                    return (
                      <label key={stream} className="flex items-center gap-2 text-xs font-semibold text-slate-705 cursor-pointer select-none">
                        <input
                          type="checkbox"
                          checked={isChecked}
                          onChange={(e) => {
                            let nextMulti = [...currentMulti];
                            if (e.target.checked) {
                              nextMulti.push(stream);
                            } else {
                              nextMulti = nextMulti.filter(s => s !== stream);
                            }
                            handleFieldChange('stream_selection_multi', nextMulti);
                            // Keep stream_selection in sync with first stream for remote compatibility
                            handleFieldChange('stream_selection', nextMulti[0] || '');
                          }}
                          className="w-4 h-4 text-sky-650 border-slate-300 rounded focus:ring-sky-500 cursor-pointer"
                        />
                        <span>{stream}</span>
                      </label>
                    );
                  })}
                </div>
              </div>

              <div className="flex flex-col gap-1.5">
                <label className="text-[10px] font-bold text-slate-500 uppercase tracking-wider">Topic Selection</label>
                <input
                  type="text"
                  value={formData.topic_selection || ''}
                  onChange={(e) => handleFieldChange('topic_selection', e.target.value)}
                  className="w-full px-3 py-2 text-xs border border-slate-200 rounded-xl bg-white font-semibold text-slate-800 outline-none focus:ring-2 focus:ring-sky-500/20"
                  placeholder="Enter topic..."
                />
              </div>

              <div className="flex flex-col gap-1.5">
                <label className="text-[10px] font-bold text-slate-500 uppercase tracking-wider">Difficulty Level</label>
                <select
                  value={formData.difficulty || ''}
                  onChange={(e) => handleFieldChange('difficulty', e.target.value)}
                  className="w-full px-3 py-2 text-xs border border-slate-200 rounded-xl bg-white font-semibold text-slate-800 outline-none focus:ring-2 focus:ring-sky-500/20"
                >
                  <option value="">Select Difficulty</option>
                  <option value="1">1 (Basic)</option>
                  <option value="2">2 (Board Level)</option>
                  <option value="3">3 (NEET Level)</option>
                  <option value="4">4 (JEE Mains)</option>
                  <option value="5">5 (JEE Advance)</option>
                  <option value="6">6 (HOTS)</option>
                </select>
              </div>

              <div className="flex flex-col gap-1.5">
                <label className="text-[10px] font-bold text-slate-500 uppercase tracking-wider">Cognitive Level</label>
                <select
                  value={formData.cognitive_level || ''}
                  onChange={(e) => handleFieldChange('cognitive_level', e.target.value)}
                  className="w-full px-3 py-2 text-xs border border-slate-200 rounded-xl bg-white font-semibold text-slate-800 outline-none focus:ring-2 focus:ring-sky-500/20"
                >
                  <option value="">Select Cognitive Level</option>
                  <option value="Analytical">Analytical</option>
                  <option value="Factual">Factual</option>
                  <option value="Numerical ability">Numerical ability</option>
                  <option value="Relational">Relational</option>
                  <option value="Memory retentive">Memory retentive</option>
                  <option value="Reasoning based">Reasoning based</option>
                </select>
              </div>
            </div>

            {/* 2. ACADEMIC METADATA */}
            <div className="space-y-4 border-t border-slate-100 pt-5">
              <h4 className="text-xs font-bold text-slate-700 uppercase tracking-wider border-b border-slate-100 pb-1.5">Academic Metadata</h4>

              <div className="flex flex-col gap-1.5">
                <label className="text-[10px] font-bold text-slate-500 uppercase tracking-wider">Medium</label>
                <select
                  value={formData.medium || ''}
                  onChange={(e) => handleFieldChange('medium', e.target.value)}
                  className="w-full px-3 py-2 text-xs border border-slate-200 rounded-xl bg-white font-semibold text-slate-800 outline-none"
                >
                  <option value="">Select Medium</option>
                  <option value="English">English</option>
                  <option value="Hindi">Hindi</option>
                </select>
              </div>

              <div className="flex flex-col gap-1.5">
                <label className="text-[10px] font-bold text-slate-500 uppercase tracking-wider">Class</label>
                <select
                  value={formData.class || ''}
                  onChange={(e) => handleFieldChange('class', e.target.value)}
                  className="w-full px-3 py-2 text-xs border border-slate-200 rounded-xl bg-white font-semibold text-slate-800 outline-none"
                >
                  <option value="">Select Class</option>
                  <option value="Class 9">Class 9</option>
                  <option value="Class 10">Class 10</option>
                  <option value="Class 11">Class 11</option>
                  <option value="Class 12">Class 12</option>
                </select>
              </div>

              <div className="flex flex-col gap-1.5">
                <label className="text-[10px] font-bold text-slate-500 uppercase tracking-wider">Subject</label>
                <select
                  value={formData.subject || ''}
                  onChange={(e) => handleFieldChange('subject', e.target.value)}
                  className="w-full px-3 py-2 text-xs border border-slate-200 rounded-xl bg-white font-semibold text-slate-800 outline-none"
                >
                  <option value="">Select Subject</option>
                  <option value="Maths">Maths</option>
                  <option value="Physics">Physics</option>
                  <option value="Chemistry">Chemistry</option>
                  <option value="Biology">Biology</option>
                </select>
              </div>

              <div className="flex flex-col gap-1.5">
                <label className="text-[10px] font-bold text-slate-500 uppercase tracking-wider">Sub-Subject</label>
                <input
                  type="text"
                  value={formData.sub_subject || ''}
                  onChange={(e) => handleFieldChange('sub_subject', e.target.value)}
                  className="w-full px-3 py-2 text-xs border border-slate-200 rounded-xl bg-white font-semibold text-slate-800 outline-none"
                  placeholder="e.g. Algebra"
                />
              </div>

              <div className="flex flex-col gap-1.5">
                <label className="text-[10px] font-bold text-slate-500 uppercase tracking-wider">Unit Name</label>
                <input
                  type="text"
                  value={formData.unit_name || ''}
                  onChange={(e) => handleFieldChange('unit_name', e.target.value)}
                  className="w-full px-3 py-2 text-xs border border-slate-200 rounded-xl bg-white font-semibold text-slate-800 outline-none"
                  placeholder="Unit name"
                />
              </div>

              <div className="flex flex-col gap-1.5">
                <label className="text-[10px] font-bold text-slate-500 uppercase tracking-wider">Chapter Name</label>
                <input
                  type="text"
                  value={formData.chapter_name || ''}
                  onChange={(e) => handleFieldChange('chapter_name', e.target.value)}
                  className="w-full px-3 py-2 text-xs border border-slate-200 rounded-xl bg-white font-semibold text-slate-800 outline-none"
                  placeholder="Chapter name"
                />
              </div>

            </div>

          </div>

        </div>

        {/* Footer */}
        <div className="border-t border-slate-100 bg-white p-5 flex justify-between items-center shrink-0 rounded-b-3xl">
          <button
            onClick={onClose}
            className="px-5 py-2.5 bg-white border border-slate-200 text-slate-600 font-bold hover:bg-slate-50 active:scale-[0.98] rounded-xl shadow-sm transition-all text-sm cursor-pointer"
          >
            Cancel
          </button>
          <button
            onClick={handleSubmit}
            disabled={isSaving}
            className="px-8 py-2.5 bg-gradient-to-r from-sky-500 to-blue-600 text-white font-extrabold hover:from-sky-400 hover:to-blue-500 active:scale-[0.98] rounded-xl shadow-lg shadow-sky-200 transition-all text-sm flex items-center justify-center gap-2 disabled:opacity-50 disabled:cursor-not-allowed cursor-pointer hover:shadow-xl hover:shadow-sky-200 hover:-translate-y-0.5"
          >
            {isSaving ? "Saving Edits..." : "Save Changes"}
          </button>
        </div>

      </div>
    </div>
  );
};
