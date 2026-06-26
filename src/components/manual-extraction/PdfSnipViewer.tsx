import React, { useState, useRef, useEffect } from 'react';
import { Document as PdfDocument, Page, pdfjs } from 'react-pdf';
import { ChevronLeft, ChevronRight, ZoomIn, ZoomOut, Maximize2, Crop } from 'lucide-react';
import 'react-pdf/dist/Page/AnnotationLayer.css';
import 'react-pdf/dist/Page/TextLayer.css';

// Configure pdfjs worker
pdfjs.GlobalWorkerOptions.workerSrc = `//unpkg.com/pdfjs-dist@${pdfjs.version}/build/pdf.worker.min.mjs`;

interface PdfSnipViewerProps {
  file: File;
  activeSnipTarget: string | null;
  onSnipCaptured: (imageDataUrl: string, pageNumber: number) => void;
  pageNumber: number;
  setPageNumber: (page: number) => void;
}

export const PdfSnipViewer: React.FC<PdfSnipViewerProps> = ({
  file,
  activeSnipTarget,
  onSnipCaptured,
  pageNumber,
  setPageNumber
}) => {
  const isArmed = activeSnipTarget !== null;
  const [numPages, setNumPages] = useState<number>(0);
  const [scale, setScale] = useState<number>(1.2);
  const [isDrawing, setIsDrawing] = useState<boolean>(false);
  const [startPos, setStartPos] = useState<{ x: number; y: number } | null>(null);
  const [currentPos, setCurrentPos] = useState<{ x: number; y: number } | null>(null);

  const containerRef = useRef<HTMLDivElement>(null);
  const overlayRef = useRef<HTMLDivElement>(null);

  const handleDocumentLoadSuccess = ({ numPages }: { numPages: number }) => {
    setNumPages(numPages);
    if (pageNumber > numPages) {
      setPageNumber(1);
    }
  };

  const handlePrevPage = () => {
    setPageNumber(Math.max(1, pageNumber - 1));
  };

  const handleNextPage = () => {
    setPageNumber(Math.min(numPages, pageNumber + 1));
  };

  const handleZoomIn = () => {
    setScale(prev => Math.min(3.0, prev + 0.1));
  };

  const handleZoomOut = () => {
    setScale(prev => Math.max(0.5, prev - 0.1));
  };

  const handleFitWidth = () => {
    setScale(1.0);
  };

  // Selection events
  const handleMouseDown = (e: React.MouseEvent<HTMLDivElement>) => {
    if (!isArmed || !overlayRef.current) return;
    const rect = overlayRef.current.getBoundingClientRect();
    const x = e.clientX - rect.left;
    const y = e.clientY - rect.top;
    setStartPos({ x, y });
    setCurrentPos({ x, y });
    setIsDrawing(true);
  };

  const handleMouseMove = (e: React.MouseEvent<HTMLDivElement>) => {
    if (!isArmed || !isDrawing || !startPos || !overlayRef.current) return;
    const rect = overlayRef.current.getBoundingClientRect();
    const x = e.clientX - rect.left;
    const y = e.clientY - rect.top;
    setCurrentPos({ x, y });
  };

  const handleMouseUp = () => {
    if (!isDrawing || !startPos || !currentPos) return;
    setIsDrawing(false);

    const x = Math.min(startPos.x, currentPos.x);
    const y = Math.min(startPos.y, currentPos.y);
    const w = Math.abs(startPos.x - currentPos.x);
    const h = Math.abs(startPos.y - currentPos.y);

    // If selection is too small, ignore
    if (w < 10 || h < 10) {
      setStartPos(null);
      setCurrentPos(null);
      return;
    }

    // Retrieve canvas and crop
    const canvasElement = containerRef.current?.querySelector('canvas');
    if (canvasElement && overlayRef.current) {
      const rect = overlayRef.current.getBoundingClientRect();
      const cssWidth = rect.width;
      const cssHeight = rect.height;

      const backingWidth = canvasElement.width;
      const backingHeight = canvasElement.height;

      const scaleX = backingWidth / cssWidth;
      const scaleY = backingHeight / cssHeight;

      const tempCanvas = document.createElement('canvas');
      tempCanvas.width = w * scaleX;
      tempCanvas.height = h * scaleY;

      const ctx = tempCanvas.getContext('2d');
      if (ctx) {
        ctx.drawImage(
          canvasElement,
          x * scaleX,
          y * scaleY,
          w * scaleX,
          h * scaleY,
          0,
          0,
          w * scaleX,
          h * scaleY
        );

        const dataUrl = tempCanvas.toDataURL('image/png');
        onSnipCaptured(dataUrl, pageNumber);
      }
    }

    setStartPos(null);
    setCurrentPos(null);
  };

  // Reset drawing if selection is disabled while drawing
  useEffect(() => {
    if (!isArmed) {
      setIsDrawing(false);
      setStartPos(null);
      setCurrentPos(null);
    }
  }, [isArmed]);

  return (
    <div className={`flex flex-col h-full bg-slate-100 rounded-xl border overflow-hidden transition-all duration-300 ${
      isArmed ? 'ring-4 ring-sky-500/30 border-sky-400 animate-pulse-slow' : 'border-slate-200'
    }`}>
      {/* Top Toolbar */}
      <div className="bg-white border-b border-slate-200 px-4 py-3 flex flex-row items-center justify-between gap-4 shrink-0 overflow-x-auto select-none premium-scrollbar">
        <div className="flex items-center gap-2 shrink-0">
          {isArmed ? (
            <span className="flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-bold bg-sky-50 text-sky-700 border border-sky-200 whitespace-nowrap">
              <Crop className="w-3.5 h-3.5 text-sky-600" />
              Selecting: {
                activeSnipTarget === 'question' ? 'Question' :
                activeSnipTarget === 'optionA' ? 'Option A' :
                activeSnipTarget === 'optionB' ? 'Option B' :
                activeSnipTarget === 'optionC' ? 'Option C' :
                activeSnipTarget === 'optionD' ? 'Option D' :
                activeSnipTarget === 'answer' ? 'Answer' :
                activeSnipTarget === 'explanation' ? 'Explanation' :
                activeSnipTarget === 'assertion' ? 'Assertion' :
                activeSnipTarget === 'reason' ? 'Reason' :
                activeSnipTarget && activeSnipTarget.startsWith('matchLeft_') ? `Col I - Row ${String.fromCharCode(65 + parseInt(activeSnipTarget.split('_')[1], 10))}` :
                activeSnipTarget && activeSnipTarget.startsWith('matchRight_') ? `Col II - Row ${['p', 'q', 'r', 's', 't', 'u', 'v', 'w', 'x', 'y', 'z'][parseInt(activeSnipTarget.split('_')[1], 10)] || activeSnipTarget.split('_')[1]}` :
                activeSnipTarget || ''
              }
            </span>
          ) : (
            <span className="flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-bold bg-slate-100 text-slate-600 border border-slate-200 whitespace-nowrap">
              👁️ Viewing Mode
            </span>
          )}
        </div>

        {/* Page controls */}
        <div className="flex items-center gap-2 shrink-0">
          <button
            onClick={handlePrevPage}
            disabled={pageNumber <= 1}
            className="p-1.5 bg-slate-50 hover:bg-slate-100 border border-slate-200 rounded-lg text-slate-700 transition-colors disabled:opacity-50 disabled:cursor-not-allowed cursor-pointer"
          >
            <ChevronLeft className="w-4 h-4" />
          </button>
          <div className="flex items-center gap-1.5 text-sm font-semibold text-slate-700">
            <span>Page</span>
            <input
              type="number"
              min={1}
              max={numPages || 1}
              value={pageNumber}
              onChange={(e) => {
                const val = parseInt(e.target.value) || 1;
                setPageNumber(Math.max(1, Math.min(numPages || 1, val)));
              }}
              className="w-12 text-center py-1 border border-slate-200 rounded-md focus:outline-none focus:ring-2 focus:ring-[#0ea5e9]/20"
            />
            <span>of {numPages || 1}</span>
          </div>
          <button
            onClick={handleNextPage}
            disabled={pageNumber >= numPages}
            className="p-1.5 bg-slate-50 hover:bg-slate-100 border border-slate-200 rounded-lg text-slate-700 transition-colors disabled:opacity-50 disabled:cursor-not-allowed cursor-pointer"
          >
            <ChevronRight className="w-4 h-4" />
          </button>
        </div>

        {/* Zoom controls */}
        <div className="flex items-center gap-2 shrink-0">
          <button
            onClick={handleZoomOut}
            title="Zoom Out"
            className="p-1.5 bg-slate-50 hover:bg-slate-100 border border-slate-200 rounded-lg text-slate-700 transition-colors cursor-pointer"
          >
            <ZoomOut className="w-4 h-4" />
          </button>
          <span className="text-xs font-semibold text-slate-500 w-12 text-center">
            {Math.round(scale * 100)}%
          </span>
          <button
            onClick={handleZoomIn}
            title="Zoom In"
            className="p-1.5 bg-slate-50 hover:bg-slate-100 border border-slate-200 rounded-lg text-slate-700 transition-colors cursor-pointer"
          >
            <ZoomIn className="w-4 h-4" />
          </button>
          <button
            onClick={handleFitWidth}
            title="Reset Zoom"
            className="p-1.5 bg-slate-50 hover:bg-slate-100 border border-slate-200 rounded-lg text-slate-700 transition-colors cursor-pointer"
          >
            <Maximize2 className="w-4 h-4" />
          </button>
        </div>
      </div>

      {/* PDF Pages Viewer Panel */}
      <div className="flex-1 overflow-auto p-6 flex justify-center items-start premium-scrollbar select-none">
        <div ref={containerRef} className="relative inline-block border border-slate-200 shadow-md bg-white rounded-lg select-none">
          <PdfDocument
            file={file}
            onLoadSuccess={handleDocumentLoadSuccess}
            loading={
              <div className="flex flex-col items-center justify-center p-12 text-slate-500 gap-3">
                <svg className="animate-spin h-8 w-8 text-sky-500" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                  <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                  <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                </svg>
                <span className="text-sm font-semibold">Rendering PDF Document...</span>
              </div>
            }
            error={
              <div className="p-8 text-center text-rose-500 font-semibold border-2 border-dashed border-rose-200 rounded-xl bg-rose-50/50">
                Failed to render PDF document. Please verify format.
              </div>
            }
          >
            <Page
              pageNumber={pageNumber}
              scale={scale}
              renderTextLayer={false}
              renderAnnotationLayer={false}
              loading={<div className="p-12 text-sm text-slate-400 italic">Rendering page...</div>}
            />
          </PdfDocument>

          {/* Snipping overlay spotlight layer */}
          {isArmed && (
            <div
              ref={overlayRef}
              onMouseDown={handleMouseDown}
              onMouseMove={handleMouseMove}
              onMouseUp={handleMouseUp}
              className="absolute inset-0 cursor-crosshair z-30 select-none touch-none bg-slate-900/10"
              style={{ pointerEvents: 'auto' }}
            >
              {isDrawing && startPos && currentPos && (
                <div
                  className="absolute bg-sky-500/20 border-2 border-[#0ea5e9] shadow-[0_0_0_9999px_rgba(15,23,42,0.3)] pointer-events-none"
                  style={{
                    left: Math.min(startPos.x, currentPos.x),
                    top: Math.min(startPos.y, currentPos.y),
                    width: Math.abs(startPos.x - currentPos.x),
                    height: Math.abs(startPos.y - currentPos.y),
                  }}
                />
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default PdfSnipViewer;
