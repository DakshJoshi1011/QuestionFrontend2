import React from 'react';
import { X, Sliders, FileText, Database } from 'lucide-react';
import { MathText } from '../shared/MathText';
import { CONFIG } from '../../config';
import { getQuestionType } from '../../utils/questionUtils';

interface QuestionVerificationWizardProps {
  isReviewModalOpen: boolean;
  generatedQuestions: any[];
  currentQuestionIdx: number;
  setCurrentQuestionIdx: React.Dispatch<React.SetStateAction<number>>;
  handleDiscardReview: () => void;
  handleDontSaveAndNext: () => void;
  handleSaveQuestionStep: () => void;
  isSaving: boolean;
  selectedAnswer: string;
  setSelectedAnswer: (ans: string) => void;
  adminExplanation: string;
  setAdminExplanation: (exp: string) => void;
  modalStream: string[];
  setModalStream: (streams: string[]) => void;
  isStreamDropdownOpen: boolean;
  setIsStreamDropdownOpen: (open: boolean) => void;
  modalTopic: string;
  setModalTopic: (topic: string) => void;
  modalCustomTopic: string;
  setModalCustomTopic: (topic: string) => void;
  modalDifficulty: string;
  setModalDifficulty: (difficulty: string) => void;
  topicOptions: string[];
  medium: string;
  customMedium: string;
  studentClass: string;
  customClass: string;
  subjectName: string;
  customSubject: string;
  unitName: string;
  customUnit: string;
  chapterName: string;
  customChapter: string;
  batchDownloads: { json?: string; docx?: string; csv?: string } | null;
  cleanLatexString: (str: string) => string;
  getFilterVal: (selected: string, custom: string) => string;
}

export const QuestionVerificationWizard: React.FC<QuestionVerificationWizardProps> = ({
  isReviewModalOpen,
  generatedQuestions,
  currentQuestionIdx,
  setCurrentQuestionIdx,
  handleDiscardReview,
  handleDontSaveAndNext,
  handleSaveQuestionStep,
  isSaving,
  selectedAnswer,
  setSelectedAnswer,
  adminExplanation,
  setAdminExplanation,
  modalStream,
  setModalStream,
  isStreamDropdownOpen,
  setIsStreamDropdownOpen,
  modalTopic,
  setModalTopic,
  modalCustomTopic,
  setModalCustomTopic,
  modalDifficulty,
  setModalDifficulty,
  topicOptions,
  medium,
  customMedium,
  studentClass,
  customClass,
  subjectName,
  customSubject,
  unitName,
  customUnit,
  chapterName,
  customChapter,
  batchDownloads,
  cleanLatexString,
  getFilterVal
}) => {
  const fileInputRef = React.useRef<HTMLInputElement>(null);
  const [cognitiveLevel, setCognitiveLevel] = React.useState<string>('');

  const handleAddImageClick = () => {
    fileInputRef.current?.click();
  };

  if (!isReviewModalOpen || generatedQuestions.length === 0) return null;

  const currentQ = generatedQuestions[currentQuestionIdx];
  if (!currentQ) return null;

  const qType = getQuestionType(currentQ);
  const isTF = qType === 'true/false';
  const isNonMCQ = qType === 'short answer';
  const isMCQ = qType === 'mcq';

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/40 backdrop-blur-sm p-4">
      <div className="relative bg-white rounded-2xl shadow-2xl max-w-[1400px] w-[95vw] h-[92vh] flex flex-col animate-in zoom-in-95 duration-200">

        {/* Close Button */}
        <button
          onClick={handleDiscardReview}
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
              Question Verification Wizard
            </h2>
            <p className="text-sm text-slate-500 mt-1">Verify and tag the extracted question before saving individually.</p>
          </div>
          <span className="bg-blue-50 text-blue-700 border border-blue-100 text-xs font-bold px-3 py-1.5 rounded-full">
            Question {currentQuestionIdx + 1} of {generatedQuestions.length}
          </span>
        </div>

        {/* Body */}
        <div className="flex-1 overflow-y-auto p-4 lg:p-5 grid grid-cols-1 lg:grid-cols-12 gap-4 bg-slate-50/50 premium-scrollbar">
          {/* Left Column: Question Preview */}
          <div className="lg:col-span-7 bg-white rounded-xl border border-slate-200 p-4 lg:p-5 shadow-sm flex flex-col gap-3 overflow-y-auto premium-scrollbar">
            <div className="space-y-6">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <div className={`w-1.5 h-4 rounded-full ${isMCQ ? 'bg-[#0ea5e9]' : isTF ? 'bg-amber-500' : 'bg-indigo-500'}`}></div>
                  <span className="text-xs font-bold text-slate-500 uppercase tracking-wider">
                    {isTF ? "TRUE / FALSE" : isNonMCQ ? "NUMERICAL / SHORT ANSWER" : "MULTIPLE CHOICE"}
                  </span>
                </div>
              </div>

              <div className="text-slate-900 font-medium text-xl leading-relaxed">
                <span className="text-slate-400 mr-2">Q{currentQuestionIdx + 1}.</span>
                <MathText>{cleanLatexString(currentQ.question || currentQ.question_with_blank || currentQ.statement || '')}</MathText>
              </div>

              {isMCQ && (
                <div className="question-tab-container grid grid-cols-1 md:grid-cols-2 gap-3 w-full mt-4">
                  {currentQ.options.map((opt: string, oIdx: number) => {
                    const isCorrect = opt === selectedAnswer;
                    return (
                      <div
                        key={oIdx}
                        onClick={() => setSelectedAnswer(opt)}
                        className={`question-tab p-3 border rounded-xl shadow-sm transition-all duration-200 cursor-pointer ${isCorrect ? 'selected' : ''
                          }`}
                      >
                        <span className="font-bold mr-1.5">{String.fromCharCode(65 + oIdx)}.</span>
                        <MathText>{cleanLatexString(opt)}</MathText>
                      </div>
                    );
                  })}
                </div>
              )}

              {isTF && (
                <span className={`inline-block px-4 py-1.5 text-sm font-bold rounded-full border mt-4 ${String(currentQ.correct_answer || currentQ.answer || '').toUpperCase() === 'TRUE' || currentQ.is_true
                    ? 'bg-emerald-50 text-emerald-700 border-emerald-200'
                    : 'bg-rose-50 text-rose-700 border-rose-200'
                  }`}>
                  Answer: {String(currentQ.correct_answer || currentQ.answer || '').toUpperCase() === 'TRUE' || currentQ.is_true ? 'TRUE' : 'FALSE'}
                </span>
              )}

              {/* Solution / Explanation Section */}
              <div className="flex flex-col gap-1 p-3 border border-slate-200 rounded-xl bg-white shadow-sm mt-3">
                <label className="premium-section-label">Solution / Explanation Override</label>
                <textarea
                  className="w-full min-h-[100px] border border-slate-200 rounded-xl p-3 text-sm text-slate-700 focus:ring-2 focus:ring-[#0ea5e9]/20 focus:border-[#0ea5e9] outline-none transition-all resize-y bg-white"
                  placeholder="Add an internal step-by-step solution or change the existing generated explanation here..."
                  value={adminExplanation}
                  onChange={(e) => setAdminExplanation(e.target.value)}
                />
              </div>

              {/* Add Image Button Section */}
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

              {/* Batch Export Action Buttons */}
              {batchDownloads && (
                <div className="flex items-center gap-4 pt-4 border-t border-slate-100 mt-6">
                  <span className="text-xs font-bold text-slate-500 uppercase tracking-wider mr-2">Batch Downloads:</span>
                  {batchDownloads.csv && (
                    <a
                      href={`${CONFIG.API_BASE_URL}${batchDownloads.csv}`}
                      target="_blank"
                      rel="noreferrer"
                      className="flex items-center gap-2 bg-emerald-50 text-emerald-600 hover:bg-emerald-100 font-semibold px-4 py-2.5 rounded-lg border border-emerald-200 transition-all text-sm"
                    >
                      <FileText className="w-4 h-4" />
                      Download CSV
                    </a>
                  )}
                  {batchDownloads.docx && (
                    <a
                      href={`${CONFIG.API_BASE_URL}${batchDownloads.docx}`}
                      target="_blank"
                      rel="noreferrer"
                      className="flex items-center gap-2 bg-blue-50 text-blue-600 hover:bg-blue-100 font-semibold px-4 py-2.5 rounded-lg border border-blue-200 transition-all text-sm"
                    >
                      <FileText className="w-4 h-4" />
                      Download Word
                    </a>
                  )}
                  {batchDownloads.json && (
                    <a
                      href={`${CONFIG.API_BASE_URL}${batchDownloads.json}`}
                      target="_blank"
                      rel="noreferrer"
                      className="flex items-center gap-2 bg-amber-50 text-amber-600 hover:bg-amber-100 font-semibold px-4 py-2.5 rounded-lg border border-amber-200 transition-all text-sm"
                    >
                      <Database className="w-4 h-4" />
                      Download JSON
                    </a>
                  )}
                </div>
              )}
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
                      {currentQ.options.map((opt: string, oIdx: number) => {
                        const label = String.fromCharCode(65 + oIdx);
                        const isSel = opt === selectedAnswer;
                        return (
                          <button
                            key={oIdx}
                            type="button"
                            onClick={() => setSelectedAnswer(opt)}
                            className={`px-4 py-2 text-sm font-bold rounded-lg transition-all ${isSel
                                ? 'premium-answer-btn-active'
                                : 'premium-answer-btn-inactive'
                              }`}
                          >
                            {label}
                          </button>
                        );
                      })}
                      <span className="text-xs text-slate-400 ml-2 truncate max-w-[200px]" title={selectedAnswer}>
                        Selected: <MathText>{cleanLatexString(selectedAnswer)}</MathText>
                      </span>
                    </div>
                  </div>
                )}

                {isTF && (
                  <div className="flex flex-col gap-2">
                    <label className="premium-section-label">Correct Answer</label>
                    <div className="flex items-center gap-3">
                      {['TRUE', 'FALSE'].map((val) => {
                        const isSel = selectedAnswer.toUpperCase() === val;
                        return (
                          <button
                            key={val}
                            type="button"
                            onClick={() => setSelectedAnswer(val)}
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
                      value={selectedAnswer || ''}
                      onChange={(e) => setSelectedAnswer(e.target.value)}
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
                        {modalStream.length > 0
                          ? modalStream.join(', ')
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
                            const isChecked = modalStream.includes(stream);
                            return (
                              <label
                                key={stream}
                                className="flex items-center gap-2 px-3 py-2 rounded-md hover:bg-slate-50 cursor-pointer text-sm font-semibold text-slate-700 select-none"
                              >
                                <input
                                  type="checkbox"
                                  checked={isChecked}
                                  onChange={() => {
                                    if (isChecked) {
                                      setModalStream(modalStream.filter(s => s !== stream));
                                    } else {
                                      setModalStream([...modalStream, stream]);
                                    }
                                  }}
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
                  {topicOptions.length > 0 ? (
                    <>
                      <select
                        value={modalTopic}
                        onChange={(e) => setModalTopic(e.target.value)}
                        className="w-full premium-dropdown text-sm font-semibold text-slate-800"
                      >
                        <option value="">Select Topic</option>
                        {topicOptions.map((t: string) => (
                          <option key={t} value={t}>{t}</option>
                        ))}
                        <option value="Other">Other (Custom...)</option>
                      </select>
                      {modalTopic === 'Other' && (
                        <input
                          type="text"
                          placeholder="Enter custom topic name"
                          value={modalCustomTopic}
                          onChange={(e) => setModalCustomTopic(e.target.value)}
                          className="w-full premium-dropdown mt-2 text-sm text-slate-800 placeholder:text-slate-400"
                        />
                      )}
                    </>
                  ) : (
                    <input
                      type="text"
                      placeholder="Enter topic name"
                      value={modalTopic}
                      onChange={(e) => setModalTopic(e.target.value)}
                      className="w-full premium-dropdown text-sm font-semibold text-slate-800 placeholder:text-slate-400"
                    />
                  )}
                </div>

                {/* 3. Difficulty */}
                <div className="flex flex-col gap-2">
                  <label className="premium-section-label">Difficulty</label>
                  <select
                    value={modalDifficulty}
                    onChange={(e) => setModalDifficulty(e.target.value)}
                    className="w-full premium-dropdown text-sm font-semibold text-slate-800"
                  >
                    <option value="">Select Difficulty</option>
                    <option value="1">1</option>
                    <option value="2">2</option>
                    <option value="3">3</option>
                    <option value="4">4</option>
                    <option value="5">5</option>
                    <option value="6">6</option>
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
            </div>

            {/* Sub-Info Badges for metadata confirmation */}
            <div className="mt-8 pt-6 border-t border-slate-100 space-y-3">
              <h5 className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">
                Current Document Context
              </h5>
              <div className="flex flex-wrap gap-1.5">
                <span className="text-[10px] font-bold px-2.5 py-0.5 rounded-full border bg-blue-50 text-blue-700 border-blue-200">
                  Medium: {getFilterVal(medium, customMedium) || '-'}
                </span>
                <span className="text-[10px] font-bold px-2.5 py-0.5 rounded-full border bg-blue-50 text-blue-700 border-blue-200">
                  Class: {getFilterVal(studentClass, customClass) || '-'}
                </span>
                <span className="text-[10px] font-bold px-2.5 py-0.5 rounded-full border bg-emerald-50 text-emerald-700 border-emerald-200">
                  Subject: {getFilterVal(subjectName, customSubject) || '-'}
                </span>
                <span className="text-[10px] font-bold px-2.5 py-0.5 rounded-full border bg-amber-50 text-amber-700 border-amber-200">
                  Unit: {getFilterVal(unitName, customUnit) || '-'}
                </span>
                <span className="text-[10px] font-bold px-2.5 py-0.5 rounded-full border bg-amber-50 text-amber-700 border-amber-200">
                  Chapter: {getFilterVal(chapterName, customChapter) || '-'}
                </span>
              </div>
            </div>
          </div>
        </div>

        {/* Footer */}
        <div className="border-t border-slate-100 bg-white p-4 flex justify-between items-center shrink-0 rounded-b-2xl">
          <button
            onClick={handleDiscardReview}
            className="px-4 py-2 bg-white border border-rose-200 text-rose-600 font-semibold hover:bg-rose-50 active:scale-[0.98] rounded-lg shadow-sm transition-all text-sm cursor-pointer"
          >
            Discard & Exit
          </button>
          <div className="flex gap-3">
            <button
              onClick={() => setCurrentQuestionIdx(prev => Math.max(0, prev - 1))}
              disabled={currentQuestionIdx === 0}
              className="px-4 py-2 bg-white border border-slate-200 text-slate-700 font-semibold hover:bg-slate-50 disabled:opacity-50 disabled:cursor-not-allowed transition-all rounded-lg active:scale-[0.98] shadow-sm text-sm"
            >
              Previous
            </button>
            <button
              onClick={handleDontSaveAndNext}
              className="px-4 py-2 bg-white border border-slate-200 text-slate-700 font-semibold hover:bg-slate-50 active:scale-[0.98] rounded-lg shadow-sm transition-all text-sm cursor-pointer"
            >
              Don't Save & Next
            </button>
            <button
              onClick={handleSaveQuestionStep}
              disabled={isSaving}
              className="px-5 py-2 bg-[#0ea5e9] text-white font-bold hover:bg-[#0284c7] active:scale-[0.98] transition-all rounded-lg shadow-[0_8px_30px_rgb(0,0,0,0.08)] flex items-center justify-center gap-2 text-sm disabled:opacity-50 disabled:cursor-not-allowed cursor-pointer"
            >
              {isSaving ? (
                <>
                  <svg className="animate-spin -ml-1 mr-3 h-5 w-5 text-white inline-block" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                    <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                    <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                  </svg>
                  Saving...
                </>
              ) : (
                currentQuestionIdx === generatedQuestions.length - 1 ? "Save & Finish" : "Save & Next"
              )}
            </button>
          </div>
        </div>

      </div>
    </div>
  );
};

export default QuestionVerificationWizard;
