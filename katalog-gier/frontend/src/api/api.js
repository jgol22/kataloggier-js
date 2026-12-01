import axios from 'axios';

const API_URL = 'http://localhost:3000/api';

const api = axios.create({
    baseURL: API_URL,
    headers: {
        'Content-Type': 'application/json',
    },
});

api.interceptors.request.use(
    (config) => {
        const token = localStorage.getItem('access_token');
        if (token) {
            config.headers.Authorization = `Bearer ${token}`;
        }
        return config;
    },
    (error) => {
        return Promise.reject(error);
    }
);

api.interceptors.response.use(
    (response) => response,
    async (error) => {
        const originalRequest = error.config;

        if (error.response?.status === 401 && !originalRequest._retry) {
            originalRequest._retry = true;

            try {
                const refreshToken = localStorage.getItem('refresh_token');
                const response = await axios.post(`${API_URL}/auth/token/refresh/`, {
                    refresh: refreshToken,
                });

                const { access } = response.data;
                localStorage.setItem('access_token', access);

                originalRequest.headers.Authorization = `Bearer ${access}`;
                return api(originalRequest);
            } catch (refreshError) {
                localStorage.removeItem('access_token');
                localStorage.removeItem('refresh_token');
                window.location.href = '/logowanie';
                return Promise.reject(refreshError);
            }
        }

        return Promise.reject(error);
    }
);

export const authAPI = {
    register: (userData) => api.post('/auth/register/', userData),
    login: (credentials) => api.post('/auth/login/', credentials),
    getCurrentUser: () => api.get('/auth/user/'),
    getUserActivity: () => api.get('/auth/activity/'),
};

export const gamesAPI = {
    getAll: (params) => api.get('/games/', { params }),
    getById: (id) => api.get(`/games/${id}/`),
    create: (gameData) => {
        const formData = new FormData();
        Object.keys(gameData).forEach(key => {
            if (gameData[key] !== null && gameData[key] !== undefined) {
                formData.append(key, gameData[key]);
            }
        });
        return api.post('/games/', formData, {
            headers: { 'Content-Type': 'multipart/form-data' }
        });
    },
    update: (id, gameData) => {
        const formData = new FormData();
        Object.keys(gameData).forEach(key => {
            if (gameData[key] !== null && gameData[key] !== undefined) {
                formData.append(key, gameData[key]);
            }
        });
        return api.patch(`/games/${id}/`, formData, {
            headers: { 'Content-Type': 'multipart/form-data' }
        });
    },
    delete: (id) => api.delete(`/games/${id}/`),
};

export const proposalsAPI = {
    create: (proposalData) => {
        const formData = new FormData();
        Object.keys(proposalData).forEach(key => {
            if (proposalData[key] !== null && proposalData[key] !== undefined) {
                formData.append(key, proposalData[key]);
            }
        });
        return api.post('/proposals/', formData, {
            headers: { 'Content-Type': 'multipart/form-data' }
        });
    },
    getAll: () => api.get('/proposals/'),
    getById: (id) => api.get(`/proposals/${id}/`),
    approve: (id) => api.post(`/proposals/${id}/approve/`),
    reject: (id) => api.post(`/proposals/${id}/reject/`),
};

export const commentsAPI = {
    getAll: (params) => api.get('/comments/', { params }),
    create: (commentData) => api.post('/comments/', commentData),
    update: (id, commentData) => api.put(`/comments/${id}/`, commentData),
    delete: (id) => api.delete(`/comments/${id}/`),
    like: (id) => api.post(`/comments/${id}/like/`),
};

export const tagsAPI = {
    getAll: () => api.get('/tags/'),
    getBySlug: (slug) => api.get(`/tags/${slug}/`),
};

export const discussionsAPI = {
    getAll: (gameId) => api.get('/discussions/', { params: { game: gameId } }),
    getById: (id) => api.get(`/discussions/${id}/`),
    create: (discussionData) => api.post('/discussions/', discussionData),
    update: (id, discussionData) => api.patch(`/discussions/${id}/`, discussionData),
    delete: (id) => api.delete(`/discussions/${id}/`),
    reply: (id, replyData) => api.post(`/discussions/${id}/reply/`, replyData)
};

export const discussionRepliesAPI = {
    delete: (id) => api.delete(`/discussion-replies/${id}/`),
};

export const favoritesAPI = {
    getAll: () => api.get('/favorites/'),
    toggle: (gameId) => api.post('/favorites/toggle/', { game_id: gameId }),
};

export const contactAPI = {
    sendMessage: (messageData) => api.post('/contact/', messageData),
    getAll: () => api.get('/contact/'),
    delete: (id) => api.delete(`/contact/${id}/`),
};

export const reportsAPI = {
    create: (reportData) => api.post('/reports/', reportData),
};

export const adminAPI = {
    getStats: () => api.get('/admin/stats/'),
    getUsers: (params) => api.get('/admin/users/', { params }),
    toggleBlockUser: (id) => api.post(`/admin/users/${id}/toggle_block/`),
    blockUser: (id) => api.post(`/admin/users/${id}/block_user/`),
    deleteUser: (id) => api.delete(`/admin/users/${id}/`),
    getPendingProposals: () => api.get('/proposals/', { params: { status: 'pending' } }),
    approveProposal: (id) => api.post(`/proposals/${id}/approve/`),
    rejectProposal: (id) => api.post(`/proposals/${id}/reject/`),
};

export default api;