import axios from 'axios';

const GATEWAY_URL = 'http://localhost:8000';

const api = axios.create({
    baseURL: GATEWAY_URL,
    headers: {
        'Content-Type': 'application/json',
    },
});

// Add token to every request - Single interceptor
api.interceptors.request.use(
    (config) => {
        let token = localStorage.getItem('token');
        if (token) {
            // Clean token - remove any commas
            if (token.includes(',')) {
                token = token.split(',')[0].trim();
            }
            // Send multiple headers for compatibility
            config.headers['Authorization'] = `Bearer ${token}`;
            config.headers['Token'] = token;
            config.headers['token'] = token;
        }
        console.log(`📤 ${config.method?.toUpperCase()} ${config.url}`);
        return config;
    },
    (error) => Promise.reject(error)
);

// Response interceptor for error handling
api.interceptors.response.use(
    (response) => {
        console.log(`📥 Response from ${response.config.url}:`, response.data?.code || response.status);
        return response;
    },
    (error) => {
        console.error(`❌ Error from ${error.config?.url}:`, error.response?.data || error.message);
        if (error.response?.status === 401) {
            localStorage.removeItem('token');
            localStorage.removeItem('user');
            window.location.href = '/login';
        }
        return Promise.reject(error);
    }
);

// ============ AUTH APIs ============
export const authAPI = {
    signup: (userData) => api.post('/auth/signup', userData),
    signin: (credentials) => api.post('/auth/signin', credentials),
};

// ============ USER APIs ============
export const userAPI = {
    getProfile: () => api.get('/user/profile'),
    getAllUsers: (page = 1, limit = 10) => api.get(`/user/getall/${page}/${limit}`),
    getUserById: (id) => api.get(`/user/get/${id}`),
    createUser: (userData) => api.post('/user/create', userData),
    updateUser: (id, data) => api.put(`/user/update/${id}`, data),
    deleteUser: (id) => api.delete(`/user/delete/${id}`),
    updateUserRole: (id, role) => api.put(`/user/role/${id}?role=${role}`), // Add this line
}; 

// ============ TASK APIs ============
export const taskAPI = {
    createTask: (taskData) => api.post('/task/create', taskData),
    updateTask: (id, taskData) => api.put(`/task/update/${id}`, taskData),
    getTaskById: (id) => api.get(`/task/get/${id}`),
    getTasksByUser: (userId) => {
        console.log(`📡 Calling API: /task/user/${userId}`);
        return api.get(`/task/user/${userId}`);
    },
    getTasksByWorkflow: (workflowId) => api.get(`/task/workflow/${workflowId}`),
    updateTaskStatus: (id, status) => api.put(`/task/status/${id}?status=${status}`),
    deleteTask: (id) => api.delete(`/task/delete/${id}`),
    getAllTasks: () => api.get('/task/all'),
    vectorSearch: (query) => api.get(`/task/vectorsearch/${encodeURIComponent(query)}`),
};

// ============ WORKFLOW APIs ============
export const workflowAPI = {
    createWorkflow: (workflowData) => api.post('/workflow/create', workflowData),
    updateWorkflow: (id, workflowData) => api.put(`/workflow/update/${id}`, workflowData),
    getWorkflowById: (id) => api.get(`/workflow/get/${id}`),
    getWorkflowsByOwner: (ownerId) => api.get(`/workflow/owner/${ownerId}`),
    deleteWorkflow: (id) => api.delete(`/workflow/delete/${id}`),
};

// ============ COMMENT APIs ============
export const commentAPI = {
    addComment: (taskId, comment, userName) => 
        api.post(`/comments/${taskId}`, { comment, userName }),
    
    getCommentsByTask: (taskId) => 
        api.get(`/comments/task/${taskId}`),
    
    getCommentById: (commentId) => 
        api.get(`/comments/${commentId}`),
    
    updateComment: (commentId, comment) => 
        api.put(`/comments/${commentId}`, { comment }),
    
    deleteComment: (commentId) => 
        api.delete(`/comments/${commentId}`),
    
    likeComment: (commentId) => 
        api.post(`/comments/${commentId}/like`),
};

export default api;