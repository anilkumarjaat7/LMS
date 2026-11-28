import axiosInstance from './axiosInstance';

// 4. Media upload (S3)
export async function uploadMedia(file, onUploadProgress) {
  const formData = new FormData();
  formData.append('file', file);

  const { data } = await axiosInstance.post('/api/media/upload', formData, {
    headers: {
      'Content-Type': 'multipart/form-data',
    },
    onUploadProgress,
  });
  return data; // { objectKey, signedUrl }
}

// 5. Course categories
export async function listCategories() {
  const { data } = await axiosInstance.get('/api/course-categories');
  return Array.isArray(data) ? data : [];
}

export async function getCategory(id) {
  const { data } = await axiosInstance.get(`/api/course-categories/${id}`);
  return data;
}

export async function createCategory(payload) {
  const { data } = await axiosInstance.post('/api/course-categories', payload);
  return data;
}

export async function updateCategory(id, payload) {
  const { data } = await axiosInstance.put(`/api/course-categories/${id}`, payload);
  return data;
}

export async function deleteCategory(id) {
  await axiosInstance.delete(`/api/course-categories/${id}`);
}

// 6. Courses
export async function listCourses() {
  const { data } = await axiosInstance.get('/api/courses');
  return Array.isArray(data) ? data : [];
}

export async function getCourse(id) {
  const { data } = await axiosInstance.get(`/api/courses/${id}`);
  return data;
}

export async function createCourse(payload) {
  const { data } = await axiosInstance.post('/api/courses', payload);
  return data;
}

export async function updateCourse(id, payload) {
  const { data } = await axiosInstance.put(`/api/courses/${id}`, payload);
  return data;
}

export async function deleteCourse(id) {
  await axiosInstance.delete(`/api/courses/${id}`);
}

// 7. Course modules
export async function listModules(courseId) {
  const { data } = await axiosInstance.get(`/api/courses/${courseId}/modules`);
  return Array.isArray(data) ? data : [];
}

export async function getModule(courseId, moduleId) {
  const { data } = await axiosInstance.get(`/api/courses/${courseId}/modules/${moduleId}`);
  return data;
}

export async function createModule(courseId, payload) {
  const { data } = await axiosInstance.post(`/api/courses/${courseId}/modules`, payload);
  return data;
}

export async function updateModule(courseId, moduleId, payload) {
  const { data } = await axiosInstance.put(
    `/api/courses/${courseId}/modules/${moduleId}`,
    payload,
  );
  return data;
}

export async function deleteModule(courseId, moduleId) {
  await axiosInstance.delete(`/api/courses/${courseId}/modules/${moduleId}`);
}

// 8. Lessons
export async function listLessons(courseId, moduleId) {
  const { data } = await axiosInstance.get(
    `/api/courses/${courseId}/modules/${moduleId}/lessons`,
  );
  return Array.isArray(data) ? data : [];
}

export async function getLesson(courseId, moduleId, lessonId) {
  const { data } = await axiosInstance.get(
    `/api/courses/${courseId}/modules/${moduleId}/lessons/${lessonId}`,
  );
  return data;
}

export async function createLesson(courseId, moduleId, payload) {
  const { data } = await axiosInstance.post(
    `/api/courses/${courseId}/modules/${moduleId}/lessons`,
    payload,
  );
  return data;
}

export async function updateLesson(courseId, moduleId, lessonId, payload) {
  const { data } = await axiosInstance.put(
    `/api/courses/${courseId}/modules/${moduleId}/lessons/${lessonId}`,
    payload,
  );
  return data;
}

export async function deleteLesson(courseId, moduleId, lessonId) {
  await axiosInstance.delete(
    `/api/courses/${courseId}/modules/${moduleId}/lessons/${lessonId}`,
  );
}

// 9. Admin user management
export async function listAdminUsers() {
  const { data } = await axiosInstance.get('/api/admin/users');
  return Array.isArray(data) ? data : [];
}

export async function updateUserRole(userId, role) {
  const { data } = await axiosInstance.patch(`/api/admin/users/${userId}/role`, { role });
  return data;
}

export async function deleteAdminUser(userId) {
  await axiosInstance.delete(`/api/admin/users/${userId}`);
}
