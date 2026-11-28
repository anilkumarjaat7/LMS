const ACCESS_TOKEN_KEY = 'lms_access_token';
const PENDING_EMAIL_KEY = 'lms_pending_verify_email';

let inMemoryToken = null;

export function getAccessToken() {
  if (inMemoryToken) return inMemoryToken;
  try {
    const stored = sessionStorage.getItem(ACCESS_TOKEN_KEY);
    if (stored) {
      inMemoryToken = stored;
      return stored;
    }
  } catch {
    // Ignore storage access errors in restricted environments
  }
  return null;
}

export function setAccessToken(token) {
  inMemoryToken = token || null;
  try {
    if (token) {
      sessionStorage.setItem(ACCESS_TOKEN_KEY, token);
    } else {
      sessionStorage.removeItem(ACCESS_TOKEN_KEY);
    }
  } catch {
    // Ignore storage access errors
  }
}

export function clearAccessToken() {
  inMemoryToken = null;
  try {
    sessionStorage.removeItem(ACCESS_TOKEN_KEY);
  } catch {
    // Ignore storage access errors
  }
}

export function getPendingVerificationEmail() {
  try {
    return sessionStorage.getItem(PENDING_EMAIL_KEY) || '';
  } catch {
    return '';
  }
}

export function setPendingVerificationEmail(email) {
  try {
    if (email) {
      sessionStorage.setItem(PENDING_EMAIL_KEY, email);
    } else {
      sessionStorage.removeItem(PENDING_EMAIL_KEY);
    }
  } catch {
    // Ignore storage access errors
  }
}

export function clearPendingVerificationEmail() {
  try {
    sessionStorage.removeItem(PENDING_EMAIL_KEY);
  } catch {
    // Ignore storage access errors
  }
}
