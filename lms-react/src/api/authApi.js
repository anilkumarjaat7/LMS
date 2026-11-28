import axiosInstance from './axiosInstance';

export async function registerUser({ username, email, phone, password }) {
  const { data } = await axiosInstance.post('/api/auth/register', {
    username,
    email,
    phone,
    password,
  });
  return data;
}

export async function verifyEmail({ email, otp }) {
  const { data } = await axiosInstance.post('/api/auth/verify-email', {
    email,
    otp,
  });
  return data;
}

export async function loginUser({ email, password }) {
  const { data } = await axiosInstance.post('/api/auth/login', {
    email,
    password,
  });
  return data;
}

export async function getMe() {
  const { data } = await axiosInstance.get('/api/auth/getme');
  return data;
}

export async function refreshAccessToken() {
  const { data } = await axiosInstance.get('/api/auth/refresh-token');
  return data;
}

export async function logoutUser() {
  const { data } = await axiosInstance.get('/api/auth/logout');
  return data;
}

export async function logoutAllSessions() {
  const { data } = await axiosInstance.get('/api/auth/logout-all');
  return data;
}

export function extractApiError(error, fallback = 'Something went wrong. Please try again.') {
  if (!error) return fallback;

  if (!error.response) {
    return 'Cannot reach the LMS backend server. Make sure the Spring Boot server is running on http://localhost:8080.';
  }

  const { status, data } = error.response;

  const backendMessage =
    (typeof data === 'string' && data.trim()) ||
    data?.message ||
    (data?.errors && typeof data.errors === 'object' ? Object.values(data.errors)[0] : null);

  if (status === 400) {
    return backendMessage || 'Invalid or missing request fields. Please check your input.';
  }
  if (status === 401) {
    return backendMessage || 'Your session has expired. Please sign in again.';
  }
  if (status === 403) {
    return backendMessage || 'You do not have permission to perform this action.';
  }
  if (status === 404) {
    return backendMessage || 'The requested resource was not found.';
  }
  if (status === 409) {
    return backendMessage || 'Action blocked by a conflict (e.g. duplicate or in-use resource).';
  }
  if (status === 502) {
    return backendMessage || 'Uploaded file could not be read by the server.';
  }
  if (status === 503) {
    return backendMessage || 'Media storage (S3) is currently unavailable or not configured.';
  }

  return backendMessage || data?.error || fallback;
}
