import React from 'react';

interface AcademicMetadataPanelProps {
  medium: string;
  handleMediumChange: (val: string) => void;
  customMedium: string;
  setCustomMedium: (val: string) => void;
  studentClass: string;
  handleClassChange: (val: string) => void;
  customClass: string;
  setCustomClass: (val: string) => void;
  subjectName: string;
  handleSubjectChange: (val: string) => void;
  customSubject: string;
  setCustomSubject: (val: string) => void;
  subSubject: string;
  handleSubSubjectChange: (val: string) => void;
  customSubSubject: string;
  setCustomSubSubject: (val: string) => void;
  unitName: string;
  handleUnitChange: (val: string) => void;
  customUnit: string;
  setCustomUnit: (val: string) => void;
  chapterName: string;
  handleChapterChange: (val: string) => void;
  customChapter: string;
  setCustomChapter: (val: string) => void;
  topic: string;
  setTopic: (val: string) => void;
  customTopic: string;
  setCustomTopic: (val: string) => void;
  subSubjectOptions: string[];
  unitOptions: string[];
  chapterOptions: string[];
  topicOptions: string[];
}

export const AcademicMetadataPanel: React.FC<AcademicMetadataPanelProps> = ({
  medium,
  handleMediumChange,
  customMedium,
  setCustomMedium,
  studentClass,
  handleClassChange,
  customClass,
  setCustomClass,
  subjectName,
  handleSubjectChange,
  customSubject,
  setCustomSubject,
  subSubject,
  handleSubSubjectChange,
  customSubSubject,
  setCustomSubSubject,
  unitName,
  handleUnitChange,
  customUnit,
  setCustomUnit,
  chapterName,
  handleChapterChange,
  customChapter,
  setCustomChapter,
  topic,
  setTopic,
  customTopic,
  setCustomTopic,
  subSubjectOptions,
  unitOptions,
  chapterOptions,
  topicOptions
}) => {
  return (
    <div className="bg-slate-50/40 backdrop-blur-md border border-slate-100 rounded-2xl p-6 mb-8 shadow-sm">
      <div className="flex items-center gap-2 mb-6">
        <div className="w-2.5 h-2.5 rounded-full bg-blue-500 animate-pulse"></div>
        <h4 className="text-sm font-bold text-slate-800 uppercase tracking-wider">Academic Metadata Context</h4>
      </div>
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {/* 1. Medium Dropdown */}
        <div className="flex flex-col gap-2 bg-white p-4 rounded-xl border border-slate-100 shadow-sm hover:border-slate-200 transition-all">
          <label className="text-xs font-bold text-slate-500 uppercase tracking-wider">Medium <span className="text-red-500">*</span></label>
          <select
            value={medium}
            onChange={(e) => handleMediumChange(e.target.value)}
            className="w-full px-3 py-2 rounded-lg border border-slate-200 bg-slate-50 text-sm font-semibold text-slate-800 focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 transition-all"
          >
            <option value="">Select Medium</option>
            <option value="English">English</option>
            <option value="Hindi">Hindi</option>
            <option value="Other">Other (Custom...)</option>
          </select>
          {medium === 'Other' && (
            <input
              type="text"
              placeholder="Enter custom medium"
              value={customMedium}
              onChange={(e) => setCustomMedium(e.target.value)}
              className="mt-2 px-3 py-1.5 rounded-lg border border-slate-200 text-sm bg-white text-slate-800 focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 transition-all placeholder:text-slate-400"
            />
          )}
        </div>

        {/* 2. Class */}
        <div className="flex flex-col gap-2 bg-white p-4 rounded-xl border border-slate-100 shadow-sm hover:border-slate-200 transition-all">
          <label className="text-xs font-bold text-slate-500 uppercase tracking-wider">Class <span className="text-red-500">*</span></label>
          <select
            value={studentClass}
            onChange={(e) => handleClassChange(e.target.value)}
            disabled={!medium}
            className="w-full px-3 py-2 rounded-lg border border-slate-200 bg-slate-50 text-sm font-semibold text-slate-800 focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 transition-all disabled:opacity-50 disabled:cursor-not-allowed"
          >
            <option value="">{!medium ? "Select Medium First" : "Select Class"}</option>
            {medium && ["Class 9", "Class 10", "Class 11", "Class 12"].map(cls => (
              <option key={cls} value={cls}>{cls}</option>
            ))}
            <option value="Other">Other (Custom...)</option>
          </select>
          {studentClass === 'Other' && (
            <input
              type="text"
              placeholder="Enter custom class"
              value={customClass}
              onChange={(e) => setCustomClass(e.target.value)}
              className="mt-2 px-3 py-1.5 rounded-lg border border-slate-200 text-sm bg-white text-slate-800 focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 transition-all placeholder:text-slate-400"
            />
          )}
        </div>

        {/* 3. Subject */}
        <div className="flex flex-col gap-2 bg-white p-4 rounded-xl border border-slate-100 shadow-sm hover:border-slate-200 transition-all">
          <label className="text-xs font-bold text-slate-500 uppercase tracking-wider">Subject <span className="text-red-500">*</span></label>
          <select
            value={subjectName}
            onChange={(e) => handleSubjectChange(e.target.value)}
            disabled={!studentClass}
            className="w-full px-3 py-2 rounded-lg border border-slate-200 bg-slate-50 text-sm font-semibold text-slate-800 focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 transition-all disabled:opacity-50 disabled:cursor-not-allowed"
          >
            <option value="">{!studentClass ? "Select Class First" : "Select Subject"}</option>
            {studentClass && studentClass !== 'Other' && ["Maths", "Physics", "Chemistry", "Biology"].map(sub => (
              <option key={sub} value={sub}>{sub}</option>
            ))}
            <option value="Other">Other (Custom...)</option>
          </select>
          {subjectName === 'Other' && (
            <input
              type="text"
              placeholder="Enter custom subject"
              value={customSubject}
              onChange={(e) => setCustomSubject(e.target.value)}
              className="mt-2 px-3 py-1.5 rounded-lg border border-slate-200 text-sm bg-white text-slate-800 focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 transition-all placeholder:text-slate-400"
            />
          )}
        </div>

        {/* 4. Sub-Subject */}
        <div className="flex flex-col gap-2 bg-white p-4 rounded-xl border border-slate-100 shadow-sm hover:border-slate-200 transition-all">
          <label className="text-xs font-bold text-slate-500 uppercase tracking-wider">Sub-Subject <span className="text-red-500">*</span></label>
          <select
            value={subSubject}
            onChange={(e) => handleSubSubjectChange(e.target.value)}
            disabled={!subjectName}
            className="w-full px-3 py-2 rounded-lg border border-slate-200 bg-slate-50 text-sm font-semibold text-slate-800 focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 transition-all disabled:opacity-50 disabled:cursor-not-allowed"
          >
            <option value="">{!subjectName ? "Select Subject First" : "Select Sub-Subject"}</option>
            {subSubjectOptions.map(subSub => (
              <option key={subSub} value={subSub}>{subSub}</option>
            ))}
            <option value="Other">Other (Custom...)</option>
          </select>
          {subSubject === 'Other' && (
            <input
              type="text"
              placeholder="Enter custom sub-subject"
              value={customSubSubject}
              onChange={(e) => setCustomSubSubject(e.target.value)}
              className="mt-2 px-3 py-1.5 rounded-lg border border-slate-200 text-sm bg-white text-slate-800 focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 transition-all placeholder:text-slate-400"
            />
          )}
        </div>

        {/* 5. Unit Name */}
        <div className="flex flex-col gap-2 bg-white p-4 rounded-xl border border-slate-100 shadow-sm hover:border-slate-200 transition-all">
          <label className="text-xs font-bold text-slate-500 uppercase tracking-wider">Unit Name <span className="text-red-500">*</span></label>
          <select
            value={unitName}
            onChange={(e) => handleUnitChange(e.target.value)}
            disabled={!subSubject}
            className="w-full px-3 py-2 rounded-lg border border-slate-200 bg-slate-50 text-sm font-semibold text-slate-800 focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 transition-all disabled:opacity-50 disabled:cursor-not-allowed"
          >
            <option value="">{!subSubject ? "Select Sub-Subject First" : "Select Unit"}</option>
            {unitOptions.map(unit => (
              <option key={unit} value={unit}>{unit}</option>
            ))}
            <option value="Other">Other (Custom...)</option>
          </select>
          {unitName === 'Other' && (
            <input
              type="text"
              placeholder="Enter custom unit name"
              value={customUnit}
              onChange={(e) => setCustomUnit(e.target.value)}
              className="mt-2 px-3 py-1.5 rounded-lg border border-slate-200 text-sm bg-white text-slate-800 focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 transition-all placeholder:text-slate-400"
            />
          )}
        </div>

        {/* 6. Chapter Name */}
        <div className="flex flex-col gap-2 bg-white p-4 rounded-xl border border-slate-100 shadow-sm hover:border-slate-200 transition-all">
          <label className="text-xs font-bold text-slate-500 uppercase tracking-wider">Chapter Name <span className="text-red-500">*</span></label>
          <select
            value={chapterName}
            onChange={(e) => handleChapterChange(e.target.value)}
            disabled={!unitName}
            className="w-full px-3 py-2 rounded-lg border border-slate-200 bg-slate-50 text-sm font-semibold text-slate-800 focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 transition-all disabled:opacity-50 disabled:cursor-not-allowed"
          >
            <option value="">{!unitName ? "Select Unit First" : "Select Chapter"}</option>
            {chapterOptions.map(ch => (
              <option key={ch} value={ch}>{ch}</option>
            ))}
            <option value="Other">Other (Custom...)</option>
          </select>
          {chapterName === 'Other' && (
            <input
              type="text"
              placeholder="Enter custom chapter name"
              value={customChapter}
              onChange={(e) => setCustomChapter(e.target.value)}
              className="mt-2 px-3 py-1.5 rounded-lg border border-slate-200 text-sm bg-white text-slate-800 focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 transition-all placeholder:text-slate-400"
            />
          )}
        </div>

        {/* 7. Topic */}
        <div className="flex flex-col gap-2 bg-white p-4 rounded-xl border border-slate-100 shadow-sm hover:border-slate-200 transition-all md:col-span-2">
          <label className="text-xs font-bold text-slate-500 uppercase tracking-wider">Topic</label>
          {topicOptions.length > 0 ? (
            <>
              <select
                value={topic}
                onChange={(e) => {
                  setTopic(e.target.value);
                }}
                className="w-full px-3 py-2 rounded-lg border border-slate-200 bg-slate-50 text-sm font-semibold text-slate-800 focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 transition-all"
              >
                <option value="">Select Topic</option>
                {topicOptions.map((t: string) => (
                  <option key={t} value={t}>{t}</option>
                ))}
                <option value="Other">Other (Custom...)</option>
              </select>
              {topic === 'Other' && (
                <input
                  type="text"
                  placeholder="Enter custom topic name"
                  value={customTopic}
                  onChange={(e) => setCustomTopic(e.target.value)}
                  className="mt-2 px-3 py-1.5 rounded-lg border border-slate-200 text-sm bg-white text-slate-800 focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 transition-all placeholder:text-slate-400"
                />
              )}
            </>
          ) : (
            <input
              type="text"
              placeholder="Enter topic name"
              value={topic}
              onChange={(e) => setTopic(e.target.value)}
              className="w-full px-3 py-2 rounded-lg border border-slate-200 bg-slate-50 text-sm font-semibold text-slate-800 focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 transition-all placeholder:text-slate-400"
            />
          )}
        </div>
      </div>
    </div>
  );
};
