import React from 'react';
import { FolderOpen, ChevronDown, Search, Trash2 } from 'lucide-react';
import { MathText } from '../shared/MathText';
import { getQuestionType } from '../../utils/questionUtils';

interface ExtractVaultTabProps {
  isExtractLoading: boolean;
  extractRecords: any[];
  expandedExtractTaskId: string | null;
  setExpandedExtractTaskId: (id: string | null) => void;
  setExtractEditingQuestion: (q: any) => void;
  setExtractEditingTaskShortId: (id: string) => void;
  setIsExtractEditModalOpen: (open: boolean) => void;
  hasMoreExtractRecords: boolean;
  setExtractApiOffset: React.Dispatch<React.SetStateAction<number>>;
  setActiveTab: (tab: string) => void;
  setActiveView: (view: string) => void;
  cleanLatexString: (str: string) => string;
}

const getRecordFieldValues = (record: any, fieldKeys: string[]): string[] => {
  const values = new Set<string>();
  
  // 1. Check record root
  for (const k of fieldKeys) {
    if (record[k]) values.add(String(record[k]).trim());
  }
  
  // 2. Check record.filters
  if (record.filters) {
    for (const k of fieldKeys) {
      if (record.filters[k]) values.add(String(record.filters[k]).trim());
    }
  }
  
  // 3. Check record questions (parsed from record.data)
  let parsedData: any = {};
  try {
    parsedData = typeof record.data === 'string' ? JSON.parse(record.data) : record.data;
  } catch (e) {}
  const questions = parsedData?.questions || record.questions || [];
  
  if (Array.isArray(questions)) {
    for (const q of questions) {
      for (const k of fieldKeys) {
        if (q[k]) values.add(String(q[k]).trim());
        if (q.filters && q.filters[k]) values.add(String(q.filters[k]).trim());
      }
    }
  }
  
  return Array.from(values).filter(Boolean);
};

export const ExtractVaultTab: React.FC<ExtractVaultTabProps> = ({
  isExtractLoading,
  extractRecords,
  expandedExtractTaskId,
  setExpandedExtractTaskId,
  setExtractEditingQuestion,
  setExtractEditingTaskShortId,
  setIsExtractEditModalOpen,
  hasMoreExtractRecords,
  setExtractApiOffset,
  setActiveTab,
  setActiveView,
  cleanLatexString
}) => {
  // Filter States
  const [filterClass, setFilterClass] = React.useState('');
  const [filterStream, setFilterStream] = React.useState('');
  const [filterSubject, setFilterSubject] = React.useState('');
  const [filterMedium, setFilterMedium] = React.useState('');
  const [filterSubSubject, setFilterSubSubject] = React.useState('');
  const [filterUnit, setFilterUnit] = React.useState('');
  const [filterChapter, setFilterChapter] = React.useState('');
  const [filterTopic, setFilterTopic] = React.useState('');
  const [filterSubTopic, setFilterSubTopic] = React.useState('');
  const [filterDifficulty, setFilterDifficulty] = React.useState('');
  const [isFiltersExpanded, setIsFiltersExpanded] = React.useState(false);

  const handleClearFilters = () => {
    setFilterClass('');
    setFilterStream('');
    setFilterSubject('');
    setFilterMedium('');
    setFilterSubSubject('');
    setFilterUnit('');
    setFilterChapter('');
    setFilterTopic('');
    setFilterSubTopic('');
    setFilterDifficulty('');
  };

  // Derive unique options dynamically from loaded extractRecords
  const classOptions = React.useMemo(() => {
    const opts = new Set<string>();
    extractRecords.forEach(r => {
      getRecordFieldValues(r, ['student_class', 'class']).forEach(v => opts.add(v));
    });
    return Array.from(opts).sort();
  }, [extractRecords]);

  const streamOptions = React.useMemo(() => {
    const opts = new Set<string>();
    extractRecords.forEach(r => {
      getRecordFieldValues(r, ['stream_selection', 'stream']).forEach(v => opts.add(v));
    });
    return Array.from(opts).sort();
  }, [extractRecords]);

  const subjectOptions = React.useMemo(() => {
    const opts = new Set<string>();
    extractRecords.forEach(r => {
      getRecordFieldValues(r, ['subject_name', 'subject']).forEach(v => opts.add(v));
    });
    return Array.from(opts).sort();
  }, [extractRecords]);

  const mediumOptions = React.useMemo(() => {
    const opts = new Set<string>();
    extractRecords.forEach(r => {
      getRecordFieldValues(r, ['medium']).forEach(v => opts.add(v));
    });
    return Array.from(opts).sort();
  }, [extractRecords]);

  const subSubjectOptions = React.useMemo(() => {
    const opts = new Set<string>();
    extractRecords.forEach(r => {
      getRecordFieldValues(r, ['sub_subject']).forEach(v => opts.add(v));
    });
    return Array.from(opts).sort();
  }, [extractRecords]);

  const unitOptions = React.useMemo(() => {
    const opts = new Set<string>();
    extractRecords.forEach(r => {
      getRecordFieldValues(r, ['unit_name', 'unit']).forEach(v => opts.add(v));
    });
    return Array.from(opts).sort();
  }, [extractRecords]);

  const chapterOptions = React.useMemo(() => {
    const opts = new Set<string>();
    extractRecords.forEach(r => {
      getRecordFieldValues(r, ['chapter_name', 'chapter']).forEach(v => opts.add(v));
    });
    return Array.from(opts).sort();
  }, [extractRecords]);

  const topicOptions = React.useMemo(() => {
    const opts = new Set<string>();
    extractRecords.forEach(r => {
      getRecordFieldValues(r, ['topic_selection', 'topic']).forEach(v => opts.add(v));
    });
    return Array.from(opts).sort();
  }, [extractRecords]);

  const difficultyOptions = React.useMemo(() => {
    const opts = new Set<string>();
    extractRecords.forEach(r => {
      getRecordFieldValues(r, ['difficulty_tag', 'difficulty']).forEach(v => opts.add(v));
    });
    return Array.from(opts).sort();
  }, [extractRecords]);

  const filteredRecords = React.useMemo(() => {
    return extractRecords.map((record) => {
      // Parse nested questions
      let parsedData: any = {};
      try {
        parsedData = typeof record.data === 'string' ? JSON.parse(record.data) : record.data;
      } catch (e) {}
      const questions = parsedData?.questions || record.questions || [];

      // Check if there are active filters
      const hasActiveFilters = !!(
        filterClass || filterStream || filterSubject ||
        filterMedium || filterSubSubject || filterUnit ||
        filterChapter || filterTopic || filterSubTopic || filterDifficulty
      );

      if (!hasActiveFilters) {
        return { ...record, filteredQuestions: questions };
      }

      const matchesFilter = (obj: any) => {
        if (filterClass) {
          const val = obj.student_class || obj.class || obj.filters?.student_class || obj.filters?.class;
          if (String(val || '').trim() !== filterClass) return false;
        }
        if (filterStream) {
          const val = obj.stream_selection || obj.stream || obj.filters?.stream_selection || obj.filters?.stream;
          if (String(val || '').trim() !== filterStream) return false;
        }
        if (filterSubject) {
          const val = obj.subject_name || obj.subject || obj.filters?.subject_name || obj.filters?.subject;
          if (String(val || '').trim() !== filterSubject) return false;
        }
        if (filterMedium) {
          const val = obj.medium || obj.filters?.medium;
          if (String(val || '').trim() !== filterMedium) return false;
        }
        if (filterSubSubject) {
          const val = obj.sub_subject || obj.filters?.sub_subject;
          if (String(val || '').trim() !== filterSubSubject) return false;
        }
        if (filterUnit) {
          const val = obj.unit_name || obj.unit || obj.filters?.unit_name || obj.filters?.unit;
          if (String(val || '').trim() !== filterUnit) return false;
        }
        if (filterChapter) {
          const val = obj.chapter_name || obj.chapter || obj.filters?.chapter_name || obj.filters?.chapter;
          if (String(val || '').trim() !== filterChapter) return false;
        }
        if (filterTopic) {
          const val = obj.topic || obj.topic_selection || obj.filters?.topic || obj.filters?.topic_selection;
          if (String(val || '').trim() !== filterTopic) return false;
        }
        if (filterSubTopic) {
          const val = obj.sub_topic || obj.filters?.sub_topic;
          if (String(val || '').trim() !== filterSubTopic) return false;
        }
        if (filterDifficulty) {
          const val = obj.difficulty || obj.difficulty_tag || obj.filters?.difficulty || obj.filters?.difficulty_tag;
          if (String(val || '').trim() !== filterDifficulty) return false;
        }
        return true;
      };

      // Filter questions within this record. Falls back to parent record values if sparsely populated on question.
      const filteredQs = questions.filter((q: any) => {
        const mergedQ = {
          ...record,
          ...q,
          filters: {
            ...record.filters,
            ...q.filters
          }
        };
        return matchesFilter(mergedQ);
      });

      return { ...record, filteredQuestions: filteredQs };
    }).filter(record => record.filteredQuestions.length > 0);
  }, [
    extractRecords,
    filterClass,
    filterStream,
    filterSubject,
    filterMedium,
    filterSubSubject,
    filterUnit,
    filterChapter,
    filterTopic,
    filterSubTopic,
    filterDifficulty
  ]);

  return (
    <div className="flex flex-col gap-6 animate-in fade-in duration-200">
      {/* Back Button positioned at top-left */}
      <div className="flex items-center">
        <button
          onClick={() => {
            setActiveView('pdf-to-docs-math');
            setActiveTab('upload');
          }}
          className="px-4 py-2 bg-white border border-slate-200 text-slate-700 font-semibold hover:bg-slate-50 active:scale-[0.98] rounded-lg shadow-sm transition-all flex items-center gap-2 text-sm cursor-pointer"
        >
          &larr; Back to Extract Questions
        </button>
      </div>

      {/* Header Card */}
      <div className="bg-white rounded-2xl shadow-[0_8px_30px_rgb(0,0,0,0.04)] border border-slate-100/80 p-6 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h3 className="text-lg font-bold text-slate-900 flex items-center gap-2">
            <FolderOpen className="w-5 h-5 text-[#0ea5e9]" />
            PDF Extract Vault
          </h3>
          <p className="text-sm text-slate-500 mt-1">
            Viewing previously extracted PDF questions from the background pipeline.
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
              value={filterClass}
              onChange={(e) => {
                setFilterClass(e.target.value);
                setFilterSubSubject('');
                setFilterUnit('');
                setFilterChapter('');
                setFilterTopic('');
                setFilterSubTopic('');
              }}
              className="px-3 py-2 rounded-lg border border-slate-200 bg-slate-50 text-xs font-semibold text-slate-800 focus:outline-none focus:ring-2 focus:ring-[#0ea5e9]/20 focus:border-[#0ea5e9] transition-all"
            >
              <option value="">All Classes</option>
              {classOptions.map(cls => (
                <option key={cls} value={cls}>{cls}</option>
              ))}
            </select>
          </div>

          {/* Stream Selection */}
          <div className="flex flex-col gap-1.5">
            <label className="text-xs font-bold text-slate-500 uppercase tracking-wider">Stream Selection</label>
            <select
              value={filterStream}
              onChange={(e) => {
                setFilterStream(e.target.value);
                setFilterSubSubject('');
                setFilterUnit('');
                setFilterChapter('');
                setFilterTopic('');
                setFilterSubTopic('');
              }}
              className="px-3 py-2 rounded-lg border border-slate-200 bg-slate-50 text-xs font-semibold text-slate-800 focus:outline-none focus:ring-2 focus:ring-[#0ea5e9]/20 focus:border-[#0ea5e9] transition-all"
            >
              <option value="">All Streams</option>
              {streamOptions.map(stream => (
                <option key={stream} value={stream}>{stream}</option>
              ))}
            </select>
          </div>

          {/* Subject */}
          <div className="flex flex-col gap-1.5">
            <label className="text-xs font-bold text-slate-500 uppercase tracking-wider">Subject</label>
            <select
              value={filterSubject}
              onChange={(e) => {
                setFilterSubject(e.target.value);
                setFilterSubSubject('');
                setFilterUnit('');
                setFilterChapter('');
                setFilterTopic('');
                setFilterSubTopic('');
              }}
              className="px-3 py-2 rounded-lg border border-slate-200 bg-slate-50 text-xs font-semibold text-slate-800 focus:outline-none focus:ring-2 focus:ring-[#0ea5e9]/20 focus:border-[#0ea5e9] transition-all"
            >
              <option value="">All Subjects</option>
              {subjectOptions.map(sub => (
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
            onClick={() => setIsFiltersExpanded(!isFiltersExpanded)}
            className="flex items-center gap-2 text-sm font-semibold text-slate-700 hover:text-[#0ea5e9] transition-colors"
          >
            <Search className="w-4 h-4 text-slate-400" />
            {isFiltersExpanded ? "Hide Advanced Filters" : "Show Advanced Filters"}
            <span className="text-xs px-2 py-0.5 bg-slate-100 text-slate-500 rounded-full font-medium">
              {(filterMedium || filterStream || filterClass || filterSubject || filterSubSubject || filterUnit || filterChapter || filterTopic || filterSubTopic || filterDifficulty) ? 'Active Filters' : 'All Records'}
            </span>
          </button>
          
          {(filterMedium || filterStream || filterClass || filterSubject || filterSubSubject || filterUnit || filterChapter || filterTopic || filterSubTopic || filterDifficulty) && (
            <button
              onClick={handleClearFilters}
              className="text-xs font-semibold px-2.5 py-1 bg-white border border-rose-200 text-rose-600 hover:bg-rose-50 active:scale-[0.98] rounded-lg transition-all flex items-center gap-1.5 cursor-pointer"
            >
              <Trash2 className="w-3.5 h-3.5" />
              Clear All Filters
            </button>
          )}
        </div>

        {isFiltersExpanded && (
          <div className="grid grid-cols-1 md:grid-cols-3 lg:grid-cols-4 gap-4 mt-6 pt-6 border-t border-slate-100/80 animate-in fade-in slide-in-from-top-2 duration-200">
            {/* Medium Dropdown */}
            <div className="flex flex-col gap-1.5">
              <label className="text-xs font-bold text-slate-500 uppercase tracking-wider">Medium</label>
              <select
                value={filterMedium}
                onChange={(e) => {
                  setFilterMedium(e.target.value);
                  setFilterSubSubject('');
                  setFilterUnit('');
                  setFilterChapter('');
                }}
                className="px-3 py-2 rounded-lg border border-slate-200 bg-slate-50 text-xs font-semibold text-slate-800 focus:outline-none focus:ring-2 focus:ring-[#0ea5e9]/20 focus:border-[#0ea5e9] transition-all"
              >
                <option value="">All Mediums</option>
                {mediumOptions.map(med => (
                  <option key={med} value={med}>{med}</option>
                ))}
              </select>
            </div>

            {/* Sub-Subject */}
            <div className="flex flex-col gap-1.5">
              <label className="text-xs font-bold text-slate-500 uppercase tracking-wider">Sub-Subject</label>
              <select
                value={filterSubSubject}
                onChange={(e) => {
                  setFilterSubSubject(e.target.value);
                  setFilterUnit('');
                  setFilterChapter('');
                  setFilterTopic('');
                  setFilterSubTopic('');
                }}
                disabled={!filterSubject}
                className="px-3 py-2 rounded-lg border border-slate-200 bg-slate-50 text-xs font-semibold text-slate-800 focus:outline-none focus:ring-2 focus:ring-[#0ea5e9]/20 focus:border-[#0ea5e9] transition-all disabled:opacity-50 disabled:cursor-not-allowed"
              >
                <option value="">All Sub-Subjects</option>
                {subSubjectOptions.map(subSub => (
                  <option key={subSub} value={subSub}>{subSub}</option>
                ))}
              </select>
            </div>

            {/* Unit Name */}
            <div className="flex flex-col gap-1.5">
              <label className="text-xs font-bold text-slate-500 uppercase tracking-wider">Unit Name</label>
              <select
                value={filterUnit}
                onChange={(e) => {
                  setFilterUnit(e.target.value);
                  setFilterChapter('');
                  setFilterTopic('');
                  setFilterSubTopic('');
                }}
                disabled={!filterSubSubject}
                className="px-3 py-2 rounded-lg border border-slate-200 bg-slate-50 text-xs font-semibold text-slate-800 focus:outline-none focus:ring-2 focus:ring-[#0ea5e9]/20 focus:border-[#0ea5e9] transition-all disabled:opacity-50 disabled:cursor-not-allowed"
              >
                <option value="">All Units</option>
                {unitOptions.map(unit => (
                  <option key={unit} value={unit}>{unit}</option>
                ))}
              </select>
            </div>

            {/* Chapter Name */}
            <div className="flex flex-col gap-1.5 md:col-span-2">
              <label className="text-xs font-bold text-slate-500 uppercase tracking-wider">Chapter Name</label>
              <select
                value={filterChapter}
                onChange={(e) => {
                  setFilterChapter(e.target.value);
                  setFilterTopic('');
                  setFilterSubTopic('');
                }}
                disabled={!filterUnit}
                className="px-3 py-2 rounded-lg border border-slate-200 bg-slate-50 text-xs font-semibold text-slate-800 focus:outline-none focus:ring-2 focus:ring-[#0ea5e9]/20 focus:border-[#0ea5e9] transition-all disabled:opacity-50 disabled:cursor-not-allowed"
              >
                <option value="">All Chapters</option>
                {chapterOptions.map(ch => (
                  <option key={ch} value={ch}>{ch}</option>
                ))}
              </select>
            </div>

            {/* Topic */}
            <div className="flex flex-col gap-1.5 md:col-span-1">
              <label className="text-xs font-bold text-slate-500 uppercase tracking-wider">Topic</label>
              {topicOptions.length > 0 ? (
                <select
                  value={filterTopic}
                  onChange={(e) => {
                    setFilterTopic(e.target.value);
                    setFilterSubTopic('');
                  }}
                  className="px-3 py-2 rounded-lg border border-slate-200 bg-slate-50 text-xs font-semibold text-slate-800 focus:outline-none focus:ring-2 focus:ring-[#0ea5e9]/20 focus:border-[#0ea5e9] transition-all"
                >
                  <option value="">All Topics</option>
                  {topicOptions.map(t => (
                    <option key={t} value={t}>{t}</option>
                  ))}
                </select>
              ) : (
                <input
                  type="text"
                  placeholder="All Topics"
                  value={filterTopic}
                  onChange={(e) => {
                    setFilterTopic(e.target.value);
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
                value={filterSubTopic}
                onChange={(e) => {
                  setFilterSubTopic(e.target.value);
                }}
                className="px-3 py-2 rounded-lg border border-slate-200 bg-slate-50 text-xs font-semibold text-slate-800 focus:outline-none focus:ring-2 focus:ring-[#0ea5e9]/20 focus:border-[#0ea5e9] transition-all"
              />
            </div>

            {/* Difficulty Tag */}
            <div className="flex flex-col gap-1.5 md:col-span-1">
              <label className="text-xs font-bold text-slate-500 uppercase tracking-wider">Difficulty Tag</label>
              <select
                value={filterDifficulty}
                onChange={(e) => {
                  setFilterDifficulty(e.target.value);
                }}
                className="px-3 py-2 rounded-lg border border-slate-200 bg-slate-50 text-xs font-semibold text-slate-800 focus:outline-none focus:ring-2 focus:ring-[#0ea5e9]/20 focus:border-[#0ea5e9] transition-all"
              >
                <option value="">All Difficulties</option>
                {difficultyOptions.map(d => (
                  <option key={d} value={d}>{d}</option>
                ))}
              </select>
            </div>
          </div>
        )}

        {/* Pagination Warning tip */}
        <p className="text-[11px] text-amber-600 bg-amber-50 border border-amber-100 rounded-lg p-2 mt-4 font-semibold animate-in fade-in">
          ⚠️ Note: Filters apply only to already loaded records. To search the full database, click "Load Older Records" at the bottom.
        </p>
      </div>

      {/* List of Tasks */}
      <div className="bg-white rounded-2xl shadow-[0_8px_30px_rgb(0,0,0,0.04)] border border-slate-100/80 p-6 flex flex-col gap-4">
        {isExtractLoading && extractRecords.length === 0 ? (
          <div className="flex justify-center p-8">
            <div className="w-8 h-8 border-4 border-[#0ea5e9]/20 border-t-[#0ea5e9] rounded-full animate-spin"></div>
          </div>
        ) : extractRecords.length === 0 ? (
          <div className="text-center p-12 text-slate-500">
            No extraction records found.
          </div>
        ) : filteredRecords.length === 0 ? (
          <div className="text-center p-12 text-slate-500 font-medium">
            No extraction records match the active filters.
          </div>
        ) : (
          filteredRecords.map((record) => {
            const isExpanded = expandedExtractTaskId === record.id;
            const questions = record.filteredQuestions || [];

            return (
              <div key={record.id} className="border border-slate-200 rounded-2xl overflow-hidden shadow-sm bg-slate-50">
                {/* Task Header row */}
                <div 
                  onClick={() => setExpandedExtractTaskId(isExpanded ? null : record.id)}
                  className="flex justify-between items-center p-4 bg-slate-100 hover:bg-slate-200/50 cursor-pointer transition-colors"
                >
                  <div>
                    <h4 className="font-bold text-slate-800">{record.book_title || record.pdf_name || 'Extraction Task'}</h4>
                    {(() => {
                      const timeStr = record.created_at || record.timestamp || record.creation_time;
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
                    <p className="text-xs text-slate-500 mt-1">
                      Task ID: {record.short_id} • Status: {record.status} • Questions: {record.total_questions}
                    </p>
                  </div>
                  <div className="flex items-center gap-4">
                    {(() => {
                      let statusStyle = "bg-slate-50 text-slate-700 border-slate-200";
                      const status = (record.status || '').toLowerCase();
                      if (status === 'completed' || status === 'success') {
                        statusStyle = "bg-emerald-50 text-emerald-700 border-emerald-200";
                      } else if (status === 'processing' || status === 'pending') {
                        statusStyle = "bg-amber-50 text-amber-700 border-amber-200";
                      } else if (status === 'failed') {
                        statusStyle = "bg-rose-50 text-rose-700 border-rose-200";
                      }
                      return (
                        <span className={`px-2.5 py-0.5 text-xs font-bold border rounded-full ${statusStyle}`}>
                          {(record.status || '').toUpperCase()}
                        </span>
                      );
                    })()}
                    <ChevronDown className={`w-5 h-5 text-slate-400 transition-transform ${isExpanded ? 'rotate-180' : ''}`} />
                  </div>
                </div>

                {/* Expanded Questions */}
                {isExpanded && (
                  <div className="p-4 border-t border-slate-200 bg-white">
                    {questions.length === 0 ? (
                      <p className="text-sm text-slate-500 italic">No questions parsed yet.</p>
                    ) : (
                      <div className="flex flex-col gap-4">
                        {questions.map((q: any, i: number) => (
                          <div key={q.id || i} className="border border-slate-100 rounded-xl p-5 bg-white text-left shadow-sm">
                            <div className="flex justify-between items-center mb-3">
                              <span className="text-xs font-bold bg-blue-50 text-blue-700 border border-blue-200 px-2.5 py-0.5 rounded-full">Q{i + 1} • {getQuestionType(q)}</span>
                              <button
                                onClick={() => {
                                  setExtractEditingQuestion({...q});
                                  setExtractEditingTaskShortId(record.short_id);
                                  setIsExtractEditModalOpen(true);
                                }}
                                className="text-xs font-semibold px-2.5 py-1 bg-white border border-slate-200 rounded-lg text-slate-700 hover:bg-slate-50 active:scale-[0.98] shadow-sm transition-all cursor-pointer"
                              >
                                Edit
                              </button>
                            </div>
                            <div className="text-sm font-semibold text-slate-800 mb-3">
                              <MathText>{cleanLatexString(q.question || '')}</MathText>
                            </div>
                            
                            {q.options && q.options.length > 0 && (
                              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 mb-3">
                                {q.options.map((opt: string, optIdx: number) => (
                                  <div key={optIdx} className="bg-slate-50 border border-slate-200/60 px-3 py-1.5 rounded-lg text-xs font-medium text-slate-600">
                                    <span className="font-bold mr-1 text-slate-500">{String.fromCharCode(65 + optIdx)}.</span>
                                    <MathText>{cleanLatexString(opt)}</MathText>
                                  </div>
                                ))}
                              </div>
                            )}
                            <div className="text-xs font-bold bg-emerald-50 text-emerald-700 border border-emerald-200 px-2.5 py-1 rounded-lg inline-block">
                              Answer: <span className="font-semibold"><MathText>{cleanLatexString(q.answer || q.correct_answer || (q.is_true !== undefined ? (q.is_true ? 'TRUE' : 'FALSE') : ''))}</MathText></span>
                            </div>
                          </div>
                        ))}
                      </div>
                    )}
                  </div>
                )}
              </div>
            );
          })
        )}

        {/* Backend Pagination */}
        {hasMoreExtractRecords && !isExtractLoading && (
          <div className="flex justify-center mt-4">
            <button
              onClick={() => setExtractApiOffset(prev => prev + 10)}
              className="px-6 py-3 bg-white border border-slate-200 text-slate-700 font-semibold hover:bg-slate-50 active:scale-[0.98] transition-all rounded-full shadow-sm text-sm"
            >
              Load Older Records
            </button>
          </div>
        )}
      </div>
    </div>
  );
};

export default ExtractVaultTab;
