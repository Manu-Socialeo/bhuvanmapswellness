/**
 * Bhuvan Maps Wellness - Admin API Client
 * Seamlessly interfaces with Cloudflare Worker `/api/admin/*` endpoints
 * with transparent fallback to in-memory/localStorage BMWStore.
 */

import { BMWStore } from './admin-data.js';

const API_BASE = '/api/admin';

async function safeFetch(endpoint, options = {}) {
  const token = localStorage.getItem('bmw_admin_token') || '';
  const headers = {
    'Content-Type': 'application/json',
    'X-Requested-With': 'XMLHttpRequest',
    ...(token ? { 'Authorization': `Bearer ${token}` } : {}),
    ...(options.headers || {})
  };

  try {
    const res = await fetch(`${API_BASE}${endpoint}`, {
      credentials: 'include',
      ...options,
      headers
    });

    if (res.status === 401 || res.status === 403) {
      console.warn(`[Admin API] Unauthorized (${res.status}) on ${endpoint}`);
      window.dispatchEvent(new CustomEvent('bmw:auth_expired', { detail: { status: res.status } }));
      throw new Error(`Auth failed (${res.status})`);
    }

    if (!res.ok) {
      throw new Error(`HTTP ${res.status}: ${res.statusText}`);
    }
    return await res.json();
  } catch (err) {
    console.info(`[Admin API] Edge endpoint notice (${endpoint}):`, err.message);
    return null;
  }
}

export const AdminAPI = {
  // Overview Stats
  async getOverviewStats() {
    const remote = await safeFetch('/overview');
    if (remote && remote.success) {
      if (remote.kpis) {
        BMWStore.data.overviewMetrics.totalStudents = remote.kpis.totalStudents;
        BMWStore.data.overviewMetrics.activeEnrolments = remote.kpis.activeStudents;
        BMWStore.data.overviewMetrics.pendingVerifications = remote.kpis.pendingVerifications;
        BMWStore.data.overviewMetrics.monthlyRevenue = remote.kpis.totalRevenue;
      }
      return remote.data || remote.kpis || BMWStore.data.overviewMetrics;
    }
    const fallbackStats = await safeFetch('/stats');
    if (fallbackStats && fallbackStats.success && fallbackStats.data) {
      return fallbackStats.data;
    }
    return BMWStore.data.overviewMetrics;
  },

  // Students Directory
  async getStudents() {
    const remote = await safeFetch('/students');
    if (remote && remote.success && Array.isArray(remote.students)) {
      const formatted = remote.students.map(s => ({
        id: s.id,
        lmsUserId: s.lmsUserId || null,
        name: s.fullName || s.name,
        email: s.email,
        whatsapp: s.whatsapp,
        age: s.age || 28,
        weight: s.weight || 60,
        weightDisplay: s.weightDisplay || (s.weight ? `${s.weight} kg` : "—"),
        gender: s.gender || "All Levels",
        dob: s.dob || "Not specified",
        height: s.height || "Not specified",
        maxHeartRate: s.maxHeartRate || "Not specified",
        weightLogs: Array.isArray(s.weightLogs) ? s.weightLogs : [],
        preferences: s.preferences || null,
        avatar: s.avatarUrl || `https://ui-avatars.com/api/?name=${encodeURIComponent(s.fullName || s.name || 'S')}&background=10b981&color=fff`,
        completedLessons: s.completedLessons || 0,
        enrolledCourses: Array.isArray(s.enrolledCourses) ? s.enrolledCourses : [],
        lastLmsActivity: s.lastLmsActivity || null,
        source: s.source || "registration",
        city: s.city || "India",
        planId: s.planId || "3-month",
        planName: s.planName || "3 MONTHS (50% OFF)",
        amount: s.amount ? (typeof s.amount === 'number' ? s.amount : parseFloat(String(s.amount).replace(/[^0-9.]/g, '')) || 5000) : 5000,
        status: s.status === 'verified' || s.status === 'active' ? 'Active' : (s.status === 'pending' ? 'Pending' : s.status),
        joinDate: s.createdAt ? s.createdAt.split('T')[0] : (s.joinDate || new Date().toISOString().split('T')[0]),
        expiryDate: s.expiryDate || "2026-11-30",
        attendance: s.attendance || 94,
        classesAttended: s.classesAttended || 18,
        utrNumber: s.utrNumber || "—",
        meetAdded: s.googleMeetAdded || s.meetAdded || false,
        goal: s.goal || "Holistic wellness & daily discipline"
      }));
      if (formatted.length > 0) {
        BMWStore.data.students = formatted;
        BMWStore.save();
      }
      return BMWStore.getStudents();
    }
    return BMWStore.getStudents();
  },

  async addStudent(data) {
    const payload = {
      fullName: data.name || data.fullName,
      email: data.email,
      whatsapp: data.whatsapp,
      age: parseInt(data.age, 10) || 28,
      weight: parseFloat(data.weight) || 60,
      gender: data.gender || "Prefer not to say",
      experienceLevel: data.experienceLevel || "All Levels",
      goal: data.goal || "Physical strength, flexibility and mental clarity",
      planId: data.planId || "3-month",
      planName: data.planName || "3 MONTHS (50% OFF)",
      amount: String(data.amount || 5000),
      currency: data.currency || "INR",
      utrNumber: data.utrNumber || "",
      status: data.status === 'Active' || data.status === 'verified' ? 'verified' : 'pending',
      googleMeetAdded: Boolean(data.meetAdded)
    };
    const remote = await safeFetch('/students', {
      method: 'POST',
      body: JSON.stringify(payload)
    });
    const local = BMWStore.addStudent(data);
    if (remote && remote.success && remote.student) {
      local.id = remote.id || remote.student.id;
      BMWStore.save();
    }
    return local;
  },

  async updateStudent(id, updates) {
    const payload = {
      id,
      ...(updates.name ? { fullName: updates.name } : {}),
      ...(updates.fullName ? { fullName: updates.fullName } : {}),
      ...(updates.email ? { email: updates.email } : {}),
      ...(updates.whatsapp ? { whatsapp: updates.whatsapp } : {}),
      ...(updates.status ? { status: updates.status.toLowerCase() } : {}),
      ...(updates.utrNumber ? { utrNumber: updates.utrNumber } : {}),
      ...(updates.planId ? { planId: updates.planId } : {}),
      ...(updates.planName ? { planName: updates.planName } : {}),
      ...(updates.amount ? { amount: String(updates.amount) } : {}),
      ...(updates.meetAdded !== undefined ? { googleMeetAdded: Boolean(updates.meetAdded) } : {}),
      ...(updates.googleMeetAdded !== undefined ? { googleMeetAdded: Boolean(updates.googleMeetAdded) } : {}),
      ...(updates.gender ? { gender: updates.gender } : {}),
      ...(updates.weight ? { weight: updates.weight } : {}),
      ...(updates.dob ? { dob: updates.dob } : {}),
      ...(updates.height ? { height: updates.height } : {}),
      ...(updates.maxHeartRate ? { maxHeartRate: updates.maxHeartRate } : {})
    };
    await safeFetch('/students', {
      method: 'PUT',
      body: JSON.stringify(payload)
    });
    return BMWStore.updateStudent(id, updates);
  },

  async deleteStudent(id) {
    await safeFetch('/students?id=' + encodeURIComponent(id), { method: 'DELETE' });
    BMWStore.deleteStudent(id);
    return true;
  },

  // Courses
  async getCourses() {
    const remote = await safeFetch('/courses');
    if (remote && remote.success && remote.courses) {
      return remote.courses;
    }
    return BMWStore.data.courses;
  },

  async updateCourse(id, updates) {
    await safeFetch('/courses', {
      method: 'PUT',
      body: JSON.stringify({ id, ...updates })
    });
    return BMWStore.updateCourse(id, updates);
  },

  // Videos (LMS)
  async getVideos() {
    const remote = await safeFetch('/videos');
    if (remote && remote.success && remote.videos) {
      return remote.videos;
    }
    return BMWStore.data.videos;
  },

  async addVideo(data) {
    return BMWStore.addVideo(data);
  },

  async deleteVideo(id) {
    return BMWStore.deleteVideo(id);
  },

  // Payments & Ledger
  async getPayments() {
    const remote = await safeFetch('/payments');
    if (remote && remote.success && remote.payments) {
      return remote.payments;
    }
    return BMWStore.data.payments;
  },

  async verifyPayment(txnId) {
    const remote = await safeFetch('/payments', {
      method: 'POST',
      body: JSON.stringify({ registrationId: txnId, status: 'verified' })
    });
    if (!remote || !remote.success) {
      await safeFetch(`/payments/verify/${txnId}`, { method: 'POST' });
    }
    return BMWStore.verifyPayment(txnId);
  },

  // Invoices
  async getInvoices() {
    const remote = await safeFetch('/invoices');
    if (remote && remote.success && remote.invoices) {
      return remote.invoices;
    }
    return BMWStore.data.invoices;
  },

  async createInvoice(data) {
    const remote = await safeFetch('/invoices', {
      method: 'POST',
      body: JSON.stringify(data)
    });
    return BMWStore.addInvoice(data);
  },

  // Schedule / Bookings
  async getBookings() {
    const remote = await safeFetch('/bookings');
    if (remote && remote.success && (remote.bookings || remote.classes)) {
      return remote;
    }
    return BMWStore.data.bookings;
  },

  // Communications
  async getCommunications() {
    const remote = await safeFetch('/communication');
    if (remote && remote.success && remote.logs) {
      return remote.logs;
    }
    return BMWStore.data.communications;
  },

  // Automations
  async getAutomations() {
    const remote = await safeFetch('/automations');
    if (remote && remote.success && remote.automations) {
      return remote.automations;
    }
    return BMWStore.data.automations;
  },

  async toggleAutomation(id) {
    await safeFetch('/automations', {
      method: 'PUT',
      body: JSON.stringify({ id })
    });
    return BMWStore.toggleAutomation(id);
  },

  // Settings
  async getSettings() {
    const remote = await safeFetch('/settings');
    if (remote && remote.success && remote.settings) {
      return remote.settings;
    }
    return BMWStore.data.instructor;
  },

  async updateSettings(settings) {
    await safeFetch('/settings', {
      method: 'PUT',
      body: JSON.stringify(settings)
    });
    BMWStore.data.instructor = { ...BMWStore.data.instructor, ...settings };
    BMWStore.save();
    return BMWStore.data.instructor;
  },

  // Blogs (CMS)
  async getBlogs() {
    const remote = await safeFetch('/blogs');
    if (remote && remote.success && Array.isArray(remote.posts)) {
      const mapped = remote.posts.map(p => ({
        id: p.id,
        title: p.title,
        slug: p.slug,
        category: p.category || "Hatha Yoga",
        status: p.isPublished ? "Published" : "Draft",
        isPublished: Boolean(p.isPublished),
        date: p.publishedAt ? p.publishedAt.split('T')[0] : (p.createdAt ? p.createdAt.split('T')[0] : "2026-11-01"),
        featuredImage: p.featuredImage || "/images/hero/hero_meditation.jpg",
        content: p.content,
        wordCount: p.content ? p.content.split(/\s+/).length : 600,
        readTime: p.readTime || "5 min read",
        views: 350,
        seoTitle: p.metaTitle || p.title,
        keywords: p.keywords || ""
      }));
      if (mapped.length > 0) {
        BMWStore.data.blogs = mapped;
        BMWStore.save();
      }
      return BMWStore.data.blogs;
    }
    return BMWStore.data.blogs;
  },

  async saveBlog(data) {
    const payload = {
      id: data.id || undefined,
      title: data.title,
      slug: data.slug,
      category: data.category,
      isPublished: data.status === 'Published' || data.isPublished === true,
      featuredImage: data.featuredImage,
      content: data.content,
      excerpt: data.excerpt || (data.content ? data.content.slice(0, 160) + '...' : ''),
      metaTitle: data.seoTitle || data.metaTitle || data.title,
      metaDescription: data.excerpt || '',
      keywords: data.keywords || '',
      author: data.author || 'Bhuvan H L'
    };

    if (data.id) {
      await safeFetch('/blogs', {
        method: 'PUT',
        body: JSON.stringify(payload)
      });
    } else {
      const remote = await safeFetch('/blogs', {
        method: 'POST',
        body: JSON.stringify(payload)
      });
      if (remote && remote.success && remote.id) {
        data.id = remote.id;
      }
    }

    return BMWStore.saveBlog(data);
  },

  async deleteBlog(id) {
    await safeFetch('/blogs?id=' + encodeURIComponent(id), { method: 'DELETE' });
    BMWStore.deleteBlog(id);
    return true;
  },

  // ==========================================================================
  // LMS CURRICULUM (programmes → modules → lessons → private videos)
  // ==========================================================================
  async getCurriculum() {
    const [programmes, modules, lessons, videos] = await Promise.all([
      safeFetch('/programmes'),
      safeFetch('/modules'),
      safeFetch('/lessons?limit=500'),
      safeFetch('/videos')
    ]);
    return {
      programmes: programmes?.programmes || [],
      modules: modules?.modules || [],
      lessons: lessons?.lessons || [],
      videos: videos?.videos || [],
      lessonVideos: videos?.lesson_videos || [],
      storageConfigured: Boolean(videos?.storage_configured)
    };
  },

  async createProgramme(data) {
    return safeFetch('/programmes', { method: 'POST', body: JSON.stringify(data) });
  },

  async updateProgramme(data) {
    return safeFetch('/programmes', { method: 'PUT', body: JSON.stringify(data) });
  },

  async deleteProgramme(id) {
    return safeFetch('/programmes?id=' + encodeURIComponent(id), { method: 'DELETE' });
  },

  async createModule(data) {
    return safeFetch('/modules', { method: 'POST', body: JSON.stringify(data) });
  },

  async updateModule(data) {
    return safeFetch('/modules', { method: 'PUT', body: JSON.stringify(data) });
  },

  async deleteModule(id) {
    return safeFetch('/modules?id=' + encodeURIComponent(id), { method: 'DELETE' });
  },

  async createLesson(data) {
    return safeFetch('/lessons', { method: 'POST', body: JSON.stringify(data) });
  },

  async updateLesson(data) {
    return safeFetch('/lessons', { method: 'PUT', body: JSON.stringify(data) });
  },

  async deleteLesson(id) {
    return safeFetch('/lessons?id=' + encodeURIComponent(id), { method: 'DELETE' });
  },

  async attachLessonVideo(data) {
    return safeFetch('/videos?action=attach', {
      method: 'POST',
      body: JSON.stringify(data)
    });
  },

  async deleteLessonVideo(id) {
    return safeFetch('/videos?id=' + encodeURIComponent(id) + '&type=lesson', {
      method: 'DELETE'
    });
  },

  uploadWithProgress(file, onProgress) {
    return new Promise((resolve, reject) => {
      const xhr = new XMLHttpRequest();
      xhr.open('POST', `${API_BASE}/upload`);
      xhr.withCredentials = true;
      xhr.setRequestHeader('X-Requested-With', 'XMLHttpRequest');
      xhr.setRequestHeader('Content-Type', file.type || 'video/mp4');
      xhr.setRequestHeader('X-File-Name', file.name || 'video.mp4');

      xhr.upload.onprogress = (event) => {
        if (event.lengthComputable && onProgress) {
          onProgress(Math.round((event.loaded / event.total) * 100));
        }
      };

      xhr.onload = () => {
        let payload = {};
        try {
          payload = JSON.parse(xhr.responseText || '{}');
        } catch {
          payload = {};
        }
        if (xhr.status >= 200 && xhr.status < 300 && payload.success) {
          resolve(payload);
        } else {
          reject(new Error(payload.error || `Upload failed (${xhr.status})`));
        }
      };
      xhr.onerror = () => reject(new Error('Upload failed. Check your connection.'));
      xhr.send(file);
    });
  }
};
