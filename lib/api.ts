import axios from 'axios'

const API_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:3001/api/v1'

export const api = axios.create({
    baseURL: API_URL,
    headers: { 'Content-Type': 'application/json' },
})

// Request interceptor - add auth token
api.interceptors.request.use((config) => {
    if (typeof window !== 'undefined') {
        const token = localStorage.getItem('token')
        if (token) config.headers.Authorization = `Bearer ${token}`
    }
    return config
})

// Response interceptor - handle 401
api.interceptors.response.use(
    (response) => response,
    async (error) => {
        if (error.response?.status === 401) {
            if (typeof window !== 'undefined') {
                localStorage.removeItem('token')
                localStorage.removeItem('user')
                window.location.href = '/login'
            }
        }
        return Promise.reject(error)
    }
)

// Auth
export const authApi = {
    login: (data: { email: string; password: string }) => api.post('/auth/login', data),
    me: () => api.get('/auth/me'),
    logout: () => api.post('/auth/logout'),
    changePassword: (data: any) => api.post('/auth/change-password', data),
}

// Companies
export const companiesApi = {
    list: () => api.get('/companies'),
    get: (id: string) => api.get(`/companies/${id}`),
    create: (data: any) => api.post('/companies', data),
    update: (id: string, data: any) => api.put(`/companies/${id}`, data),
    stats: (id: string) => api.get(`/companies/${id}/stats`),
}

// Departments
export const departmentsApi = {
    list: (params?: any) => api.get('/departments', { params }),
    tree: (companyId?: string) => api.get('/departments/tree', { params: { companyId } }),
    get: (id: string) => api.get(`/departments/${id}`),
    create: (data: any) => api.post('/departments', data),
    update: (id: string, data: any) => api.put(`/departments/${id}`, data),
    delete: (id: string) => api.delete(`/departments/${id}`),
}

// Positions
export const positionsApi = {
    list: (params?: any) => api.get('/positions', { params }),
    get: (id: string) => api.get(`/positions/${id}`),
    create: (data: any) => api.post('/positions', data),
    update: (id: string, data: any) => api.put(`/positions/${id}`, data),
    delete: (id: string) => api.delete(`/positions/${id}`),
}

// Employees
export const employeesApi = {
    list: (params?: any) => api.get('/employees', { params }),
    get: (id: string) => api.get(`/employees/${id}`),
    create: (data: any) => api.post('/employees', data),
    update: (id: string, data: any) => api.put(`/employees/${id}`, data),
    delete: (id: string) => api.delete(`/employees/${id}`),
    bulkUpload: (file: File, companyId?: string) => {
        const formData = new FormData()
        formData.append('file', file)
        return api.post('/employees/bulk-upload', formData, {
            headers: { 'Content-Type': 'multipart/form-data' },
            params: { companyId }
        })
    },
    downloadTemplate: () => api.get('/employees/template/download', { responseType: 'blob' }),
    export: (params?: any) => api.get('/employees/export', { responseType: 'blob', params }),
    reportees: (id: string) => api.get(`/employees/${id}/reportees`),
    orgTree: (companyId?: string) => api.get('/employees/org-tree', { params: { companyId } }),
}

// Appraisals
export const appraisalsApi = {
    listCycles: (params?: any) => api.get('/appraisals/cycles', { params }),
    createCycle: (data: any) => api.post('/appraisals/cycles', data),
    updateCycle: (id: string, data: any) => api.put(`/appraisals/cycles/${id}`, data),
    listFeedback: (params?: any) => api.get('/appraisals/feedback', { params }),
    createFeedback: (data: any) => api.post('/appraisals/feedback', data),
    updateFeedback: (id: string, data: any) => api.put(`/appraisals/feedback/${id}`, data),
    summary: (cycleId: string, receiverId: string) =>
        api.get(`/appraisals/feedback/summary/${cycleId}/${receiverId}`),
}

// OKR
export const okrCyclesApi = {
    list: (params?: any) => api.get('/okr/cycles', { params }),
    get: (id: string) => api.get(`/okr/cycles/${id}`),
    create: (data: any) => api.post('/okr/cycles', data),
    update: (id: string, data: any) => api.put(`/okr/cycles/${id}`, data),
    delete: (id: string) => api.delete(`/okr/cycles/${id}`),
}

export const objectivesApi = {
    list: (params?: any) => api.get('/okr/objectives', { params }),
    get: (id: string) => api.get(`/okr/objectives/${id}`),
    tree: (cycleId: string) => api.get(`/okr/objectives/tree/${cycleId}`),
    create: (data: any) => api.post('/okr/objectives', data),
    update: (id: string, data: any) => api.put(`/okr/objectives/${id}`, data),
    updateProgress: (id: string, data: any) => api.patch(`/okr/objectives/${id}/progress`, data),
    delete: (id: string) => api.delete(`/okr/objectives/${id}`),
}

export const keyResultsApi = {
    list: (params?: any) => api.get('/okr/key-results', { params }),
    get: (id: string) => api.get(`/okr/key-results/${id}`),
    create: (data: any) => api.post('/okr/key-results', data),
    update: (id: string, data: any) => api.put(`/okr/key-results/${id}`, data),
    updateValue: (id: string, data: any) => api.patch(`/okr/key-results/${id}/update-value`, data),
    delete: (id: string) => api.delete(`/okr/key-results/${id}`),
}

export const actionPlansApi = {
    list: (params?: any) => api.get('/okr/action-plans', { params }),
    get: (id: string) => api.get(`/okr/action-plans/${id}`),
    create: (data: any) => api.post('/okr/action-plans', data),
    update: (id: string, data: any) => api.put(`/okr/action-plans/${id}`, data),
    delete: (id: string) => api.delete(`/okr/action-plans/${id}`),
}

export const tasksApi = {
    list: (params?: any) => api.get('/okr/tasks', { params }),
    myTasks: () => api.get('/okr/tasks/my/tasks'),
    get: (id: string) => api.get(`/okr/tasks/${id}`),
    create: (data: any) => api.post('/okr/tasks', data),
    update: (id: string, data: any) => api.put(`/okr/tasks/${id}`, data),
    updateStatus: (id: string, status: string) => api.patch(`/okr/tasks/${id}/status`, { status }),
    approve: (id: string, status: string) => api.patch(`/okr/tasks/${id}/approve`, { status }),
    delete: (id: string) => api.delete(`/okr/tasks/${id}`),
}

export const blockersApi = {
    list: (params?: any) => api.get('/okr/blockers', { params }),
    get: (id: string) => api.get(`/okr/blockers/${id}`),
    create: (data: any) => api.post('/okr/blockers', data),
    update: (id: string, data: any) => api.put(`/okr/blockers/${id}`, data),
    resolve: (id: string, resolution: string) =>
        api.patch(`/okr/blockers/${id}/resolve`, { resolution }),
    delete: (id: string) => api.delete(`/okr/blockers/${id}`),
}

export const checkinsApi = {
    list: (params?: any) => api.get('/okr/check-ins', { params }),
    create: (data: any) => api.post('/okr/check-ins', data),
    timeline: (keyResultId: string) => api.get(`/okr/check-ins/timeline/${keyResultId}`),
}

export const analyticsApi = {
    okrOverview: (cycleId: string, params?: any) =>
        api.get(`/analytics/okr/overview/${cycleId}`, { params }),
    departments: (cycleId: string) => api.get(`/analytics/okr/departments/${cycleId}`),
    scorecard: (empId: string, cycleId: string) =>
        api.get(`/analytics/kra/scorecard/${empId}/${cycleId}`),
    trend: (keyResultId: string) => api.get(`/analytics/okr/trend/${keyResultId}`),
    hrmsOverview: (params?: any) => api.get('/analytics/hrms/overview', { params }),
}

export const dashboardApi = {
    get: (params?: any) => api.get('/dashboard', { params }),
}

export const announcementsApi = {
    list: (params?: any) => api.get('/announcements', { params }),
    create: (data: any) => api.post('/announcements', data),
    delete: (id: string) => api.delete(`/announcements/${id}`),
}
