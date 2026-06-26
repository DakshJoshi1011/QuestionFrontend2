import React from 'react';
import { UploadCloud, FileText, Trash2, Save, Database } from 'lucide-react';
import { Document as PdfDocument, Page, pdfjs } from 'react-pdf';
import 'react-pdf/dist/Page/AnnotationLayer.css';
import 'react-pdf/dist/Page/TextLayer.css';
import { AcademicMetadataPanel } from './AcademicMetadataPanel';

pdfjs.GlobalWorkerOptions.workerSrc = `//unpkg.com/pdfjs-dist@${pdfjs.version}/build/pdf.worker.min.mjs`;

interface GenerateQuestionsTabProps {
  setActiveTab: (tab: string) => void;
  setActiveView: (view: string) => void;
  setVaultQuestions: (qs: any[]) => void;
  setVaultRefreshCount: React.Dispatch<React.SetStateAction<number>>;
  selectedFile: File | null;
  startPage: number;
  setStartPage: (page: number) => void;
  endPage: number;
  setEndPage: (page: number) => void;
  mcqLimit: number;
  setMcqLimit: (limit: number) => void;
  fibLimit: number;
  setFibLimit: (limit: number) => void;
  tfLimit: number;
  setTfLimit: (limit: number) => void;
  isUploading: boolean;
  uploadStatus: string;
  handleFileChange: (e: React.ChangeEvent<HTMLInputElement> | React.DragEvent<HTMLDivElement>, file?: File) => void;
  handleDrop: (e: React.DragEvent<HTMLDivElement>) => void;
  handleRemoveFile: (e?: React.MouseEvent) => void;
  handleUpload: () => void;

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

export const GenerateQuestionsTab: React.FC<GenerateQuestionsTabProps> = ({
  setActiveTab,
  setActiveView,
  setVaultQuestions,
  setVaultRefreshCount,
  selectedFile,
  startPage,
  setStartPage,
  endPage,
  setEndPage,
  mcqLimit,
  setMcqLimit,
  fibLimit,
  setFibLimit,
  tfLimit,
  setTfLimit,
  isUploading,
  uploadStatus,
  handleFileChange,
  handleDrop,
  handleRemoveFile,
  handleUpload,

  // Metadata props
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
        <span>Generate Questions</span>
        <span className="text-slate-300">/</span>
        <span className="text-slate-900 font-semibold">Upload Resource</span>
      </div>

      {/* Welcome Banner */}
      <div className="bg-[#0f172a] rounded-xl p-6 mb-8 shadow-[0_8px_30px_rgb(0,0,0,0.04)] flex flex-col md:flex-row md:items-center md:justify-between gap-4 border border-slate-800">
        <div>
          <h2 className="text-xl font-bold text-white tracking-tight">Welcome back, Academic Repo Admin</h2>
          <p className="text-sm text-slate-400 mt-1 font-medium">Manage and upload academic resources.</p>
        </div>
      </div>

      {/* Vault Button Row */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-end gap-4 mb-8">
        <button
          onClick={() => {
            setActiveView('upload');
            setActiveTab('vault');
            setVaultQuestions([]);
            setVaultRefreshCount((prev) => prev + 1);
          }}
          className="px-6 py-2.5 text-sm font-semibold rounded-lg border border-slate-200 text-slate-700 bg-white hover:bg-slate-50 active:scale-[0.98] transition-all duration-200 flex items-center gap-2 z-10 cursor-pointer shadow-sm animate-in fade-in"
        >
          <Database className="w-4 h-4 text-sky-500" />
          Browse Database Vault
        </button>
      </div>

      {/* Form Card */}
      <div className="bg-white rounded-2xl shadow-[0_8px_30px_rgb(0,0,0,0.04)] border border-slate-100/80 p-8">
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

        {/* Drag & Drop File Upload Zone */}
        <div
          onDragOver={(e) => e.preventDefault()}
          onDrop={handleDrop}
          className="border-2 border-dashed border-slate-300 bg-slate-50 rounded-xl p-12 mb-6 flex flex-col items-center justify-center hover:bg-teal-50/50 hover:border-teal-500 transition-all duration-300 ease-in-out cursor-pointer group relative overflow-hidden"
        >
          <input
            type="file"
            accept=".pdf,.doc,.docx"
            onChange={handleFileChange}
            className="absolute inset-0 w-full h-full opacity-0 cursor-pointer z-10"
          />
          {selectedFile ? (
            <div className="flex items-center gap-6 z-0">
              <div className="rounded-lg shadow-sm border border-slate-200 overflow-hidden w-[150px] flex shrink-0 bg-white items-center justify-center min-h-[200px]">
                {selectedFile.type === 'application/pdf' ? (
                  <PdfDocument
                    file={selectedFile}
                    loading={<div className="p-4 text-sm text-slate-500">Loading...</div>}
                    error={<div className="p-4 text-sm text-rose-500 text-center">Preview unavailable</div>}
                  >
                    <Page
                      pageNumber={startPage || 1}
                      width={150}
                      renderTextLayer={false}
                      renderAnnotationLayer={false}
                    />
                  </PdfDocument>
                ) : (
                  <div className="h-32 flex items-center justify-center">
                    <FileText className="w-12 h-12 text-[#0ea5e9]" />
                  </div>
                )}
              </div>
              <div className="flex flex-col text-left">
                <p className="text-slate-900 font-medium mb-1 truncate max-w-[200px]">
                  {selectedFile?.name}
                </p>
                <p className="text-sm text-slate-500">Document ready for processing</p>
                <button
                  type="button"
                  className="text-xs text-[#0ea5e9] mt-2 font-medium hover:underline text-left z-20 relative"
                  onClick={handleRemoveFile}
                >
                  Remove File
                </button>
              </div>
            </div>
          ) : (
            <>
              <div className="w-16 h-16 bg-white rounded-full flex items-center justify-center shadow-sm mb-4 group-hover:scale-110 transition-transform">
                <UploadCloud className="w-8 h-8 text-[#0ea5e9]" />
              </div>
              <p className="text-slate-900 font-medium mb-2">
                Drag and drop your files here, or click to browse
              </p>
              <p className="text-sm text-slate-500">Supported formats: PDF, DOCS only</p>
            </>
          )}
        </div>

        {/* Settings UI */}
        {selectedFile && (
          <div className="mb-8 p-6 bg-white border border-slate-100/80 rounded-2xl shadow-[0_8px_30px_rgb(0,0,0,0.04)] animate-in fade-in">
            <h4 className="text-xs font-bold text-slate-700 uppercase tracking-wider mb-4">Select Pages to Process</h4>
            <div className="flex gap-4 mb-6">
              <div className="flex flex-col gap-2 w-1/2">
                <label className="text-sm font-medium text-slate-900">Start Page</label>
                <input
                  type="number"
                  min={1}
                  value={startPage}
                  onChange={(e) => setStartPage(Math.max(1, parseInt(e.target.value) || 1))}
                  className="px-4 py-2.5 rounded-lg border border-slate-200 bg-slate-50 text-slate-900 focus:outline-none focus:ring-2 focus:ring-[#0ea5e9]"
                />
              </div>
              <div className="flex flex-col gap-2 w-1/2">
                <label className="text-sm font-medium text-slate-900">End Page</label>
                <input
                  type="number"
                  min={startPage}
                  value={endPage}
                  onChange={(e) => setEndPage(Math.max(startPage, parseInt(e.target.value) || startPage))}
                  className="px-4 py-2.5 rounded-lg border border-slate-200 bg-slate-50 text-slate-900 focus:outline-none focus:ring-2 focus:ring-[#0ea5e9]"
                />
              </div>
            </div>

            <h4 className="text-xs font-bold text-slate-700 uppercase tracking-wider mb-4 pt-4 border-t border-slate-100/80">
              Question Generation Limits
            </h4>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div className="flex flex-col gap-2">
                <label className="text-sm font-medium text-slate-900">MCQ Limit</label>
                <input
                  type="number"
                  min={0}
                  value={mcqLimit}
                  onChange={(e) => setMcqLimit(parseInt(e.target.value) || 0)}
                  className="px-3 py-2 rounded-lg border border-slate-200 bg-white text-slate-900 focus:outline-none focus:ring-2 focus:ring-[#0ea5e9]"
                />
              </div>
              <div className="flex flex-col gap-2">
                <label className="text-sm font-medium text-slate-900">Fill-in-the-Blanks Limit</label>
                <input
                  type="number"
                  min={0}
                  value={fibLimit}
                  onChange={(e) => setFibLimit(parseInt(e.target.value) || 0)}
                  className="px-3 py-2 rounded-lg border border-slate-200 bg-white text-slate-900 focus:outline-none focus:ring-2 focus:ring-[#0ea5e9]"
                />
              </div>
              <div className="flex flex-col gap-2">
                <label className="text-sm font-medium text-slate-900">True/False Limit</label>
                <input
                  type="number"
                  min={0}
                  value={tfLimit}
                  onChange={(e) => setTfLimit(parseInt(e.target.value) || 0)}
                  className="px-3 py-2 rounded-lg border border-slate-200 bg-white text-slate-900 focus:outline-none focus:ring-2 focus:ring-[#0ea5e9]"
                />
              </div>
            </div>
          </div>
        )}

        {/* Footer Action Area */}
        {selectedFile && (
          <div className="flex items-center justify-end gap-4 pt-6 border-t border-slate-100/80">
            <button
              onClick={handleRemoveFile}
              className="px-4 py-2 bg-white border border-rose-200 text-rose-600 hover:bg-rose-50 active:scale-[0.98] font-semibold rounded-lg shadow-sm transition-all flex items-center text-sm cursor-pointer"
            >
              <Trash2 className="w-4 h-4 mr-2 inline-block" />
              Remove File
            </button>
            <button
              onClick={handleUpload}
              disabled={isUploading || uploadStatus === 'processing'}
              className="px-6 py-2.5 rounded-lg bg-[#0ea5e9] text-white font-bold hover:bg-[#0284c7] active:scale-[0.98] shadow-sm transition-all duration-150 ease-in-out flex items-center disabled:opacity-50 disabled:cursor-not-allowed cursor-pointer"
            >
              {isUploading || uploadStatus === 'processing' ? (
                <svg
                  className="animate-spin -ml-1 mr-3 h-5 w-5 text-white inline-block"
                  xmlns="http://www.w3.org/2000/svg"
                  fill="none"
                  viewBox="0 0 24 24"
                >
                  <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                  <path
                    className="opacity-75"
                    fill="currentColor"
                    d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"
                  ></path>
                </svg>
              ) : (
                <Save className="w-4 h-4 mr-2" />
              )}
              {uploadStatus === 'processing'
                ? 'Generating AI Questions... Please wait.'
                : isUploading
                ? 'Uploading...'
                : 'Upload Content'}
            </button>
          </div>
        )}
      </div>
    </div>
  );
};

export default GenerateQuestionsTab;
