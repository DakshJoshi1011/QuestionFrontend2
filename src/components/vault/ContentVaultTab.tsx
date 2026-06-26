import React from 'react';
import { FolderOpen, Search, Trash2, ChevronDown, ChevronUp, Check } from 'lucide-react';
import { MathText } from '../shared/MathText';

interface ContentVaultTabProps {
  isVaultQuestionsLoading: boolean;
  vaultQuestionsSlice: any[];
  expandedBatches: any[];
  toggleBatch: (id: any) => void;
  expandedRows: any[];
  toggleRow: (id: any) => void;
  setEditingQuestion: (q: any) => void;
  setIsEditModalOpen: (open: boolean) => void;
  handleDeleteVaultEntry: (id: number) => Promise<void>;
  handleClearVaultFilters: () => void;
  setActiveTab: (tab: string) => void;
  setOffset: React.Dispatch<React.SetStateAction<number>>;
  offset: number;
  filteredVaultQuestions: any[];
  setApiOffset: React.Dispatch<React.SetStateAction<number>>;
  hasMoreApiRecords: boolean;

  // Filters State
  vaultMedium: string;
  setVaultMedium: (val: string) => void;
  vaultStream: string;
  setVaultStream: (val: string) => void;
  vaultClass: string;
  setVaultClass: (val: string) => void;
  vaultSubject: string;
  setVaultSubject: (val: string) => void;
  vaultSubSubject: string;
  setVaultSubSubject: (val: string) => void;
  vaultUnit: string;
  setVaultUnit: (val: string) => void;
  vaultChapter: string;
  setVaultChapter: (val: string) => void;
  vaultTopic: string;
  setVaultTopic: (val: string) => void;
  vaultSubTopic: string;
  setVaultSubTopic: (val: string) => void;
  vaultDifficulty: string;
  setVaultDifficulty: (val: string) => void;
  isVaultFiltersExpanded: boolean;
  setIsVaultFiltersExpanded: (open: boolean) => void;

  // Filter Options Lists
  vaultClassOptions: string[];
  vaultSubjectOptions: string[];
  vaultSubSubjectOptions: string[];
  vaultUnitOptions: string[];
  vaultChapterOptions: string[];
  vaultTopicOptions: string[];

  // Helpers
  cleanLatexString: (str: string) => string;
  getFilterVal: (selected: string, custom: string) => string;
}

export const ContentVaultTab: React.FC<ContentVaultTabProps> = ({
  isVaultQuestionsLoading,
  vaultQuestionsSlice,
  expandedBatches,
  toggleBatch,
  expandedRows,
  toggleRow,
  setEditingQuestion,
  setIsEditModalOpen,
  handleDeleteVaultEntry,
  handleClearVaultFilters,
  setActiveTab,
  setOffset,
  offset,
  filteredVaultQuestions,
  setApiOffset,
  hasMoreApiRecords,

  // Filters State
  vaultMedium,
  setVaultMedium,
  vaultStream,
  setVaultStream,
  vaultClass,
  setVaultClass,
  vaultSubject,
  setVaultSubject,
  vaultSubSubject,
  setVaultSubSubject,
  vaultUnit,
  setVaultUnit,
  vaultChapter,
  setVaultChapter,
  vaultTopic,
  setVaultTopic,
  vaultSubTopic,
  setVaultSubTopic,
  vaultDifficulty,
  setVaultDifficulty,
  isVaultFiltersExpanded,
  setIsVaultFiltersExpanded,

  // Filter Options
  vaultClassOptions,
  vaultSubjectOptions,
  vaultSubSubjectOptions,
  vaultUnitOptions,
  vaultChapterOptions,
  vaultTopicOptions,

  // Helpers
  cleanLatexString,
  getFilterVal
}) => {
  const getOptionLetter = (idx: number) => String.fromCharCode(65 + idx);

  return (
    <div className="flex flex-col gap-6 animate-in fade-in duration-200">
      {/* Back Button positioned at top-left */}
      <div className="flex items-center">
        <button
          onClick={() => setActiveTab('upload')}
          className="px-4 py-2 bg-white border border-slate-200 text-slate-700 font-semibold hover:bg-slate-50 active:scale-[0.98] rounded-lg shadow-sm transition-all flex items-center gap-2 text-sm cursor-pointer"
        >
          &larr; Back to Generate Questions
        </button>
      </div>

      {/* Vault Header Card */}
      <div className="bg-white rounded-2xl shadow-[0_8px_30px_rgb(0,0,0,0.04)] border border-slate-100/80 p-6 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h3 className="text-lg font-bold text-slate-900 flex items-center gap-2">
            <FolderOpen className="w-5 h-5 text-[#0ea5e9]" />
            Content Vault CMS
          </h3>
          <p className="text-sm text-slate-500 mt-1">
            Viewing previously generated questions from the database.
          </p>
        </div>
      </div>

      {/* Always-visible Quick Filters */}
      <div className="bg-white rounded-2xl shadow-[0_8px_30px_rgb(0,0,0,0.04)] border border-slate-100/80 p-6 flex flex-col gap-4">
        <h4 className="text-xs font-bold text-slate-700 uppercase tracking-wider">Quick Filters</h4>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          {/* Class */}
          <div className="flex flex-col gap-1.5">
            <label className="text-xs font-bold text-slate-500 uppercase tracking-wider">Class</label>
            <select
              value={vaultClass}
              onChange={(e) => {
                setVaultClass(e.target.value);
                setVaultSubSubject('');
                setVaultUnit('');
                setVaultChapter('');
                setVaultTopic('');
                setVaultSubTopic('');
                setOffset(0);
              }}
              className="px-3 py-2 rounded-lg border border-slate-200 bg-slate-50 text-xs font-semibold text-slate-800 focus:outline-none focus:ring-2 focus:ring-[#0ea5e9]/20 focus:border-[#0ea5e9] transition-all"
            >
              <option value="">All Classes</option>
              {vaultClassOptions.map(cls => (
                <option key={cls} value={cls}>{cls}</option>
              ))}
            </select>
          </div>

          {/* Stream Selection */}
          <div className="flex flex-col gap-1.5">
            <label className="text-xs font-bold text-slate-500 uppercase tracking-wider">Stream Selection</label>
            <select
              value={vaultStream}
              onChange={(e) => {
                setVaultStream(e.target.value);
                setVaultSubSubject('');
                setVaultUnit('');
                setVaultChapter('');
                setVaultTopic('');
                setVaultSubTopic('');
                setOffset(0);
              }}
              className="px-3 py-2 rounded-lg border border-slate-200 bg-slate-50 text-xs font-semibold text-slate-800 focus:outline-none focus:ring-2 focus:ring-[#0ea5e9]/20 focus:border-[#0ea5e9] transition-all"
            >
              <option value="">All Streams</option>
              {["CBSE", "NEET", "JEE"].map(stream => (
                <option key={stream} value={stream}>{stream}</option>
              ))}
            </select>
          </div>

          {/* Subject */}
          <div className="flex flex-col gap-1.5">
            <label className="text-xs font-bold text-slate-500 uppercase tracking-wider">Subject</label>
            <select
              value={vaultSubject}
              onChange={(e) => {
                setVaultSubject(e.target.value);
                setVaultSubSubject('');
                setVaultUnit('');
                setVaultChapter('');
                setVaultTopic('');
                setVaultSubTopic('');
                setOffset(0);
              }}
              className="px-3 py-2 rounded-lg border border-slate-200 bg-slate-50 text-xs font-semibold text-slate-800 focus:outline-none focus:ring-2 focus:ring-[#0ea5e9]/20 focus:border-[#0ea5e9] transition-all"
            >
              <option value="">All Subjects</option>
              {vaultSubjectOptions.map(sub => (
                <option key={sub} value={sub}>{sub}</option>
              ))}
            </select>
          </div>
        </div>
      </div>

      {/* Expandable Advanced Filter Panel */}
      <div className="bg-white rounded-2xl shadow-[0_8px_30px_rgb(0,0,0,0.04)] border border-slate-100/80 p-6">
        <div className="flex items-center justify-between">
          <button
            onClick={() => setIsVaultFiltersExpanded(!isVaultFiltersExpanded)}
            className="flex items-center gap-2 text-sm font-semibold text-slate-700 hover:text-[#0ea5e9] transition-colors"
          >
            <Search className="w-4 h-4 text-slate-400" />
            {isVaultFiltersExpanded ? "Hide Advanced Filters" : "Show Advanced Filters"}
            <span className="text-xs px-2 py-0.5 bg-slate-100 text-slate-500 rounded-full font-medium">
              {(vaultMedium || vaultStream || vaultClass || vaultSubject || vaultSubSubject || vaultUnit || vaultChapter || vaultTopic || vaultSubTopic || vaultDifficulty) ? 'Active Filters' : 'All Records'}
            </span>
          </button>
          
          {(vaultMedium || vaultStream || vaultClass || vaultSubject || vaultSubSubject || vaultUnit || vaultChapter || vaultTopic || vaultSubTopic || vaultDifficulty) && (
            <button
              onClick={handleClearVaultFilters}
              className="text-xs font-semibold px-2.5 py-1 bg-white border border-rose-200 text-rose-600 hover:bg-rose-50 active:scale-[0.98] rounded-lg transition-all flex items-center gap-1.5 cursor-pointer"
            >
              <Trash2 className="w-3.5 h-3.5" />
              Clear All Filters
            </button>
          )}
        </div>

        {isVaultFiltersExpanded && (
          <div className="grid grid-cols-1 md:grid-cols-3 lg:grid-cols-4 gap-4 mt-6 pt-6 border-t border-slate-100/80 animate-in fade-in slide-in-from-top-2 duration-200">
            {/* Medium Dropdown */}
            <div className="flex flex-col gap-1.5">
              <label className="text-xs font-bold text-slate-500 uppercase tracking-wider">Medium</label>
              <select
                value={vaultMedium}
                onChange={(e) => {
                  setVaultMedium(e.target.value);
                  setVaultSubSubject('');
                  setVaultUnit('');
                  setVaultChapter('');
                  setOffset(0);
                }}
                className="px-3 py-2 rounded-lg border border-slate-200 bg-slate-50 text-xs font-semibold text-slate-800 focus:outline-none focus:ring-2 focus:ring-[#0ea5e9]/20 focus:border-[#0ea5e9] transition-all"
              >
                <option value="">All Mediums</option>
                <option value="English">English</option>
                <option value="Hindi">Hindi</option>
              </select>
            </div>

            {/* Sub-Subject */}
            <div className="flex flex-col gap-1.5">
              <label className="text-xs font-bold text-slate-500 uppercase tracking-wider">Sub-Subject</label>
              <select
                value={vaultSubSubject}
                onChange={(e) => {
                  setVaultSubSubject(e.target.value);
                  setVaultUnit('');
                  setVaultChapter('');
                  setVaultTopic('');
                  setVaultSubTopic('');
                  setOffset(0);
                }}
                disabled={!vaultSubject}
                className="px-3 py-2 rounded-lg border border-slate-200 bg-slate-50 text-xs font-semibold text-slate-800 focus:outline-none focus:ring-2 focus:ring-[#0ea5e9]/20 focus:border-[#0ea5e9] transition-all disabled:opacity-50 disabled:cursor-not-allowed"
              >
                <option value="">All Sub-Subjects</option>
                {vaultSubSubjectOptions.map(subSub => (
                  <option key={subSub} value={subSub}>{subSub}</option>
                ))}
              </select>
            </div>

            {/* Unit Name */}
            <div className="flex flex-col gap-1.5">
              <label className="text-xs font-bold text-slate-500 uppercase tracking-wider">Unit Name</label>
              <select
                value={vaultUnit}
                onChange={(e) => {
                  setVaultUnit(e.target.value);
                  setVaultChapter('');
                  setVaultTopic('');
                  setVaultSubTopic('');
                  setOffset(0);
                }}
                disabled={!vaultSubSubject}
                className="px-3 py-2 rounded-lg border border-slate-200 bg-slate-50 text-xs font-semibold text-slate-800 focus:outline-none focus:ring-2 focus:ring-[#0ea5e9]/20 focus:border-[#0ea5e9] transition-all disabled:opacity-50 disabled:cursor-not-allowed"
              >
                <option value="">All Units</option>
                {vaultUnitOptions.map(unit => (
                  <option key={unit} value={unit}>{unit}</option>
                ))}
              </select>
            </div>

            {/* Chapter Name */}
            <div className="flex flex-col gap-1.5 md:col-span-2">
              <label className="text-xs font-bold text-slate-500 uppercase tracking-wider">Chapter Name</label>
              <select
                value={vaultChapter}
                onChange={(e) => {
                  setVaultChapter(e.target.value);
                  setVaultTopic('');
                  setVaultSubTopic('');
                  setOffset(0);
                }}
                disabled={!vaultUnit}
                className="px-3 py-2 rounded-lg border border-slate-200 bg-slate-50 text-xs font-semibold text-slate-800 focus:outline-none focus:ring-2 focus:ring-[#0ea5e9]/20 focus:border-[#0ea5e9] transition-all disabled:opacity-50 disabled:cursor-not-allowed"
              >
                <option value="">All Chapters</option>
                {vaultChapterOptions.map(ch => (
                  <option key={ch} value={ch}>{ch}</option>
                ))}
              </select>
            </div>

            {/* Topic */}
            <div className="flex flex-col gap-1.5 md:col-span-1">
              <label className="text-xs font-bold text-slate-500 uppercase tracking-wider">Topic</label>
              {vaultTopicOptions.length > 0 ? (
                <select
                  value={vaultTopic}
                  onChange={(e) => {
                    setVaultTopic(e.target.value);
                    setVaultSubTopic('');
                    setOffset(0);
                  }}
                  className="px-3 py-2 rounded-lg border border-slate-200 bg-slate-50 text-xs font-semibold text-slate-800 focus:outline-none focus:ring-2 focus:ring-[#0ea5e9]/20 focus:border-[#0ea5e9] transition-all"
                >
                  <option value="">All Topics</option>
                  {vaultTopicOptions.map((t: string) => (
                    <option key={t} value={t}>{t}</option>
                  ))}
                </select>
              ) : (
                <input
                  type="text"
                  placeholder="All Topics"
                  value={vaultTopic}
                  onChange={(e) => {
                    setVaultTopic(e.target.value);
                    setOffset(0);
                  }}
                  className="px-3 py-2 rounded-lg border border-slate-200 bg-slate-50 text-xs font-semibold text-slate-800 focus:outline-none focus:ring-2 focus:ring-[#0ea5e9]/20 focus:border-[#0ea5e9] transition-all"
                />
              )}
            </div>

            {/* Sub-Topic */}
            <div className="flex flex-col gap-1.5 md:col-span-1">
              <label className="text-xs font-bold text-slate-500 uppercase tracking-wider">Sub-Topic</label>
              <input
                type="text"
                placeholder="All Sub-Topics"
                value={vaultSubTopic}
                onChange={(e) => {
                  setVaultSubTopic(e.target.value);
                  setOffset(0);
                }}
                className="px-3 py-2 rounded-lg border border-slate-200 bg-slate-50 text-xs font-semibold text-slate-800 focus:outline-none focus:ring-2 focus:ring-[#0ea5e9]/20 focus:border-[#0ea5e9] transition-all"
              />
            </div>

            {/* Difficulty Tag */}
            <div className="flex flex-col gap-1.5 md:col-span-1">
              <label className="text-xs font-bold text-slate-500 uppercase tracking-wider">Difficulty Tag</label>
              <select
                value={vaultDifficulty}
                onChange={(e) => {
                  setVaultDifficulty(e.target.value);
                  setOffset(0);
                }}
                className="px-3 py-2 rounded-lg border border-slate-200 bg-slate-50 text-xs font-semibold text-slate-800 focus:outline-none focus:ring-2 focus:ring-[#0ea5e9]/20 focus:border-[#0ea5e9] transition-all"
              >
                <option value="">All Difficulties</option>
                <option value="1">1</option>
                <option value="2">2</option>
                <option value="3">3</option>
                <option value="4">4</option>
                <option value="5">5</option>
                <option value="6">6</option>
              </select>
            </div>
          </div>
        )}
      </div>

      {/* Vault Content */}
      {isVaultQuestionsLoading && vaultQuestionsSlice.length === 0 ? (
        <div className="space-y-4 animate-in fade-in">
          {[1, 2, 3].map((i) => (
            <div key={i} className="bg-white border border-slate-100/80 rounded-xl p-6 shadow-[0_8px_30px_rgb(0,0,0,0.04)] space-y-3">
              <div className="h-4 bg-slate-100 rounded animate-pulse w-1/4" />
              <div className="h-6 bg-slate-100 rounded animate-pulse w-3/4" />
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mt-4">
                <div className="h-12 bg-slate-100 rounded animate-pulse w-full" />
                <div className="h-12 bg-slate-100 rounded animate-pulse w-full" />
              </div>
              <div className="h-16 bg-slate-100 rounded animate-pulse w-full mt-4" />
            </div>
          ))}
        </div>
      ) : vaultQuestionsSlice.length === 0 ? (
        <div className="bg-white rounded-xl shadow-[0_8px_30px_rgb(0,0,0,0.04)] border border-slate-100/80 p-12 text-center">
          <FolderOpen className="w-12 h-12 text-slate-300 mx-auto mb-4" />
          <h4 className="text-slate-700 font-medium text-lg mb-1">No Records Found</h4>
          <p className="text-slate-500 text-sm">The content vault is currently empty or no questions match the filters.</p>
        </div>
      ) : (
        <div className="space-y-6">
          <div className="space-y-8 mt-4">
            {vaultQuestionsSlice.map((batch: any, bIdx: number) => (
              <div key={batch.id || bIdx} className="bg-slate-50 border border-slate-200 rounded-2xl overflow-hidden shadow-sm">
                <div 
                  className="bg-slate-100 border-b border-slate-200 px-6 py-4 flex justify-between items-center cursor-pointer hover:bg-slate-200/50 transition-colors"
                  onClick={() => toggleBatch(batch.id || bIdx)}
                >
                  <div className="flex items-center gap-3">
                    {expandedBatches.includes(batch.id || bIdx) ? (
                      <ChevronUp className="w-5 h-5 text-slate-500 shrink-0" />
                    ) : (
                      <ChevronDown className="w-5 h-5 text-slate-500 shrink-0" />
                    )}
                    <div>
                      <h2 className="text-lg font-bold text-slate-800">
                        {batch.book_title || batch.pdf_name || `Batch ${batch.short_id || batch.id}`}
                      </h2>
                      {(() => {
                        const timeStr = batch.created_at || batch.timestamp || batch.creation_time;
                        if (!timeStr) return null;
                        const date = new Date(timeStr);
                        if (isNaN(date.getTime())) return null;
                        return (
                          <p className="text-xs text-slate-500 mt-0.5 font-medium">
                            Pushed on {date.toLocaleString('en-IN', { 
                              day: '2-digit', month: 'short', year: 'numeric', hour: '2-digit', minute: '2-digit' 
                            })}
                          </p>
                        );
                      })()}
                    </div>
                  </div>
                  <span className="text-sm font-semibold text-slate-500 bg-white border border-slate-200 px-3 py-1 rounded-full">
                    {batch.questions.length} Questions
                  </span>
                </div>
                {expandedBatches.includes(batch.id || bIdx) && (
                  <div className="overflow-x-auto">
                    <table className="w-full border-collapse">
                      <tbody>
                        {batch.questions.map((item: any, qIdx: number) => {
                          let diffBadgeColor = "bg-slate-50 text-slate-700 border-slate-200";
                          if (item.difficulty === '1' || item.difficulty === '2') {
                            diffBadgeColor = "bg-emerald-50 text-emerald-700 border-emerald-200";
                          } else if (item.difficulty === '3' || item.difficulty === '4') {
                            diffBadgeColor = "bg-amber-50 text-amber-700 border-amber-200";
                          } else if (item.difficulty === '5' || item.difficulty === '6') {
                            diffBadgeColor = "bg-rose-50 text-rose-700 border-rose-200";
                          }

                          let optionsArray = [];
                          if (item.options) {
                            try { optionsArray = typeof item.options === 'string' ? JSON.parse(item.options) : item.options; }
                            catch (e) { optionsArray = []; }
                          }

                          const isExpanded = expandedRows.includes(item.id || qIdx);

                          return (
                            <React.Fragment key={item.id || qIdx}>
                              <tr className="bg-white border-b border-slate-100 last:border-0 hover:bg-slate-50/50 transition-colors">
                                {/* Left Content Column */}
                                <td className="p-6 w-[68%] align-top text-left border-r border-slate-100">
                                  <div className="pr-8 flex flex-col space-y-3">
                                    <h3 className="text-base font-semibold text-slate-800 leading-relaxed tracking-wide">
                                      <MathText>{cleanLatexString(item.question_text || '')}</MathText>
                                    </h3>

                                    {Array.isArray(optionsArray) && optionsArray.length > 0 ? (
                                      <div className="grid grid-cols-2 gap-3 mt-2">
                                        {optionsArray.map((choice: string, oIdx: number) => {
                                          const letter = getOptionLetter(oIdx);
                                          const isCorrect = item.correct_answer && (
                                            item.correct_answer.includes(`(${letter.toLowerCase()})`) || 
                                            item.correct_answer.includes(`(${letter.toUpperCase()})`) ||
                                            item.correct_answer.includes(`${letter}.`) ||
                                            item.correct_answer === choice ||
                                            item.correct_answer.toLowerCase() === letter.toLowerCase()
                                          );
                                          return (
                                            <div 
                                              key={oIdx} 
                                              className={`border rounded-lg px-4 py-2 text-sm font-medium transition-colors ${
                                                isCorrect
                                                  ? 'bg-emerald-50 border-emerald-400 text-emerald-800 shadow-sm'
                                                  : 'bg-slate-50 border-slate-200/60 text-slate-600'
                                              }`}
                                            >
                                              <span className={`font-bold mr-1 ${isCorrect ? 'text-emerald-700' : 'text-slate-500'}`}>{letter}.</span>
                                              <MathText>{cleanLatexString(choice)}</MathText>
                                              {isCorrect && (
                                                <span className="ml-2 inline-flex items-center">
                                                  <Check className="w-4 h-4 text-emerald-600" />
                                                </span>
                                              )}
                                            </div>
                                          );
                                        })}
                                      </div>
                                    ) : item.correct_answer ? (
                                      <div className="mt-3 bg-emerald-50 border border-emerald-200 rounded-lg p-3">
                                        <span className="text-xs font-bold uppercase tracking-wider text-emerald-700 block mb-1">Answer:</span>
                                        <div className="text-emerald-900 font-medium">
                                          <MathText>{cleanLatexString(item.correct_answer)}</MathText>
                                        </div>
                                      </div>
                                    ) : null}

                                     <div className="flex items-center gap-2 mt-3">
                                       <button
                                         onClick={() => toggleRow(item.id || qIdx)}
                                         className="flex items-center gap-1.5 text-xs font-semibold text-slate-700 bg-white hover:bg-slate-50 border border-slate-200 rounded-lg px-2.5 py-1.5 shadow-sm transition-all active:scale-[0.98]"
                                       >
                                         <span>📋 View Explanation</span>
                                         {isExpanded ? (
                                           <ChevronUp className="w-3.5 h-3.5" />
                                         ) : (
                                           <ChevronDown className="w-3.5 h-3.5" />
                                         )}
                                       </button>
                                       <button
                                         onClick={() => {
                                           setEditingQuestion({ ...item });
                                           setIsEditModalOpen(true);
                                         }}
                                         className="text-xs font-semibold px-2.5 py-1.5 bg-white border border-slate-200 rounded-lg text-slate-700 hover:bg-slate-50 active:scale-[0.98] shadow-sm transition-all cursor-pointer"
                                       >
                                         Edit
                                       </button>
                                       <button 
                                         onClick={() => handleDeleteVaultEntry(item.id)}
                                         className="text-xs font-semibold px-2.5 py-1.5 bg-white border border-rose-200 rounded-lg text-rose-600 hover:bg-rose-50 active:scale-[0.98] shadow-sm transition-all cursor-pointer"
                                       >
                                         Delete
                                       </button>
                                     </div>
                                  </div>
                                </td>

                                {/* Right Metadata Column */}
                                <td className="p-6 w-[32%] align-top">
                                  <div className="flex flex-wrap gap-1.5 items-start">
                                    {/* Stream Tag */}
                                    <span 
                                      className="text-[11px] font-semibold px-2.5 py-1 rounded-full border bg-blue-50 text-blue-700 border-blue-200 shadow-sm truncate max-w-full"
                                      title={`Stream: ${getFilterVal(item.stream_selection, '') || 'ALL'}`}
                                    >
                                      <strong>Stream:</strong> {getFilterVal(item.stream_selection, '') || 'ALL'}
                                    </span>

                                    {/* Difficulty Tag */}
                                    <span 
                                      className={`text-[11px] font-semibold px-2.5 py-1 rounded-full border shadow-sm truncate max-w-full ${diffBadgeColor}`}
                                      title={`Difficulty: ${item.difficulty || '-'}`}
                                    >
                                      <strong>Lvl:</strong> {item.difficulty || '-'}
                                    </span>

                                    {/* Subject Tag */}
                                    <span 
                                      className="text-[11px] font-semibold px-2.5 py-1 rounded-full border bg-emerald-50 text-emerald-700 border-emerald-200 shadow-sm truncate max-w-full"
                                      title={`Subject: ${getFilterVal(item.subject, '') || '-'}`}
                                    >
                                      <strong>Subj:</strong> {getFilterVal(item.subject, '') || '-'}
                                    </span>

                                    {/* Topic Tag */}
                                    <span 
                                      className="text-[11px] font-semibold px-2.5 py-1 rounded-full border bg-amber-50 text-amber-700 border-amber-200 shadow-sm truncate max-w-full"
                                      title={`Topic: ${getFilterVal(item.topic_selection, '') || '-'}`}
                                    >
                                      <strong>Topic:</strong> {getFilterVal(item.topic_selection, '') || '-'}
                                    </span>

                                    {/* Class Tag */}
                                    <span 
                                      className="text-[11px] font-semibold px-2.5 py-1 rounded-full border bg-blue-50 text-blue-700 border-blue-200 shadow-sm truncate max-w-full"
                                      title={`Class: ${getFilterVal(item.class, '') || '-'}`}
                                    >
                                      <strong>Class:</strong> {getFilterVal(item.class, '') || '-'}
                                    </span>

                                    {/* Unit Tag */}
                                    <span 
                                      className="text-[11px] font-semibold px-2.5 py-1 rounded-full border bg-amber-50 text-amber-700 border-amber-200 shadow-sm truncate max-w-full"
                                      title={`Unit: ${getFilterVal(item.unit_name, '') || '-'}`}
                                    >
                                      <strong>Unit:</strong> {getFilterVal(item.unit_name, '') || '-'}
                                    </span>

                                    {/* Chapter Tag */}
                                    <span 
                                      className="text-[11px] font-semibold px-2.5 py-1 rounded-full border bg-amber-50 text-amber-700 border-amber-200 shadow-sm truncate max-w-full"
                                      title={`Chapter: ${getFilterVal(item.chapter_name, '') || '-'}`}
                                    >
                                      <strong>Ch:</strong> {getFilterVal(item.chapter_name, '') || '-'}
                                    </span>
                                  </div>
                                </td>
                              </tr>
                              
                              {/* Expanded Explanation Row */}
                              {isExpanded && (
                                <tr className="bg-slate-50 border-b border-slate-100 transition-all">
                                  <td colSpan={2} className="p-6 text-sm text-slate-700 border-t border-slate-100">
                                    <div className="bg-white rounded-lg p-5 border border-slate-200 shadow-sm">
                                      <h4 className="font-bold text-slate-800 mb-2 flex items-center gap-2">
                                        <span className="bg-indigo-100 text-indigo-700 p-1 rounded">💡</span> Explanation
                                      </h4>
                                      <div className="leading-relaxed whitespace-pre-wrap">
                                        {item.explanation ? (
                                          <MathText>{cleanLatexString(item.explanation)}</MathText>
                                        ) : (
                                          <span className="italic text-slate-400">No explanation provided for this question.</span>
                                        )}
                                      </div>
                                    </div>
                                  </td>
                                </tr>
                              )}
                            </React.Fragment>
                          );
                        })}
                      </tbody>
                    </table>
                  </div>
                )}
              </div>
            ))}
          </div>

          {/* Pagination Controls */}
          <div className="flex items-center justify-between p-4 bg-white border border-slate-100/80 rounded-2xl shadow-[0_8px_30px_rgb(0,0,0,0.04)] mt-6">
            <button
              onClick={() => setOffset(prev => Math.max(0, prev - 10))}
              disabled={offset === 0}
              className="px-4 py-2 bg-white border border-slate-200 text-slate-700 font-semibold hover:bg-slate-50 disabled:opacity-50 disabled:cursor-not-allowed transition-all rounded-lg active:scale-[0.98] shadow-sm text-sm"
            >
              &larr; Previous Page
            </button>
            <span className="text-sm text-slate-500 font-semibold">
              Showing {offset + 1} - {offset + vaultQuestionsSlice.length} of {filteredVaultQuestions.length}
            </span>
            <button
              onClick={() => setOffset(prev => prev + 10)}
              disabled={vaultQuestionsSlice.length < 10}
              className="px-4 py-2 bg-white border border-slate-200 text-slate-700 font-semibold hover:bg-slate-50 disabled:opacity-50 disabled:cursor-not-allowed transition-all rounded-lg active:scale-[0.98] shadow-sm text-sm"
            >
              Next Page &rarr;
            </button>
          </div>
          
          {/* Backend Pagination */}
          {hasMoreApiRecords && (
            <div className="flex justify-center mt-6">
              <button
                onClick={() => setApiOffset(prev => prev + 50)}
                disabled={isVaultQuestionsLoading}
                className="px-6 py-3 bg-white border border-slate-200 text-slate-700 font-semibold hover:bg-slate-50 disabled:opacity-50 disabled:cursor-not-allowed transition-all rounded-full active:scale-[0.98] shadow-sm text-sm"
              >
                {isVaultQuestionsLoading ? "Loading..." : "Load Older Records"}
              </button>
            </div>
          )}
        </div>
      )}
    </div>
  );
};

export default ContentVaultTab;
