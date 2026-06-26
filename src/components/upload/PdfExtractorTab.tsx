import React from 'react';
import { UploadCloud, FileText, Trash2, Save, FolderOpen } from 'lucide-react';
import { AcademicMetadataPanel } from './AcademicMetadataPanel';

interface PdfExtractorTabProps {
  mathStatus: string;
  mathFile: File | null;
  mathPreviewUrl: string | null;
  handleMathFileChange: (e: React.ChangeEvent<HTMLInputElement>) => void;
  handleMathDrop: (e: React.DragEvent<HTMLDivElement>) => void;
  handleRemoveMathFile: () => void;
  triggerMathUpload: () => void;
  setActiveView: (view: string) => void;
  setActiveTab: (tab: string) => void;
  setExtractApiOffset: (offset: number) => void;
  setVaultRefreshCount: React.Dispatch<React.SetStateAction<number>>;

  // Metadata Panel Props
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

export const PdfExtractorTab: React.FC<PdfExtractorTabProps> = ({
  mathStatus,
  mathFile,
  mathPreviewUrl,
  handleMathFileChange,
  handleMathDrop,
  handleRemoveMathFile,
  triggerMathUpload,
  setActiveView,
  setActiveTab,
  setExtractApiOffset,
  setVaultRefreshCount,

  // Metadata Panel Props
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
    <div className="animate-in fade-in duration-200">
      {/* Breadcrumb */}
      <div className="text-xs text-slate-500 mb-4 flex items-center gap-1">
        <span>Extract Questions</span>
        <span className="text-slate-300">/</span>
        <span className="text-slate-900 font-semibold">Direct PDF Parsing Engine</span>
      </div>

      {/* Welcome Banner */}
      <div className="bg-[#0f172a] rounded-xl p-6 mb-8 shadow-[0_8px_30px_rgb(0,0,0,0.04)] flex flex-col md:flex-row md:items-center md:justify-between gap-4 border border-slate-800">
        <div>
          <h2 className="text-xl font-bold text-white tracking-tight">Extract Questions</h2>
          <p className="text-sm text-slate-400 mt-1 font-medium">Direct PDF Parsing Engine</p>
        </div>
      </div>

      {/* Tab Navigation & Vault Button */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-end gap-4 mb-8">
        <button
          onClick={() => {
            setActiveView('pdf-to-docs-math');
            setActiveTab('extractVault');
            setExtractApiOffset(0);
            setVaultRefreshCount((prev) => prev + 1);
          }}
          className="px-6 py-2.5 text-sm font-semibold rounded-lg border border-slate-200 text-slate-700 bg-white hover:bg-slate-50 active:scale-[0.98] transition-all duration-200 flex items-center gap-2 z-10 cursor-pointer shadow-sm animate-in fade-in"
        >
          <FolderOpen className="w-4 h-4 text-purple-600" />
          Browse Extract Vault
        </button>
      </div>

      {mathStatus === 'processing' ? (
        <div className="flex flex-col items-center justify-center p-12 bg-white border border-slate-100/80 rounded-2xl shadow-xl max-w-2xl mx-auto mt-12 animate-in fade-in duration-300">
          <div className="w-16 h-16 border-4 border-[#0ea5e9]/20 border-t-[#0ea5e9] rounded-full animate-spin mb-6"></div>
          <h3 className="text-lg font-bold text-slate-800 mb-2">Math/Chemistry OCR Pipeline Active...</h3>
          <p className="text-slate-500 text-center text-sm leading-relaxed max-w-md">
            Parsing LaTeX syntax, images, and structural components in the background. The Verification Wizard will load automatically upon completion.
          </p>
        </div>
      ) : (
        <div className="bg-white rounded-2xl shadow-[0_8px_30px_rgb(0,0,0,0.04)] border border-slate-100/80 p-8 flex flex-col gap-6 animate-in fade-in">
          <AcademicMetadataPanel
            medium={medium}
            handleMediumChange={handleMediumChange}
            customMedium={customMedium}
            setCustomMedium={setCustomMedium}
            studentClass={studentClass}
            handleClassChange={handleClassChange}
            customClass={customClass}
            setCustomClass={setCustomClass}
            subjectName={subjectName}
            handleSubjectChange={handleSubjectChange}
            customSubject={customSubject}
            setCustomSubject={setCustomSubject}
            subSubject={subSubject}
            handleSubSubjectChange={handleSubSubjectChange}
            customSubSubject={customSubSubject}
            setCustomSubSubject={setCustomSubSubject}
            unitName={unitName}
            handleUnitChange={handleUnitChange}
            customUnit={customUnit}
            setCustomUnit={setCustomUnit}
            chapterName={chapterName}
            handleChapterChange={handleChapterChange}
            customChapter={customChapter}
            setCustomChapter={setCustomChapter}
            topic={topic}
            setTopic={setTopic}
            customTopic={customTopic}
            setCustomTopic={setCustomTopic}
            subSubjectOptions={subSubjectOptions}
            unitOptions={unitOptions}
            chapterOptions={chapterOptions}
            topicOptions={topicOptions}
          />

          {/* Two column layout for upload and preview */}
          {mathFile ? (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-8 items-start">
              {/* Selected File Details */}
              <div className="border-2 border-dashed border-slate-300 bg-slate-50 rounded-xl p-8 flex flex-col items-center justify-center min-h-[250px] relative">
                <div className="flex items-center gap-6 w-full justify-center">
                  <div className="rounded-lg shadow-sm border border-slate-200 overflow-hidden w-[120px] flex shrink-0 bg-white items-center justify-center min-h-[160px]">
                    <FileText className="w-12 h-12 text-[#0ea5e9]" />
                  </div>
                  <div className="flex flex-col text-left">
                    <p className="text-slate-900 font-semibold mb-1 truncate max-w-[180px]" title={mathFile.name}>
                      {mathFile.name}
                    </p>
                    <p className="text-xs text-slate-500">Document ready for extraction</p>
                    <button
                      type="button"
                      className="text-xs text-rose-500 mt-2 font-semibold hover:underline text-left cursor-pointer"
                      onClick={handleRemoveMathFile}
                    >
                      Remove File
                    </button>
                  </div>
                </div>
              </div>

              {/* PDF Visualizer Preview */}
              {mathPreviewUrl && (
                <div className="w-full border border-slate-200 rounded-xl overflow-hidden shadow-inner bg-slate-100 flex flex-col h-[250px] animate-in fade-in duration-200">
                  <div className="bg-slate-200/80 px-4 py-2 text-xs font-bold text-slate-700 border-b border-slate-200 shrink-0">
                    📄 PDF Visualizer Preview (Page 1)
                  </div>
                  <iframe
                    src={`${mathPreviewUrl}#page=1&toolbar=0&navpanes=0`}
                    className="w-full flex-1 border-none"
                    title="PDF Page 1 Preview"
                  />
                </div>
              )}
            </div>
          ) : (
            <div
              onDragOver={(e) => e.preventDefault()}
              onDrop={handleMathDrop}
              className="border-2 border-dashed border-slate-300 bg-slate-50 rounded-xl p-12 flex flex-col items-center justify-center hover:bg-teal-50/50 hover:border-teal-500 transition-all duration-300 ease-in-out cursor-pointer group relative overflow-hidden min-h-[250px]"
            >
              <input
                type="file"
                accept=".pdf"
                onChange={handleMathFileChange}
                className="absolute inset-0 w-full h-full opacity-0 cursor-pointer z-10"
              />
              <div className="w-16 h-16 bg-white rounded-full flex items-center justify-center shadow-sm mb-4 group-hover:scale-110 transition-transform">
                <UploadCloud className="w-8 h-8 text-[#0ea5e9]" />
              </div>
              <p className="text-slate-900 font-medium mb-2 text-center">
                Drag and drop your raw exam PDF here, or click to browse
              </p>
              <p className="text-sm text-slate-500">Supported formats: PDF only</p>
            </div>
          )}
          
          {mathFile && (
            <div className="flex items-center justify-end gap-4 pt-6 border-t border-slate-100/80">
              <button
                onClick={handleRemoveMathFile}
                className="px-4 py-2 bg-white border border-rose-200 text-rose-600 hover:bg-rose-50 active:scale-[0.98] font-semibold rounded-lg shadow-sm transition-all flex items-center cursor-pointer text-sm"
              >
                <Trash2 className="w-4 h-4 mr-2" />
                Remove File
              </button>
              <button
                onClick={triggerMathUpload}
                className="px-6 py-2.5 rounded-lg bg-[#0ea5e9] hover:bg-[#0284c7] active:scale-[0.98] text-white font-bold shadow-sm transition-all flex items-center cursor-pointer"
              >
                <Save className="w-4 h-4 mr-2" />
                Extract Questions
              </button>
            </div>
          )}
        </div>
      )}
    </div>
  );
};

export default PdfExtractorTab;
