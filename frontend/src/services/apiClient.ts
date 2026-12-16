import axios from 'axios';

export const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || 'http://localhost:8000';

export const apiClient = axios.create({
  baseURL: API_BASE_URL,
  timeout: 60000, // 60 seconds to allow deep HuBERT Layer 9 feature extraction
});

apiClient.interceptors.response.use(
  (response) => response,
  (error) => {
    let errorMsg =
      error.response?.data?.detail ||
      error.response?.data?.message ||
      error.message ||
      'An unexpected clinical API error occurred.';

    if (error.code === 'ERR_NETWORK' || error.message?.includes('Network Error') || error.message?.includes('ECONNREFUSED')) {
      errorMsg = 'Cannot connect to FastAPI backend server at http://localhost:8000. Please ensure the backend server is running.';
    }

    return Promise.reject(new Error(errorMsg));
  }
);
