import React, { useState, useEffect } from 'react';
import { X, Sliders, ChevronDown, ChevronUp, Pencil, Check } from 'lucide-react';
import { MathText } from '../shared/MathText';

interface EditQuestionWizardProps {
  isOpen: boolean;
  onClose: () => void;
  questionData: any;
  onSave: (updatedQuestion: any) => Promise<void> | void;
  isSaving: boolean;
  cleanLatexString: (str: string) => string;
  topicOptions?: string[];
}

export const EditQuestionWizard: React.FC<EditQuestionWizardProps> = ({
  isOpen,
  onClose,
  questionData,
  onSave,
  isSaving,
  cleanLatexString,
  topicOptions = []
}) => {
  const [editedQ, setEditedQ] = useState<any>(null);
  const [isFiltersExpanded, setIsFiltersExpanded] = useState<boolean>(false);
  const [isStreamDropdownOpen, setIsStreamDropdownOpen] = useState<boolean>(false);

  // Local states for topic other selection
  const [localTopic, setLocalTopic] = useState<string>('');
  const [localCustomTopic, setLocalCustomTopic] = useState<string>('');
  const [cognitiveLevel, setCognitiveLevel] = useState<string>('');

  const fileInputRef = React.useRef<HTMLInputElement>(null);

  const handleAddImageClick = () => {
    fileInputRef.current?.click();
  };

  // Toggles for inline editing
  const [isEditingQuestionText, setIsEditingQuestionText] = useState<boolean>(false);
  const [isEditingExplanation, setIsEditingExplanation] = useState<boolean>(false);
  const [editingOptions, setEditingOptions] = useState<boolean[]>([false, false, false, false]);

  useEffect(() => {
    if (questionData) {
      // Normalize options
      let opts: string[] = [];
      if (questionData.options) {
        try {
          opts = typeof questionData.options === 'string' ? JSON.parse(questionData.options) : questionData.options;
        } catch (e) {
          opts = [];
        }
      }
      if (!Array.isArray(opts)) {
        opts = [];
      }

      // Pad options to 4 if it's MCQ but has fewer
      if (opts.length > 0 && opts.length < 4) {
        while (opts.length < 4) opts.push('');
      }

      const qText = questionData.question_text || questionData.question || '';
      const ans = questionData.correct_answer || questionData.answer || '';
      const cls = questionData.class || questionData.student_class || '';
      const subj = questionData.subject || questionData.subject_name || '';
      const topicVal = questionData.topic_selection || '';

      setEditedQ({
        ...questionData,
        question_text: qText,
        question: qText,
        options: opts,
        correct_answer: ans,
        answer: ans,
        class: cls,
        student_class: cls,
        subject: subj,
        subject_name: subj,
        explanation: questionData.explanation || '',
        medium: questionData.medium || '',
        sub_subject: questionData.sub_subject || '',
        unit_name: questionData.unit_name || '',
        chapter_name: questionData.chapter_name || '',
        topic_selection: topicVal,
        stream_selection: questionData.stream_selection || '',
        difficulty: questionData.difficulty || '',
        is_true: questionData.is_true
      });

      // Synchronize local topic dropdown state
      if (topicOptions && topicOptions.length > 0) {
        if (topicOptions.includes(topicVal) || topicVal === '') {
          setLocalTopic(topicVal);
          setLocalCustomTopic('');
        } else {
          setLocalTopic('Other');
          setLocalCustomTopic(topicVal);
        }
      } else {
        setLocalTopic(topicVal);
        setLocalCustomTopic('');
      }
      setIsEditingQuestionText(false);
      setIsEditingExplanation(false);
      setEditingOptions([false, false, false, false]);
      setCognitiveLevel('');
    }
  }, [questionData, topicOptions]);

  if (!isOpen || !editedQ) return null;

  // Determine question type helper
  const getQType = () => {
    if (editedQ.options && editedQ.options.length > 0) {
      return 'mcq';
    }
    const ansLower = String(editedQ.correct_answer || editedQ.answer || '').toLowerCase().trim();
    if (ansLower === 'true' || ansLower === 'false' || editedQ.is_true !== undefined) {
      return 'true/false';
    }
    return 'short answer';
  };

  const qType = getQType();
  const isMCQ = qType === 'mcq';
  const isTF = qType === 'true/false';
  const isNonMCQ = qType === 'short answer';

  const handleFieldChange = (field: string, value: any) => {
    const updated = { ...editedQ, [field]: value };
    // Synchronize normalized fields
    if (field === 'question_text') updated.question = value;
    if (field === 'question') updated.question_text = value;
    if (field === 'correct_answer') updated.answer = value;
    if (field === 'answer') updated.correct_answer = value;
    if (field === 'class') updated.student_class = value;
    if (field === 'student_class') updated.class = value;
    if (field === 'subject') updated.subject_name = value;
    if (field === 'subject_name') updated.subject = value;

    setEditedQ(updated);
  };

  const handleOptionChange = (idx: number, val: string) => {
    const newOpts = [...editedQ.options];
    newOpts[idx] = val;
    setEditedQ({ ...editedQ, options: newOpts });
  };

  // Stream Selection Helpers
  const streamList = editedQ.stream_selection
    ? editedQ.stream_selection.split(',').map((s: string) => s.trim()).filter(Boolean)
    : [];

  const handleStreamToggle = (stream: string) => {
    let list = [...streamList];
    if (list.includes(stream)) {
      list = list.filter(s => s !== stream);
    } else {
      list = [...list, stream];
    }
    handleFieldChange('stream_selection', list.join(', '));
  };

  // Topic Selection Helpers
  const handleTopicSelectChange = (val: string) => {
    setLocalTopic(val);
    if (val === 'Other') {
      handleFieldChange('topic_selection', localCustomTopic);
    } else {
      handleFieldChange('topic_selection', val);
    }
  };

  const handleCustomTopicChange = (val: string) => {
    setLocalCustomTopic(val);
    handleFieldChange('topic_selection', val);
  };

  const handleSave = () => {
    const updated = { ...editedQ };
    if (isTF) {
      const isTrueVal = String(updated.correct_answer).toUpperCase() === 'TRUE';
      updated.is_true = isTrueVal;
    }
    onSave(updated);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/40 backdrop-blur-sm p-4 overflow-y-auto">
      <div className="relative bg-white rounded-2xl shadow-2xl max-w-[1400px] w-[95vw] h-[92vh] flex flex-col animate-in zoom-in-95 duration-200">

        {/* Close Button */}
        <button
          onClick={onClose}
          className="absolute top-4 right-4 p-2 text-gray-400 hover:text-gray-700 hover:bg-gray-100 rounded-full transition-colors focus:outline-none z-10"
          aria-label="Close modal"
        >
          <X className="h-6 w-6" />
        </button>

        {/* Header */}
        <div className="p-6 border-b border-slate-100 shrink-0 flex justify-between items-center">
          <div>
            <h2 className="text-xl font-bold text-slate-900 flex items-center gap-2">
              <Sliders className="w-5 h-5 text-[#0ea5e9]" />
              Edit Question Wizard
            </h2>
            <p className="text-sm text-slate-500 mt-1">Refine question contents, choices, explanations, and metadata tags.</p>
          </div>
        </div>

        {/* Body */}
        <div className="flex-1 overflow-y-auto p-4 lg:p-5 grid grid-cols-1 lg:grid-cols-12 gap-4 bg-slate-50/50 premium-scrollbar">

          {/* Left Column: All Content Editing */}
          <div className="lg:col-span-7 bg-white rounded-xl border border-slate-200 p-4 lg:p-5 shadow-sm flex flex-col gap-3 overflow-y-auto premium-scrollbar">

            {/* 1. Question Text Area */}
            <div className="flex flex-col gap-1 p-3 border border-slate-200 rounded-xl bg-white shadow-sm">
              <div className="flex justify-between items-center mb-1">
                <label className="premium-section-label">Question Text</label>
                <button
                  type="button"
                  onClick={() => setIsEditingQuestionText(!isEditingQuestionText)}
                  className="p-1 px-2 text-slate-500 hover:text-[#0ea5e9] hover:bg-slate-50 rounded transition-colors flex items-center gap-1.5 text-xs font-semibold border border-transparent hover:border-slate-100"
                >
                  {isEditingQuestionText ? (
                    <>
                      <Check className="w-3.5 h-3.5 text-emerald-600" />
                      <span className="text-emerald-600 text-[11px]">Done</span>
                    </>
                  ) : (
                    <>
                      <Pencil className="w-3.5 h-3.5" />
                      <span className="text-[11px]">Edit</span>
                    </>
                  )}
                </button>
              </div>

              {isEditingQuestionText ? (
                <textarea
                  value={editedQ.question_text || ''}
                  onChange={(e) => handleFieldChange('question_text', e.target.value)}
                  autoFocus
                  className="w-full min-h-[70px] border border-slate-200 rounded-xl p-2.5 text-sm text-slate-700 focus:ring-2 focus:ring-[#0ea5e9]/20 focus:border-[#0ea5e9] outline-none transition-all resize-y bg-white"
                  placeholder="Enter question text (LaTeX syntax supported)..."
                />
              ) : (
                <div
                  onClick={() => setIsEditingQuestionText(true)}
                  className="w-full min-h-[60px] border border-dashed border-slate-200 hover:border-slate-300 hover:bg-slate-50/50 rounded-xl p-2.5 transition-all cursor-pointer"
                >
                  {editedQ.question_text ? (
                    <div className="premium-question-text">
                      <MathText>{cleanLatexString(editedQ.question_text)}</MathText>
                    </div>
                  ) : (
                    <span className="text-sm text-slate-400 italic">No question text. Click to edit.</span>
                  )}
                </div>
              )}
            </div>

            {/* 2. Choices Input Grid */}
            {isMCQ && (
              <div className="flex flex-col gap-1 mt-1">
                <label className="premium-section-label">Choices</label>
                <div className="question-tab-container grid grid-cols-1 md:grid-cols-2 gap-3 w-full">
                  {editedQ.options.map((opt: string, oIdx: number) => {
                    const label = String.fromCharCode(65 + oIdx);
                    const isEditing = editingOptions[oIdx];
                    const isSelected = opt === editedQ.correct_answer;
                    return (
                      <div
                        key={oIdx}
                        onClick={() => {
                          if (!isEditing) {
                            handleFieldChange('correct_answer', opt);
                          }
                        }}
                        className={`question-tab flex flex-col gap-1 p-3 rounded-lg transition-all duration-200 ${isSelected ? 'selected' : ''
                          }`}
                      >
                        <div className="flex justify-between items-center mb-1">
                          <span className={`text-xs font-bold ${isSelected ? 'text-emerald-700' : 'text-slate-500'}`}>Option {label}</span>
                          <button
                            type="button"
                            onClick={(e) => {
                              e.stopPropagation();
                              const nextEditing = [...editingOptions];
                              nextEditing[oIdx] = !isEditing;
                              setEditingOptions(nextEditing);
                            }}
                            className={`p-1 px-2 rounded transition-colors flex items-center gap-1 text-xs font-semibold border border-transparent ${isSelected
                                ? 'text-emerald-600 hover:text-emerald-800 hover:bg-emerald-50'
                                : 'text-slate-500 hover:text-[#0ea5e9] hover:bg-slate-50 hover:border-slate-100'
                              }`}
                          >
                            {isEditing ? (
                              <>
                                <Check className="w-3 h-3 text-emerald-600" />
                                <span className="text-emerald-600 text-[10px]">Done</span>
                              </>
                            ) : (
                              <>
                                <Pencil className="w-3 h-3" />
                                <span className="text-[10px]">Edit</span>
                              </>
                            )}
                          </button>
                        </div>
                        {isEditing ? (
                          <textarea
                            value={opt}
                            onChange={(e) => handleOptionChange(oIdx, e.target.value)}
                            onClick={(e) => e.stopPropagation()}
                            autoFocus
                            className="w-full border border-slate-200 rounded-lg p-1.5 text-sm min-h-[45px] focus:ring-2 focus:ring-[#0ea5e9]/20 focus:border-[#0ea5e9] outline-none bg-white text-slate-800 resize-y"
                            placeholder={`Option ${label}`}
                          />
                        ) : (
                          <div
                            className="w-full min-h-[40px] border border-dashed border-transparent rounded-lg p-1.5 transition-all text-sm font-medium"
                          >
                            {opt ? (
                              <MathText>{cleanLatexString(opt)}</MathText>
                            ) : (
                              <span className="text-xs text-slate-400 italic">No option text. Click to edit.</span>
                            )}
                          </div>
                        )}
                      </div>
                    );
                  })}
                </div>
              </div>
            )}

            {/* 3. Explanation Text Area */}
            <div className="flex flex-col gap-1 mt-1.5 p-3 border border-slate-200 rounded-xl bg-white shadow-sm">
              <div className="flex justify-between items-center mb-1">
                <label className="premium-section-label">Explanation / Solution</label>
                <button
                  type="button"
                  onClick={() => setIsEditingExplanation(!isEditingExplanation)}
                  className="p-1 px-2 text-slate-500 hover:text-[#0ea5e9] hover:bg-slate-50 rounded transition-colors flex items-center gap-1.5 text-xs font-semibold border border-transparent hover:border-slate-100"
                >
                  {isEditingExplanation ? (
                    <>
                      <Check className="w-3.5 h-3.5 text-emerald-600" />
                      <span className="text-emerald-600 text-[11px]">Done</span>
                    </>
                  ) : (
                    <>
                      <Pencil className="w-3.5 h-3.5" />
                      <span className="text-[11px]">Edit</span>
                    </>
                  )}
                </button>
              </div>

              {isEditingExplanation ? (
                <textarea
                  value={editedQ.explanation || ''}
                  onChange={(e) => handleFieldChange('explanation', e.target.value)}
                  autoFocus
                  className="w-full min-h-[80px] border border-slate-200 rounded-xl p-2.5 text-sm text-slate-700 focus:ring-2 focus:ring-[#0ea5e9]/20 focus:border-[#0ea5e9] outline-none transition-all resize-y bg-white"
                  placeholder="Enter step-by-step solution..."
                />
              ) : (
                <div
                  onClick={() => setIsEditingExplanation(true)}
                  className="w-full min-h-[60px] border border-dashed border-slate-200 hover:border-slate-300 hover:bg-slate-50/50 rounded-xl p-2.5 transition-all cursor-pointer"
                >
                  {editedQ.explanation ? (
                    <div className="text-sm text-slate-700 leading-relaxed font-medium">
                      <MathText>{cleanLatexString(editedQ.explanation)}</MathText>
                    </div>
                  ) : (
                    <span className="text-sm text-slate-400 italic">No explanation text. Click to edit.</span>
                  )}
                </div>
              )}
            </div>

            {/* 4. Add Image Button Section */}
            <div className="flex items-center mt-1 shrink-0">
              <button
                type="button"
                onClick={handleAddImageClick}
                className="premium-add-image-btn"
              >
                Add Image
              </button>
              <input
                type="file"
                ref={fileInputRef}
                className="hidden"
                accept="image/*"
                onChange={(e) => {
                  const file = e.target.files?.[0];
                  if (file) {
                    alert(`Selected image: ${file.name} (Local selection only)`);
                  }
                }}
              />
            </div>

          </div>

          {/* Right Column: Correct Answer + Primary Tags */}
          <div className="lg:col-span-5 p-4 lg:p-5 flex flex-col justify-between overflow-y-auto premium-scrollbar premium-right-sidebar">
            <div className="space-y-6">

              {/* Correct Answer Section */}
              <div className="pb-6 border-b border-slate-100">
                {isMCQ && (
                  <div className="flex flex-col gap-2">
                    <label className="premium-section-label">Correct Answer Option</label>
                    <div className="flex items-center gap-2">
                      {editedQ.options.map((opt: string, oIdx: number) => {
                        const label = String.fromCharCode(65 + oIdx);
                        const isSel = opt === editedQ.correct_answer;
                        return (
                          <button
                            key={oIdx}
                            type="button"
                            onClick={() => handleFieldChange('correct_answer', opt)}
                            className={`px-4 py-2 text-sm font-bold rounded-lg transition-all ${isSel
                                ? 'premium-answer-btn-active'
                                : 'premium-answer-btn-inactive'
                              }`}
                          >
                            {label}
                          </button>
                        );
                      })}
                      <span className="text-xs text-slate-400 ml-2 truncate max-w-[200px]" title={editedQ.correct_answer}>
                        Selected: <MathText>{cleanLatexString(editedQ.correct_answer)}</MathText>
                      </span>
                    </div>
                  </div>
                )}

                {isTF && (
                  <div className="flex flex-col gap-2">
                    <label className="premium-section-label">Correct Answer</label>
                    <div className="flex items-center gap-3">
                      {['TRUE', 'FALSE'].map((val) => {
                        const isSel = String(editedQ.correct_answer).toUpperCase() === val;
                        return (
                          <button
                            key={val}
                            type="button"
                            onClick={() => handleFieldChange('correct_answer', val)}
                            className={`px-6 py-2 text-sm font-bold rounded-lg transition-all ${isSel
                                ? 'premium-answer-btn-active'
                                : 'premium-answer-btn-inactive'
                              }`}
                          >
                            {val}
                          </button>
                        );
                      })}
                    </div>
                  </div>
                )}

                {isNonMCQ && (
                  <div className="flex flex-col gap-1.5">
                    <label className="premium-section-label">Correct Answer</label>
                    <input
                      type="text"
                      className="w-full premium-dropdown text-sm text-slate-700"
                      value={editedQ.correct_answer || ''}
                      onChange={(e) => handleFieldChange('correct_answer', e.target.value)}
                      placeholder="Enter correct answer..."
                    />
                  </div>
                )}
              </div>

              {/* Tag Dropdowns (Stream, Topic, Difficulty) */}
              <div className="space-y-5">
                <h4 className="premium-section-heading uppercase">Classification & Tags</h4>

                {/* 1. Stream Selection */}
                <div className="flex flex-col gap-2">
                  <label className="premium-section-label">Stream Selection</label>
                  <div className="relative">
                    <button
                      type="button"
                      onClick={() => setIsStreamDropdownOpen(!isStreamDropdownOpen)}
                      className="w-full premium-dropdown focus:outline-none transition-all flex justify-between items-center text-sm font-semibold text-slate-800"
                    >
                      <span className="truncate">
                        {streamList.length > 0
                          ? streamList.join(', ')
                          : 'Select Stream(s)'}
                      </span>
                      <svg
                        className={`w-4 h-4 text-slate-500 transition-transform ${isStreamDropdownOpen ? 'rotate-180' : ''}`}
                        fill="none"
                        stroke="currentColor"
                        viewBox="0 0 24 24"
                      >
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M19 9l-7 7-7-7" />
                      </svg>
                    </button>

                    {isStreamDropdownOpen && (
                      <>
                        <div
                          className="fixed inset-0 z-10"
                          onClick={() => setIsStreamDropdownOpen(false)}
                        />
                        <div className="absolute left-0 right-0 mt-1 bg-white border border-slate-200 rounded-lg shadow-lg z-20 p-2 space-y-1 animate-in fade-in duration-100">
                          {['CBSE', 'NEET', 'JEE'].map(stream => {
                            const isChecked = streamList.includes(stream);
                            return (
                              <label
                                key={stream}
                                className="flex items-center gap-2 px-3 py-2 rounded-md hover:bg-slate-50 cursor-pointer text-sm font-semibold text-slate-700 select-none"
                              >
                                <input
                                  type="checkbox"
                                  checked={isChecked}
                                  onChange={() => handleStreamToggle(stream)}
                                  className="w-4 h-4 rounded border-slate-300 text-[#0ea5e9] focus:ring-[#0ea5e9]/20"
                                />
                                {stream}
                              </label>
                            );
                          })}
                        </div>
                      </>
                    )}
                  </div>
                </div>

                {/* 2. Topic Selection */}
                <div className="flex flex-col gap-2">
                  <label className="premium-section-label">Topic Selection</label>
                  {topicOptions && topicOptions.length > 0 ? (
                    <>
                      <select
                        value={localTopic}
                        onChange={(e) => handleTopicSelectChange(e.target.value)}
                        className="w-full premium-dropdown text-sm font-semibold text-slate-800"
                      >
                        <option value="">Select Topic</option>
                        {topicOptions.map((t: string) => (
                          <option key={t} value={t}>{t}</option>
                        ))}
                        <option value="Other">Other (Custom...)</option>
                      </select>
                      {localTopic === 'Other' && (
                        <input
                          type="text"
                          placeholder="Enter custom topic name"
                          value={localCustomTopic}
                          onChange={(e) => handleCustomTopicChange(e.target.value)}
                          className="w-full premium-dropdown mt-2 text-sm text-slate-800 placeholder:text-slate-400"
                        />
                      )}
                    </>
                  ) : (
                    <input
                      type="text"
                      placeholder="Enter topic name"
                      value={editedQ.topic_selection || ''}
                      onChange={(e) => handleFieldChange('topic_selection', e.target.value)}
                      className="w-full premium-dropdown text-sm font-semibold text-slate-800 placeholder:text-slate-400"
                    />
                  )}
                </div>

                {/* 3. Difficulty */}
                <div className="flex flex-col gap-2">
                  <label className="premium-section-label">Difficulty</label>
                  <select
                    value={editedQ.difficulty || ''}
                    onChange={(e) => handleFieldChange('difficulty', e.target.value)}
                    className="w-full premium-dropdown text-sm font-semibold text-slate-800"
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

                {/* 4. Cognitive Level (static) */}
                <div className="flex flex-col gap-2 mt-2">
                  <label className="premium-section-label">
                    Cognitive Level
                  </label>
                  <select
                    value={cognitiveLevel}
                    onChange={(e) => setCognitiveLevel(e.target.value)}
                    className="w-full premium-dropdown text-sm font-semibold text-slate-800"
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

              {/* Collapsible Classification Section */}
              <div className="border-t border-slate-100 pt-4 mt-4">
                <button
                  type="button"
                  onClick={() => setIsFiltersExpanded(!isFiltersExpanded)}
                  className="w-full flex items-center justify-between text-xs font-bold text-slate-700 uppercase tracking-wider hover:text-blue-600 transition-colors py-2"
                >
                  <span className="flex items-center gap-1.5">
                    ⚙️ {isFiltersExpanded ? 'Hide Classification Filters' : 'Show Classification Filters'}
                  </span>
                  {isFiltersExpanded ? <ChevronUp className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />}
                </button>

                {isFiltersExpanded && (
                  <div className="grid grid-cols-2 gap-4 mt-3 pt-3 border-t border-slate-50 animate-in fade-in slide-in-from-top-1 duration-150">

                    {/* Medium */}
                    <div className="flex flex-col gap-1">
                      <label className="text-[10px] font-bold text-slate-500 uppercase tracking-wider">Medium</label>
                      <select
                        value={editedQ.medium || ''}
                        onChange={(e) => handleFieldChange('medium', e.target.value)}
                        className="w-full premium-dropdown text-xs text-slate-700"
                      >
                        <option value="">Select Medium</option>
                        <option value="English">English</option>
                        <option value="Hindi">Hindi</option>
                      </select>
                    </div>

                    {/* Class */}
                    <div className="flex flex-col gap-1">
                      <label className="text-[10px] font-bold text-slate-500 uppercase tracking-wider">Class</label>
                      <select
                        value={editedQ.class || ''}
                        onChange={(e) => handleFieldChange('class', e.target.value)}
                        className="w-full premium-dropdown text-xs text-slate-700"
                      >
                        <option value="">Select Class</option>
                        {["Class 9", "Class 10", "Class 11", "Class 12"].map(cls => (
                          <option key={cls} value={cls}>{cls}</option>
                        ))}
                      </select>
                    </div>

                    {/* Subject */}
                    <div className="flex flex-col gap-1">
                      <label className="text-[10px] font-bold text-slate-500 uppercase tracking-wider">Subject</label>
                      <select
                        value={editedQ.subject || ''}
                        onChange={(e) => handleFieldChange('subject', e.target.value)}
                        className="w-full premium-dropdown text-xs text-slate-700"
                      >
                        <option value="">Select Subject</option>
                        {["Maths", "Physics", "Chemistry", "Biology"].map(sub => (
                          <option key={sub} value={sub}>{sub}</option>
                        ))}
                      </select>
                    </div>

                    {/* Sub-Subject */}
                    <div className="flex flex-col gap-1">
                      <label className="text-[10px] font-bold text-slate-500 uppercase tracking-wider">Sub-Subject</label>
                      <input
                        type="text"
                        value={editedQ.sub_subject || ''}
                        onChange={(e) => handleFieldChange('sub_subject', e.target.value)}
                        className="w-full premium-dropdown text-xs text-slate-700"
                        placeholder="e.g. Algebra"
                      />
                    </div>

                    {/* Unit Name */}
                    <div className="flex flex-col gap-1">
                      <label className="text-[10px] font-bold text-slate-500 uppercase tracking-wider">Unit Name</label>
                      <input
                        type="text"
                        value={editedQ.unit_name || ''}
                        onChange={(e) => handleFieldChange('unit_name', e.target.value)}
                        className="w-full premium-dropdown text-xs text-slate-700"
                        placeholder="Unit name"
                      />
                    </div>

                    {/* Chapter Name */}
                    <div className="flex flex-col gap-1">
                      <label className="text-[10px] font-bold text-slate-500 uppercase tracking-wider">Chapter Name</label>
                      <input
                        type="text"
                        value={editedQ.chapter_name || ''}
                        onChange={(e) => handleFieldChange('chapter_name', e.target.value)}
                        className="w-full premium-dropdown text-xs text-slate-700"
                        placeholder="Chapter name"
                      />
                    </div>

                  </div>
                )}
              </div>

            </div>
          </div>
        </div>

        {/* Footer */}
        <div className="border-t border-slate-100 bg-white p-4 flex justify-between items-center shrink-0 rounded-b-2xl">
          <button
            onClick={onClose}
            className="px-4 py-2 bg-white border border-rose-200 text-rose-600 font-semibold hover:bg-rose-50 active:scale-[0.98] rounded-lg shadow-sm transition-all text-sm cursor-pointer"
          >
            Cancel
          </button>
          <button
            onClick={handleSave}
            disabled={isSaving}
            className="premium-save-btn flex items-center justify-center gap-2 disabled:opacity-50 disabled:cursor-not-allowed"
          >
            {isSaving ? (
              <>
                <svg className="animate-spin -ml-1 mr-3 h-5 w-5 text-white inline-block" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                  <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                  <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                </svg>
                Saving Edits...
              </>
            ) : (
              "Save Changes"
            )}
          </button>
        </div>

      </div>
    </div>
  );
};

export default EditQuestionWizard;
