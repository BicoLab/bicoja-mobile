// A imagem exige o token, então o app baixa os bytes e mostra como `data:`.
function toDataUri(blob) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(reader.result);
    reader.onerror = () => reject(reader.error);
    reader.readAsDataURL(blob);
  });
}

// O `api` de verdade: cada função chama um endpoint do contrato (docs/API.md do backend).
export function httpApi(http) {
  return {
    register: (values) => http.post('/auth/register', values),
    login: (email, password) => http.post('/auth/login', { email, password }),
    me: () => http.get('/me'),
    status: () => http.get('/me/status'),
    uploadDocument: (type, photo) => http.postMultipart(`/me/documents/${type}`, { file: photo }),
    fileUrl: async (key) => toDataUri(await http.getBlob(`/files/${key}`)),

    categories: () => http.get('/categories'),
    professionalProfile: () => http.get('/me/professional-profile'),
    saveProfessionalProfile: (profile) => http.put('/me/professional-profile', profile),
    saveSocial: ({ linkedin, instagram }) => http.put('/me/social', { linkedin, instagram }),
    publicProfile: (id) => http.get(`/users/${id}/profile`),
    reviews: (id) => http.get(`/users/${id}/reviews`),

    createJob: (job) => http.post('/jobs', job),
    myJobs: () => http.get('/jobs/mine'),
    nearbyJobs: () => http.get('/jobs/nearby'),
    job: (id) => http.get(`/jobs/${id}`),
    cancelPreview: (id) => http.get(`/jobs/${id}/cancel-preview`),
    cancelJob: (id) => http.post(`/jobs/${id}/cancel`),
    apply: (id, message) => http.post(`/jobs/${id}/apply`, { message }),
    applications: (jobId) => http.get(`/jobs/${jobId}/applications`),
    myApplications: () => http.get('/applications/mine'),
    hire: (jobId, applicationId) => http.post(`/jobs/${jobId}/hire/${applicationId}`),
    devMarkPaid: (paymentId) => http.post(`/dev/payments/${paymentId}/paid`),

    checkin: (jobId, { lat, lng, accuracy, photo }) => http.postMultipart(`/jobs/${jobId}/checkin`, { lat, lng, accuracy, photo }),
    reviewCheckinPhoto: (jobId, accept) => http.post(`/jobs/${jobId}/checkin-photo/${accept ? 'accept' : 'reject'}`),
    finish: (id) => http.post(`/jobs/${id}/finish`),
    confirm: (id) => http.post(`/jobs/${id}/confirm`),
    dispute: (id, reason, description) => http.post(`/jobs/${id}/dispute`, { reason, description }),
    respondDispute: (id, text) => http.post(`/jobs/${id}/dispute/response`, { text }),
    review: (id, { stars, jobMatchedDescription, comment }) => http.post(`/jobs/${id}/review`, { stars, jobMatchedDescription, comment }),
    report: (id, reason, description) => http.post(`/jobs/${id}/report`, { reason, description }),

    conversations: (role) => http.get('/conversations', { role }),
    messages: (conversationId, after) => http.get(`/conversations/${conversationId}/messages`, { after }),
    sendMessage: (conversationId, text) => http.post(`/conversations/${conversationId}/messages`, { text }),

    wallet: () => http.get('/wallet'),
    withdraw: (amount) => http.post('/wallet/withdraw', { amount }),
  };
}
