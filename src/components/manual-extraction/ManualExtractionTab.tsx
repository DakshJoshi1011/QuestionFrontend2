import React, { useState, useEffect } from 'react';
import { UploadCloud, FileText, Crop, CheckCircle2, ChevronRight, X, ArrowLeft, Trash2, FolderOpen } from 'lucide-react';
import PdfSnipViewer from './PdfSnipViewer';
import { AcademicMetadataPanel } from '../upload/AcademicMetadataPanel';
import { saveManualExtractionQuestion } from '../../services/api';
import { toast } from 'sonner';

export type QuestionType = 'MCQ (SC)' | 'MCQ (Multi-Correct)' | 'True/False' | 'Fill in the Blank' | 'Numerical/Integer' | 'Assertion & Reason' | 'Subjective' | 'Match the Following';

interface CapturedQuestion {
  id: string;
  questionType: QuestionType;
  questionImage: string | null;
  optionA: string | null;
  optionB: string | null;
  optionC: string | null;
  optionD: string | null;
  correctOption: 'optionA' | 'optionB' | 'optionC' | 'optionD' | null;
  trueFalseAnswer: string | null;
  answerText: string | null;
  answerImage: string | null;
  explanationText: string | null;
  explanationImage: string | null;
  assertionImage: string | null;
  reasonImage: string | null;
  arOptions: string[] | null;
  arCorrectOption: string | null;
  pageNumber: number;
  explanation: string;
  
  // New fields
  question_text_typed?: string;
  option_a_text?: string;
  option_b_text?: string;
  option_c_text?: string;
  option_d_text?: string;
  assertion_text?: string;
  reason_text?: string;
  correct_options_multi?: string[];
  match_left_items?: Array<{ label: string; text: string; image: string | null }>;
  match_right_items?: Array<{ label: string; text: string; image: string | null }>;
  match_correct_pairs?: Record<string, string>;
  stream_selection_multi?: string[];
}

interface ManualExtractionTabProps {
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
  streamSelection: string;
  onGoToSnipVault: () => void;
}

const getFilterVal = (selected: string, custom: string) => {
  return selected === 'Other' ? custom.trim() : selected;
};

export const ManualExtractionTab: React.FC<ManualExtractionTabProps> = ({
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
  topicOptions,
  streamSelection,
  onGoToSnipVault
}) => {
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [isSaving, setIsSaving] = useState<boolean>(false);

  // Question Type selection
  const [questionType, setQuestionType] = useState<QuestionType>('MCQ (SC)');

  // Shared Form states
  const [questionImage, setQuestionImage] = useState<string | null>(null);
  const [explanation, setExplanation] = useState<string>('');

  // MCQ specific
  const [options, setOptions] = useState<{
    optionA: string | null;
    optionB: string | null;
    optionC: string | null;
    optionD: string | null;
  }>({
    optionA: null,
    optionB: null,
    optionC: null,
    optionD: null
  });
  const [correctOption, setCorrectOption] = useState<'optionA' | 'optionB' | 'optionC' | 'optionD' | null>(null);

  // True/False specific
  const [tfAnswer, setTfAnswer] = useState<'TRUE' | 'FALSE' | null>(null);

  // Fill in the Blank & Numerical specific
  const [answerText, setAnswerText] = useState<string>('');
  const [answerImage, setAnswerImage] = useState<string | null>(null);

  // Numerical explanation (dual snip)
  const [explanationText, setExplanationText] = useState<string>('');
  const [explanationImage, setExplanationImage] = useState<string | null>(null);

  // Assertion & Reason specific
  const [assertionImage, setAssertionImage] = useState<string | null>(null);
  const [reasonImage, setReasonImage] = useState<string | null>(null);
  const [arOptions, setArOptions] = useState<string[]>([
    "Both A and R are true and R is the correct explanation of A",
    "Both A and R are true but R is NOT the correct explanation of A",
    "A is true but R is false",
    "A is false but R is true"
  ]);
  const [arCorrectOption, setArCorrectOption] = useState<string | null>(null);

  // Classification Fields
  const [formStream, setFormStream] = useState<string>('');
  const [formTopic, setFormTopic] = useState<string>('');
  const [formCustomTopic, setFormCustomTopic] = useState<string>('');
  const [formDifficulty, setFormDifficulty] = useState<string>('');
  const [formCognitiveLevel, setFormCognitiveLevel] = useState<string>('');

  // New states for extended fields
  const [questionTextTyped, setQuestionTextTyped] = useState<string>('');
  const [optionAText, setOptionAText] = useState<string>('');
  const [optionBText, setOptionBText] = useState<string>('');
  const [optionCText, setOptionCText] = useState<string>('');
  const [optionDText, setOptionDText] = useState<string>('');
  const [assertionText, setAssertionText] = useState<string>('');
  const [reasonText, setReasonText] = useState<string>('');
  const [correctOptionsMulti, setCorrectOptionsMulti] = useState<string[]>([]);
  const [matchLeftItems, setMatchLeftItems] = useState<Array<{ label: string; text: string; image: string | null }>>([
    { label: 'A', text: '', image: null },
    { label: 'B', text: '', image: null },
    { label: 'C', text: '', image: null },
    { label: 'D', text: '', image: null },
  ]);
  const [matchRightItems, setMatchRightItems] = useState<Array<{ label: string; text: string; image: string | null }>>([
    { label: 'p', text: '', image: null },
    { label: 'q', text: '', image: null },
    { label: 'r', text: '', image: null },
    { label: 's', text: '', image: null },
  ]);
  const [matchCorrectPairs, setMatchCorrectPairs] = useState<Record<string, string>>({});

  // Sync Stream/Topic with parent selections on load/change
  useEffect(() => {
    if (streamSelection) {
      setFormStream(streamSelection);
    }
  }, [streamSelection]);

  useEffect(() => {
    if (topic) {
      setFormTopic(topic);
    }
  }, [topic]);

  useEffect(() => {
    if (customTopic) {
      setFormCustomTopic(customTopic);
    }
  }, [customTopic]);

  // Global list and tracking states
  const [capturedQuestions, setCapturedQuestions] = useState<CapturedQuestion[]>([]);
  const [activeSnipTarget, setActiveSnipTarget] = useState<string | null>(null);
  
  // Left Panel View Toggle: 'form' | 'list'
  const [leftView, setLeftView] = useState<'form' | 'list'>('form');
  const [selectedReviewQuestionId, setSelectedReviewQuestionId] = useState<string | null>(null);

  // File Upload states
  const [pageNumber, setPageNumber] = useState<number>(1);
  const [isDragOver, setIsDragOver] = useState<boolean>(false);

  // Metadata gating check
  const isFieldValid = (selected: string, custom: string) => {
    if (!selected) return false;
    if (selected === 'Other') return !!custom.trim();
    return true;
  };

  const isMetadataValid = 
    isFieldValid(medium, customMedium) &&
    isFieldValid(studentClass, customClass) &&
    isFieldValid(subjectName, customSubject) &&
    isFieldValid(subSubject, customSubSubject) &&
    isFieldValid(unitName, customUnit) &&
    isFieldValid(chapterName, customChapter);

  // File Handlers
  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (!isMetadataValid) return;
    const file = e.target.files?.[0];
    if (file && file.type === 'application/pdf') {
      setSelectedFile(file);
      resetForm();
      setCapturedQuestions([]);
      setActiveSnipTarget(null);
      setPageNumber(1);
    }
  };

  const handleDragOver = (e: React.DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    setIsDragOver(true);
  };

  const handleDragLeave = () => {
    setIsDragOver(false);
  };

  const handleDrop = (e: React.DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    setIsDragOver(false);
    if (!isMetadataValid) return;
    const file = e.dataTransfer.files?.[0];
    if (file && file.type === 'application/pdf') {
      setSelectedFile(file);
      resetForm();
      setCapturedQuestions([]);
      setActiveSnipTarget(null);
      setPageNumber(1);
    }
  };

  const handleRemoveFile = () => {
    setSelectedFile(null);
    resetForm();
    setCapturedQuestions([]);
    setActiveSnipTarget(null);
  };

  // Form Reset
  const resetForm = () => {
    setQuestionImage(null);
    setOptions({
      optionA: null,
      optionB: null,
      optionC: null,
      optionD: null
    });
    setCorrectOption(null);
    setExplanation('');
    setTfAnswer(null);
    setAnswerText('');
    setAnswerImage(null);
    setExplanationText('');
    setExplanationImage(null);
    setAssertionImage(null);
    setReasonImage(null);
    setArCorrectOption(null);
    setArOptions([
      "Both A and R are true and R is the correct explanation of A",
      "Both A and R are true but R is NOT the correct explanation of A",
      "A is true but R is false",
      "A is false but R is true"
    ]);
    setActiveSnipTarget(null);

    // Reset new fields:
    setQuestionTextTyped('');
    setOptionAText('');
    setOptionBText('');
    setOptionCText('');
    setOptionDText('');
    setAssertionText('');
    setReasonText('');
    setCorrectOptionsMulti([]);
    setMatchLeftItems([
      { label: 'A', text: '', image: null },
      { label: 'B', text: '', image: null },
      { label: 'C', text: '', image: null },
      { label: 'D', text: '', image: null },
    ]);
    setMatchRightItems([
      { label: 'p', text: '', image: null },
      { label: 'q', text: '', image: null },
      { label: 'r', text: '', image: null },
      { label: 's', text: '', image: null },
    ]);
    setMatchCorrectPairs({});
  };

  // Check if form is dirty for switch alert
  const isFormDirty = () => {
    if (questionImage || questionTextTyped) return true;
    if (explanation || explanationText || explanationImage) return true;
    if (options.optionA || options.optionB || options.optionC || options.optionD || correctOption) return true;
    if (optionAText || optionBText || optionCText || optionDText) return true;
    if (tfAnswer) return true;
    if (answerText || answerImage) return true;
    if (assertionImage || reasonImage || assertionText || reasonText || arCorrectOption) return true;
    if (correctOptionsMulti.length > 0) return true;
    if (matchLeftItems.some(i => i.text || i.image) || matchRightItems.some(i => i.text || i.image) || Object.keys(matchCorrectPairs).length > 0) return true;
    
    const standardArOptions = [
      "Both A and R are true and R is the correct explanation of A",
      "Both A and R are true but R is NOT the correct explanation of A",
      "A is true but R is false",
      "A is false but R is true"
    ];
    if (arOptions.some((opt, idx) => opt !== standardArOptions[idx])) return true;
    return false;
  };

  // Question type change confirm wrapper
  const handleQuestionTypeChange = (newType: QuestionType) => {
    if (newType === questionType) return;
    if (isFormDirty()) {
      const confirmChange = window.confirm("You have unsaved snippets. Switching the question type will clear your current inputs. Do you want to continue?");
      if (!confirmChange) return;
    }
    resetForm();
    setQuestionType(newType);
  };

  // Capture crop callback
  const handleSnipCaptured = (imageDataUrl: string, _pageNum: number) => {
    if (!activeSnipTarget) return;

    if (activeSnipTarget === 'question') {
      setQuestionImage(imageDataUrl);
    } else if (activeSnipTarget === 'answer') {
      setAnswerImage(imageDataUrl);
    } else if (activeSnipTarget === 'explanation') {
      setExplanationImage(imageDataUrl);
    } else if (activeSnipTarget === 'assertion') {
      setAssertionImage(imageDataUrl);
    } else if (activeSnipTarget === 'reason') {
      setReasonImage(imageDataUrl);
    } else if (activeSnipTarget.startsWith('matchLeft_')) {
      const idx = parseInt(activeSnipTarget.split('_')[1], 10);
      setMatchLeftItems(prev => prev.map((item, i) => i === idx ? { ...item, image: imageDataUrl } : item));
    } else if (activeSnipTarget.startsWith('matchRight_')) {
      const idx = parseInt(activeSnipTarget.split('_')[1], 10);
      setMatchRightItems(prev => prev.map((item, i) => i === idx ? { ...item, image: imageDataUrl } : item));
    } else {
      setOptions(prev => ({
        ...prev,
        [activeSnipTarget]: imageDataUrl
      }));
    }
    setActiveSnipTarget(null); // disarm tool
  };

  const handleRemoveField = (field: string) => {
    if (field === 'question') {
      setQuestionImage(null);
    } else if (field === 'answer') {
      setAnswerImage(null);
    } else if (field === 'explanation') {
      setExplanationImage(null);
    } else if (field === 'assertion') {
      setAssertionImage(null);
    } else if (field === 'reason') {
      setReasonImage(null);
    } else if (field.startsWith('matchLeft_')) {
      const idx = parseInt(field.split('_')[1], 10);
      setMatchLeftItems(prev => prev.map((item, i) => i === idx ? { ...item, image: null } : item));
    } else if (field.startsWith('matchRight_')) {
      const idx = parseInt(field.split('_')[1], 10);
      setMatchRightItems(prev => prev.map((item, i) => i === idx ? { ...item, image: null } : item));
    } else {
      setOptions(prev => ({
        ...prev,
        [field]: null
      }));
      if (correctOption === field) {
        setCorrectOption(null);
      }
    }
    // If we were currently selecting for this target, cancel it
    if (activeSnipTarget === field) {
      setActiveSnipTarget(null);
    }
  };

  // Determine if Add to List is disabled based on type-specific required fields
  const getIsAddDisabled = () => {
    const hasQ = !!questionImage || !!questionTextTyped.trim();
    if (questionType === 'MCQ (SC)') {
      const filledCount = [
        options.optionA || optionAText.trim(),
        options.optionB || optionBText.trim(),
        options.optionC || optionCText.trim(),
        options.optionD || optionDText.trim()
      ].filter(Boolean).length;
      return !hasQ || filledCount < 2 || !correctOption;
    }
    if (questionType === 'MCQ (Multi-Correct)') {
      const filledCount = [
        options.optionA || optionAText.trim(),
        options.optionB || optionBText.trim(),
        options.optionC || optionCText.trim(),
        options.optionD || optionDText.trim()
      ].filter(Boolean).length;
      return !hasQ || filledCount < 2 || correctOptionsMulti.length === 0;
    }
    if (questionType === 'True/False') {
      return !hasQ || !tfAnswer;
    }
    if (questionType === 'Fill in the Blank' || questionType === 'Numerical/Integer' || questionType === 'Subjective') {
      if (questionType === 'Subjective') return !hasQ;
      return !hasQ || (!answerText.trim() && !answerImage);
    }
    if (questionType === 'Assertion & Reason') {
      const hasAssertion = !!assertionImage || !!assertionText.trim();
      const hasReason = !!reasonImage || !!reasonText.trim();
      return !hasAssertion || !hasReason || !arCorrectOption;
    }
    if (questionType === 'Match the Following') {
      return matchLeftItems.length === 0 || matchRightItems.length === 0 || Object.keys(matchCorrectPairs).length === 0;
    }
    return true;
  };

  // Save to the local database and local array state
  const handleAddToList = async () => {
    if (getIsAddDisabled() || isSaving) return;
    setIsSaving(true);
    const toastId = toast.loading("Saving question to manual extraction database...");

    try {
      const payload = {
        question_type: questionType,
        question_image: questionImage,
        option_a_image: options.optionA,
        option_b_image: options.optionB,
        option_c_image: options.optionC,
        option_d_image: options.optionD,
        correct_option: correctOption,
        true_false_answer: tfAnswer,
        answer_text: answerText,
        answer_image: answerImage,
        explanation_text: explanationText || explanation,
        explanation_image: explanationImage,
        assertion_image: assertionImage,
        reason_image: reasonImage,
        ar_options: questionType === 'Assertion & Reason' ? arOptions : null,
        ar_correct_option: arCorrectOption,
        
        medium: getFilterVal(medium, customMedium),
        class: getFilterVal(studentClass, customClass),
        subject: getFilterVal(subjectName, customSubject),
        sub_subject: getFilterVal(subSubject, customSubSubject),
        unit_name: getFilterVal(unitName, customUnit),
        chapter_name: getFilterVal(chapterName, customChapter),
        
        stream_selection: formStream,
        topic_selection: formTopic === 'Other' ? formCustomTopic : formTopic,
        difficulty: formDifficulty,
        cognitive_level: formCognitiveLevel,

        // New fields
        question_text_typed: questionTextTyped,
        option_a_text: optionAText,
        option_b_text: optionBText,
        option_c_text: optionCText,
        option_d_text: optionDText,
        assertion_text: assertionText,
        reason_text: reasonText,
        correct_options_multi: correctOptionsMulti,
        match_left_items: matchLeftItems,
        match_right_items: matchRightItems,
        match_correct_pairs: matchCorrectPairs,
        stream_selection_multi: [formStream]
      };

      const response = await saveManualExtractionQuestion(payload);
      if (!response.ok) {
        let errMsg = "Failed to save to local database";
        try {
          const errData = await response.json();
          if (errData && errData.error) {
            errMsg = errData.error;
          }
        } catch (_) {}
        throw new Error(errMsg);
      }
      const data = await response.json();
      const newQuestionId = data.question_id;

      // Add to local state list for viewing
      const newQuestion: CapturedQuestion = {
        id: String(newQuestionId),
        questionType,
        questionImage: questionImage,
        optionA: options.optionA,
        optionB: options.optionB,
        optionC: options.optionC,
        optionD: options.optionD,
        correctOption,
        trueFalseAnswer: tfAnswer,
        answerText: answerText,
        answerImage: answerImage,
        explanationText: explanationText || explanation,
        explanationImage: explanationImage,
        assertionImage: assertionImage,
        reasonImage: reasonImage,
        arOptions: questionType === 'Assertion & Reason' ? arOptions : null,
        arCorrectOption: arCorrectOption,
        pageNumber,
        explanation: explanation,

        // New fields
        question_text_typed: questionTextTyped,
        option_a_text: optionAText,
        option_b_text: optionBText,
        option_c_text: optionCText,
        option_d_text: optionDText,
        assertion_text: assertionText,
        reason_text: reasonText,
        correct_options_multi: correctOptionsMulti,
        match_left_items: matchLeftItems,
        match_right_items: matchRightItems,
        match_correct_pairs: matchCorrectPairs,
        stream_selection_multi: [formStream]
      };

      setCapturedQuestions(prev => [...prev, newQuestion]);
      
      // Clear form states (keep metadata and classifications in place)
      resetForm();
      toast.success("Question saved successfully to hawc_manual_extraction!", { id: toastId });
    } catch (err: any) {
      console.error(err);
      let errorMsg = "An error occurred while saving.";
      if (err instanceof TypeError || (err.message && err.message.includes("Failed to fetch"))) {
        errorMsg = "Could not reach local server — is it running?";
      } else {
        errorMsg = `Server rejected the request: ${err.message || err}`;
      }
      toast.error(errorMsg, { id: toastId });
    } finally {
      setIsSaving(false);
    }
  };

  // Delete captured question locally from review list
  const handleDeleteCaptured = (id: string, e: React.MouseEvent) => {
    e.stopPropagation();
    setCapturedQuestions(prev => prev.filter(q => q.id !== id));
    if (selectedReviewQuestionId === id) {
      setSelectedReviewQuestionId(null);
    }
  };

  const isAddDisabled = getIsAddDisabled();
  const currentReviewQ = capturedQuestions.find(q => q.id === selectedReviewQuestionId);

  return (
    <div className="animate-in fade-in duration-200 h-[calc(100vh-160px)] flex flex-col">
      {/* Breadcrumb */}
      <div className="text-xs text-slate-500 mb-4 flex items-center gap-1 shrink-0 select-none">
        <span>Manual Extraction</span>
        <span className="text-slate-300">/</span>
        <span className="text-slate-900 font-semibold">
          {(selectedFile && isMetadataValid) ? 'Extract Snippets' : 'Upload Resource'}
        </span>
      </div>

      {/* === PRE-SNIP LANDING PAGE: shown when not yet in snip editor === */}
      {!(selectedFile && isMetadataValid) ? (
        <div className="flex-1 overflow-y-auto premium-scrollbar space-y-6 pb-4">

          {/* Welcome Banner (mirrors Generate Questions) */}
          <div className="bg-[#0f172a] rounded-xl p-6 shadow-[0_8px_30px_rgb(0,0,0,0.04)] flex flex-col md:flex-row md:items-center md:justify-between gap-4 border border-slate-800">
            <div>
              <h2 className="text-xl font-bold text-white tracking-tight">Manual Question Snipping</h2>
              <p className="text-sm text-slate-400 mt-1 font-medium">Capture questions by snipping directly from any PDF test paper.</p>
            </div>
          </div>

          {/* Browse Snip Vault Button Row (mirrors Generate Questions' Browse Database Vault) */}
          <div className="flex flex-col sm:flex-row sm:items-center sm:justify-end gap-4">
            <button
              onClick={onGoToSnipVault}
              className="px-6 py-2.5 text-sm font-semibold rounded-lg border border-slate-200 text-slate-700 bg-white hover:bg-slate-50 active:scale-[0.98] transition-all duration-200 flex items-center gap-2 cursor-pointer shadow-sm animate-in fade-in"
            >
              <FolderOpen className="w-4 h-4 text-sky-500" />
              Browse Snip Vault
            </button>
          </div>

          {/* Academic Metadata Panel & PDF Upload Card - combined into single card matching PdfExtractorTab */}
          <div className="bg-white rounded-2xl shadow-[0_8px_30px_rgb(0,0,0,0.04)] border border-slate-100/80 p-8 select-none flex flex-col gap-6 animate-in fade-in">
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

            <div className="border-t border-slate-100/80 pt-6" />

            <div className="transition-all duration-300">
              <div className="flex justify-between items-center mb-6">
                <div>
                  <h3 className="text-base font-bold text-slate-900 tracking-tight">Upload Test Paper PDF</h3>
                  <p className={`text-xs mt-0.5 font-medium transition-colors duration-300 ${isMetadataValid ? 'text-slate-500' : 'text-amber-600 font-semibold'}`}>
                    {isMetadataValid
                      ? 'Drag and drop or click to browse your PDF test paper.'
                      : '⚠️ Fill in all metadata fields above to unlock upload.'}
                  </p>
                </div>
                {selectedFile && (
                  <button
                    onClick={handleRemoveFile}
                    className="text-xs font-bold px-3 py-1.5 text-rose-600 border border-rose-100 hover:bg-rose-50 rounded-lg transition-all cursor-pointer"
                  >
                    Change PDF
                  </button>
                )}
              </div>

              {selectedFile ? (
                /* File already selected — show confirmation chip */
                <div className="flex items-center gap-3 p-4 bg-teal-50/60 border border-teal-200 rounded-2xl">
                  <CheckCircle2 className="w-5 h-5 text-teal-600 shrink-0" />
                  <div className="min-w-0 flex-1">
                    <p className="text-sm font-bold text-teal-800 truncate">{selectedFile.name}</p>
                    <p className="text-xs text-teal-600 mt-0.5">PDF ready — all metadata filled. Opening snip editor…</p>
                  </div>
                </div>
              ) : (
                <div
                  onDragOver={isMetadataValid ? handleDragOver : undefined}
                  onDragLeave={isMetadataValid ? handleDragLeave : undefined}
                  onDrop={isMetadataValid ? handleDrop : undefined}
                  onClick={() => {
                    if (!isMetadataValid) {
                      toast.error("Please fill in all academic metadata fields above first.");
                    }
                  }}
                  className={`border-2 border-dashed border-slate-300 bg-slate-50 rounded-xl p-12 flex flex-col items-center justify-center hover:bg-teal-50/50 hover:border-teal-500 transition-all duration-300 ease-in-out cursor-pointer group relative overflow-hidden min-h-[250px] ${
                    isDragOver ? 'border-teal-500 bg-teal-50/50 scale-[1.01]' : ''
                  }`}
                >
                  {isMetadataValid && (
                    <input
                      type="file"
                      accept=".pdf"
                      onChange={handleFileChange}
                      className="absolute inset-0 w-full h-full opacity-0 cursor-pointer z-10"
                    />
                  )}
                  <div className="w-16 h-16 bg-white rounded-full flex items-center justify-center shadow-sm mb-4 group-hover:scale-110 transition-transform">
                    <UploadCloud className="w-8 h-8 text-[#0ea5e9]" />
                  </div>
                  <p className="text-slate-900 font-medium mb-2 text-center">
                    Drag and drop your raw exam PDF here, or click to browse
                  </p>
                  <p className="text-sm text-slate-500">Supported formats: PDF only</p>
                </div>
              )}
            </div>
          </div>

        </div>
      ) : (
        /* After PDF Uploaded & Metadata Filled: Two-Pane Split Editor Layout */
        <div className="flex-1 flex flex-col lg:flex-row gap-6 min-h-0 overflow-hidden pb-4">
          
          {/* LEFT PANE — "Question Generating Wizard" */}
          <div className="w-full lg:w-[420px] lg:min-w-[380px] lg:max-w-[460px] shrink-0 flex flex-col min-h-0 bg-white rounded-2xl border border-slate-200/80 shadow-[0_8px_30px_rgb(0,0,0,0.02)] p-4 overflow-hidden">
            
            {/* Header info / PDF selector */}
            <div className="pb-4 border-b border-slate-100 flex justify-between items-center shrink-0 gap-3">
              <div className="min-w-0">
                <h3 className="text-sm font-bold text-slate-800 uppercase tracking-wider flex items-center gap-1.5 truncate" title={selectedFile.name}>
                  <FileText className="w-4 h-4 text-sky-500 shrink-0" />
                  {selectedFile.name}
                </h3>
              </div>
              <button
                onClick={handleRemoveFile}
                className="text-[10px] font-bold px-2 py-1 text-rose-600 border border-rose-100 hover:bg-rose-50 rounded transition-colors shrink-0 cursor-pointer"
              >
                Change PDF
              </button>
            </div>

            {/* In-Memory List Counter Banner */}
            <div className="mt-3 shrink-0">
              <div className="flex justify-between items-center bg-slate-50 border border-slate-100 rounded-xl p-3">
                <div className="flex flex-col gap-1">
                  <span className="text-xs font-bold text-slate-700">
                    🎯 {capturedQuestions.length} {capturedQuestions.length === 1 ? 'question' : 'questions'} saved
                  </span>
                </div>
                <div className="flex items-center gap-3">
                  {capturedQuestions.length > 0 && (
                    <button
                      onClick={() => {
                        if (leftView === 'form') {
                          setLeftView('list');
                          setSelectedReviewQuestionId(null);
                        } else {
                          setLeftView('form');
                        }
                      }}
                      className="text-xs font-bold text-sky-600 hover:text-sky-700 underline cursor-pointer"
                    >
                      {leftView === 'form' ? 'Review List' : 'Back to Form'}
                    </button>
                  )}
                  <button
                    onClick={onGoToSnipVault}
                    className="px-2.5 py-1 bg-white border border-slate-200 text-slate-700 font-bold hover:bg-slate-50 active:scale-[0.98] rounded-lg shadow-sm transition-all flex items-center gap-1.5 text-[10px] cursor-pointer"
                  >
                    <FolderOpen className="w-3.5 h-3.5 text-[#0ea5e9]" />
                    Go to Snip Vault
                  </button>
                </div>
              </div>
            </div>

            {/* Scrollable Workspace Container */}
            <div className="flex-1 overflow-y-auto mt-4 premium-scrollbar min-h-0 pr-1 select-none">
              
              {/* VIEW 1: Form Editor */}
              {leftView === 'form' ? (
                <div className="space-y-5 pb-4">
                  
                  {/* QUESTION TYPE SELECTOR */}
                  <div className="flex flex-col gap-1.5">
                    <label className="text-[10px] font-bold text-slate-500 uppercase tracking-wider">
                      Question Type
                    </label>
                    <select
                      value={questionType}
                      onChange={(e) => handleQuestionTypeChange(e.target.value as QuestionType)}
                      className="w-full px-3 py-2 text-sm border border-slate-200 rounded-xl bg-white font-bold text-slate-800 focus:ring-2 focus:ring-[#0ea5e9]/20 focus:border-[#0ea5e9] outline-none"
                    >
                      <option value="MCQ (SC)">MCQ (SC)</option>
                      <option value="MCQ (Multi-Correct)">MCQ (Multi-Correct)</option>
                      <option value="True/False">True/False</option>
                      <option value="Fill in the Blank">Fill in the Blank</option>
                      <option value="Numerical/Integer">Numerical/Integer</option>
                      <option value="Assertion & Reason">Assertion & Reason</option>
                      <option value="Subjective">Subjective</option>
                      <option value="Match the Following">Match the Following</option>
                    </select>
                  </div>

                  {/* FORM FIELDS BY TYPE */}

                  {/* 1. MCQ (SC) & MCQ (Multi-Correct) FORM */}
                  {(questionType === 'MCQ (SC)' || questionType === 'MCQ (Multi-Correct)') && (
                    <div className="space-y-5">
                      {/* Dual Question Body */}
                      <div className="bg-slate-50/50 p-3 rounded-xl border border-slate-100 shadow-sm space-y-3">
                        <div className="flex justify-between items-center">
                          <span className="text-xs font-bold text-slate-700 uppercase tracking-wider">Question Body</span>
                          <button
                            type="button"
                            onClick={() => setActiveSnipTarget(activeSnipTarget === 'question' ? null : 'question')}
                            className={`px-3 py-1 text-xs font-bold rounded-lg transition-all flex items-center gap-1 cursor-pointer border ${
                              activeSnipTarget === 'question'
                                ? 'bg-rose-50 text-rose-700 border-rose-200 animate-pulse'
                                : 'bg-sky-50 text-sky-700 border-sky-200 hover:bg-sky-100'
                            }`}
                          >
                            <Crop className="w-3.5 h-3.5" />
                            {activeSnipTarget === 'question' ? 'Selecting...' : questionImage ? 'Re-snip' : 'Snip'}
                          </button>
                        </div>
                        <div className="flex flex-col gap-1.5">
                          <span className="text-[10px] font-bold text-slate-500 uppercase">Typed Question</span>
                          <textarea
                            value={questionTextTyped}
                            onChange={(e) => setQuestionTextTyped(e.target.value)}
                            placeholder="Type the question content here..."
                            className="w-full min-h-[70px] text-xs border border-slate-200 rounded-lg p-2.5 focus:ring-2 focus:ring-[#0ea5e9]/20 outline-none bg-white text-slate-700"
                          />
                        </div>
                        {questionImage ? (
                          <div className="relative group rounded-lg overflow-hidden border border-slate-200 bg-white flex flex-col items-center p-2">
                            <img src={questionImage} alt="Question body crop" className="max-h-[140px] object-contain rounded" />
                            <button
                              type="button"
                              onClick={() => handleRemoveField('question')}
                              className="absolute top-2 right-2 bg-slate-900/60 text-white rounded-full p-1 hover:bg-rose-600 transition-colors cursor-pointer"
                            >
                              <X className="w-3.5 h-3.5" />
                            </button>
                          </div>
                        ) : (
                          <div className="bg-white border border-dashed border-slate-200 rounded-lg p-4 text-center text-[10px] text-slate-400 italic">
                            No question image selected — click Snip to capture from PDF
                          </div>
                        )}
                      </div>

                      {/* Options Choices Grid */}
                      <div className="space-y-4">
                        <h4 className="premium-section-label border-b border-slate-100 pb-1 mt-6">Options Choices</h4>
                        {(['optionA', 'optionB', 'optionC', 'optionD'] as const).map((optKey) => {
                          const optLabel = optKey.replace('option', 'Option ');
                          const textVal = optKey === 'optionA' ? optionAText : optKey === 'optionB' ? optionBText : optKey === 'optionC' ? optionCText : optionDText;
                          const setText = optKey === 'optionA' ? setOptionAText : optKey === 'optionB' ? setOptionBText : optKey === 'optionC' ? setOptionCText : setOptionDText;
                          const hasImage = options[optKey] !== null;
                          const isSelecting = activeSnipTarget === optKey;
                          
                          let isCorrect = false;
                          if (questionType === 'MCQ (SC)') {
                            isCorrect = correctOption === optKey;
                          } else {
                            const optLetter = optKey.replace('option', '').toUpperCase();
                            isCorrect = correctOptionsMulti.includes(optLetter);
                          }

                          return (
                            <div
                              key={optKey}
                              className={`p-3 rounded-xl border transition-all duration-200 ${
                                isCorrect
                                  ? 'border-2 border-emerald-500 bg-emerald-50/50 shadow-sm shadow-emerald-50'
                                  : 'border-slate-100 bg-slate-50/50'
                              }`}
                            >
                              <div className="flex justify-between items-center mb-2">
                                <span className={`text-xs font-bold ${isCorrect ? 'text-emerald-700' : 'text-slate-700 uppercase tracking-wider'}`}>{optLabel}</span>
                                <button
                                  type="button"
                                  onClick={() => setActiveSnipTarget(activeSnipTarget === optKey ? null : optKey)}
                                  className={`px-3 py-1 text-xs font-bold rounded-lg transition-all flex items-center gap-1 cursor-pointer border ${
                                    isSelecting
                                      ? 'bg-rose-50 text-rose-700 border-rose-200 animate-pulse'
                                      : 'bg-sky-50 text-sky-700 border-sky-200 hover:bg-sky-100'
                                  }`}
                                >
                                  <Crop className="w-3.5 h-3.5" />
                                  {isSelecting ? 'Selecting...' : hasImage ? 'Re-snip' : 'Snip'}
                                </button>
                              </div>

                              <div className="flex flex-col gap-1.5 mb-2">
                                <input
                                  type="text"
                                  value={textVal}
                                  onChange={(e) => setText(e.target.value)}
                                  placeholder={`Type text for ${optLabel}...`}
                                  className="w-full px-2.5 py-1.5 text-xs border border-slate-200 rounded-lg bg-white text-slate-800 focus:ring-2 focus:ring-[#0ea5e9]/20 outline-none"
                                />
                              </div>

                              {hasImage ? (
                                <div className="relative group rounded-lg overflow-hidden border border-slate-200 bg-white flex flex-col items-center p-2 mb-2">
                                  <img src={options[optKey]!} alt={`${optLabel} crop`} className="max-h-[100px] object-contain rounded" />
                                  <button
                                    type="button"
                                    onClick={() => handleRemoveField(optKey)}
                                    className="absolute top-1.5 right-1.5 bg-slate-900/60 text-white rounded-full p-1 hover:bg-rose-600 transition-colors cursor-pointer"
                                  >
                                    <X className="w-3 h-3" />
                                  </button>
                                </div>
                              ) : (
                                <div className="bg-white border border-dashed border-slate-200 rounded-lg p-2 text-center text-[10px] text-slate-400 italic mb-2">
                                  No option image selected
                                </div>
                              )}

                              {/* Correct toggle */}
                              <div className="pt-1 flex items-center">
                                {questionType === 'MCQ (SC)' ? (
                                  <label className="flex items-center gap-2 text-xs font-semibold text-slate-600 hover:text-slate-800 cursor-pointer select-none">
                                    <input
                                      type="radio"
                                      name="correctOptionRadio"
                                      checked={isCorrect}
                                      onChange={() => setCorrectOption(optKey)}
                                      className="w-3.5 h-3.5 text-emerald-600 border-slate-300 focus:ring-emerald-500 cursor-pointer"
                                    />
                                    <span className={isCorrect ? 'text-emerald-700 font-bold' : ''}>Correct Option</span>
                                  </label>
                                ) : (
                                  <label className="flex items-center gap-2 text-xs font-semibold text-slate-600 hover:text-slate-800 cursor-pointer select-none">
                                    <input
                                      type="checkbox"
                                      checked={isCorrect}
                                      onChange={(e) => {
                                        const optLetter = optKey.replace('option', '').toUpperCase();
                                        if (e.target.checked) {
                                          setCorrectOptionsMulti(prev => [...prev, optLetter]);
                                        } else {
                                          setCorrectOptionsMulti(prev => prev.filter(l => l !== optLetter));
                                        }
                                      }}
                                      className="w-3.5 h-3.5 text-emerald-600 border-slate-300 rounded focus:ring-emerald-500 cursor-pointer"
                                    />
                                    <span className={isCorrect ? 'text-emerald-700 font-bold' : ''}>Correct Option</span>
                                  </label>
                                )}
                              </div>
                            </div>
                          );
                        })}
                      </div>

                      {/* Explanation Section */}
                      <div className="bg-slate-50/50 p-3 rounded-xl border border-slate-100 shadow-sm space-y-3">
                        <div className="flex justify-between items-center">
                          <span className="text-xs font-bold text-slate-700 uppercase tracking-wider">Explanation Details</span>
                          <button
                            type="button"
                            onClick={() => setActiveSnipTarget(activeSnipTarget === 'explanation' ? null : 'explanation')}
                            className={`px-3 py-1 text-xs font-bold rounded-lg transition-all flex items-center gap-1 cursor-pointer border ${
                              activeSnipTarget === 'explanation'
                                ? 'bg-rose-50 text-rose-700 border-rose-200 animate-pulse'
                                : 'bg-sky-50 text-sky-700 border-sky-200 hover:bg-sky-100'
                            }`}
                          >
                            <Crop className="w-3.5 h-3.5" />
                            {activeSnipTarget === 'explanation' ? 'Selecting...' : explanationImage ? 'Re-snip' : 'Snip'}
                          </button>
                        </div>
                        <div className="flex flex-col gap-1.5">
                          <span className="text-[10px] font-bold text-slate-500 uppercase">Text Explanation</span>
                          <textarea
                            value={explanationText}
                            onChange={(e) => setExplanationText(e.target.value)}
                            placeholder="Type solution reasoning details here..."
                            className="w-full min-h-[90px] text-xs border border-slate-200 rounded-lg p-2.5 focus:ring-2 focus:ring-[#0ea5e9]/20 focus:border-[#0ea5e9] outline-none transition-all resize-y bg-white text-slate-700"
                          />
                        </div>
                        {explanationImage ? (
                          <div className="relative group rounded-lg overflow-hidden border border-slate-200 bg-white flex flex-col items-center p-2">
                            <img src={explanationImage} alt="Explanation crop" className="max-h-[100px] object-contain rounded" />
                            <button
                              type="button"
                              onClick={() => handleRemoveField('explanation')}
                              className="absolute top-1.5 right-1.5 bg-slate-900/60 text-white rounded-full p-1 hover:bg-rose-600 transition-colors cursor-pointer"
                            >
                              <X className="w-3 h-3" />
                            </button>
                          </div>
                        ) : (
                          <div className="bg-white border border-dashed border-slate-200 rounded-lg p-2 text-center text-[10px] text-slate-400 italic">
                            No explanation image selected
                          </div>
                        )}
                      </div>
                    </div>
                  )}

                  {/* 2. TRUE/FALSE FORM */}
                  {questionType === 'True/False' && (
                    <div className="space-y-5">
                      {/* Dual Question Body */}
                      <div className="bg-slate-50/50 p-3 rounded-xl border border-slate-100 shadow-sm space-y-3">
                        <div className="flex justify-between items-center">
                          <span className="text-xs font-bold text-slate-700 uppercase tracking-wider">Question Body</span>
                          <button
                            type="button"
                            onClick={() => setActiveSnipTarget(activeSnipTarget === 'question' ? null : 'question')}
                            className={`px-3 py-1 text-xs font-bold rounded-lg transition-all flex items-center gap-1 cursor-pointer border ${
                              activeSnipTarget === 'question'
                                ? 'bg-rose-50 text-rose-700 border-rose-200 animate-pulse'
                                : 'bg-sky-50 text-sky-700 border-sky-200 hover:bg-sky-100'
                            }`}
                          >
                            <Crop className="w-3.5 h-3.5" />
                            {activeSnipTarget === 'question' ? 'Selecting...' : questionImage ? 'Re-snip' : 'Snip'}
                          </button>
                        </div>
                        <div className="flex flex-col gap-1.5">
                          <span className="text-[10px] font-bold text-slate-500 uppercase">Typed Question</span>
                          <textarea
                            value={questionTextTyped}
                            onChange={(e) => setQuestionTextTyped(e.target.value)}
                            placeholder="Type the question content here..."
                            className="w-full min-h-[70px] text-xs border border-slate-200 rounded-lg p-2.5 focus:ring-2 focus:ring-[#0ea5e9]/20 outline-none bg-white text-slate-700"
                          />
                        </div>
                        {questionImage ? (
                          <div className="relative group rounded-lg overflow-hidden border border-slate-200 bg-white flex flex-col items-center p-2">
                            <img src={questionImage} alt="Question body crop" className="max-h-[140px] object-contain rounded" />
                            <button
                              type="button"
                              onClick={() => handleRemoveField('question')}
                              className="absolute top-2 right-2 bg-slate-900/60 text-white rounded-full p-1 hover:bg-rose-600 transition-colors cursor-pointer"
                            >
                              <X className="w-3.5 h-3.5" />
                            </button>
                          </div>
                        ) : (
                          <div className="bg-white border border-dashed border-slate-200 rounded-lg p-4 text-center text-[10px] text-slate-400 italic">
                            No question image selected
                          </div>
                        )}
                      </div>

                      {/* True/False Choice */}
                      <div className="flex flex-col gap-2">
                        <span className="text-[10px] font-bold text-slate-500 uppercase tracking-wider">Choose Answer</span>
                        <div className="grid grid-cols-2 gap-4 mt-1">
                          <button
                            type="button"
                            onClick={() => setTfAnswer('TRUE')}
                            className={`py-4 px-6 rounded-full font-bold text-sm tracking-wide shadow-md transition-all duration-200 active:scale-95 cursor-pointer flex items-center justify-center border ${
                              tfAnswer === 'TRUE'
                                ? 'bg-gradient-to-r from-emerald-500 to-green-600 text-white border-emerald-600 shadow-emerald-100'
                                : 'bg-white hover:bg-slate-50 text-slate-700 border-slate-200 hover:shadow-lg'
                            }`}
                          >
                            True
                          </button>
                          <button
                            type="button"
                            onClick={() => setTfAnswer('FALSE')}
                            className={`py-4 px-6 rounded-full font-bold text-sm tracking-wide shadow-md transition-all duration-200 active:scale-95 cursor-pointer flex items-center justify-center border ${
                              tfAnswer === 'FALSE'
                                ? 'bg-gradient-to-r from-rose-500 to-red-600 text-white border-rose-600 shadow-rose-100'
                                : 'bg-white hover:bg-slate-50 text-slate-700 border-slate-200 hover:shadow-lg'
                            }`}
                          >
                            False
                          </button>
                        </div>
                      </div>

                      {/* Explanation Section */}
                      <div className="bg-slate-50/50 p-3 rounded-xl border border-slate-100 shadow-sm space-y-3">
                        <div className="flex justify-between items-center">
                          <span className="text-xs font-bold text-slate-700 uppercase tracking-wider">Explanation Details</span>
                          <button
                            type="button"
                            onClick={() => setActiveSnipTarget(activeSnipTarget === 'explanation' ? null : 'explanation')}
                            className={`px-3 py-1 text-xs font-bold rounded-lg transition-all flex items-center gap-1 cursor-pointer border ${
                              activeSnipTarget === 'explanation'
                                ? 'bg-rose-50 text-rose-700 border-rose-200 animate-pulse'
                                : 'bg-sky-50 text-sky-700 border-sky-200 hover:bg-sky-100'
                            }`}
                          >
                            <Crop className="w-3.5 h-3.5" />
                            {activeSnipTarget === 'explanation' ? 'Selecting...' : explanationImage ? 'Re-snip' : 'Snip'}
                          </button>
                        </div>
                        <div className="flex flex-col gap-1.5">
                          <span className="text-[10px] font-bold text-slate-500 uppercase">Text Explanation</span>
                          <textarea
                            value={explanationText}
                            onChange={(e) => setExplanationText(e.target.value)}
                            placeholder="Type step-by-step reasoning details here..."
                            className="w-full min-h-[90px] text-xs border border-slate-200 rounded-lg p-2.5 focus:ring-2 focus:ring-[#0ea5e9]/20 focus:border-[#0ea5e9] outline-none transition-all resize-y bg-white text-slate-700"
                          />
                        </div>
                        {explanationImage ? (
                          <div className="relative group rounded-lg overflow-hidden border border-slate-200 bg-white flex flex-col items-center p-2">
                            <img src={explanationImage} alt="Explanation crop" className="max-h-[100px] object-contain rounded" />
                            <button
                              type="button"
                              onClick={() => handleRemoveField('explanation')}
                              className="absolute top-1.5 right-1.5 bg-slate-900/60 text-white rounded-full p-1 hover:bg-rose-600 transition-colors cursor-pointer"
                            >
                              <X className="w-3 h-3" />
                            </button>
                          </div>
                        ) : (
                          <div className="bg-white border border-dashed border-slate-200 rounded-lg p-2 text-center text-[10px] text-slate-400 italic">
                            No explanation image selected
                          </div>
                        )}
                      </div>
                    </div>
                  )}

                  {/* 3. FILL IN THE BLANK & NUMERICAL/INTEGER FORM */}
                  {(questionType === 'Fill in the Blank' || questionType === 'Numerical/Integer') && (
                    <div className="space-y-5">
                      {/* Dual Question Body */}
                      <div className="bg-slate-50/50 p-3 rounded-xl border border-slate-100 shadow-sm space-y-3">
                        <div className="flex justify-between items-center">
                          <span className="text-xs font-bold text-slate-700 uppercase tracking-wider">Question Body</span>
                          <button
                            type="button"
                            onClick={() => setActiveSnipTarget(activeSnipTarget === 'question' ? null : 'question')}
                            className={`px-3 py-1 text-xs font-bold rounded-lg transition-all flex items-center gap-1 cursor-pointer border ${
                              activeSnipTarget === 'question'
                                ? 'bg-rose-50 text-rose-700 border-rose-200 animate-pulse'
                                : 'bg-sky-50 text-sky-700 border-sky-200 hover:bg-sky-100'
                            }`}
                          >
                            <Crop className="w-3.5 h-3.5" />
                            {activeSnipTarget === 'question' ? 'Selecting...' : questionImage ? 'Re-snip' : 'Snip'}
                          </button>
                        </div>
                        <div className="flex flex-col gap-1.5">
                          <span className="text-[10px] font-bold text-slate-500 uppercase">Typed Question</span>
                          <textarea
                            value={questionTextTyped}
                            onChange={(e) => setQuestionTextTyped(e.target.value)}
                            placeholder="Type the question content here..."
                            className="w-full min-h-[70px] text-xs border border-slate-200 rounded-lg p-2.5 focus:ring-2 focus:ring-[#0ea5e9]/20 outline-none bg-white text-slate-700"
                          />
                        </div>
                        {questionImage ? (
                          <div className="relative group rounded-lg overflow-hidden border border-slate-200 bg-white flex flex-col items-center p-2">
                            <img src={questionImage} alt="Question body crop" className="max-h-[140px] object-contain rounded" />
                            <button
                              type="button"
                              onClick={() => handleRemoveField('question')}
                              className="absolute top-2 right-2 bg-slate-900/60 text-white rounded-full p-1 hover:bg-rose-600 transition-colors cursor-pointer"
                            >
                              <X className="w-3.5 h-3.5" />
                            </button>
                          </div>
                        ) : (
                          <div className="bg-white border border-dashed border-slate-200 rounded-lg p-4 text-center text-[10px] text-slate-400 italic">
                            No question image selected
                          </div>
                        )}
                      </div>

                      {/* Dual Text Input / Snip Answer */}
                      <div className="bg-slate-50/50 p-3 rounded-xl border border-slate-100 shadow-sm space-y-3">
                        <label className="text-xs font-bold text-slate-700 uppercase tracking-wider block">Answer Details</label>
                        
                        <div className="flex flex-col gap-1.5">
                          <span className="text-[10px] font-bold text-slate-500 uppercase">Text Answer</span>
                          <input
                            type="text"
                            value={answerText}
                            onChange={(e) => setAnswerText(e.target.value)}
                            placeholder="Type the correct answer..."
                            className="w-full px-3 py-2 text-xs border border-slate-200 rounded-lg bg-white text-slate-800 focus:ring-2 focus:ring-[#0ea5e9]/20"
                          />
                        </div>

                        <div className="space-y-2">
                          <div className="flex justify-between items-center">
                            <span className="text-[10px] font-bold text-slate-500 uppercase">Image Answer Crop</span>
                            <button
                              type="button"
                              onClick={() => setActiveSnipTarget(activeSnipTarget === 'answer' ? null : 'answer')}
                              className={`px-3 py-1 text-xs font-bold rounded-lg transition-all flex items-center gap-1 cursor-pointer border ${
                                activeSnipTarget === 'answer'
                                  ? 'bg-rose-50 text-rose-700 border-rose-200 animate-pulse'
                                  : 'bg-sky-50 text-sky-700 border-sky-200 hover:bg-sky-100'
                              }`}
                            >
                              <Crop className="w-3.5 h-3.5" />
                              {activeSnipTarget === 'answer' ? 'Selecting...' : answerImage ? 'Re-snip' : 'Snip'}
                            </button>
                          </div>

                          {answerImage ? (
                            <div className="relative group rounded-lg overflow-hidden border border-slate-200 bg-white flex flex-col items-center p-2">
                              <img src={answerImage} alt="Answer crop" className="max-h-[100px] object-contain rounded" />
                              <button
                                type="button"
                                onClick={() => handleRemoveField('answer')}
                                className="absolute top-1.5 right-1.5 bg-slate-900/60 text-white rounded-full p-1 hover:bg-rose-600 transition-colors cursor-pointer"
                              >
                                <X className="w-3 h-3" />
                              </button>
                            </div>
                          ) : (
                            <div className="bg-white border border-dashed border-slate-200 rounded-lg p-2 text-center text-[10px] text-slate-400 italic">
                              No answer image selected
                            </div>
                          )}
                        </div>
                      </div>

                      {/* Explanation Section */}
                      <div className="bg-slate-50/50 p-3 rounded-xl border border-slate-100 shadow-sm space-y-3">
                        <div className="flex justify-between items-center">
                          <span className="text-xs font-bold text-slate-700 uppercase tracking-wider">Explanation Details</span>
                          <button
                            type="button"
                            onClick={() => setActiveSnipTarget(activeSnipTarget === 'explanation' ? null : 'explanation')}
                            className={`px-3 py-1 text-xs font-bold rounded-lg transition-all flex items-center gap-1 cursor-pointer border ${
                              activeSnipTarget === 'explanation'
                                ? 'bg-rose-50 text-rose-700 border-rose-200 animate-pulse'
                                : 'bg-sky-50 text-sky-700 border-sky-200 hover:bg-sky-100'
                            }`}
                          >
                            <Crop className="w-3.5 h-3.5" />
                            {activeSnipTarget === 'explanation' ? 'Selecting...' : explanationImage ? 'Re-snip' : 'Snip'}
                          </button>
                        </div>
                        <div className="flex flex-col gap-1.5">
                          <span className="text-[10px] font-bold text-slate-500 uppercase">Text Explanation</span>
                          <textarea
                            value={explanationText}
                            onChange={(e) => setExplanationText(e.target.value)}
                            placeholder="Type step-by-step reasoning..."
                            className="w-full min-h-[80px] text-xs border border-slate-200 rounded-lg p-3 outline-none resize-y bg-white text-slate-700"
                          />
                        </div>

                        <div className="space-y-2">
                          <div className="flex justify-between items-center">
                            <span className="text-[10px] font-bold text-slate-500 uppercase">Image Explanation Crop</span>
                            <button
                              type="button"
                              onClick={() => setActiveSnipTarget(activeSnipTarget === 'explanation' ? null : 'explanation')}
                              className={`px-3 py-1 text-xs font-bold rounded-lg transition-all flex items-center gap-1 cursor-pointer border ${
                                activeSnipTarget === 'explanation'
                                  ? 'bg-rose-50 text-rose-700 border-rose-200 animate-pulse'
                                  : 'bg-sky-50 text-sky-700 border-sky-200 hover:bg-sky-100'
                              }`}
                            >
                              <Crop className="w-3.5 h-3.5" />
                              {activeSnipTarget === 'explanation' ? 'Selecting...' : explanationImage ? 'Re-snip' : 'Snip'}
                            </button>
                          </div>

                          {explanationImage ? (
                            <div className="relative group rounded-lg overflow-hidden border border-slate-200 bg-white flex flex-col items-center p-2">
                              <img src={explanationImage} alt="Explanation crop" className="max-h-[100px] object-contain rounded" />
                              <button
                                type="button"
                                onClick={() => handleRemoveField('explanation')}
                                className="absolute top-1.5 right-1.5 bg-slate-900/60 text-white rounded-full p-1 hover:bg-rose-600 transition-colors cursor-pointer"
                              >
                                <X className="w-3.5 h-3.5" />
                              </button>
                            </div>
                          ) : (
                            <div className="bg-white border border-dashed border-slate-200 rounded-lg p-2 text-center text-[10px] text-slate-400 italic">
                              No explanation image selected
                            </div>
                          )}
                        </div>
                      </div>
                    </div>
                  )}

                  {/* 4. ASSERTION & REASON FORM */}
                  {questionType === 'Assertion & Reason' && (
                    <div className="space-y-5">
                      {/* Assertion Dual input */}
                      <div className="bg-slate-50/50 p-3 rounded-xl border border-slate-100 shadow-sm space-y-3">
                        <div className="flex justify-between items-center">
                          <span className="text-xs font-bold text-slate-700 uppercase tracking-wider">Assertion</span>
                          <button
                            type="button"
                            onClick={() => setActiveSnipTarget(activeSnipTarget === 'assertion' ? null : 'assertion')}
                            className={`px-3 py-1 text-xs font-bold rounded-lg transition-all flex items-center gap-1 cursor-pointer border ${
                              activeSnipTarget === 'assertion'
                                ? 'bg-rose-50 text-rose-700 border-rose-200 animate-pulse'
                                : 'bg-sky-50 text-sky-700 border-sky-200 hover:bg-sky-100'
                            }`}
                          >
                            <Crop className="w-3.5 h-3.5" />
                            {activeSnipTarget === 'assertion' ? 'Selecting...' : assertionImage ? 'Re-snip' : 'Snip'}
                          </button>
                        </div>
                        <div className="flex flex-col gap-1.5">
                          <span className="text-[10px] font-bold text-slate-500 uppercase">Typed Assertion Text</span>
                          <textarea
                            value={assertionText}
                            onChange={(e) => setAssertionText(e.target.value)}
                            placeholder="Type assertion statement here..."
                            className="w-full min-h-[50px] text-xs border border-slate-200 rounded-lg p-2 focus:ring-2 focus:ring-[#0ea5e9]/20 outline-none bg-white text-slate-700"
                          />
                        </div>
                        {assertionImage ? (
                          <div className="relative group rounded-lg overflow-hidden border border-slate-200 bg-white flex flex-col items-center p-2">
                            <img src={assertionImage} alt="Assertion crop" className="max-h-[100px] object-contain rounded" />
                            <button
                              type="button"
                              onClick={() => handleRemoveField('assertion')}
                              className="absolute top-1.5 right-1.5 bg-slate-900/60 text-white rounded-full p-1 hover:bg-rose-600 transition-colors cursor-pointer"
                            >
                              <X className="w-3.5 h-3.5" />
                            </button>
                          </div>
                        ) : (
                          <div className="bg-white border border-dashed border-slate-200 rounded-lg p-2 text-center text-[10px] text-slate-400 italic">
                            No assertion image selected
                          </div>
                        )}
                      </div>

                      {/* Reason Dual input */}
                      <div className="bg-slate-50/50 p-3 rounded-xl border border-slate-100 shadow-sm space-y-3">
                        <div className="flex justify-between items-center">
                          <span className="text-xs font-bold text-slate-700 uppercase tracking-wider">Reason</span>
                          <button
                            type="button"
                            onClick={() => setActiveSnipTarget(activeSnipTarget === 'reason' ? null : 'reason')}
                            className={`px-3 py-1 text-xs font-bold rounded-lg transition-all flex items-center gap-1 cursor-pointer border ${
                              activeSnipTarget === 'reason'
                                ? 'bg-rose-50 text-rose-700 border-rose-200 animate-pulse'
                                : 'bg-sky-50 text-sky-700 border-sky-200 hover:bg-sky-100'
                            }`}
                          >
                            <Crop className="w-3.5 h-3.5" />
                            {activeSnipTarget === 'reason' ? 'Selecting...' : reasonImage ? 'Re-snip' : 'Snip'}
                          </button>
                        </div>
                        <div className="flex flex-col gap-1.5">
                          <span className="text-[10px] font-bold text-slate-500 uppercase">Typed Reason Text</span>
                          <textarea
                            value={reasonText}
                            onChange={(e) => setReasonText(e.target.value)}
                            placeholder="Type reason statement here..."
                            className="w-full min-h-[50px] text-xs border border-slate-200 rounded-lg p-2 focus:ring-2 focus:ring-[#0ea5e9]/20 outline-none bg-white text-slate-700"
                          />
                        </div>
                        {reasonImage ? (
                          <div className="relative group rounded-lg overflow-hidden border border-slate-200 bg-white flex flex-col items-center p-2">
                            <img src={reasonImage} alt="Reason crop" className="max-h-[100px] object-contain rounded" />
                            <button
                              type="button"
                              onClick={() => handleRemoveField('reason')}
                              className="absolute top-1.5 right-1.5 bg-slate-900/60 text-white rounded-full p-1 hover:bg-rose-600 transition-colors cursor-pointer"
                            >
                              <X className="w-3.5 h-3.5" />
                            </button>
                          </div>
                        ) : (
                          <div className="bg-white border border-dashed border-slate-200 rounded-lg p-2 text-center text-[10px] text-slate-400 italic">
                            No reason image selected
                          </div>
                        )}
                      </div>

                      {/* 4 predefined editable options */}
                      <div className="space-y-3">
                        <span className="text-[10px] font-bold text-slate-500 uppercase tracking-wider block">Assertion & Reason Choices</span>
                        {arOptions.map((optText, idx) => {
                          const isCorrect = arCorrectOption === String(idx);
                          return (
                            <div
                              key={idx}
                              className={`p-3 rounded-xl border transition-all duration-200 ${
                                isCorrect
                                  ? 'border-2 border-emerald-500 bg-emerald-50/50 shadow-sm shadow-emerald-50'
                                  : 'border-slate-100 bg-slate-50/50'
                              }`}
                            >
                              <div className="flex items-center justify-between mb-2">
                                <span className={`text-xs font-bold ${isCorrect ? 'text-emerald-700' : 'text-slate-500'}`}>Choice {idx + 1}</span>
                                <label className="flex items-center gap-1.5 text-xs font-semibold text-slate-600 cursor-pointer select-none">
                                  <input
                                    type="radio"
                                    name="arCorrectOptionRadio"
                                    checked={isCorrect}
                                    onChange={() => setArCorrectOption(String(idx))}
                                    className="w-3.5 h-3.5 text-emerald-600 border-slate-300 focus:ring-emerald-500 cursor-pointer"
                                  />
                                  <span className={isCorrect ? 'text-emerald-750 font-bold' : ''}>Correct Choice</span>
                                </label>
                              </div>
                              <input
                                type="text"
                                value={optText}
                                onChange={(e) => {
                                  const newArOpts = [...arOptions];
                                  newArOpts[idx] = e.target.value;
                                  setArOptions(newArOpts);
                                }}
                                className="w-full px-3 py-1.5 text-xs border border-slate-200 rounded-lg bg-white text-slate-800 focus:ring-2 focus:ring-[#0ea5e9]/20"
                              />
                            </div>
                          );
                        })}
                      </div>

                      {/* Explanation Section */}
                      <div className="bg-slate-50/50 p-3 rounded-xl border border-slate-100 shadow-sm space-y-3">
                        <div className="flex justify-between items-center">
                          <span className="text-xs font-bold text-slate-700 uppercase tracking-wider">Explanation Details</span>
                          <button
                            type="button"
                            onClick={() => setActiveSnipTarget(activeSnipTarget === 'explanation' ? null : 'explanation')}
                            className={`px-3 py-1 text-xs font-bold rounded-lg transition-all flex items-center gap-1 cursor-pointer border ${
                              activeSnipTarget === 'explanation'
                                ? 'bg-rose-50 text-rose-700 border-rose-200 animate-pulse'
                                : 'bg-sky-50 text-sky-700 border-sky-200 hover:bg-sky-100'
                            }`}
                          >
                            <Crop className="w-3.5 h-3.5" />
                            {activeSnipTarget === 'explanation' ? 'Selecting...' : explanationImage ? 'Re-snip' : 'Snip'}
                          </button>
                        </div>
                        <div className="flex flex-col gap-1.5">
                          <span className="text-[10px] font-bold text-slate-500 uppercase">Text Explanation</span>
                          <textarea
                            value={explanationText}
                            onChange={(e) => setExplanationText(e.target.value)}
                            placeholder="Type step-by-step reasoning details here..."
                            className="w-full min-h-[90px] text-xs border border-slate-200 rounded-lg p-2.5 focus:ring-2 focus:ring-[#0ea5e9]/20 focus:border-[#0ea5e9] outline-none transition-all resize-y bg-white text-slate-700"
                          />
                        </div>
                        {explanationImage ? (
                          <div className="relative group rounded-lg overflow-hidden border border-slate-200 bg-white flex flex-col items-center p-2">
                            <img src={explanationImage} alt="Explanation crop" className="max-h-[100px] object-contain rounded" />
                            <button
                              type="button"
                              onClick={() => handleRemoveField('explanation')}
                              className="absolute top-1.5 right-1.5 bg-slate-900/60 text-white rounded-full p-1 hover:bg-rose-600 transition-colors cursor-pointer"
                            >
                              <X className="w-3 h-3" />
                            </button>
                          </div>
                        ) : (
                          <div className="bg-white border border-dashed border-slate-200 rounded-lg p-2 text-center text-[10px] text-slate-400 italic">
                            No explanation image selected
                          </div>
                        )}
                      </div>
                    </div>
                  )}

                  {/* 5. SUBJECTIVE FORM */}
                  {questionType === 'Subjective' && (
                    <div className="space-y-5">
                      {/* Dual Question Body */}
                      <div className="bg-slate-50/50 p-3 rounded-xl border border-slate-100 shadow-sm space-y-3">
                        <div className="flex justify-between items-center">
                          <span className="text-xs font-bold text-slate-700 uppercase tracking-wider">Question Body</span>
                          <button
                            type="button"
                            onClick={() => setActiveSnipTarget(activeSnipTarget === 'question' ? null : 'question')}
                            className={`px-3 py-1 text-xs font-bold rounded-lg transition-all flex items-center gap-1 cursor-pointer border ${
                              activeSnipTarget === 'question'
                                ? 'bg-rose-50 text-rose-700 border-rose-200 animate-pulse'
                                : 'bg-sky-50 text-sky-700 border-sky-200 hover:bg-sky-100'
                            }`}
                          >
                            <Crop className="w-3.5 h-3.5" />
                            {activeSnipTarget === 'question' ? 'Selecting...' : questionImage ? 'Re-snip' : 'Snip'}
                          </button>
                        </div>
                        <div className="flex flex-col gap-1.5">
                          <span className="text-[10px] font-bold text-slate-500 uppercase">Typed Question</span>
                          <textarea
                            value={questionTextTyped}
                            onChange={(e) => setQuestionTextTyped(e.target.value)}
                            placeholder="Type the subjective question here..."
                            className="w-full min-h-[80px] text-xs border border-slate-200 rounded-lg p-2.5 focus:ring-2 focus:ring-[#0ea5e9]/20 outline-none bg-white text-slate-700"
                          />
                        </div>
                        {questionImage ? (
                          <div className="relative group rounded-lg overflow-hidden border border-slate-200 bg-white flex flex-col items-center p-2">
                            <img src={questionImage} alt="Question body crop" className="max-h-[140px] object-contain rounded" />
                            <button
                              type="button"
                              onClick={() => handleRemoveField('question')}
                              className="absolute top-2 right-2 bg-slate-900/60 text-white rounded-full p-1 hover:bg-rose-600 transition-colors cursor-pointer"
                            >
                              <X className="w-3.5 h-3.5" />
                            </button>
                          </div>
                        ) : (
                          <div className="bg-white border border-dashed border-slate-200 rounded-lg p-4 text-center text-[10px] text-slate-400 italic">
                            No question image selected
                          </div>
                        )}
                      </div>

                      {/* Answer details */}
                      <div className="bg-slate-50/50 p-3 rounded-xl border border-slate-100 shadow-sm space-y-3">
                        <div className="flex justify-between items-center">
                          <span className="text-xs font-bold text-slate-700 uppercase tracking-wider block">Answer Details</span>
                          <button
                            type="button"
                            onClick={() => setActiveSnipTarget(activeSnipTarget === 'answer' ? null : 'answer')}
                            className={`px-3 py-1 text-xs font-bold rounded-lg transition-all flex items-center gap-1 cursor-pointer border ${
                              activeSnipTarget === 'answer'
                                ? 'bg-rose-50 text-rose-700 border-rose-200 animate-pulse'
                                : 'bg-sky-50 text-sky-700 border-sky-200 hover:bg-sky-100'
                            }`}
                          >
                            <Crop className="w-3.5 h-3.5" />
                            {activeSnipTarget === 'answer' ? 'Selecting...' : answerImage ? 'Re-snip' : 'Snip'}
                          </button>
                        </div>
                        
                        <div className="flex flex-col gap-1.5">
                          <span className="text-[10px] font-bold text-slate-500 uppercase">Text Answer</span>
                          <textarea
                            value={answerText}
                            onChange={(e) => setAnswerText(e.target.value)}
                            placeholder="Type correct answer..."
                            className="w-full min-h-[70px] px-3 py-2 text-xs border border-slate-200 rounded-lg bg-white text-slate-800 focus:ring-2 focus:ring-[#0ea5e9]/20"
                          />
                        </div>

                        {answerImage ? (
                          <div className="relative group rounded-lg overflow-hidden border border-slate-200 bg-white flex flex-col items-center p-2">
                            <img src={answerImage} alt="Answer crop" className="max-h-[100px] object-contain rounded" />
                            <button
                              type="button"
                              onClick={() => handleRemoveField('answer')}
                              className="absolute top-1.5 right-1.5 bg-slate-900/60 text-white rounded-full p-1 hover:bg-rose-600 transition-colors cursor-pointer"
                            >
                              <X className="w-3 h-3" />
                            </button>
                          </div>
                        ) : (
                          <div className="bg-white border border-dashed border-slate-200 rounded-lg p-2 text-center text-[10px] text-slate-400 italic">
                            No answer image selected
                          </div>
                        )}
                      </div>

                      {/* Explanation Section */}
                      <div className="bg-slate-50/50 p-3 rounded-xl border border-slate-100 shadow-sm space-y-3">
                        <div className="flex justify-between items-center">
                          <span className="text-xs font-bold text-slate-700 uppercase tracking-wider">Explanation Details</span>
                          <button
                            type="button"
                            onClick={() => setActiveSnipTarget(activeSnipTarget === 'explanation' ? null : 'explanation')}
                            className={`px-3 py-1 text-xs font-bold rounded-lg transition-all flex items-center gap-1 cursor-pointer border ${
                              activeSnipTarget === 'explanation'
                                ? 'bg-rose-50 text-rose-700 border-rose-200 animate-pulse'
                                : 'bg-sky-50 text-sky-700 border-[#0ea5e9] hover:bg-sky-100'
                            }`}
                          >
                            <Crop className="w-3.5 h-3.5" />
                            {activeSnipTarget === 'explanation' ? 'Selecting...' : explanationImage ? 'Re-snip' : 'Snip'}
                          </button>
                        </div>
                        <div className="flex flex-col gap-1.5">
                          <span className="text-[10px] font-bold text-slate-500 uppercase">Text Explanation</span>
                          <textarea
                            value={explanationText}
                            onChange={(e) => setExplanationText(e.target.value)}
                            placeholder="Type step-by-step reasoning details here..."
                            className="w-full min-h-[90px] text-xs border border-slate-200 rounded-lg p-2.5 focus:ring-2 focus:ring-[#0ea5e9]/20 focus:border-[#0ea5e9] outline-none transition-all resize-y bg-white text-slate-700"
                          />
                        </div>
                        {explanationImage ? (
                          <div className="relative group rounded-lg overflow-hidden border border-slate-200 bg-white flex flex-col items-center p-2">
                            <img src={explanationImage} alt="Explanation crop" className="max-h-[100px] object-contain rounded" />
                            <button
                              type="button"
                              onClick={() => handleRemoveField('explanation')}
                              className="absolute top-1.5 right-1.5 bg-slate-900/60 text-white rounded-full p-1 hover:bg-rose-600 transition-colors cursor-pointer"
                            >
                              <X className="w-3 h-3" />
                            </button>
                          </div>
                        ) : (
                          <div className="bg-white border border-dashed border-slate-200 rounded-lg p-2 text-center text-[10px] text-slate-400 italic">
                            No explanation image selected
                          </div>
                        )}
                      </div>
                    </div>
                  )}

                  {/* 6. Match the Following FORM */}
                  {questionType === 'Match the Following' && (
                    <div className="space-y-6">
                      {/* Column I Section */}
                      <div className="bg-slate-50/50 p-4 border border-slate-200 rounded-xl space-y-4">
                        <div className="flex justify-between items-center border-b border-slate-205 pb-2 border-slate-200">
                          <span className="text-xs font-bold text-slate-700 uppercase tracking-wider">Column I</span>
                          <button
                            type="button"
                            onClick={() => {
                              const newLabel = String.fromCharCode(65 + matchLeftItems.length); // A, B, C, D...
                              setMatchLeftItems(prev => [...prev, { label: newLabel, text: '', image: null }]);
                            }}
                            className="px-2.5 py-1 bg-white border border-slate-200 text-slate-700 font-bold hover:bg-slate-50 text-[10px] rounded shadow-sm cursor-pointer"
                          >
                            + Add Row
                          </button>
                        </div>
                        {matchLeftItems.map((item, idx) => (
                          <div key={idx} className="p-3 border border-slate-200 rounded-lg bg-white space-y-2">
                            <div className="flex justify-between items-center">
                              <span className="text-xs font-bold text-slate-700">Row {item.label}</span>
                              <div className="flex gap-2">
                                <button
                                  type="button"
                                  onClick={() => setActiveSnipTarget(activeSnipTarget === `matchLeft_${idx}` ? null : `matchLeft_${idx}`)}
                                  className={`px-2 py-0.5 text-[10px] font-bold rounded border ${
                                    activeSnipTarget === `matchLeft_${idx}`
                                      ? 'bg-rose-50 text-rose-700 border-rose-200 animate-pulse'
                                      : 'bg-sky-50 text-sky-700 border-sky-200 hover:bg-sky-100'
                                  }`}
                                >
                                  {activeSnipTarget === `matchLeft_${idx}` ? 'Selecting...' : item.image ? 'Re-snip' : 'Snip'}
                                </button>
                                {matchLeftItems.length > 2 && (
                                  <button
                                    type="button"
                                    onClick={() => {
                                      setMatchLeftItems(prev => {
                                        const next = prev.filter((_, i) => i !== idx);
                                        return next.map((x, i) => ({ ...x, label: String.fromCharCode(65 + i) }));
                                      });
                                    }}
                                    className="px-2 py-0.5 text-[10px] text-rose-600 border border-rose-100 rounded hover:bg-rose-55 hover:bg-rose-50"
                                  >
                                    Remove
                                  </button>
                                )}
                              </div>
                            </div>
                            <input
                              type="text"
                              value={item.text}
                              onChange={(e) => {
                                setMatchLeftItems(prev => prev.map((x, i) => i === idx ? { ...x, text: e.target.value } : x));
                              }}
                              placeholder="Row text..."
                              className="w-full px-2.5 py-1 border border-slate-200 rounded text-xs"
                            />
                            {item.image && (
                              <div className="relative group rounded border border-slate-100 bg-slate-50 flex items-center p-1.5 justify-center">
                                <img src={item.image} className="max-h-[60px] object-contain rounded" alt={`L ${item.label}`} />
                                <button
                                  type="button"
                                  onClick={() => handleRemoveField(`matchLeft_${idx}`)}
                                  className="absolute top-1 right-1 bg-slate-900/60 text-white rounded-full p-0.5 hover:bg-rose-600 transition-colors"
                                >
                                  <X className="w-2.5 h-2.5" />
                                </button>
                              </div>
                            )}
                          </div>
                        ))}
                      </div>

                      {/* Column II Section */}
                      <div className="bg-slate-50/50 p-4 border border-slate-200 rounded-xl space-y-4">
                        <div className="flex justify-between items-center border-b border-slate-205 pb-2 border-slate-200">
                          <span className="text-xs font-bold text-slate-700 uppercase tracking-wider">Column II</span>
                          <button
                            type="button"
                            onClick={() => {
                              const letters = ['p', 'q', 'r', 's', 't', 'u', 'v', 'w', 'x', 'y', 'z'];
                              const newLabel = letters[matchRightItems.length] || `col2_${matchRightItems.length}`;
                              setMatchRightItems(prev => [...prev, { label: newLabel, text: '', image: null }]);
                            }}
                            className="px-2.5 py-1 bg-white border border-slate-200 text-slate-700 font-bold hover:bg-slate-50 text-[10px] rounded shadow-sm cursor-pointer"
                          >
                            + Add Row
                          </button>
                        </div>
                        {matchRightItems.map((item, idx) => (
                          <div key={idx} className="p-3 border border-slate-200 rounded-lg bg-white space-y-2">
                            <div className="flex justify-between items-center">
                              <span className="text-xs font-bold text-slate-700">Row {item.label}</span>
                              <div className="flex gap-2">
                                <button
                                  type="button"
                                  onClick={() => setActiveSnipTarget(activeSnipTarget === `matchRight_${idx}` ? null : `matchRight_${idx}`)}
                                  className={`px-2 py-0.5 text-[10px] font-bold rounded border ${
                                    activeSnipTarget === `matchRight_${idx}`
                                      ? 'bg-rose-50 text-rose-700 border-rose-200 animate-pulse'
                                      : 'bg-sky-50 text-sky-700 border-sky-200 hover:bg-sky-100'
                                  }`}
                                >
                                  {activeSnipTarget === `matchRight_${idx}` ? 'Selecting...' : item.image ? 'Re-snip' : 'Snip'}
                                </button>
                                {matchRightItems.length > 2 && (
                                  <button
                                    type="button"
                                    onClick={() => {
                                      setMatchRightItems(prev => {
                                        const next = prev.filter((_, i) => i !== idx);
                                        const letters = ['p', 'q', 'r', 's', 't', 'u', 'v', 'w', 'x', 'y', 'z'];
                                        return next.map((x, i) => ({ ...x, label: letters[i] || `col2_${i}` }));
                                      });
                                    }}
                                    className="px-2 py-0.5 text-[10px] text-rose-600 border border-rose-100 rounded hover:bg-rose-55 hover:bg-rose-50"
                                  >
                                    Remove
                                  </button>
                                )}
                              </div>
                            </div>
                            <input
                              type="text"
                              value={item.text}
                              onChange={(e) => {
                                setMatchRightItems(prev => prev.map((x, i) => i === idx ? { ...x, text: e.target.value } : x));
                              }}
                              placeholder="Row text..."
                              className="w-full px-2.5 py-1 border border-slate-200 rounded text-xs"
                            />
                            {item.image && (
                              <div className="relative group rounded border border-slate-100 bg-slate-50 flex items-center p-1.5 justify-center">
                                <img src={item.image} className="max-h-[60px] object-contain rounded" alt={`R ${item.label}`} />
                                <button
                                  type="button"
                                  onClick={() => handleRemoveField(`matchRight_${idx}`)}
                                  className="absolute top-1 right-1 bg-slate-900/60 text-white rounded-full p-0.5 hover:bg-rose-600 transition-colors"
                                >
                                  <X className="w-2.5 h-2.5" />
                                </button>
                              </div>
                            )}
                          </div>
                        ))}
                      </div>

                      {/* Correct Pairs Mapping */}
                      <div className="bg-slate-50/50 p-4 border border-slate-200 rounded-xl space-y-3">
                        <span className="text-xs font-bold text-slate-700 uppercase tracking-wider block">Correct Pairs Mapping</span>
                        <div className="grid grid-cols-2 gap-3">
                          {matchLeftItems.map((leftItem) => {
                            const currentMatch = matchCorrectPairs[leftItem.label] || '';
                            return (
                              <div key={leftItem.label} className="flex items-center justify-between bg-white px-3 py-2 border border-slate-200 rounded-lg">
                                <span className="text-xs font-bold text-slate-700">{leftItem.label} →</span>
                                <select
                                  value={currentMatch}
                                  onChange={(e) => {
                                    setMatchCorrectPairs(prev => ({
                                      ...prev,
                                      [leftItem.label]: e.target.value
                                    }));
                                  }}
                                  className="text-xs px-2 py-1 bg-white border border-slate-200 rounded"
                                >
                                  <option value="">Select Match</option>
                                  {matchRightItems.map((rItem) => (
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

                      {/* Explanation Section */}
                      <div className="bg-slate-50/50 p-3 rounded-xl border border-slate-100 shadow-sm space-y-3">
                        <div className="flex justify-between items-center">
                          <span className="text-xs font-bold text-slate-700 uppercase tracking-wider">Explanation Details</span>
                          <button
                            type="button"
                            onClick={() => setActiveSnipTarget(activeSnipTarget === 'explanation' ? null : 'explanation')}
                            className={`px-3 py-1 text-xs font-bold rounded-lg transition-all flex items-center gap-1 cursor-pointer border ${
                              activeSnipTarget === 'explanation'
                                ? 'bg-rose-50 text-rose-700 border-rose-200 animate-pulse'
                                : 'bg-sky-50 text-sky-700 border-sky-200 hover:bg-sky-100'
                            }`}
                          >
                            <Crop className="w-3.5 h-3.5" />
                            {activeSnipTarget === 'explanation' ? 'Selecting...' : explanationImage ? 'Re-snip' : 'Snip'}
                          </button>
                        </div>
                        <div className="flex flex-col gap-1.5">
                          <span className="text-[10px] font-bold text-slate-500 uppercase">Text Explanation</span>
                          <textarea
                            value={explanationText}
                            onChange={(e) => setExplanationText(e.target.value)}
                            placeholder="Type step-by-step solution reasoning..."
                            className="w-full min-h-[90px] text-xs border border-slate-200 rounded-lg p-2.5 focus:ring-2 focus:ring-[#0ea5e9]/20 focus:border-[#0ea5e9] outline-none transition-all resize-y bg-white text-slate-700"
                          />
                        </div>
                        {explanationImage ? (
                          <div className="relative group rounded-lg overflow-hidden border border-slate-200 bg-white flex flex-col items-center p-2">
                            <img src={explanationImage} alt="Explanation crop" className="max-h-[100px] object-contain rounded" />
                            <button
                              type="button"
                              onClick={() => handleRemoveField('explanation')}
                              className="absolute top-1.5 right-1.5 bg-slate-900/60 text-white rounded-full p-1 hover:bg-rose-600 transition-colors cursor-pointer"
                            >
                              <X className="w-3 h-3" />
                            </button>
                          </div>
                        ) : (
                          <div className="bg-white border border-dashed border-slate-200 rounded-lg p-2 text-center text-[10px] text-slate-400 italic">
                            No explanation image selected
                          </div>
                        )}
                      </div>
                    </div>
                  )}

                  {/* CLASSIFICATION DROPDOWNS (Part 4) */}
                  <div className="bg-slate-50/50 p-4 rounded-xl border border-slate-100 shadow-sm space-y-4">
                    <h4 className="text-xs font-bold text-slate-700 uppercase tracking-wider border-b border-slate-100 pb-1.5">Question Classification</h4>
                    
                    <div className="grid grid-cols-2 gap-4">
                      {/* Stream Selection */}
                      <div className="flex flex-col gap-1.5">
                        <label className="text-[10px] font-bold text-slate-500 uppercase tracking-wider">Stream</label>
                        <select
                          value={formStream}
                          onChange={(e) => setFormStream(e.target.value)}
                          className="w-full px-3 py-2 text-xs border border-slate-200 rounded-lg bg-white font-semibold text-slate-800 focus:ring-2 focus:ring-[#0ea5e9]/20"
                        >
                          <option value="">Select Stream</option>
                          <option value="CBSE">CBSE</option>
                          <option value="NEET">NEET</option>
                          <option value="JEE">JEE</option>
                        </select>
                      </div>

                      {/* Difficulty */}
                      <div className="flex flex-col gap-1.5">
                        <label className="text-[10px] font-bold text-slate-500 uppercase tracking-wider">Difficulty</label>
                        <select
                          value={formDifficulty}
                          onChange={(e) => setFormDifficulty(e.target.value)}
                          className="w-full px-3 py-2 text-xs border border-slate-200 rounded-lg bg-white font-semibold text-slate-800 focus:ring-2 focus:ring-[#0ea5e9]/20"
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

                      {/* Cognitive Level */}
                      <div className="flex flex-col gap-1.5 col-span-2">
                        <label className="text-[10px] font-bold text-slate-500 uppercase tracking-wider">Cognitive Level</label>
                        <select
                          value={formCognitiveLevel}
                          onChange={(e) => setFormCognitiveLevel(e.target.value)}
                          className="w-full px-3 py-2 text-xs border border-slate-200 rounded-lg bg-white font-semibold text-slate-800 focus:ring-2 focus:ring-[#0ea5e9]/20"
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

                      {/* Topic Selection */}
                      <div className="flex flex-col gap-1.5 col-span-2">
                        <label className="text-[10px] font-bold text-slate-500 uppercase tracking-wider">Topic</label>
                        {topicOptions && topicOptions.length > 0 ? (
                          <>
                            <select
                              value={formTopic}
                              onChange={(e) => setFormTopic(e.target.value)}
                              className="w-full px-3 py-2 text-xs border border-slate-200 rounded-lg bg-white font-semibold text-slate-800 focus:ring-2 focus:ring-[#0ea5e9]/20"
                            >
                              <option value="">Select Topic</option>
                              {topicOptions.map((t) => (
                                <option key={t} value={t}>{t}</option>
                              ))}
                              <option value="Other">Other (Custom...)</option>
                            </select>
                            {formTopic === 'Other' && (
                              <input
                                type="text"
                                placeholder="Enter custom topic name"
                                value={formCustomTopic}
                                onChange={(e) => setFormCustomTopic(e.target.value)}
                                className="w-full px-3 py-2 text-xs border border-slate-200 rounded-lg bg-white text-slate-800 focus:ring-2 focus:ring-[#0ea5e9]/20 mt-2"
                              />
                            )}
                          </>
                        ) : (
                          <input
                            type="text"
                            placeholder="Enter topic name"
                            value={formTopic}
                            onChange={(e) => setFormTopic(e.target.value)}
                            className="w-full px-3 py-2 text-xs border border-slate-200 rounded-lg bg-white text-slate-800 focus:ring-2 focus:ring-[#0ea5e9]/20"
                          />
                        )}
                      </div>
                    </div>
                  </div>

                  {/* ADD TO LIST ACTION BUTTON */}
                  <div className="pt-2">
                    <button
                      type="button"
                      onClick={handleAddToList}
                      disabled={isAddDisabled || isSaving}
                      className={`w-full py-3 font-bold rounded-xl flex items-center justify-center gap-2 text-sm shadow-md transition-all ${
                        isAddDisabled || isSaving
                          ? 'bg-slate-100 border border-slate-200 text-slate-400 cursor-not-allowed shadow-none'
                          : 'bg-gradient-to-r from-emerald-500 to-green-600 hover:translate-y-[-1px] text-white cursor-pointer shadow-emerald-100 hover:shadow-lg'
                      }`}
                    >
                      <CheckCircle2 className="w-4 h-4" />
                      {isSaving ? 'Saving Question...' : 'Add Question to List'}
                    </button>
                    {isAddDisabled && (
                      <p className="text-[10px] text-center text-slate-400 mt-2 font-medium">
                        {questionType === 'MCQ (SC)' && 'Requires Question (typed or image), at least 2 options (typed or image), and a correct answer selection'}
                        {questionType === 'MCQ (Multi-Correct)' && 'Requires Question (typed or image), at least 2 options (typed or image), and at least one correct option selection'}
                        {questionType === 'True/False' && 'Requires Question (typed or image) and a True or False selection'}
                        {questionType === 'Fill in the Blank' && 'Requires Question (typed or image) and an answer (typed or image)'}
                        {questionType === 'Numerical/Integer' && 'Requires Question (typed or image) and an answer (typed or image)'}
                        {questionType === 'Assertion & Reason' && 'Requires both Assertion and Reason (typed or image), and a correct answer choice'}
                        {questionType === 'Subjective' && 'Requires Question (typed or image)'}
                        {questionType === 'Match the Following' && 'Requires Column I and Column II items and correct pairs mapping'}
                      </p>
                    )}
                  </div>

                </div>
              ) : (
                
                /* VIEW 2: Captured Questions List Review */
                <div className="space-y-4 pb-4">
                  {selectedReviewQuestionId === null ? (
                    
                    /* List view mode */
                    <div className="space-y-3">
                      <div className="flex justify-between items-center pb-2 border-b border-slate-100">
                        <span className="text-xs font-bold text-slate-500 uppercase tracking-wider">Select Item to Review</span>
                      </div>
                      
                      {capturedQuestions.map((item, index) => (
                        <div
                          key={item.id}
                          onClick={() => setSelectedReviewQuestionId(item.id)}
                          className="bg-white hover:bg-slate-50/50 p-4 border border-slate-200 rounded-xl shadow-sm hover:shadow-md transition-all duration-200 cursor-pointer flex justify-between items-center group gap-4"
                        >
                          <div className="min-w-0 flex-1">
                            <div className="flex items-center gap-1.5">
                              <h5 className="text-xs font-bold text-slate-700">Question {index + 1}</h5>
                              <span className="text-[9px] px-1.5 py-0.5 rounded bg-slate-100 text-slate-600 font-semibold border border-slate-200">{item.questionType}</span>
                            </div>
                            <p className="text-[10px] text-slate-400 mt-0.5">Captured from Page {item.pageNumber}</p>
                            
                            {/* Minor thumbnail preview list */}
                            <div className="flex gap-1.5 mt-2 overflow-hidden max-h-[36px]">
                              {item.questionImage && <img src={item.questionImage} className="w-8 h-8 object-contain border border-slate-100 rounded bg-slate-50" alt="Q" />}
                              {item.assertionImage && <img src={item.assertionImage} className="w-8 h-8 object-contain border border-slate-100 rounded bg-slate-50" alt="A" />}
                              {item.reasonImage && <img src={item.reasonImage} className="w-8 h-8 object-contain border border-slate-100 rounded bg-slate-50" alt="R" />}
                              {item.optionA && <img src={item.optionA} className="w-8 h-8 object-contain border border-slate-100 rounded bg-slate-50" alt="A" />}
                              {item.optionB && <img src={item.optionB} className="w-8 h-8 object-contain border border-slate-100 rounded bg-slate-50" alt="B" />}
                            </div>
                          </div>
                          <div className="flex items-center gap-2 shrink-0">
                            <button
                              onClick={(e) => handleDeleteCaptured(item.id, e)}
                              className="p-1.5 text-slate-400 hover:text-rose-600 rounded-md hover:bg-rose-50 transition-colors cursor-pointer"
                              title="Delete question"
                            >
                              <Trash2 className="w-4 h-4" />
                            </button>
                            <ChevronRight className="w-4 h-4 text-slate-400 group-hover:text-slate-600 transition-colors" />
                          </div>
                        </div>
                      ))}
                    </div>
                  ) : (
                    
                    /* Item details view mode */
                    currentReviewQ && (
                      <div className="space-y-4">
                        <button
                          type="button"
                          onClick={() => setSelectedReviewQuestionId(null)}
                          className="flex items-center gap-1.5 text-xs font-bold text-sky-600 hover:text-sky-700 hover:underline cursor-pointer pb-2"
                        >
                          <ArrowLeft className="w-3.5 h-3.5" />
                          Back to Questions List
                        </button>
                        
                        <div className="bg-slate-50/50 p-4 border border-slate-200 rounded-xl space-y-4">
                          <div className="flex justify-between items-center border-b border-slate-100 pb-2">
                            <span className="text-xs font-bold text-slate-800">Type: {currentReviewQ.questionType}</span>
                            <span className="text-[10px] font-bold text-slate-400">Page {currentReviewQ.pageNumber}</span>
                          </div>

                          {/* Typed Question if present */}
                          {currentReviewQ.question_text_typed && (
                            <div>
                              <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block">Typed Question</span>
                              <div className="bg-white p-2.5 rounded-lg border border-slate-200 text-xs font-semibold text-slate-700 mt-1 whitespace-pre-wrap">
                                {currentReviewQ.question_text_typed}
                              </div>
                            </div>
                          )}

                          {/* Render Question image if present */}
                          {currentReviewQ.questionImage && (
                            <div>
                              <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block">Question Image</span>
                              <div className="bg-white p-2 rounded-lg border border-slate-200 mt-1 flex justify-center">
                                <img src={currentReviewQ.questionImage} className="max-h-[160px] object-contain" alt="Question" />
                              </div>
                            </div>
                          )}

                          {/* MCQ Options (SC & Multi-Correct) */}
                          {(currentReviewQ.questionType === 'MCQ (SC)' || currentReviewQ.questionType === 'MCQ (Multi-Correct)') && (
                            <div className="space-y-2.5">
                              <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block">Options</span>
                              {([
                                { k: 'optionA', textKey: 'option_a_text', label: 'Option A', letter: 'A' },
                                { k: 'optionB', textKey: 'option_b_text', label: 'Option B', letter: 'B' },
                                { k: 'optionC', textKey: 'option_c_text', label: 'Option C', letter: 'C' },
                                { k: 'optionD', textKey: 'option_d_text', label: 'Option D', letter: 'D' }
                              ] as const).map((opt) => {
                                const img = currentReviewQ[opt.k];
                                const txt = currentReviewQ[opt.textKey as keyof typeof currentReviewQ] as string | undefined;
                                
                                let isCorrect = false;
                                if (currentReviewQ.questionType === 'MCQ (SC)') {
                                  isCorrect = currentReviewQ.correctOption === opt.k;
                                } else {
                                  isCorrect = Array.isArray(currentReviewQ.correct_options_multi) && currentReviewQ.correct_options_multi.includes(opt.letter);
                                }

                                if (!img && !txt) return null;

                                return (
                                  <div key={opt.k} className={`p-2.5 rounded-lg border bg-white flex flex-col gap-1.5 ${
                                    isCorrect ? 'border-2 border-emerald-500 shadow-sm' : 'border-slate-200'
                                  }`}>
                                    <div className="flex justify-between items-center">
                                      <span className="text-xs font-bold text-slate-600">{opt.label}</span>
                                      {isCorrect && (
                                        <span className="text-[10px] font-bold px-1.5 py-0.5 rounded bg-emerald-50 text-emerald-700 border border-emerald-200">
                                          Correct Answer
                                        </span>
                                      )}
                                    </div>
                                    {txt && <p className="text-xs text-slate-700 font-medium">{txt}</p>}
                                    {img && (
                                      <div className="flex justify-center">
                                        <img src={img} className="max-h-[100px] object-contain" alt={opt.label} />
                                      </div>
                                    )}
                                  </div>
                                );
                              })}
                            </div>
                          )}

                          {/* True/False */}
                          {currentReviewQ.questionType === 'True/False' && (
                            <div>
                              <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block">Correct Answer</span>
                              <div className="mt-1.5">
                                <span className={`px-4 py-2 rounded-full text-xs font-bold border ${
                                  currentReviewQ.trueFalseAnswer === 'TRUE'
                                    ? 'bg-emerald-50 text-emerald-700 border-emerald-200'
                                    : 'bg-rose-50 text-rose-700 border-rose-200'
                                  }`}>
                                  {currentReviewQ.trueFalseAnswer}
                                </span>
                              </div>
                            </div>
                          )}

                          {/* FIB / Numerical/Integer / Subjective Answer details */}
                          {(currentReviewQ.questionType === 'Fill in the Blank' || currentReviewQ.questionType === 'Numerical/Integer' || currentReviewQ.questionType === 'Subjective') && (
                            <div className="space-y-3">
                              {currentReviewQ.answerText && (
                                <div>
                                  <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block">Text Answer</span>
                                  <div className="bg-white p-2.5 rounded-lg border border-slate-200 text-xs font-semibold text-slate-700 mt-1 whitespace-pre-wrap">
                                    {currentReviewQ.answerText}
                                  </div>
                                </div>
                              )}
                              {currentReviewQ.answerImage && (
                                <div>
                                  <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block">Image Answer</span>
                                  <div className="bg-white p-2 rounded-lg border border-slate-200 mt-1 flex justify-center">
                                    <img src={currentReviewQ.answerImage} className="max-h-[120px] object-contain" alt="Answer crop" />
                                  </div>
                                </div>
                              )}
                            </div>
                          )}

                          {/* Assertion & Reason */}
                          {currentReviewQ.questionType === 'Assertion & Reason' && (
                            <div className="space-y-3">
                              {currentReviewQ.assertion_text && (
                                <div>
                                  <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block">Assertion Text</span>
                                  <p className="text-xs font-semibold text-slate-700 bg-white p-2.5 rounded-lg border border-slate-200 mt-1">{currentReviewQ.assertion_text}</p>
                                </div>
                              )}
                              {currentReviewQ.assertionImage && (
                                <div>
                                  <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block">Assertion Image</span>
                                  <div className="bg-white p-2 rounded-lg border border-slate-200 mt-1 flex justify-center">
                                    <img src={currentReviewQ.assertionImage} className="max-h-[120px] object-contain" alt="Assertion" />
                                  </div>
                                </div>
                              )}
                              {currentReviewQ.reason_text && (
                                <div>
                                  <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block">Reason Text</span>
                                  <p className="text-xs font-semibold text-slate-700 bg-white p-2.5 rounded-lg border border-slate-200 mt-1">{currentReviewQ.reason_text}</p>
                                </div>
                              )}
                              {currentReviewQ.reasonImage && (
                                <div>
                                  <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block">Reason Image</span>
                                  <div className="bg-white p-2 rounded-lg border border-slate-200 mt-1 flex justify-center">
                                    <img src={currentReviewQ.reasonImage} className="max-h-[120px] object-contain" alt="Reason" />
                                  </div>
                                </div>
                              )}
                              {currentReviewQ.arOptions && (
                                <div className="space-y-2">
                                  <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block">Options</span>
                                  {currentReviewQ.arOptions.map((optText, oIdx) => {
                                    const isCorrect = currentReviewQ.arCorrectOption === String(oIdx);
                                    return (
                                      <div
                                        key={oIdx}
                                        className={`p-2.5 rounded-lg border text-xs leading-relaxed ${
                                          isCorrect
                                            ? 'border-2 border-emerald-500 bg-emerald-50/20 text-emerald-800 font-semibold'
                                            : 'border-slate-200 bg-white text-slate-600'
                                        }`}
                                      >
                                        Choice {oIdx + 1}: {optText}
                                      </div>
                                    );
                                  })}
                                </div>
                              )}
                            </div>
                          )}

                          {/* Match the Following */}
                          {currentReviewQ.questionType === 'Match the Following' && (
                            <div className="space-y-4">
                              {/* Column I */}
                              <div>
                                <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block mb-1">Column I</span>
                                <div className="space-y-2">
                                  {currentReviewQ.match_left_items?.map((item: any, idx: number) => (
                                    <div key={idx} className="p-2 border border-slate-200 rounded bg-white text-xs">
                                      <span className="font-bold text-slate-700 mr-2">Row {item.label}:</span>
                                      {item.text && <span>{item.text}</span>}
                                      {item.image && (
                                        <div className="mt-1 flex justify-center">
                                          <img src={item.image} className="max-h-[60px] object-contain" alt={`Row L ${item.label}`} />
                                        </div>
                                      )}
                                    </div>
                                  ))}
                                </div>
                              </div>
                              
                              {/* Column II */}
                              <div>
                                <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block mb-1">Column II</span>
                                <div className="space-y-2">
                                  {currentReviewQ.match_right_items?.map((item: any, idx: number) => (
                                    <div key={idx} className="p-2 border border-slate-200 rounded bg-white text-xs">
                                      <span className="font-bold text-slate-700 mr-2">Row {item.label}:</span>
                                      {item.text && <span>{item.text}</span>}
                                      {item.image && (
                                        <div className="mt-1 flex justify-center">
                                          <img src={item.image} className="max-h-[60px] object-contain" alt={`Row R ${item.label}`} />
                                        </div>
                                      )}
                                    </div>
                                  ))}
                                </div>
                              </div>

                              {/* Mapping */}
                              <div>
                                <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block mb-1.5">Correct Pairs Mapping</span>
                                <div className="grid grid-cols-2 gap-2">
                                  {currentReviewQ.match_correct_pairs && Object.entries(currentReviewQ.match_correct_pairs as Record<string, string>).map(([left, right]) => (
                                    <div key={left} className="px-2.5 py-1.5 bg-emerald-50/30 text-emerald-800 border border-emerald-200 rounded-lg text-xs font-semibold flex items-center justify-between">
                                      <span>{left}</span>
                                      <span>→</span>
                                      <span>{right || '?'}</span>
                                    </div>
                                  ))}
                                </div>
                              </div>
                            </div>
                          )}

                          {/* Explanation (FIB/Numerical/All) */}
                          {(currentReviewQ.explanationText || currentReviewQ.explanationImage || currentReviewQ.explanation) && (
                            <div className="space-y-3">
                              <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block">Explanation</span>
                              {currentReviewQ.explanationText && (
                                <p className="text-xs font-medium text-slate-600 whitespace-pre-wrap leading-relaxed bg-white p-3 rounded-lg border border-slate-200">
                                  {currentReviewQ.explanationText}
                                </p>
                              )}
                              {!currentReviewQ.explanationText && currentReviewQ.explanation && (
                                <p className="text-xs font-medium text-slate-600 whitespace-pre-wrap leading-relaxed bg-white p-3 rounded-lg border border-slate-200">
                                  {currentReviewQ.explanation}
                                </p>
                              )}
                              {currentReviewQ.explanationImage && (
                                <div className="bg-white p-2 rounded-lg border border-slate-200 flex justify-center">
                                  <img src={currentReviewQ.explanationImage} className="max-h-[120px] object-contain" alt="Explanation crop" />
                                </div>
                              )}
                            </div>
                          )}

                        </div>
                      </div>
                    )
                  )}
                </div>

              )}

            </div>

          </div>

          {/* RIGHT PANE — PDF Viewer with Selection Tool */}
          <div className="flex-1 min-w-[600px] flex flex-col min-h-0 relative">
            <PdfSnipViewer
              file={selectedFile}
              activeSnipTarget={activeSnipTarget}
              onSnipCaptured={handleSnipCaptured}
              pageNumber={pageNumber}
              setPageNumber={setPageNumber}
            />
          </div>

        </div>
      )}
    </div>
  );
};

export default ManualExtractionTab;
