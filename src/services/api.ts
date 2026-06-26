import axios from 'axios';
import { CONFIG } from '../config';

// 1. Delete a question from the vault
export const deleteQuestion = async (questionId: number) => {
  return axios.delete(`${CONFIG.API_BASE_URL}/api/questions/${questionId}`);
};

// 2. Patch a reviewed question in the vault
export const patchQuestion = async (taskId: string, questionId: number, payload: any) => {
  return fetch(`${CONFIG.API_BASE_URL}/api/task/${taskId}/question/${questionId}`, {
    method: 'PATCH',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(payload)
  });
};

// 3. Get status of PDF upload task
export const getTaskStatus = async (taskId: string) => {
  return fetch(`${CONFIG.API_BASE_URL}/api/task/${taskId}/status`);
};

// 4. Get status of Math PDF extraction task
export const getMathTaskStatus = async (mathTaskId: string) => {
  return fetch(`${CONFIG.API_BASE_URL}/api/extract/task/${mathTaskId}/status`);
};

// 5. Load questions for database vault (hardcoded port 8015 URL)
export const getVaultQuestions = async (apiOffset: number) => {
  return fetch(`http://52.66.135.15:8015/api/records?status=completed&limit=50&offset=${apiOffset}`);
};

// 6. Get extract records history
export const getExtractRecords = async (extractApiOffset: number) => {
  return fetch(`${CONFIG.API_BASE_URL}/api/extract/records?limit=10&offset=${extractApiOffset}`);
};

// 7. Load dashboard metrics (hardcoded port 8015 URL)
export const getDashboardMetrics = async () => {
  return fetch(`http://52.66.135.15:8015/api/dashboard-metrics`);
};

// 8. Upload PDF for normal question generation
export const uploadPdf = async (formData: FormData) => {
  const apiUrl = `${CONFIG.API_BASE_URL}/api/upload-pdf`;
  return fetch(apiUrl, {
    method: 'POST',
    body: formData
  });
};

// 9. Upload PDF for math/chemistry question extraction
export const uploadPdfMath = async (formData: FormData) => {
  return fetch(`${CONFIG.API_BASE_URL}/api/extract/upload-pdf`, {
    method: 'POST',
    body: formData
  });
};

// 10. Reconstruct PDF via Mistral AI (PDF to DOCS)
export const convertPdfMistral = async (formData: FormData) => {
  return fetch(`${CONFIG.API_BASE_URL}/api/convert-pdf-mistral`, {
    method: 'POST',
    body: formData
  });
};

// 11. Save reviewed question to database
export const saveReviewedQuestion = async (payload: any) => {
  return fetch(`${CONFIG.API_BASE_URL}/api/save-reviewed-question`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json'
    },
    body: JSON.stringify(payload)
  });
};

// 12. Patch a question inside PDF Extract Vault
export const patchExtractQuestion = async (
  extractEditingTaskShortId: string,
  questionId: string | number,
  payload: any
) => {
  return fetch(`${CONFIG.API_BASE_URL}/api/extract/task/${extractEditingTaskShortId}/question/${questionId}`, {
    method: 'PATCH',
    headers: {
      'Content-Type': 'application/json'
    },
    body: JSON.stringify(payload)
  });
};

export const saveManualExtractionQuestion = async (payload: any) => {
  return fetch(`${CONFIG.SAVE_API_BASE_URL}/api/manual-extraction/save`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json'
    },
    body: JSON.stringify(payload)
  });
};

export const getManualExtractionRecords = async (limit: number, offset: number) => {
  return fetch(`${CONFIG.SAVE_API_BASE_URL}/api/manual-extraction/records?limit=${limit}&offset=${offset}`);
};

export const updateManualExtractionRecord = async (recordId: string | number, payload: any) => {
  return fetch(`${CONFIG.SAVE_API_BASE_URL}/api/manual-extraction/records/${recordId}`, {
    method: 'PUT',
    headers: {
      'Content-Type': 'application/json'
    },
    body: JSON.stringify(payload)
  });
};

export const deleteManualExtractionRecord = async (recordId: string | number) => {
  return fetch(`${CONFIG.SAVE_API_BASE_URL}/api/manual-extraction/records/${recordId}`, {
    method: 'DELETE'
  });
};
