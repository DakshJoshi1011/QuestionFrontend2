import { toast } from 'sonner';
import { convertPdfMistral } from '../services/api';

export function useQuestionExport() {
  const triggerMistralUpload = async (
    mistralFile: File | null,
    setMistralStatus: (status: string) => void
  ) => {
    if (!mistralFile) {
      toast.error("Please select a PDF file first.");
      return;
    }
    setMistralStatus('processing');
    const loadingToastId = toast.loading("Processing text document...");
    try {
      const formData = new FormData();
      formData.append('file', mistralFile);
      const response = await convertPdfMistral(formData);
      if (response.ok) {
        const blob = await response.blob();
        const url = window.URL.createObjectURL(blob);
        const link = document.createElement('a');
        link.href = url;
        link.setAttribute('download', `${mistralFile.name.replace(/\.pdf$/i, '')}_converted.docx`);
        document.body.appendChild(link);
        link.click();
        link.remove();
        window.URL.revokeObjectURL(url);
        toast.success("Word document downloaded successfully!", { id: loadingToastId });
        setMistralStatus('success');
      } else {
        toast.error("Failed to reconstruct document.", { id: loadingToastId });
        setMistralStatus('error');
      }
    } catch (err) {
      console.error(err);
      toast.error("Error connecting to reconstruction service.", { id: loadingToastId });
      setMistralStatus('error');
    }
  };

  return { triggerMistralUpload };
}
