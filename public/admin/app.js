/**
 * Bhuvan Maps Wellness — Super Admin Portal V4.0
 * Architecture inspired by OrbynAdmin (shadcn/ui minimal dark aesthetic)
 */

import { BMWStore } from './admin-data.js';
import { AdminAPI } from './admin-api.js';
import { renderCurriculumView } from './curriculum.js';

// Application State
const state = {
  currentRoute: 'overview',
  user: {
    name: 'Bhuvan H L',
    role: 'Super Admin',
    email: 'admin@bhuvanwellness.com',
    avatar: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&w=120&q=80'
  },
  isLoggedIn: true,
  theme: localStorage.getItem('bmw_admin_theme') || 'dark',
  dateFilter: 'aug2026',
  sidebarCollapsed: false,
  charts: {},
  studentSearch: '',
  studentPlanFilter: 'all',
  studentStatusFilter: 'all',
  paymentFilter: 'all',
  videoCategoryFilter: 'all',
  videoViewMode: 'grid'
};

// ============================================================================
// INITIALIZATION & EVENT LISTENERS
// ============================================================================
document.addEventListener('DOMContentLoaded', () => {
  initTheme();
  checkAuth();
  initSidebar();
  initHeaderControls();
  initCommandPalette();
  initRouter();
});

function initTheme() {
  if (state.theme === 'light') {
    document.documentElement.classList.remove('dark');
    document.documentElement.classList.add('light');
    updateThemeIcon('light');
  } else {
    document.documentElement.classList.add('dark');
    document.documentElement.classList.remove('light');
    updateThemeIcon('dark');
  }
}

function updateThemeIcon(t) {
  const icon = document.getElementById('theme-icon');
  if (icon) {
    icon.setAttribute('data-lucide', t === 'light' ? 'moon' : 'sun');
    if (window.lucide) window.lucide.createIcons();
  }
}

function checkAuth() {
  const token = localStorage.getItem('bmw_admin_token') || localStorage.getItem('bmw_admin_auth');
  const loginScreen = document.getElementById('login-screen');
  const errorBox = document.getElementById('login-error');

  // Listen for session expiry from API calls
  window.addEventListener('bmw:auth_expired', () => {
    localStorage.removeItem('bmw_admin_token');
    localStorage.removeItem('bmw_admin_auth');
    state.isLoggedIn = false;
    if (loginScreen) loginScreen.classList.remove('hidden');
    if (errorBox) {
      errorBox.textContent = 'Session expired. Please re-authenticate.';
      errorBox.classList.remove('hidden');
    }
  });

  // Verify session against edge API
  async function verifyCurrentSession() {
    try {
      const headers = { 'X-Requested-With': 'XMLHttpRequest' };
      if (token) headers['Authorization'] = `Bearer ${token}`;

      const res = await fetch('/api/admin/login', {
        method: 'GET',
        credentials: 'include',
        headers
      });

      if (res.ok) {
        const data = await res.json();
        if (data.authenticated) {
          state.isLoggedIn = true;
          state.currentUser = data.user;
          if (loginScreen) loginScreen.classList.add('hidden');
          renderRoute(state.currentRoute);
          return;
        }
      }
    } catch (e) {
      console.info('[Admin Auth] Verification fallback:', e.message);
    }

    // Unauthenticated
    state.isLoggedIn = false;
    if (loginScreen) loginScreen.classList.remove('hidden');
  }

  verifyCurrentSession();

  // Login Form Submission
  const form = document.getElementById('login-form');
  if (form) {
    form.addEventListener('submit', async (e) => {
      e.preventDefault();
      const emailInput = document.getElementById('login-email');
      const passInput = document.getElementById('login-password');
      const submitBtn = document.getElementById('login-submit-btn') || form.querySelector('button[type="submit"]');

      const email = emailInput?.value?.trim();
      const password = passInput?.value;

      if (!email || !password) return;

      if (errorBox) errorBox.classList.add('hidden');
      if (submitBtn) {
        submitBtn.disabled = true;
        submitBtn.innerHTML = '<span>Verifying credentials...</span>';
      }

      try {
        const res = await fetch('/api/admin/login', {
          method: 'POST',
          credentials: 'include',
          headers: {
            'Content-Type': 'application/json',
            'X-Requested-With': 'XMLHttpRequest'
          },
          body: JSON.stringify({ email, password })
        });

        const data = await res.json().catch(() => ({}));

        if (res.ok && data.success && data.token) {
          localStorage.setItem('bmw_admin_token', data.token);
          localStorage.setItem('bmw_admin_auth', data.token);
          state.isLoggedIn = true;
          state.currentUser = data.user;
          if (loginScreen) loginScreen.classList.add('hidden');
          showToast(`Welcome, ${data.user?.full_name || 'Administrator'}`, 'success');
          renderRoute(state.currentRoute);
        } else if (res.status === 429) {
          if (errorBox) {
            errorBox.textContent = data.error || 'Rate limit exceeded: Too many attempts. Try again in 15 minutes.';
            errorBox.classList.remove('hidden');
          }
        } else {
          if (errorBox) {
            errorBox.textContent = data.error || 'Invalid administrator email or password.';
            errorBox.classList.remove('hidden');
          }
        }
      } catch (err) {
        if (errorBox) {
          errorBox.textContent = 'Connection error. Please try again.';
          errorBox.classList.remove('hidden');
        }
      } finally {
        if (submitBtn) {
          submitBtn.disabled = false;
          submitBtn.innerHTML = '<i data-lucide="log-in" class="w-4 h-4"></i><span>Authenticate Session</span>';
          if (window.lucide) window.lucide.createIcons();
        }
      }
    });
  }

  const logoutBtn = document.getElementById('admin-logout-btn');
  if (logoutBtn) {
    logoutBtn.addEventListener('click', async () => {
      try {
        await fetch('/api/admin/login?action=logout', {
          method: 'POST',
          credentials: 'include',
          headers: { 'X-Requested-With': 'XMLHttpRequest' }
        });
      } catch {}
      localStorage.removeItem('bmw_admin_token');
      localStorage.removeItem('bmw_admin_auth');
      state.isLoggedIn = false;
      document.getElementById('profile-dropdown')?.classList.add('hidden');
      if (loginScreen) loginScreen.classList.remove('hidden');
      showToast('Logged out of Admin Portal', 'info');
    });
  }
}

// ============================================================================
// SIDEBAR & HEADER
// ============================================================================
function initSidebar() {
  const sidebar = document.getElementById('admin-sidebar');
  const toggleBtn = document.getElementById('sidebar-toggle-btn');
  const closeBtn = document.getElementById('sidebar-close-btn');

  if (toggleBtn) {
    toggleBtn.addEventListener('click', () => {
      if (window.innerWidth < 1024) {
        sidebar.classList.toggle('left-0');
        sidebar.classList.toggle('-left-64');
      } else {
        state.sidebarCollapsed = !state.sidebarCollapsed;
        sidebar.classList.toggle('lg:w-20', state.sidebarCollapsed);
        sidebar.classList.toggle('lg:w-64', !state.sidebarCollapsed);
        document.querySelectorAll('.sidebar-text').forEach(el => {
          el.classList.toggle('hidden', state.sidebarCollapsed);
        });
      }
    });
  }

  if (closeBtn) {
    closeBtn.addEventListener('click', () => {
      sidebar.classList.add('-left-64');
      sidebar.classList.remove('left-0');
    });
  }
}

function initHeaderControls() {
  // Theme Toggle
  const themeBtn = document.getElementById('theme-toggle-btn');
  if (themeBtn) {
    themeBtn.addEventListener('click', () => {
      state.theme = state.theme === 'dark' ? 'light' : 'dark';
      localStorage.setItem('bmw_admin_theme', state.theme);
      initTheme();
      renderRoute(state.currentRoute); // Refresh charts with appropriate theme colors
      showToast(`Switched to ${state.theme.toUpperCase()} theme`, 'info');
    });
  }

  // Notifications Popover
  const notifBtn = document.getElementById('notifications-btn');
  const notifDropdown = document.getElementById('notifications-dropdown');
  if (notifBtn && notifDropdown) {
    notifBtn.addEventListener('click', (e) => {
      e.stopPropagation();
      notifDropdown.classList.toggle('hidden');
      document.getElementById('profile-dropdown')?.classList.add('hidden');
    });
  }

  // Profile Dropdown
  const profileBtn = document.getElementById('profile-dropdown-btn');
  const profileDropdown = document.getElementById('profile-dropdown');
  if (profileBtn && profileDropdown) {
    profileBtn.addEventListener('click', (e) => {
      e.stopPropagation();
      profileDropdown.classList.toggle('hidden');
      notifDropdown?.classList.add('hidden');
    });
  }

  // Close dropdowns on outside click
  document.addEventListener('click', () => {
    notifDropdown?.classList.add('hidden');
    profileDropdown?.classList.add('hidden');
  });

  // Mark all notifications read
  const markReadBtn = document.getElementById('mark-notifications-read-btn');
  if (markReadBtn) {
    markReadBtn.addEventListener('click', () => {
      const badge = document.getElementById('unread-notifications-count');
      if (badge) badge.classList.add('hidden');
      showToast('All notifications marked as read', 'info');
    });
  }

  // Date Filter
  const dateFilter = document.getElementById('header-date-filter');
  if (dateFilter) {
    dateFilter.addEventListener('change', (e) => {
      state.dateFilter = e.target.value;
      showToast(`Filter applied: ${e.target.options[e.target.selectedIndex].text}`, 'info');
      renderRoute(state.currentRoute);
    });
  }
}

// ============================================================================
// COMMAND PALETTE (CTRL+K / CMD+K)
// ============================================================================
function initCommandPalette() {
  const modal = document.getElementById('command-palette-modal');
  const trigger = document.getElementById('command-palette-trigger');
  const input = document.getElementById('palette-search-input');
  const results = document.getElementById('palette-results');

  const openPalette = () => {
    modal.classList.remove('hidden');
    input.value = '';
    renderPaletteItems('');
    setTimeout(() => input.focus(), 50);
  };

  const closePalette = () => {
    modal.classList.add('hidden');
  };

  if (trigger) trigger.addEventListener('click', openPalette);

  window.addEventListener('keydown', (e) => {
    if ((e.metaKey || e.ctrlKey) && e.key === 'k') {
      e.preventDefault();
      modal.classList.contains('hidden') ? openPalette() : closePalette();
    }
    if (e.key === 'Escape' && !modal.classList.contains('hidden')) {
      closePalette();
    }
  });

  modal.addEventListener('click', (e) => {
    if (e.target === modal) closePalette();
  });

  input.addEventListener('input', (e) => {
    renderPaletteItems(e.target.value.trim().toLowerCase());
  });

  function renderPaletteItems(query) {
    const commands = [
      { type: 'Page', title: 'Overview Dashboard', icon: 'layout-dashboard', route: 'overview' },
      { type: 'Page', title: 'Students Directory', icon: 'users', route: 'students' },
      { type: 'Page', title: 'Courses & Pricing Plans', icon: 'layers', route: 'courses' },
      { type: 'Page', title: 'LMS Curriculum', icon: 'book-open', route: 'curriculum' },
      { type: 'Page', title: 'LMS Video Vault', icon: 'video', route: 'videos' },
      { type: 'Page', title: 'Payments & UTR Verification', icon: 'credit-card', route: 'payments' },
      { type: 'Page', title: 'Tax Invoices & GST', icon: 'file-text', route: 'invoices' },
      { type: 'Page', title: 'Bookings & Google Meet Schedule', icon: 'calendar', route: 'bookings' },
      { type: 'Page', title: 'Communication & Broadcasts', icon: 'message-square', route: 'communication' },
      { type: 'Page', title: 'Analytics & Funnel Reports', icon: 'bar-chart-3', route: 'analytics' },
      { type: 'Page', title: 'Automations & AI Workflows', icon: 'zap', route: 'automations' },
      { type: 'Page', title: 'Blog Post Manager', icon: 'book-open', route: 'blogs' },
      { type: 'Page', title: 'System & UPI Settings', icon: 'settings', route: 'settings' },
      { type: 'Action', title: 'Quick Add Student', icon: 'user-plus', action: 'add-student' },
      { type: 'Action', title: 'Verify Pending Payments', icon: 'check-circle-2', route: 'payments' },
      { type: 'Action', title: 'Export Students CSV', icon: 'download', action: 'export-students' },
      { type: 'Action', title: 'Switch Color Theme', icon: 'sun', action: 'toggle-theme' }
    ];

    // Include student records matching query
    const students = BMWStore.getStudents();
    const studentMatches = students
      .filter(s => s.name.toLowerCase().includes(query) || s.email.toLowerCase().includes(query) || s.utrNumber.includes(query))
      .slice(0, 4)
      .map(s => ({
        type: 'Student',
        title: `${s.name} (${s.planName})`,
        subtitle: `UTR: ${s.utrNumber} • ${s.city}`,
        icon: 'user',
        studentId: s.id
      }));

    const filtered = [
      ...commands.filter(c => c.title.toLowerCase().includes(query) || c.type.toLowerCase().includes(query)),
      ...studentMatches
    ];

    if (filtered.length === 0) {
      results.innerHTML = `<div class="p-6 text-center text-xs text-slate-500">No matching commands or practitioners found.</div>`;
      return;
    }

    results.innerHTML = filtered.map(item => `
      <div class="palette-item flex items-center justify-between p-2.5 rounded-xl hover:bg-slate-800/80 cursor-pointer text-xs text-slate-200 transition group"
        data-route="${item.route || ''}" data-action="${item.action || ''}" data-student="${item.studentId || ''}">
        <div class="flex items-center gap-3">
          <div class="w-7 h-7 rounded-lg bg-slate-800 flex items-center justify-center text-slate-400 group-hover:text-emerald-400 group-hover:bg-emerald-950/50">
            <i data-lucide="${item.icon}" class="w-4 h-4"></i>
          </div>
          <div>
            <p class="font-medium text-slate-100 group-hover:text-emerald-300">${item.title}</p>
            ${item.subtitle ? `<p class="text-[10px] text-slate-400">${item.subtitle}</p>` : ''}
          </div>
        </div>
        <span class="text-[10px] font-mono-code px-2 py-0.5 rounded bg-slate-800/60 text-slate-400">${item.type}</span>
      </div>
    `).join('');

    if (window.lucide) window.lucide.createIcons();

    results.querySelectorAll('.palette-item').forEach(el => {
      el.addEventListener('click', () => {
        closePalette();
        const route = el.dataset.route;
        const act = el.dataset.action;
        const studentId = el.dataset.student;

        if (route) {
          window.location.hash = `#/${route}`;
        } else if (act === 'add-student') {
          openStudentFormModal();
        } else if (act === 'export-students') {
          downloadCSV(BMWStore.exportStudentsCSV(), 'Bhuvan_Wellness_Students.csv');
        } else if (act === 'toggle-theme') {
          document.getElementById('theme-toggle-btn')?.click();
        } else if (studentId) {
          openStudentDrawer(studentId);
        }
      });
    });
  }
}

// ============================================================================
// ROUTING SYSTEM
// ============================================================================
function initRouter() {
  const handleHash = () => {
    let hash = window.location.hash.replace('#/', '').replace('#', '');
    if (!hash || hash === 'admin') hash = 'overview';
    state.currentRoute = hash;
    updateSidebarActive(hash);
    renderRoute(hash);
  };

  window.addEventListener('hashchange', handleHash);
  handleHash();
}

function updateSidebarActive(route) {
  document.querySelectorAll('.nav-item').forEach(el => {
    const target = el.getAttribute('data-route');
    if (target === route) {
      el.classList.add('nav-item-active');
    } else {
      el.classList.remove('nav-item-active');
    }
  });

  // Update pending badge in sidebar
  const pendingCount = BMWStore.data.payments.filter(p => p.status === 'Pending').length;
  const pendingBadge = document.getElementById('nav-badge-pending-payments');
  if (pendingBadge) {
    pendingBadge.textContent = `${pendingCount} Pending`;
    if (pendingCount === 0) {
      pendingBadge.classList.remove('bg-amber-500/20', 'text-amber-300', 'border-amber-500/40', 'animate-orbyn-pulse');
      pendingBadge.classList.add('bg-slate-800', 'text-slate-400', 'border-slate-700');
    }
  }

  // Update students count
  const studentsBadge = document.getElementById('nav-badge-students');
  if (studentsBadge) {
    studentsBadge.textContent = BMWStore.getStudents().length;
  }
}

function renderRoute(route) {
  const container = document.getElementById('app-view');
  if (!container) return;

  // Destroy existing chart instances before re-rendering view
  Object.keys(state.charts).forEach(key => {
    if (state.charts[key]) {
      state.charts[key].destroy();
      delete state.charts[key];
    }
  });

  switch (route) {
    case 'overview':
      renderOverviewView(container);
      break;
    case 'students':
      renderStudentsView(container);
      break;
    case 'courses':
      renderCoursesView(container);
      break;
    case 'curriculum':
      renderCurriculumView(container);
      break;
    case 'videos':
      renderVideosView(container);
      break;
    case 'payments':
      renderPaymentsView(container);
      break;
    case 'invoices':
      renderInvoicesView(container);
      break;
    case 'bookings':
      renderBookingsView(container);
      break;
    case 'communication':
      renderCommunicationView(container);
      break;
    case 'analytics':
      renderAnalyticsView(container);
      break;
    case 'automations':
      renderAutomationsView(container);
      break;
    case 'blogs':
      renderBlogsView(container);
      break;
    case 'settings':
      renderSettingsView(container);
      break;
    default:
      renderOverviewView(container);
      break;
  }

  // Refresh Lucide Icons after DOM update
  if (window.lucide) window.lucide.createIcons();
}

// ============================================================================
// MODULE 1: OVERVIEW DASHBOARD
// ============================================================================
function renderOverviewView(container) {
  const metrics = BMWStore.data.overviewMetrics;
  const recentPayments = BMWStore.data.payments.slice(0, 5);

  container.innerHTML = `
    <!-- Page Header & Quick Action Buttons -->
    <div class="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-2">
      <div>
        <div class="flex items-center gap-2 mb-1">
          <span class="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-[11px] font-medium bg-emerald-500/10 text-emerald-400 border border-emerald-500/20">
            <span class="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse"></span>
            Mysore Shala Live Sync
          </span>
          <span class="text-xs text-slate-400 font-mono-code">5:45 AM Batch Operational</span>
        </div>
        <h2 class="text-2xl font-bold tracking-tight text-white font-serif-brand">Operations Overview</h2>
        <p class="text-xs text-slate-400">Holistic performance indicators, recurring revenue, and live practitioner onboarding.</p>
      </div>

      <div class="flex items-center gap-2">
        <button id="overview-add-student-btn" class="flex items-center gap-2 px-3.5 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-semibold shadow-lg shadow-emerald-950 transition">
          <i data-lucide="user-plus" class="w-4 h-4"></i>
          <span>Add Student</span>
        </button>
        <button id="overview-broadcast-btn" class="flex items-center gap-2 px-3.5 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-200 text-xs font-semibold border border-slate-700 transition">
          <i data-lucide="send" class="w-4 h-4 text-emerald-400"></i>
          <span>Broadcast</span>
        </button>
      </div>
    </div>

    <!-- 4 KPI Metrics Sparkline Cards -->
    <div class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
      
      <!-- 1. Total Students -->
      <div class="orbyn-card p-5 relative overflow-hidden stat-glow">
        <div class="flex items-center justify-between mb-3">
          <span class="text-xs font-semibold text-slate-400 uppercase tracking-wider">Total Sadhakas</span>
          <div class="w-8 h-8 rounded-lg bg-emerald-500/15 flex items-center justify-center text-emerald-400">
            <i data-lucide="users" class="w-4 h-4"></i>
          </div>
        </div>
        <div class="flex items-baseline gap-2 mb-2">
          <span class="text-3xl font-extrabold text-white tracking-tight">${metrics.totalStudents}</span>
          <span class="text-xs font-medium text-emerald-400 font-mono-code">${metrics.totalStudentsGrowth}</span>
        </div>
        <div class="flex items-center justify-between text-[11px] text-slate-400">
          <span>Active in August Batch</span>
          <span class="text-slate-300 font-semibold">${metrics.activeEnrolments}</span>
        </div>
      </div>

      <!-- 2. Monthly Revenue -->
      <div class="orbyn-card p-5 relative overflow-hidden stat-glow">
        <div class="flex items-center justify-between mb-3">
          <span class="text-xs font-semibold text-slate-400 uppercase tracking-wider">Monthly Revenue</span>
          <div class="w-8 h-8 rounded-lg bg-teal-500/15 flex items-center justify-center text-teal-400">
            <i data-lucide="indian-rupee" class="w-4 h-4"></i>
          </div>
        </div>
        <div class="flex items-baseline gap-2 mb-2">
          <span class="text-3xl font-extrabold text-white tracking-tight">₹${metrics.monthlyRevenue.toLocaleString('en-IN')}</span>
          <span class="text-xs font-medium text-emerald-400 font-mono-code">${metrics.monthlyRevenueGrowth}</span>
        </div>
        <div class="flex items-center justify-between text-[11px] text-slate-400">
          <span>YouPI-PG 0% Fee UPI</span>
          <span class="text-emerald-400">Canara Bank</span>
        </div>
      </div>

      <!-- 3. Active Enrolments -->
      <div class="orbyn-card p-5 relative overflow-hidden stat-glow">
        <div class="flex items-center justify-between mb-3">
          <span class="text-xs font-semibold text-slate-400 uppercase tracking-wider">Active Enrolments</span>
          <div class="w-8 h-8 rounded-lg bg-blue-500/15 flex items-center justify-center text-blue-400">
            <i data-lucide="sparkles" class="w-4 h-4"></i>
          </div>
        </div>
        <div class="flex items-baseline gap-2 mb-2">
          <span class="text-3xl font-extrabold text-white tracking-tight">${metrics.activeEnrolments}</span>
          <span class="text-xs font-medium text-blue-400 font-mono-code">${metrics.activeGrowth}</span>
        </div>
        <div class="flex items-center justify-between text-[11px] text-slate-400">
          <span>Attendance Avg</span>
          <span class="text-slate-300 font-semibold">${metrics.attendanceRate}%</span>
        </div>
      </div>

      <!-- 4. Pending Verifications -->
      <div class="orbyn-card p-5 relative overflow-hidden stat-glow border-amber-500/30">
        <div class="flex items-center justify-between mb-3">
          <span class="text-xs font-semibold text-amber-300 uppercase tracking-wider">Pending UTR Checks</span>
          <div class="w-8 h-8 rounded-lg bg-amber-500/15 flex items-center justify-center text-amber-400 animate-orbyn-pulse">
            <i data-lucide="clock" class="w-4 h-4"></i>
          </div>
        </div>
        <div class="flex items-baseline gap-2 mb-2">
          <span class="text-3xl font-extrabold text-amber-300 tracking-tight">${metrics.pendingVerifications}</span>
          <span class="text-xs font-medium text-amber-400/80 font-mono-code">Awaiting Action</span>
        </div>
        <div class="flex items-center justify-between text-[11px] text-slate-400">
          <span>AI Vision OCR</span>
          <a href="#/payments" class="text-amber-300 hover:underline font-semibold">Verify Now →</a>
        </div>
      </div>

    </div>

    <!-- Charts Section (Dual Grid: Revenue Bar/Area Chart + Enrollment Line) -->
    <div class="grid grid-cols-1 lg:grid-cols-3 gap-6">
      
      <!-- Revenue Breakdown Chart -->
      <div class="orbyn-card p-5 lg:col-span-2">
        <div class="flex items-center justify-between mb-4">
          <div>
            <h3 class="text-sm font-semibold text-white">Revenue Growth & Projections (INR)</h3>
            <p class="text-xs text-slate-400">Monthly subscription trajectory across 1-Month, 3-Month, and 6-Month VIP programs.</p>
          </div>
          <span class="text-xs font-mono-code text-emerald-400 bg-emerald-500/10 px-2 py-1 rounded-lg border border-emerald-500/20">
            Aug 2026: ₹${metrics.monthlyRevenue.toLocaleString('en-IN')}
          </span>
        </div>
        <div class="h-64 sm:h-72 w-full relative">
          <canvas id="overview-revenue-chart"></canvas>
        </div>
      </div>

      <!-- Batch Capacity & Attendance -->
      <div class="orbyn-card p-5 flex flex-col justify-between">
        <div>
          <div class="flex items-center justify-between mb-3">
            <h3 class="text-sm font-semibold text-white">Morning Batch Capacity</h3>
            <span class="text-xs font-mono-code text-emerald-400">5:45 AM IST</span>
          </div>
          <p class="text-xs text-slate-400 mb-4">Google Meet Morning Cohort seat occupancy rate.</p>

          <div class="space-y-4">
            <div>
              <div class="flex justify-between text-xs mb-1">
                <span class="text-slate-300">3-Month Transformation</span>
                <span class="font-mono-code text-emerald-400">46 / 50 seats (92%)</span>
              </div>
              <div class="w-full bg-slate-800 h-2 rounded-full overflow-hidden">
                <div class="bg-emerald-500 h-full rounded-full" style="width: 92%"></div>
              </div>
            </div>

            <div>
              <div class="flex justify-between text-xs mb-1">
                <span class="text-slate-300">1-Month Immersion</span>
                <span class="font-mono-code text-teal-400">38 / 50 seats (76%)</span>
              </div>
              <div class="w-full bg-slate-800 h-2 rounded-full overflow-hidden">
                <div class="bg-teal-500 h-full rounded-full" style="width: 76%"></div>
              </div>
            </div>

            <div>
              <div class="flex justify-between text-xs mb-1">
                <span class="text-slate-300">6-Month Mastery VIP</span>
                <span class="font-mono-code text-purple-400">28 / 35 seats (80%)</span>
              </div>
              <div class="w-full bg-slate-800 h-2 rounded-full overflow-hidden">
                <div class="bg-purple-500 h-full rounded-full" style="width: 80%"></div>
              </div>
            </div>
          </div>
        </div>

        <div class="mt-6 pt-4 border-t border-slate-800 flex items-center justify-between text-xs">
          <span class="text-slate-400">Next Live Sadhana:</span>
          <span class="font-semibold text-slate-200">Tomorrow, 5:45 AM IST</span>
        </div>
      </div>

    </div>

    <!-- Recent Transactions & Quick Verification Table -->
    <div class="orbyn-card overflow-hidden">
      <div class="p-5 border-b border-slate-800 flex items-center justify-between">
        <div>
          <h3 class="text-sm font-semibold text-white">Recent Transactions & UTR Proofs</h3>
          <p class="text-xs text-slate-400">Automated UPI intent processing via YouPI-PG gateway.</p>
        </div>
        <a href="#/payments" class="text-xs text-emerald-400 hover:underline font-medium">View Full Ledger →</a>
      </div>

      <div class="overflow-x-auto">
        <table class="w-full text-left border-collapse text-xs">
          <thead>
            <tr class="border-b border-slate-800 bg-slate-900/40 text-slate-400 font-medium uppercase tracking-wider">
              <th class="py-3 px-4">Practitioner</th>
              <th class="py-3 px-4">Program</th>
              <th class="py-3 px-4">Amount</th>
              <th class="py-3 px-4">UTR Number</th>
              <th class="py-3 px-4">Status</th>
              <th class="py-3 px-4 text-right">Action</th>
            </tr>
          </thead>
          <tbody class="divide-y divide-slate-800">
            ${recentPayments.map(p => `
              <tr class="hover:bg-slate-800/40 transition">
                <td class="py-3 px-4">
                  <div class="font-semibold text-slate-100">${p.studentName}</div>
                  <div class="text-[10px] text-slate-400 font-mono-code">${p.studentPhone}</div>
                </td>
                <td class="py-3 px-4 text-slate-300">${p.planName}</td>
                <td class="py-3 px-4 font-mono-code font-bold text-white">₹${p.amount.toLocaleString('en-IN')}</td>
                <td class="py-3 px-4 font-mono-code text-slate-400">${p.utrNumber}</td>
                <td class="py-3 px-4">
                  <span class="inline-flex items-center gap-1.5 px-2 py-0.5 rounded-full text-[10px] font-semibold ${
                    p.status === 'Verified' ? 'bg-emerald-500/15 text-emerald-400 border border-emerald-500/30' :
                    'bg-amber-500/15 text-amber-300 border border-amber-500/30 animate-pulse'
                  }">
                    <span class="w-1.5 h-1.5 rounded-full ${p.status === 'Verified' ? 'bg-emerald-400' : 'bg-amber-400'}"></span>
                    ${p.status}
                  </span>
                </td>
                <td class="py-3 px-4 text-right">
                  ${p.status === 'Pending' ? `
                    <button class="quick-verify-btn px-2.5 py-1 rounded-lg bg-emerald-600 hover:bg-emerald-500 text-white text-[11px] font-semibold transition" data-txn="${p.id}">
                      Verify UTR
                    </button>
                  ` : `
                    <span class="text-[11px] text-slate-500 font-mono-code">Settled</span>
                  `}
                </td>
              </tr>
            `).join('')}
          </tbody>
        </table>
      </div>
    </div>
  `;

  // Initialize Revenue Chart
  initOverviewChart(metrics.chartData);

  // Quick Action Button Listeners
  document.getElementById('overview-add-student-btn')?.addEventListener('click', openStudentFormModal);
  document.getElementById('overview-broadcast-btn')?.addEventListener('click', openBroadcastModal);

  // Quick Verify Button Listeners
  container.querySelectorAll('.quick-verify-btn').forEach(btn => {
    btn.addEventListener('click', async () => {
      const txnId = btn.dataset.txn;
      await AdminAPI.verifyPayment(txnId);
      showToast(`UTR ${txnId} verified! Student activated in Google Meet batch.`, 'success');
      renderOverviewView(container);
    });
  });
}

function initOverviewChart(chartData) {
  const ctx = document.getElementById('overview-revenue-chart');
  if (!ctx) return;

  const isLight = document.documentElement.classList.contains('light');
  const gridColor = isLight ? '#E2E8F0' : '#1E293B';
  const textColor = isLight ? '#64748B' : '#94A3B8';

  state.charts['overviewRevenue'] = new Chart(ctx, {
    type: 'bar',
    data: {
      labels: chartData.months,
      datasets: [
        {
          label: 'Monthly Revenue (₹)',
          data: chartData.revenue,
          backgroundColor: 'rgba(16, 185, 129, 0.75)',
          hoverBackgroundColor: 'rgba(52, 211, 153, 0.95)',
          borderRadius: 8,
          borderSkipped: false
        }
      ]
    },
    options: {
      responsive: true,
      maintainAspectRatio: false,
      plugins: {
        legend: { display: false },
        tooltip: {
          backgroundColor: '#111827',
          titleColor: '#F8FAFC',
          bodyColor: '#34D399',
          borderColor: '#1E293B',
          borderWidth: 1,
          padding: 10,
          callbacks: {
            label: (ctx) => ` ₹${ctx.parsed.y.toLocaleString('en-IN')}`
          }
        }
      },
      scales: {
        x: {
          grid: { display: false },
          ticks: { color: textColor, font: { size: 11, family: 'Plus Jakarta Sans' } }
        },
        y: {
          grid: { color: gridColor },
          ticks: {
            color: textColor,
            font: { size: 10, family: 'JetBrains Mono' },
            callback: (v) => `₹${(v/1000).toFixed(0)}k`
          }
        }
      }
    }
  });
}

// ============================================================================
// MODULE 2: STUDENTS DIRECTORY
// ============================================================================
function renderStudentsView(container) {
  const allStudents = BMWStore.getStudents();
  
  // Filtering
  const filtered = allStudents.filter(s => {
    const matchSearch = state.studentSearch === '' || 
      s.name.toLowerCase().includes(state.studentSearch) || 
      s.email.toLowerCase().includes(state.studentSearch) || 
      s.whatsapp.includes(state.studentSearch) ||
      (s.city && s.city.toLowerCase().includes(state.studentSearch)) ||
      s.utrNumber.includes(state.studentSearch);

    const matchPlan = state.studentPlanFilter === 'all' || s.planId === state.studentPlanFilter;
    const matchStatus = state.studentStatusFilter === 'all' || s.status.toLowerCase() === state.studentStatusFilter.toLowerCase();

    return matchSearch && matchPlan && matchStatus;
  });

  container.innerHTML = `
    <!-- Header with Search, Filter & Actions -->
    <div class="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-2">
      <div>
        <h2 class="text-2xl font-bold tracking-tight text-white font-serif-brand">Sadhaka Directory</h2>
        <p class="text-xs text-slate-400">Total ${allStudents.length} registered students across all batch cohorts.</p>
      </div>

      <div class="flex flex-wrap items-center gap-2">
        <button id="export-students-csv-btn" class="flex items-center gap-2 px-3 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-200 text-xs font-semibold border border-slate-700 transition">
          <i data-lucide="download" class="w-4 h-4 text-emerald-400"></i>
          <span>Export CSV</span>
        </button>
        <button id="add-student-btn" class="flex items-center gap-2 px-3.5 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-semibold shadow-lg shadow-emerald-950 transition">
          <i data-lucide="user-plus" class="w-4 h-4"></i>
          <span>Add Sadhaka</span>
        </button>
      </div>
    </div>

    <!-- Filter Toolbar -->
    <div class="orbyn-card p-4 flex flex-col md:flex-row items-center justify-between gap-3">
      <!-- Search Input -->
      <div class="relative w-full md:w-80">
        <i data-lucide="search" class="w-4 h-4 text-slate-400 absolute left-3 top-3"></i>
        <input type="text" id="students-search-input" value="${state.studentSearch}" placeholder="Search by name, email, phone, city..."
          class="w-full bg-[#151E2E] border border-slate-700 rounded-xl pl-9 pr-3 py-2 text-xs text-white placeholder:text-slate-500 focus:outline-none focus:border-emerald-500">
      </div>

      <!-- Filters -->
      <div class="flex items-center gap-2 w-full md:w-auto">
        <!-- Plan Filter -->
        <select id="students-plan-filter" class="bg-[#151E2E] border border-slate-700 rounded-xl text-xs text-slate-200 px-3 py-2 focus:outline-none focus:border-emerald-500">
          <option value="all" ${state.studentPlanFilter === 'all' ? 'selected' : ''}>All Programs</option>
          <option value="1-month" ${state.studentPlanFilter === '1-month' ? 'selected' : ''}>1-Month Immersion</option>
          <option value="3-month" ${state.studentPlanFilter === '3-month' ? 'selected' : ''}>3-Month Transformation</option>
          <option value="6-month" ${state.studentPlanFilter === '6-month' ? 'selected' : ''}>6-Month Mastery VIP</option>
        </select>

        <!-- Status Filter -->
        <select id="students-status-filter" class="bg-[#151E2E] border border-slate-700 rounded-xl text-xs text-slate-200 px-3 py-2 focus:outline-none focus:border-emerald-500">
          <option value="all" ${state.studentStatusFilter === 'all' ? 'selected' : ''}>All Statuses</option>
          <option value="active" ${state.studentStatusFilter === 'active' ? 'selected' : ''}>Active</option>
          <option value="pending" ${state.studentStatusFilter === 'pending' ? 'selected' : ''}>Pending</option>
          <option value="expired" ${state.studentStatusFilter === 'expired' ? 'selected' : ''}>Expired</option>
        </select>
      </div>
    </div>

    <!-- Students Data Table -->
    <div class="orbyn-card overflow-hidden">
      <div class="overflow-x-auto">
        <table class="w-full text-left border-collapse text-xs">
          <thead>
            <tr class="border-b border-slate-800 bg-slate-900/50 text-slate-400 font-medium uppercase tracking-wider">
              <th class="py-3 px-4">Sadhaka</th>
              <th class="py-3 px-4">Contact & WhatsApp</th>
              <th class="py-3 px-4">Program Plan</th>
              <th class="py-3 px-4">Attendance</th>
              <th class="py-3 px-4">Google Meet</th>
              <th class="py-3 px-4">Status</th>
              <th class="py-3 px-4 text-right">Actions</th>
            </tr>
          </thead>
          <tbody class="divide-y divide-slate-800">
            ${filtered.length > 0 ? filtered.map(s => `
              <tr class="hover:bg-slate-800/40 transition">
                <!-- Sadhaka Info -->
                <td class="py-3 px-4">
                  <div class="flex items-center gap-3">
                    <img src="${s.avatar}" alt="${s.name}" class="w-8 h-8 rounded-full object-cover border border-slate-700">
                    <div>
                      <div class="font-semibold text-slate-100 flex items-center gap-1.5">
                        <span>${s.name}</span>
                        ${s.experience === 'Advanced' ? `<span class="px-1.5 py-0.2 rounded text-[9px] bg-purple-500/20 text-purple-300">Adv</span>` : ''}
                      </div>
                      <div class="text-[10px] text-slate-400">${s.city || 'India'} • ${s.age}y</div>
                    </div>
                  </div>
                </td>

                <!-- Contact & WhatsApp Direct -->
                <td class="py-3 px-4">
                  <div class="text-slate-300">${s.email}</div>
                  <a href="https://wa.me/${s.whatsapp.replace(/[^0-9]/g, '')}?text=Namaste%20${encodeURIComponent(s.name)},%20Bhuvan%20Maps%20Wellness%20here%20regarding%20your%205:45%20AM%20Yoga%20Sadhana"
                    target="_blank" class="inline-flex items-center gap-1 text-[10px] text-emerald-400 hover:underline font-mono-code">
                    <i data-lucide="message-circle" class="w-3 h-3"></i>
                    ${s.whatsapp}
                  </a>
                </td>

                <!-- Program Plan -->
                <td class="py-3 px-4">
                  <div class="font-medium text-slate-200">${s.planName}</div>
                  <div class="text-[10px] font-mono-code text-slate-400">₹${s.amount.toLocaleString('en-IN')}</div>
                </td>

                <!-- Attendance -->
                <td class="py-3 px-4">
                  <div class="flex items-center gap-2">
                    <div class="w-16 bg-slate-800 h-1.5 rounded-full overflow-hidden">
                      <div class="bg-emerald-500 h-full rounded-full" style="width: ${s.attendance}%"></div>
                    </div>
                    <span class="font-mono-code text-[11px] text-slate-300">${s.attendance}%</span>
                  </div>
                  <span class="text-[9px] text-slate-500">${s.classesAttended} classes</span>
                </td>

                <!-- Meet Status -->
                <td class="py-3 px-4">
                  <button class="toggle-meet-btn inline-flex items-center gap-1 px-2 py-0.5 rounded-md text-[10px] font-mono-code ${
                    s.meetAdded ? 'bg-emerald-950/60 text-emerald-300 border border-emerald-800/50' : 'bg-slate-800 text-slate-400'
                  }" data-id="${s.id}">
                    <i data-lucide="${s.meetAdded ? 'check' : 'x'}" class="w-3 h-3"></i>
                    ${s.meetAdded ? 'Added' : 'Pending'}
                  </button>
                </td>

                <!-- Status Badge -->
                <td class="py-3 px-4">
                  <span class="inline-flex items-center gap-1.5 px-2 py-0.5 rounded-full text-[10px] font-semibold ${
                    s.status === 'Active' ? 'bg-emerald-500/15 text-emerald-400 border border-emerald-500/30' :
                    s.status === 'Pending' ? 'bg-amber-500/15 text-amber-300 border border-amber-500/30' :
                    'bg-rose-500/15 text-rose-300 border border-rose-500/30'
                  }">
                    ${s.status}
                  </span>
                </td>

                <!-- Actions -->
                <td class="py-3 px-4 text-right">
                  <div class="flex items-center justify-end gap-1.5">
                    <button class="view-student-btn p-1.5 rounded-lg text-slate-400 hover:text-white hover:bg-slate-800" data-id="${s.id}" title="View Details">
                      <i data-lucide="eye" class="w-4 h-4"></i>
                    </button>
                    <button class="edit-student-btn p-1.5 rounded-lg text-slate-400 hover:text-emerald-400 hover:bg-slate-800" data-id="${s.id}" title="Edit Profile">
                      <i data-lucide="edit-3" class="w-4 h-4"></i>
                    </button>
                    <button class="delete-student-btn p-1.5 rounded-lg text-slate-400 hover:text-rose-400 hover:bg-slate-800" data-id="${s.id}" title="Delete">
                      <i data-lucide="trash-2" class="w-4 h-4"></i>
                    </button>
                  </div>
                </td>
              </tr>
            `).join('') : `
              <tr>
                <td colspan="7" class="py-8 text-center text-slate-500 text-xs">
                  No practitioners found matching the criteria.
                </td>
              </tr>
            `}
          </tbody>
        </table>
      </div>
    </div>
  `;

  // Search and Filter Listeners
  const searchInput = document.getElementById('students-search-input');
  if (searchInput) {
    searchInput.addEventListener('input', (e) => {
      state.studentSearch = e.target.value.toLowerCase();
      renderStudentsView(container);
      const input = document.getElementById('students-search-input');
      input.focus();
      input.setSelectionRange(input.value.length, input.value.length);
    });
  }

  document.getElementById('students-plan-filter')?.addEventListener('change', (e) => {
    state.studentPlanFilter = e.target.value;
    renderStudentsView(container);
  });

  document.getElementById('students-status-filter')?.addEventListener('change', (e) => {
    state.studentStatusFilter = e.target.value;
    renderStudentsView(container);
  });

  // Action Buttons
  document.getElementById('add-student-btn')?.addEventListener('click', openStudentFormModal);
  document.getElementById('export-students-csv-btn')?.addEventListener('click', () => {
    downloadCSV(BMWStore.exportStudentsCSV(), 'Bhuvan_Maps_Wellness_Students.csv');
    showToast('Students directory exported to CSV', 'success');
  });

  // Row Action Event Delegation
  container.querySelectorAll('.view-student-btn').forEach(btn => {
    btn.addEventListener('click', () => openStudentDrawer(btn.dataset.id));
  });

  container.querySelectorAll('.edit-student-btn').forEach(btn => {
    btn.addEventListener('click', () => openStudentFormModal(btn.dataset.id));
  });

  container.querySelectorAll('.delete-student-btn').forEach(btn => {
    btn.addEventListener('click', async () => {
      if (confirm('Are you sure you want to remove this practitioner record?')) {
        await AdminAPI.deleteStudent(btn.dataset.id);
        showToast('Practitioner record deleted', 'info');
        renderStudentsView(container);
      }
    });
  });

  container.querySelectorAll('.toggle-meet-btn').forEach(btn => {
    btn.addEventListener('click', async () => {
      const student = allStudents.find(s => s.id === btn.dataset.id);
      if (student) {
        student.meetAdded = !student.meetAdded;
        BMWStore.save();
        await AdminAPI.updateStudent(student.id, { meetAdded: student.meetAdded });
        showToast(`Google Meet access ${student.meetAdded ? 'granted' : 'revoked'} for ${student.name}`, 'info');
        renderStudentsView(container);
      }
    });
  });
}

// Student Details Drawer
function openStudentDrawer(studentId) {
  const student = BMWStore.getStudents().find(s => s.id === studentId);
  if (!student) return;

  const modal = document.getElementById('student-drawer-modal');
  const content = document.getElementById('student-drawer-content');

  content.innerHTML = `
    <div class="flex items-center justify-between pb-4 border-b border-slate-800">
      <div>
        <span class="text-[10px] font-mono-code text-emerald-400 uppercase tracking-widest">Sadhaka Dossier</span>
        <h3 class="text-xl font-bold text-white font-serif-brand">${student.name}</h3>
      </div>
      <button id="close-drawer-btn" class="p-2 rounded-xl text-slate-400 hover:text-white hover:bg-slate-800">
        <i data-lucide="x" class="w-5 h-5"></i>
      </button>
    </div>

    <div class="py-6 space-y-6">
      
      <!-- Top Card -->
      <div class="flex items-center gap-4 p-4 rounded-xl bg-slate-900/60 border border-slate-800">
        <img src="${student.avatar}" class="w-14 h-14 rounded-full object-cover border-2 border-emerald-500">
        <div class="flex-1 min-w-0">
          <h4 class="font-semibold text-white truncate">${student.name}</h4>
          <p class="text-xs text-slate-400">${student.city || 'India'} • ${student.gender}, ${student.age} yrs (${student.weight} kg)</p>
          <div class="mt-2 flex items-center gap-2">
            <span class="px-2 py-0.5 rounded text-[10px] font-semibold bg-emerald-500/15 text-emerald-400 border border-emerald-500/30">
              ${student.status}
            </span>
            <span class="px-2 py-0.5 rounded text-[10px] font-mono-code bg-slate-800 text-slate-300">
              ${student.planName}
            </span>
          </div>
        </div>
      </div>

      <!-- Quick Contact Actions -->
      <div class="grid grid-cols-2 gap-3">
        <a href="https://wa.me/${student.whatsapp.replace(/[^0-9]/g, '')}?text=Namaste%20${encodeURIComponent(student.name)}" target="_blank"
          class="flex items-center justify-center gap-2 py-2.5 px-3 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-semibold shadow transition">
          <i data-lucide="message-circle" class="w-4 h-4"></i>
          <span>Direct WhatsApp</span>
        </a>
        <a href="mailto:${student.email}" class="flex items-center justify-center gap-2 py-2.5 px-3 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-200 text-xs font-semibold border border-slate-700 transition">
          <i data-lucide="mail" class="w-4 h-4"></i>
          <span>Send Email</span>
        </a>
      </div>

      <!-- Yogic Goals & Health Notes -->
      <div class="space-y-2">
        <label class="text-xs font-semibold text-slate-400 uppercase tracking-wider">Health Objective & Goal</label>
        <div class="p-3.5 rounded-xl bg-[#151E2E] border border-slate-800 text-xs text-slate-300 leading-relaxed">
          "${student.goal}"
        </div>
      </div>

      <!-- Subscription Details -->
      <div class="grid grid-cols-2 gap-3 text-xs">
        <div class="p-3 rounded-xl bg-slate-900/40 border border-slate-800">
          <span class="text-slate-400 block text-[10px] uppercase">Enrolled Date</span>
          <span class="font-mono-code text-slate-200 font-semibold">${student.joinDate}</span>
        </div>
        <div class="p-3 rounded-xl bg-slate-900/40 border border-slate-800">
          <span class="text-slate-400 block text-[10px] uppercase">Expiry Date</span>
          <span class="font-mono-code text-emerald-400 font-semibold">${student.expiryDate}</span>
        </div>
        <div class="p-3 rounded-xl bg-slate-900/40 border border-slate-800">
          <span class="text-slate-400 block text-[10px] uppercase">Amount Settled</span>
          <span class="font-mono-code text-slate-200 font-bold">₹${student.amount.toLocaleString('en-IN')}</span>
        </div>
        <div class="p-3 rounded-xl bg-slate-900/40 border border-slate-800">
          <span class="text-slate-400 block text-[10px] uppercase">YouPI-PG UTR</span>
          <span class="font-mono-code text-slate-300">${student.utrNumber}</span>
        </div>
      </div>

      <!-- LMS Portal Profile & Health Metrics -->
      <div class="space-y-2.5">
        <div class="flex items-center justify-between">
          <label class="text-xs font-semibold text-emerald-400 uppercase tracking-wider">LMS Portal Profile & Health Metrics</label>
          <span class="text-[10px] font-mono-code px-2 py-0.5 rounded bg-emerald-500/10 text-emerald-300 border border-emerald-500/20">
            ${student.completedLessons || 0} Lessons Done
          </span>
        </div>
        <div class="grid grid-cols-2 gap-2.5 text-xs">
          <div class="p-2.5 rounded-xl bg-slate-900/50 border border-slate-800">
            <span class="text-slate-500 block text-[10px]">Date of Birth</span>
            <span class="text-slate-200 font-medium">${student.dob || 'Not specified'}</span>
          </div>
          <div class="p-2.5 rounded-xl bg-slate-900/50 border border-slate-800">
            <span class="text-slate-500 block text-[10px]">Height</span>
            <span class="text-slate-200 font-medium">${student.height || 'Not specified'}</span>
          </div>
          <div class="p-2.5 rounded-xl bg-slate-900/50 border border-slate-800">
            <span class="text-slate-500 block text-[10px]">Weight</span>
            <span class="text-slate-200 font-medium">${student.weightDisplay || (student.weight ? student.weight + ' kg' : 'Not specified')}</span>
          </div>
          <div class="p-2.5 rounded-xl bg-slate-900/50 border border-slate-800">
            <span class="text-slate-500 block text-[10px]">Max Heart Rate</span>
            <span class="text-slate-200 font-medium">${student.maxHeartRate || 'Not specified'}</span>
          </div>
        </div>
        ${Array.isArray(student.weightLogs) && student.weightLogs.length > 0 ? `
          <div class="p-3 rounded-xl bg-slate-900/40 border border-slate-800 space-y-1.5">
            <span class="text-[10px] font-semibold text-slate-400 uppercase block">Recent Weight Tracking Logs</span>
            ${student.weightLogs.slice(0, 3).map(w => `
              <div class="flex items-center justify-between text-[11px] text-slate-300 border-t border-slate-800/70 pt-1">
                <span>${w.date || ''} (${w.time || ''})</span>
                <span class="font-mono-code font-semibold text-emerald-400">${w.weight || ''} <span class="text-slate-500">(${w.change || ''})</span></span>
              </div>
            `).join('')}
          </div>
        ` : ''}
        ${student.preferences ? `
          <div class="flex flex-wrap gap-1.5 text-[10px]">
            ${student.preferences.newsletter_subscribed ? '<span class="px-2 py-0.5 rounded bg-emerald-500/15 text-emerald-300 border border-emerald-500/30">Newsletter Subscribed</span>' : ''}
            ${Array.isArray(student.preferences.favorites) && student.preferences.favorites.length > 0 ? `<span class="px-2 py-0.5 rounded bg-rose-500/15 text-rose-300 border border-rose-500/30">${student.preferences.favorites.length} Favorites</span>` : ''}
            ${Array.isArray(student.preferences.workout_history) && student.preferences.workout_history.length > 0 ? `<span class="px-2 py-0.5 rounded bg-sky-500/15 text-sky-300 border border-sky-500/30">${student.preferences.workout_history.length} Workouts Logged</span>` : ''}
          </div>
        ` : ''}
      </div>

      <!-- Notes -->
      <div class="space-y-2">
        <label class="text-xs font-semibold text-slate-400 uppercase tracking-wider">Instructor Clinical Notes</label>
        <p class="text-xs text-slate-300 bg-slate-900/30 p-3 rounded-xl border border-slate-800 italic">
          ${student.notes || 'No instructor notes recorded yet.'}
        </p>
      </div>

    </div>

    <!-- Drawer Footer Actions -->
    <div class="pt-4 border-t border-slate-800 flex items-center justify-between">
      <button id="drawer-invoice-btn" class="text-xs text-emerald-400 hover:underline flex items-center gap-1.5 font-medium">
        <i data-lucide="file-text" class="w-4 h-4"></i>
        <span>Generate Tax Invoice</span>
      </button>
      <button id="drawer-edit-btn" class="px-4 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-white text-xs font-semibold">
        Edit Profile
      </button>
    </div>
  `;

  modal.classList.remove('hidden');
  if (window.lucide) window.lucide.createIcons();

  document.getElementById('close-drawer-btn')?.addEventListener('click', () => modal.classList.add('hidden'));
  modal.addEventListener('click', (e) => {
    if (e.target === modal) modal.classList.add('hidden');
  });

  document.getElementById('drawer-edit-btn')?.addEventListener('click', () => {
    modal.classList.add('hidden');
    openStudentFormModal(student.id);
  });

  document.getElementById('drawer-invoice-btn')?.addEventListener('click', () => {
    modal.classList.add('hidden');
    openInvoiceModal(student);
  });
}

// Student Form Modal (Add & Edit)
function openStudentFormModal(studentId = null) {
  const isEdit = Boolean(studentId);
  const student = isEdit ? BMWStore.getStudents().find(s => s.id === studentId) : null;
  const modal = document.getElementById('student-form-modal');
  const content = document.getElementById('student-form-content');

  content.innerHTML = `
    <div class="flex items-center justify-between pb-4 border-b border-slate-800">
      <h3 class="text-lg font-bold text-white font-serif-brand">${isEdit ? 'Edit Sadhaka Profile' : 'Register New Sadhaka'}</h3>
      <button id="close-student-form-btn" class="p-1.5 rounded-lg text-slate-400 hover:text-white hover:bg-slate-800">
        <i data-lucide="x" class="w-5 h-5"></i>
      </button>
    </div>

    <form id="student-submit-form" class="py-4 space-y-4 text-xs">
      <div class="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <div>
          <label class="block font-semibold text-slate-300 mb-1">Full Name *</label>
          <input type="text" id="sf-name" required value="${student ? student.name : ''}" placeholder="e.g. Priya Nair"
            class="w-full bg-[#151E2E] border border-slate-700 rounded-lg p-2.5 text-white focus:outline-none focus:border-emerald-500">
        </div>
        <div>
          <label class="block font-semibold text-slate-300 mb-1">Email Address *</label>
          <input type="email" id="sf-email" required value="${student ? student.email : ''}" placeholder="priya@example.com"
            class="w-full bg-[#151E2E] border border-slate-700 rounded-lg p-2.5 text-white focus:outline-none focus:border-emerald-500">
        </div>
      </div>

      <div class="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div>
          <label class="block font-semibold text-slate-300 mb-1">WhatsApp (+91...)</label>
          <input type="text" id="sf-whatsapp" required value="${student ? student.whatsapp : '+91'}"
            class="w-full bg-[#151E2E] border border-slate-700 rounded-lg p-2.5 text-white focus:outline-none focus:border-emerald-500 font-mono-code">
        </div>
        <div>
          <label class="block font-semibold text-slate-300 mb-1">Age</label>
          <input type="number" id="sf-age" value="${student ? student.age : '30'}"
            class="w-full bg-[#151E2E] border border-slate-700 rounded-lg p-2.5 text-white focus:outline-none focus:border-emerald-500">
        </div>
        <div>
          <label class="block font-semibold text-slate-300 mb-1">City / Location</label>
          <input type="text" id="sf-city" value="${student ? student.city : 'Bengaluru'}"
            class="w-full bg-[#151E2E] border border-slate-700 rounded-lg p-2.5 text-white focus:outline-none focus:border-emerald-500">
        </div>
      </div>

      <div class="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <div>
          <label class="block font-semibold text-slate-300 mb-1">Program Selection</label>
          <select id="sf-plan" class="w-full bg-[#151E2E] border border-slate-700 rounded-lg p-2.5 text-white focus:outline-none focus:border-emerald-500">
            <option value="1-month" ${student && student.planId === '1-month' ? 'selected' : ''}>1-Month Immersion (₹2,000)</option>
            <option value="3-month" ${student && student.planId === '3-month' ? 'selected' : ''}>3-Month Transformation (₹5,000)</option>
            <option value="6-month" ${student && student.planId === '6-month' ? 'selected' : ''}>6-Month Mastery VIP (₹8,000)</option>
          </select>
        </div>
        <div>
          <label class="block font-semibold text-slate-300 mb-1">Status</label>
          <select id="sf-status" class="w-full bg-[#151E2E] border border-slate-700 rounded-lg p-2.5 text-white focus:outline-none focus:border-emerald-500">
            <option value="Active" ${student && student.status === 'Active' ? 'selected' : ''}>Active</option>
            <option value="Pending" ${student && student.status === 'Pending' ? 'selected' : ''}>Pending Verification</option>
            <option value="Expired" ${student && student.status === 'Expired' ? 'selected' : ''}>Expired</option>
          </select>
        </div>
      </div>

      <div>
        <label class="block font-semibold text-slate-300 mb-1">Primary Health Goal & Reason</label>
        <textarea id="sf-goal" rows="2" class="w-full bg-[#151E2E] border border-slate-700 rounded-lg p-2.5 text-white focus:outline-none focus:border-emerald-500">${student ? student.goal : ''}</textarea>
      </div>

      <div class="pt-4 border-t border-slate-800 flex items-center justify-end gap-3">
        <button type="button" id="cancel-student-form-btn" class="px-4 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-300 font-semibold">
          Cancel
        </button>
        <button type="submit" class="px-5 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white font-semibold shadow-lg shadow-emerald-950">
          ${isEdit ? 'Save Changes' : 'Confirm Registration'}
        </button>
      </div>
    </form>
  `;

  modal.classList.remove('hidden');
  if (window.lucide) window.lucide.createIcons();

  const closeModal = () => modal.classList.add('hidden');
  document.getElementById('close-student-form-btn')?.addEventListener('click', closeModal);
  document.getElementById('cancel-student-form-btn')?.addEventListener('click', closeModal);

  document.getElementById('student-submit-form')?.addEventListener('submit', async (e) => {
    e.preventDefault();
    const planSelect = document.getElementById('sf-plan');
    const planId = planSelect.value;
    const planName = planSelect.options[planSelect.selectedIndex].text.split('(')[0].trim();
    const amounts = { '1-month': 2000, '3-month': 5000, '6-month': 8000 };

    const payload = {
      name: document.getElementById('sf-name').value,
      email: document.getElementById('sf-email').value,
      whatsapp: document.getElementById('sf-whatsapp').value,
      age: parseInt(document.getElementById('sf-age').value) || 28,
      city: document.getElementById('sf-city').value,
      planId,
      planName,
      amount: amounts[planId] || 5000,
      status: document.getElementById('sf-status').value,
      goal: document.getElementById('sf-goal').value
    };

    if (isEdit) {
      await AdminAPI.updateStudent(student.id, payload);
      showToast(`Profile for ${payload.name} updated`, 'success');
    } else {
      await AdminAPI.addStudent(payload);
      showToast(`New sadhaka ${payload.name} enrolled`, 'success');
    }

    closeModal();
    renderStudentsView(document.getElementById('app-view'));
  });
}

// ============================================================================
// MODULE 3: COURSES & PLANS
// ============================================================================
function renderCoursesView(container) {
  const courses = BMWStore.data.courses;

  container.innerHTML = `
    <div class="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-2">
      <div>
        <h2 class="text-2xl font-bold tracking-tight text-white font-serif-brand">Programs & Batch Curriculums</h2>
        <p class="text-xs text-slate-400">Manage Mysore Ashtanga programs, seat quotas, and YouPI pricing structures.</p>
      </div>

      <button id="add-course-btn" class="flex items-center gap-2 px-3.5 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-semibold shadow-lg shadow-emerald-950 transition">
        <i data-lucide="plus-circle" class="w-4 h-4"></i>
        <span>Create New Course</span>
      </button>
    </div>

    <!-- 3 Primary Programs + Workshops Cards -->
    <div class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
      ${courses.map(c => `
        <div class="orbyn-card p-6 flex flex-col justify-between relative overflow-hidden group">
          
          <!-- Top Badge -->
          ${c.isPopular ? `
            <div class="absolute -right-12 top-6 bg-gradient-to-r from-emerald-500 to-teal-400 text-slate-950 text-[10px] font-extrabold uppercase py-1 px-12 rotate-45 shadow">
              Most Popular
            </div>
          ` : c.isBestValue ? `
            <div class="absolute -right-12 top-6 bg-gradient-to-r from-purple-500 to-indigo-500 text-white text-[10px] font-extrabold uppercase py-1 px-12 rotate-45 shadow">
              Best Value
            </div>
          ` : ''}

          <div>
            <div class="flex items-center justify-between mb-3">
              <span class="text-[10px] font-mono-code uppercase px-2 py-0.5 rounded bg-emerald-950/60 text-emerald-300 border border-emerald-800/40">
                ${c.subtitle}
              </span>
              <span class="text-xs text-slate-400">${c.totalClasses} Live Classes</span>
            </div>

            <h3 class="text-lg font-bold text-white font-serif-brand">${c.title}</h3>
            <p class="text-xs text-slate-400 mt-1 line-clamp-2">${c.description}</p>

            <!-- Pricing Pill -->
            <div class="my-5 p-4 rounded-xl bg-[#151E2E] border border-slate-800 flex items-baseline justify-between">
              <div>
                <span class="text-2xl font-extrabold text-white tracking-tight">${c.priceFormatted}</span>
                <span class="text-xs text-slate-400 line-through ml-2">${c.originalPrice}</span>
              </div>
              <span class="text-xs font-mono-code text-emerald-400 font-bold">${c.discount}</span>
            </div>

            <!-- Seat Occupancy -->
            <div class="space-y-1.5 mb-5 text-xs">
              <div class="flex justify-between text-[11px]">
                <span class="text-slate-400">Batch Capacity</span>
                <span class="font-mono-code text-slate-200 font-semibold">${c.enrolled} / ${c.capacity} enrolled</span>
              </div>
              <div class="w-full bg-slate-800 h-2 rounded-full overflow-hidden">
                <div class="bg-emerald-500 h-full rounded-full" style="width: ${(c.enrolled / c.capacity) * 100}%"></div>
              </div>
            </div>

            <!-- Key Features List -->
            <ul class="space-y-2 text-xs text-slate-300 mb-6">
              ${c.features.map(f => `
                <li class="flex items-start gap-2">
                  <i data-lucide="check" class="w-4 h-4 text-emerald-400 shrink-0 mt-0.5"></i>
                  <span>${f}</span>
                </li>
              `).join('')}
            </ul>
          </div>

          <!-- Bottom Action Buttons -->
          <div class="pt-4 border-t border-slate-800 flex items-center justify-between">
            <span class="text-[11px] font-mono-code text-slate-400">${c.timing}</span>
            <button class="edit-course-btn text-xs font-semibold text-emerald-400 hover:text-emerald-300 flex items-center gap-1" data-id="${c.id}">
              <i data-lucide="edit-2" class="w-3.5 h-3.5"></i>
              <span>Edit Plan</span>
            </button>
          </div>

        </div>
      `).join('')}
    </div>
  `;

  document.getElementById('add-course-btn')?.addEventListener('click', openCourseFormModal);

  container.querySelectorAll('.edit-course-btn').forEach(btn => {
    btn.addEventListener('click', () => openCourseFormModal(btn.dataset.id));
  });
}

function openCourseFormModal(courseId = null) {
  const isEdit = Boolean(courseId);
  const course = isEdit ? BMWStore.data.courses.find(c => c.id === courseId) : null;
  const modal = document.getElementById('course-form-modal');
  const content = document.getElementById('course-form-content');

  content.innerHTML = `
    <div class="flex items-center justify-between pb-4 border-b border-slate-800">
      <h3 class="text-lg font-bold text-white font-serif-brand">${isEdit ? 'Edit Program Details' : 'Create New Program'}</h3>
      <button id="close-course-modal-btn" class="p-1.5 rounded-lg text-slate-400 hover:text-white hover:bg-slate-800">
        <i data-lucide="x" class="w-5 h-5"></i>
      </button>
    </div>

    <form id="course-submit-form" class="py-4 space-y-4 text-xs">
      <div>
        <label class="block font-semibold text-slate-300 mb-1">Program Title *</label>
        <input type="text" id="cf-title" required value="${course ? course.title : ''}" placeholder="e.g. 3-Month Transformation"
          class="w-full bg-[#151E2E] border border-slate-700 rounded-lg p-2.5 text-white focus:outline-none focus:border-emerald-500">
      </div>

      <div class="grid grid-cols-2 gap-4">
        <div>
          <label class="block font-semibold text-slate-300 mb-1">Price (₹ INR) *</label>
          <input type="number" id="cf-price" required value="${course ? course.price : '5000'}"
            class="w-full bg-[#151E2E] border border-slate-700 rounded-lg p-2.5 text-white focus:outline-none focus:border-emerald-500 font-mono-code">
        </div>
        <div>
          <label class="block font-semibold text-slate-300 mb-1">Duration & Classes Count</label>
          <input type="text" id="cf-classes" value="${course ? course.totalClasses : '60'}" placeholder="e.g. 60 Classes"
            class="w-full bg-[#151E2E] border border-slate-700 rounded-lg p-2.5 text-white focus:outline-none focus:border-emerald-500">
        </div>
      </div>

      <div class="grid grid-cols-2 gap-4">
        <div>
          <label class="block font-semibold text-slate-300 mb-1">Batch Timing</label>
          <input type="text" id="cf-timing" value="${course ? course.timing : '5:45 AM - 6:45 AM IST (Mon - Fri)'}"
            class="w-full bg-[#151E2E] border border-slate-700 rounded-lg p-2.5 text-white focus:outline-none focus:border-emerald-500">
        </div>
        <div>
          <label class="block font-semibold text-slate-300 mb-1">Max Capacity (Seats)</label>
          <input type="number" id="cf-capacity" value="${course ? course.capacity : '50'}"
            class="w-full bg-[#151E2E] border border-slate-700 rounded-lg p-2.5 text-white focus:outline-none focus:border-emerald-500">
        </div>
      </div>

      <div>
        <label class="block font-semibold text-slate-300 mb-1">Short Description</label>
        <textarea id="cf-desc" rows="3" class="w-full bg-[#151E2E] border border-slate-700 rounded-lg p-2.5 text-white focus:outline-none focus:border-emerald-500">${course ? course.description : ''}</textarea>
      </div>

      <div class="pt-4 border-t border-slate-800 flex items-center justify-end gap-3">
        <button type="button" id="cancel-course-modal-btn" class="px-4 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-300 font-semibold">
          Cancel
        </button>
        <button type="submit" class="px-5 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white font-semibold shadow-lg shadow-emerald-950">
          Save Program
        </button>
      </div>
    </form>
  `;

  modal.classList.remove('hidden');
  if (window.lucide) window.lucide.createIcons();

  const closeModal = () => modal.classList.add('hidden');
  document.getElementById('close-course-modal-btn')?.addEventListener('click', closeModal);
  document.getElementById('cancel-course-modal-btn')?.addEventListener('click', closeModal);

  document.getElementById('course-submit-form')?.addEventListener('submit', async (e) => {
    e.preventDefault();
    const price = parseInt(document.getElementById('cf-price').value) || 5000;
    const payload = {
      title: document.getElementById('cf-title').value,
      price,
      priceFormatted: `₹${price.toLocaleString('en-IN')}`,
      totalClasses: parseInt(document.getElementById('cf-classes').value) || 60,
      timing: document.getElementById('cf-timing').value,
      capacity: parseInt(document.getElementById('cf-capacity').value) || 50,
      description: document.getElementById('cf-desc').value
    };

    if (isEdit) {
      await AdminAPI.updateCourse(course.id, payload);
      showToast(`Program "${payload.title}" updated`, 'success');
    } else {
      BMWStore.addCourse({
        ...payload,
        subtitle: 'Special Cohort',
        features: ['Interactive Google Meet sessions', 'Direct instructor alignment review']
      });
      showToast(`New program "${payload.title}" added`, 'success');
    }

    closeModal();
    renderCoursesView(document.getElementById('app-view'));
  });
}

// ============================================================================
// MODULE 4: LMS / VIDEO VAULT
// ============================================================================
function renderVideosView(container) {
  const allVideos = BMWStore.data.videos;
  const filtered = state.videoCategoryFilter === 'all' 
    ? allVideos 
    : allVideos.filter(v => v.category === state.videoCategoryFilter);

  container.innerHTML = `
    <div class="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-2">
      <div>
        <h2 class="text-2xl font-bold tracking-tight text-white font-serif-brand">LMS Video Vault</h2>
        <p class="text-xs text-slate-400">Class recordings, pranayama masterclasses, and Yoga Nidra guided sessions.</p>
      </div>

      <div class="flex items-center gap-2">
        <!-- View Toggle (Grid / Table) -->
        <div class="flex items-center rounded-xl bg-slate-800 p-1 border border-slate-700">
          <button id="video-view-grid-btn" class="p-1.5 rounded-lg text-xs ${state.videoViewMode === 'grid' ? 'bg-emerald-600 text-white' : 'text-slate-400 hover:text-white'}">
            <i data-lucide="grid" class="w-4 h-4"></i>
          </button>
          <button id="video-view-table-btn" class="p-1.5 rounded-lg text-xs ${state.videoViewMode === 'table' ? 'bg-emerald-600 text-white' : 'text-slate-400 hover:text-white'}">
            <i data-lucide="list" class="w-4 h-4"></i>
          </button>
        </div>

        <button id="manage-curriculum-btn" class="flex items-center gap-2 px-3.5 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-200 text-xs font-semibold border border-slate-700 transition">
          <i data-lucide="book-open" class="w-4 h-4"></i>
          <span>Manage Curriculum</span>
        </button>
        <button id="add-video-btn" class="flex items-center gap-2 px-3.5 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-semibold shadow-lg shadow-emerald-950 transition">
          <i data-lucide="upload" class="w-4 h-4"></i>
          <span>Add Video</span>
        </button>
      </div>
    </div>

    <div class="rounded-xl border border-amber-500/30 bg-amber-500/10 px-4 py-3 text-[11px] text-amber-200">
      Lesson videos are uploaded and attached to modules in
      <button data-action="open-curriculum" class="font-semibold underline underline-offset-2">LMS Curriculum</button>.
      This vault shows the public catalogue only.
    </div>

    <!-- Category Filters -->
    <div class="flex flex-wrap items-center gap-2">
      ${[
        { id: 'all', label: 'All Recordings' },
        { id: 'daily', label: 'Daily Sadhana' },
        { id: 'hatha', label: 'Hatha Alignment' },
        { id: 'pranayama', label: 'Vital Breath' },
        { id: 'nidra', label: 'Yoga Nidra' },
        { id: 'lifestyle', label: 'Yogic Dinacharya' }
      ].map(tab => `
        <button class="video-filter-tab px-3 py-1.5 rounded-xl text-xs font-medium transition ${
          state.videoCategoryFilter === tab.id 
            ? 'bg-emerald-500/15 text-emerald-400 border border-emerald-500/30' 
            : 'bg-slate-800/60 text-slate-400 hover:text-white hover:bg-slate-800'
        }" data-cat="${tab.id}">
          ${tab.label}
        </button>
      `).join('')}
    </div>

    <!-- Content: Grid or Table -->
    ${state.videoViewMode === 'grid' ? `
      <div class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
        ${filtered.map(v => `
          <div class="orbyn-card overflow-hidden group">
            
            <!-- Thumbnail with Duration Overlay -->
            <div class="relative h-44 overflow-hidden bg-slate-900">
              <img src="${v.thumbnail}" alt="${v.title}" class="w-full h-full object-cover group-hover:scale-105 transition duration-300">
              <span class="absolute bottom-2.5 right-2.5 px-2 py-0.5 rounded-md bg-slate-950/80 backdrop-blur-md text-white text-[10px] font-mono-code font-semibold">
                ${v.duration}
              </span>
              <span class="absolute top-2.5 left-2.5 px-2 py-0.5 rounded-md bg-emerald-950/80 backdrop-blur-md text-emerald-300 text-[10px] font-semibold">
                ${v.categoryLabel}
              </span>
              
              <!-- Play overlay trigger -->
              <button class="play-video-btn absolute inset-0 flex items-center justify-center bg-black/40 opacity-0 group-hover:opacity-100 transition duration-200" data-id="${v.id}">
                <div class="w-12 h-12 rounded-full bg-emerald-500/90 text-white flex items-center justify-center shadow-lg">
                  <i data-lucide="play" class="w-6 h-6 fill-current translate-x-0.5"></i>
                </div>
              </button>
            </div>

            <!-- Meta Content -->
            <div class="p-4 space-y-2">
              <div class="flex items-center justify-between text-[11px] text-slate-400">
                <span>Tier: <strong class="text-slate-200">${v.tierLabel}</strong></span>
                <span class="font-mono-code">${v.views} views</span>
              </div>
              <h4 class="font-bold text-white text-sm line-clamp-1 group-hover:text-emerald-300 transition">${v.title}</h4>
              <p class="text-xs text-slate-400 line-clamp-2">${v.description}</p>
            </div>

            <!-- Footer Actions -->
            <div class="px-4 py-3 bg-slate-900/40 border-t border-slate-800 flex items-center justify-between text-xs">
              <span class="text-[10px] text-slate-500 font-mono-code">${v.batchName}</span>
              <div class="flex items-center gap-2">
                <button class="play-video-btn text-emerald-400 hover:text-emerald-300 font-medium" data-id="${v.id}">Preview</button>
                <button class="delete-video-btn text-slate-500 hover:text-rose-400" data-id="${v.id}">
                  <i data-lucide="trash-2" class="w-3.5 h-3.5"></i>
                </button>
              </div>
            </div>

          </div>
        `).join('')}
      </div>
    ` : `
      <div class="orbyn-card overflow-hidden">
        <table class="w-full text-left border-collapse text-xs">
          <thead>
            <tr class="border-b border-slate-800 bg-slate-900/50 text-slate-400 font-medium uppercase tracking-wider">
              <th class="py-3 px-4">Video Lesson</th>
              <th class="py-3 px-4">Category</th>
              <th class="py-3 px-4">Duration</th>
              <th class="py-3 px-4">Access Tier</th>
              <th class="py-3 px-4">Views</th>
              <th class="py-3 px-4 text-right">Actions</th>
            </tr>
          </thead>
          <tbody class="divide-y divide-slate-800">
            ${filtered.map(v => `
              <tr class="hover:bg-slate-800/40 transition">
                <td class="py-3 px-4 flex items-center gap-3">
                  <img src="${v.thumbnail}" class="w-12 h-8 rounded object-cover">
                  <div>
                    <span class="font-semibold text-slate-200">${v.title}</span>
                    <p class="text-[10px] text-slate-400">${v.batchName}</p>
                  </div>
                </td>
                <td class="py-3 px-4 text-slate-300">${v.categoryLabel}</td>
                <td class="py-3 px-4 font-mono-code">${v.duration}</td>
                <td class="py-3 px-4"><span class="px-2 py-0.5 rounded bg-slate-800 text-slate-300 text-[10px]">${v.tierLabel}</span></td>
                <td class="py-3 px-4 font-mono-code text-slate-400">${v.views}</td>
                <td class="py-3 px-4 text-right">
                  <button class="play-video-btn px-2.5 py-1 rounded bg-slate-800 hover:bg-emerald-600 text-slate-200 hover:text-white mr-2" data-id="${v.id}">Watch</button>
                  <button class="delete-video-btn text-slate-500 hover:text-rose-400" data-id="${v.id}"><i data-lucide="trash-2" class="w-4 h-4 inline"></i></button>
                </td>
              </tr>
            `).join('')}
          </tbody>
        </table>
      </div>
    `}
  `;

  // Listeners
  document.getElementById('video-view-grid-btn')?.addEventListener('click', () => {
    state.videoViewMode = 'grid';
    renderVideosView(container);
  });

  document.getElementById('video-view-table-btn')?.addEventListener('click', () => {
    state.videoViewMode = 'table';
    renderVideosView(container);
  });

  container.querySelectorAll('.video-filter-tab').forEach(btn => {
    btn.addEventListener('click', () => {
      state.videoCategoryFilter = btn.dataset.cat;
      renderVideosView(container);
    });
  });

  document.getElementById('add-video-btn')?.addEventListener('click', openAddVideoModal);

  document.getElementById('manage-curriculum-btn')?.addEventListener('click', () => {
    window.location.hash = '#/curriculum';
  });
  container.querySelectorAll('[data-action="open-curriculum"]').forEach(btn => {
    btn.addEventListener('click', () => { window.location.hash = '#/curriculum'; });
  });

  container.querySelectorAll('.play-video-btn').forEach(btn => {
    btn.addEventListener('click', () => openVideoPlayerModal(btn.dataset.id));
  });

  container.querySelectorAll('.delete-video-btn').forEach(btn => {
    btn.addEventListener('click', () => {
      if (confirm('Delete this video recording from LMS vault?')) {
        BMWStore.deleteVideo(btn.dataset.id);
        showToast('Video removed from LMS vault', 'info');
        renderVideosView(container);
      }
    });
  });
}

function openVideoPlayerModal(videoId) {
  const video = BMWStore.data.videos.find(v => v.id === videoId);
  if (!video) return;

  const modal = document.getElementById('video-modal');
  const content = document.getElementById('video-modal-content');

  content.innerHTML = `
    <div class="flex items-center justify-between pb-3 border-b border-slate-800">
      <div>
        <span class="text-[10px] font-mono-code text-emerald-400 uppercase tracking-widest">${video.categoryLabel}</span>
        <h3 class="text-base font-bold text-white">${video.title}</h3>
      </div>
      <button id="close-video-modal-btn" class="p-1.5 rounded-lg text-slate-400 hover:text-white hover:bg-slate-800">
        <i data-lucide="x" class="w-5 h-5"></i>
      </button>
    </div>

    <div class="py-4 space-y-4">
      <div class="relative aspect-video w-full rounded-xl overflow-hidden bg-black shadow-2xl border border-slate-800">
        <iframe src="${video.videoUrl}" class="w-full h-full" frameborder="0" allowfullscreen allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"></iframe>
      </div>

      <div class="p-4 rounded-xl bg-slate-900/60 border border-slate-800 space-y-2">
        <div class="flex items-center justify-between text-xs">
          <span class="text-slate-400">Duration: <strong class="text-slate-200 font-mono-code">${video.duration}</strong></span>
          <span class="text-slate-400">Level: <strong class="text-slate-200">${video.level}</strong></span>
          <span class="text-slate-400">Access: <strong class="text-emerald-400 font-mono-code">${video.tierLabel}</strong></span>
        </div>
        <p class="text-xs text-slate-300 leading-relaxed">${video.description}</p>
        
        <!-- AI Summary -->
        <div class="mt-3 pt-3 border-t border-slate-800 text-xs">
          <span class="text-[10px] font-mono-code text-teal-400 uppercase font-bold flex items-center gap-1">
            <i data-lucide="sparkles" class="w-3 h-3"></i>
            AI Clinical Breakdown
          </span>
          <p class="text-slate-400 mt-1 italic">${video.aiSummary}</p>
        </div>
      </div>
    </div>
  `;

  modal.classList.remove('hidden');
  if (window.lucide) window.lucide.createIcons();

  document.getElementById('close-video-modal-btn')?.addEventListener('click', () => {
    content.innerHTML = '';
    modal.classList.add('hidden');
  });
}

function openAddVideoModal() {
  const modal = document.getElementById('video-modal');
  const content = document.getElementById('video-modal-content');

  content.innerHTML = `
    <div class="flex items-center justify-between pb-4 border-b border-slate-800">
      <h3 class="text-lg font-bold text-white font-serif-brand">Upload / Embed Masterclass Video</h3>
      <button id="close-add-video-btn" class="p-1.5 rounded-lg text-slate-400 hover:text-white hover:bg-slate-800">
        <i data-lucide="x" class="w-5 h-5"></i>
      </button>
    </div>

    <form id="add-video-form" class="py-4 space-y-4 text-xs">
      <div>
        <label class="block font-semibold text-slate-300 mb-1">Class Recording Title *</label>
        <input type="text" id="vf-title" required placeholder="e.g. Asana Alignment & Spine Decompression"
          class="w-full bg-[#151E2E] border border-slate-700 rounded-lg p-2.5 text-white focus:outline-none focus:border-emerald-500">
      </div>

      <div class="grid grid-cols-2 gap-4">
        <div>
          <label class="block font-semibold text-slate-300 mb-1">Category</label>
          <select id="vf-category" class="w-full bg-[#151E2E] border border-slate-700 rounded-lg p-2.5 text-white focus:outline-none focus:border-emerald-500">
            <option value="daily">Daily Sadhana</option>
            <option value="hatha">Hatha Alignment</option>
            <option value="pranayama">Vital Breathwork</option>
            <option value="nidra">Yoga Nidra</option>
            <option value="lifestyle">Yogic Lifestyle</option>
          </select>
        </div>
        <div>
          <label class="block font-semibold text-slate-300 mb-1">Duration</label>
          <input type="text" id="vf-duration" value="45 mins"
            class="w-full bg-[#151E2E] border border-slate-700 rounded-lg p-2.5 text-white focus:outline-none focus:border-emerald-500">
        </div>
      </div>

      <div class="grid grid-cols-2 gap-4">
        <div>
          <label class="block font-semibold text-slate-300 mb-1">Access Tier</label>
          <select id="vf-tier" class="w-full bg-[#151E2E] border border-slate-700 rounded-lg p-2.5 text-white focus:outline-none focus:border-emerald-500">
            <option value="all">All Enrolled Students</option>
            <option value="3-month+">3-Month & 6-Month Only</option>
            <option value="6-month">6-Month VIP Sadhana Only</option>
          </select>
        </div>
        <div>
          <label class="block font-semibold text-slate-300 mb-1">YouTube / Embed Video URL *</label>
          <input type="url" id="vf-url" required value="https://www.youtube.com/embed/v7AYKMP6rOE"
            class="w-full bg-[#151E2E] border border-slate-700 rounded-lg p-2.5 text-white focus:outline-none focus:border-emerald-500 font-mono-code">
        </div>
      </div>

      <div>
        <label class="block font-semibold text-slate-300 mb-1">Lesson Description & Technique Points</label>
        <textarea id="vf-desc" rows="3" class="w-full bg-[#151E2E] border border-slate-700 rounded-lg p-2.5 text-white focus:outline-none focus:border-emerald-500"></textarea>
      </div>

      <div class="pt-4 border-t border-slate-800 flex items-center justify-end gap-3">
        <button type="button" id="cancel-add-video-btn" class="px-4 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-300 font-semibold">
          Cancel
        </button>
        <button type="submit" class="px-5 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white font-semibold shadow-lg shadow-emerald-950">
          Publish to Vault
        </button>
      </div>
    </form>
  `;

  modal.classList.remove('hidden');
  if (window.lucide) window.lucide.createIcons();

  const closeModal = () => modal.classList.add('hidden');
  document.getElementById('close-add-video-btn')?.addEventListener('click', closeModal);
  document.getElementById('cancel-add-video-btn')?.addEventListener('click', closeModal);

  document.getElementById('add-video-form')?.addEventListener('submit', (e) => {
    e.preventDefault();
    const catSelect = document.getElementById('vf-category');
    const tierSelect = document.getElementById('vf-tier');

    BMWStore.addVideo({
      title: document.getElementById('vf-title').value,
      category: catSelect.value,
      categoryLabel: catSelect.options[catSelect.selectedIndex].text,
      duration: document.getElementById('vf-duration').value,
      tier: tierSelect.value,
      tierLabel: tierSelect.options[tierSelect.selectedIndex].text,
      videoUrl: document.getElementById('vf-url').value,
      description: document.getElementById('vf-desc').value,
      level: 'All Levels',
      batchName: 'August 2026 Batch',
      thumbnail: 'https://images.unsplash.com/photo-1544367567-0f2fcb009e0b?auto=format&fit=crop&w=800&q=80',
      aiSummary: 'Auto-indexed for breath synchronization and postural alignment.'
    });

    showToast('Video added to LMS vault successfully', 'success');
    closeModal();
    renderVideosView(document.getElementById('app-view'));
  });
}

// ============================================================================
// MODULE 5: PAYMENTS (YouPI-PG LEDGER)
// ============================================================================
function renderPaymentsView(container) {
  const payments = BMWStore.data.payments;
  const filtered = state.paymentFilter === 'all'
    ? payments
    : payments.filter(p => p.status.toLowerCase() === state.paymentFilter.toLowerCase());

  container.innerHTML = `
    <!-- Top Gateway Status Banner -->
    <div class="orbyn-card p-4 bg-gradient-to-r from-emerald-950/40 via-[#111827] to-[#111827] border-emerald-500/20 flex flex-col sm:flex-row items-center justify-between gap-4">
      <div class="flex items-center gap-3">
        <div class="w-10 h-10 rounded-xl bg-emerald-500/15 border border-emerald-500/30 flex items-center justify-center text-emerald-400">
          <i data-lucide="qr-code" class="w-5 h-5"></i>
        </div>
        <div>
          <div class="flex items-center gap-2">
            <h3 class="text-sm font-bold text-white">YouPI-PG Gateway Status</h3>
            <span class="inline-flex items-center gap-1 text-[10px] font-mono-code text-emerald-400 bg-emerald-500/10 px-2 py-0.5 rounded-full border border-emerald-500/30">
              <span class="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse"></span>
              0% Fee Peer-to-Peer Online
            </span>
          </div>
          <p class="text-xs text-slate-400 font-mono-code">VPA: bhuvanhl2000-2@okhdfcbank | Canara Bank A/C: 17162010035300</p>
        </div>
      </div>

      <div class="flex items-center gap-2">
        <button id="export-payments-csv-btn" class="flex items-center gap-2 px-3 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-200 text-xs font-semibold border border-slate-700 transition">
          <i data-lucide="download" class="w-4 h-4 text-emerald-400"></i>
          <span>Export Ledger</span>
        </button>
      </div>
    </div>

    <!-- Filter Pills -->
    <div class="flex items-center justify-between">
      <div class="flex items-center gap-2">
        <button class="payment-filter-tab px-3 py-1.5 rounded-xl text-xs font-medium transition ${state.paymentFilter === 'all' ? 'bg-emerald-500/15 text-emerald-400 border border-emerald-500/30' : 'bg-slate-800/60 text-slate-400'}" data-filter="all">
          All Transactions (${payments.length})
        </button>
        <button class="payment-filter-tab px-3 py-1.5 rounded-xl text-xs font-medium transition ${state.paymentFilter === 'pending' ? 'bg-amber-500/15 text-amber-300 border border-amber-500/30' : 'bg-slate-800/60 text-slate-400'}" data-filter="pending">
          Pending Verification (${payments.filter(p => p.status === 'Pending').length})
        </button>
        <button class="payment-filter-tab px-3 py-1.5 rounded-xl text-xs font-medium transition ${state.paymentFilter === 'verified' ? 'bg-emerald-500/15 text-emerald-400 border border-emerald-500/30' : 'bg-slate-800/60 text-slate-400'}" data-filter="verified">
          Settled (${payments.filter(p => p.status === 'Verified').length})
        </button>
      </div>
    </div>

    <!-- Ledger Table -->
    <div class="orbyn-card overflow-hidden">
      <div class="overflow-x-auto">
        <table class="w-full text-left border-collapse text-xs">
          <thead>
            <tr class="border-b border-slate-800 bg-slate-900/50 text-slate-400 font-medium uppercase tracking-wider">
              <th class="py-3 px-4">Transaction / Order</th>
              <th class="py-3 px-4">Practitioner</th>
              <th class="py-3 px-4">Amount & Plan</th>
              <th class="py-3 px-4">Method & VPA</th>
              <th class="py-3 px-4">AI Verification</th>
              <th class="py-3 px-4">Status</th>
              <th class="py-3 px-4 text-right">Action</th>
            </tr>
          </thead>
          <tbody class="divide-y divide-slate-800">
            ${filtered.map(p => `
              <tr class="hover:bg-slate-800/40 transition">
                <td class="py-3 px-4">
                  <div class="font-mono-code font-bold text-slate-200">${p.utrNumber}</div>
                  <div class="text-[10px] text-slate-500 font-mono-code">${p.orderId} • ${p.date}</div>
                </td>
                <td class="py-3 px-4">
                  <div class="font-semibold text-white">${p.studentName}</div>
                  <div class="text-[10px] text-slate-400">${p.studentEmail}</div>
                </td>
                <td class="py-3 px-4">
                  <div class="font-mono-code font-bold text-emerald-400">₹${p.amount.toLocaleString('en-IN')}</div>
                  <div class="text-[10px] text-slate-400">${p.planName}</div>
                </td>
                <td class="py-3 px-4">
                  <span class="text-slate-300">${p.method}</span>
                  <div class="text-[10px] text-slate-500 font-mono-code">${p.payeeVpa}</div>
                </td>
                <td class="py-3 px-4">
                  <div class="flex items-center gap-1.5">
                    <span class="w-2 h-2 rounded-full ${p.aiConfidence >= 90 ? 'bg-emerald-400' : 'bg-amber-400'}"></span>
                    <span class="font-mono-code font-semibold text-slate-200">${p.aiConfidence || 95}% Match</span>
                  </div>
                  <span class="text-[9px] text-slate-500">${p.aiEngine || 'Gemini Vision AI'}</span>
                </td>
                <td class="py-3 px-4">
                  <span class="inline-flex items-center gap-1.5 px-2 py-0.5 rounded-full text-[10px] font-semibold ${
                    p.status === 'Verified' ? 'bg-emerald-500/15 text-emerald-400 border border-emerald-500/30' :
                    'bg-amber-500/15 text-amber-300 border border-amber-500/30'
                  }">
                    ${p.status}
                  </span>
                </td>
                <td class="py-3 px-4 text-right">
                  <div class="flex items-center justify-end gap-1.5">
                    <button class="view-proof-btn p-1.5 rounded-lg text-slate-400 hover:text-white hover:bg-slate-800" data-id="${p.id}" title="View Receipt Proof">
                      <i data-lucide="file-check" class="w-4 h-4"></i>
                    </button>
                    ${p.status === 'Pending' ? `
                      <button class="verify-payment-btn px-2.5 py-1 rounded-lg bg-emerald-600 hover:bg-emerald-500 text-white text-[11px] font-semibold transition" data-id="${p.id}">
                        Approve
                      </button>
                    ` : ''}
                  </div>
                </td>
              </tr>
            `).join('')}
          </tbody>
        </table>
      </div>
    </div>
  `;

  // Listeners
  container.querySelectorAll('.payment-filter-tab').forEach(btn => {
    btn.addEventListener('click', () => {
      state.paymentFilter = btn.dataset.filter;
      renderPaymentsView(container);
    });
  });

  document.getElementById('export-payments-csv-btn')?.addEventListener('click', () => {
    downloadCSV(BMWStore.exportPaymentsCSV(), 'YouPI_PG_Transactions_Ledger.csv');
    showToast('Payment ledger exported to CSV', 'success');
  });

  container.querySelectorAll('.verify-payment-btn').forEach(btn => {
    btn.addEventListener('click', async () => {
      await AdminAPI.verifyPayment(btn.dataset.id);
      showToast(`Payment ${btn.dataset.id} verified and student activated!`, 'success');
      renderPaymentsView(container);
    });
  });

  container.querySelectorAll('.view-proof-btn').forEach(btn => {
    btn.addEventListener('click', () => openProofModal(btn.dataset.id));
  });
}

function openProofModal(txnId) {
  const p = BMWStore.data.payments.find(x => x.id === txnId);
  if (!p) return;

  const modal = document.getElementById('payment-verify-modal');
  const content = document.getElementById('payment-verify-content');

  content.innerHTML = `
    <div class="flex items-center justify-between pb-3 border-b border-slate-800">
      <div>
        <span class="text-[10px] font-mono-code text-emerald-400 uppercase tracking-widest">YouPI-PG Proof Verification</span>
        <h3 class="text-base font-bold text-white font-serif-brand">Transaction Ref: ${p.utrNumber}</h3>
      </div>
      <button id="close-proof-modal-btn" class="p-1.5 rounded-lg text-slate-400 hover:text-white hover:bg-slate-800">
        <i data-lucide="x" class="w-5 h-5"></i>
      </button>
    </div>

    <div class="py-4 space-y-4 text-xs">
      <!-- Receipt Proof Mock Visual -->
      <div class="relative rounded-xl overflow-hidden bg-slate-900 border border-slate-800 p-4">
        <div class="flex items-center justify-between border-b border-slate-800 pb-3 mb-3">
          <div class="flex items-center gap-2">
            <div class="w-7 h-7 rounded-full bg-emerald-500/20 text-emerald-400 flex items-center justify-center font-bold">✓</div>
            <div>
              <p class="font-bold text-slate-100">UPI Payment Successful</p>
              <p class="text-[10px] text-slate-400 font-mono-code">${p.date}</p>
            </div>
          </div>
          <span class="text-lg font-mono-code font-extrabold text-emerald-400">₹${p.amount.toLocaleString('en-IN')}</span>
        </div>

        <div class="space-y-1.5 text-[11px] font-mono-code">
          <div class="flex justify-between text-slate-400">
            <span>To VPA:</span>
            <span class="text-slate-200">${p.payeeVpa}</span>
          </div>
          <div class="flex justify-between text-slate-400">
            <span>Bank Ref / UTR:</span>
            <span class="text-emerald-400 font-bold">${p.utrNumber}</span>
          </div>
          <div class="flex justify-between text-slate-400">
            <span>From Practitioner:</span>
            <span class="text-slate-200">${p.studentName} (${p.studentPhone})</span>
          </div>
        </div>
      </div>

      <!-- AI Inspection Score -->
      <div class="p-3.5 rounded-xl bg-slate-900/60 border border-slate-800 flex items-center justify-between">
        <div class="flex items-center gap-3">
          <i data-lucide="shield-check" class="w-5 h-5 text-emerald-400"></i>
          <div>
            <p class="font-semibold text-slate-100">AI OCR Confidence: ${p.aiConfidence}%</p>
            <p class="text-[10px] text-slate-400">Verified against Canara Bank statement ledger.</p>
          </div>
        </div>
        <span class="px-2 py-0.5 rounded text-[10px] font-mono-code bg-emerald-500/15 text-emerald-400 border border-emerald-500/30">MATCHED</span>
      </div>

      <div class="pt-3 border-t border-slate-800 flex items-center justify-end gap-3">
        <button id="dismiss-proof-btn" class="px-4 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-300 font-semibold">
          Close
        </button>
        ${p.status === 'Pending' ? `
          <button id="approve-proof-btn" class="px-5 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white font-semibold shadow-lg shadow-emerald-950">
            Verify & Activate
          </button>
        ` : ''}
      </div>
    </div>
  `;

  modal.classList.remove('hidden');
  if (window.lucide) window.lucide.createIcons();

  const closeModal = () => modal.classList.add('hidden');
  document.getElementById('close-proof-modal-btn')?.addEventListener('click', closeModal);
  document.getElementById('dismiss-proof-btn')?.addEventListener('click', closeModal);

  document.getElementById('approve-proof-btn')?.addEventListener('click', async () => {
    await AdminAPI.verifyPayment(p.id);
    showToast(`Payment for ${p.studentName} verified!`, 'success');
    closeModal();
    renderPaymentsView(document.getElementById('app-view'));
  });
}

// ============================================================================
// MODULE 6: INVOICES & GST
// ============================================================================
function renderInvoicesView(container) {
  const invoices = BMWStore.data.invoices;

  container.innerHTML = `
    <div class="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-2">
      <div>
        <h2 class="text-2xl font-bold tracking-tight text-white font-serif-brand">Invoices & Tax Records</h2>
        <p class="text-xs text-slate-400">SAC Code 9992 Yoga Training Tax Invoices with official Bhuvan Maps Wellness stamp.</p>
      </div>

      <button id="create-invoice-btn" class="flex items-center gap-2 px-3.5 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-semibold shadow-lg shadow-emerald-950 transition">
        <i data-lucide="plus-circle" class="w-4 h-4"></i>
        <span>Generate Invoice</span>
      </button>
    </div>

    <!-- Invoices Table -->
    <div class="orbyn-card overflow-hidden">
      <div class="overflow-x-auto">
        <table class="w-full text-left border-collapse text-xs">
          <thead>
            <tr class="border-b border-slate-800 bg-slate-900/50 text-slate-400 font-medium uppercase tracking-wider">
              <th class="py-3 px-4">Invoice No</th>
              <th class="py-3 px-4">Sadhaka</th>
              <th class="py-3 px-4">Program / SAC</th>
              <th class="py-3 px-4">Total Amount</th>
              <th class="py-3 px-4">Issue Date</th>
              <th class="py-3 px-4">Status</th>
              <th class="py-3 px-4 text-right">Actions</th>
            </tr>
          </thead>
          <tbody class="divide-y divide-slate-800">
            ${invoices.map(inv => `
              <tr class="hover:bg-slate-800/40 transition">
                <td class="py-3 px-4 font-mono-code font-bold text-emerald-400">${inv.invoiceNo}</td>
                <td class="py-3 px-4">
                  <div class="font-semibold text-white">${inv.studentName}</div>
                  <div class="text-[10px] text-slate-400">${inv.studentEmail}</div>
                </td>
                <td class="py-3 px-4">
                  <div class="text-slate-200">${inv.planName}</div>
                  <div class="text-[10px] font-mono-code text-slate-500">SAC: ${inv.sacCode}</div>
                </td>
                <td class="py-3 px-4 font-mono-code font-bold text-white">₹${inv.totalAmount.toLocaleString('en-IN')}</td>
                <td class="py-3 px-4 font-mono-code text-slate-400">${inv.date}</td>
                <td class="py-3 px-4">
                  <span class="inline-flex items-center gap-1.5 px-2 py-0.5 rounded-full text-[10px] font-semibold ${
                    inv.status === 'Paid' ? 'bg-emerald-500/15 text-emerald-400 border border-emerald-500/30' :
                    'bg-amber-500/15 text-amber-300 border border-amber-500/30'
                  }">
                    ${inv.status}
                  </span>
                </td>
                <td class="py-3 px-4 text-right">
                  <button class="view-invoice-btn px-3 py-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-200 text-[11px] font-medium" data-no="${inv.invoiceNo}">
                    View & Print
                  </button>
                </td>
              </tr>
            `).join('')}
          </tbody>
        </table>
      </div>
    </div>
  `;

  document.getElementById('create-invoice-btn')?.addEventListener('click', () => {
    const students = BMWStore.getStudents();
    if (students.length > 0) {
      openInvoiceModal(students[0]);
    }
  });

  container.querySelectorAll('.view-invoice-btn').forEach(btn => {
    btn.addEventListener('click', () => {
      const inv = invoices.find(i => i.invoiceNo === btn.dataset.no);
      if (inv) openInvoiceModal(null, inv);
    });
  });
}

function openInvoiceModal(student = null, existingInvoice = null) {
  const inv = existingInvoice || {
    invoiceNo: 'BMW-2026-' + String(BMWStore.data.invoices.length + 1).padStart(3, '0'),
    studentName: student ? student.name : 'Priya Nair',
    studentEmail: student ? student.email : 'priya.nair@techlead.io',
    studentPhone: student ? student.whatsapp : '+91 98450 12345',
    studentAddress: student ? (student.city + ', Karnataka, India') : 'Bengaluru, India',
    planName: student ? student.planName : '3-Month Transformation Program',
    sacCode: '9992 - Yoga & Wellness Training',
    baseAmount: student ? student.amount : 5000,
    taxAmount: 0,
    totalAmount: student ? student.amount : 5000,
    currency: 'INR',
    status: 'Paid',
    utrNumber: student ? student.utrNumber : '421889012345',
    date: new Date().toISOString().slice(0, 10),
    dueDate: new Date().toISOString().slice(0, 10),
    notes: '0% GST applied under Educational & Classical Yoga Sadhana training.'
  };

  const modal = document.getElementById('invoice-modal');
  const content = document.getElementById('invoice-modal-content');

  content.innerHTML = `
    <!-- Modal Close & Print Bar -->
    <div class="flex items-center justify-between pb-4 border-b border-slate-800 no-print">
      <div class="flex items-center gap-2">
        <span class="text-xs font-mono-code text-emerald-400">${inv.invoiceNo}</span>
        <span class="text-xs text-slate-400">• Official Tax Receipt</span>
      </div>
      <div class="flex items-center gap-2">
        <button id="print-invoice-btn" class="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-semibold shadow">
          <i data-lucide="printer" class="w-4 h-4"></i>
          <span>Print / PDF</span>
        </button>
        <button id="close-invoice-modal-btn" class="p-1.5 rounded-lg text-slate-400 hover:text-white hover:bg-slate-800">
          <i data-lucide="x" class="w-5 h-5"></i>
        </button>
      </div>
    </div>

    <!-- PRINTABLE INVOICE BODY -->
    <div id="printable-invoice-container" class="py-6 text-slate-200">
      
      <!-- Brand & Header -->
      <div class="flex justify-between items-start border-b border-slate-800 pb-6 mb-6">
        <div>
          <div class="flex items-center gap-3 mb-2">
            <div class="w-10 h-10 rounded-xl bg-emerald-500 flex items-center justify-center text-white font-bold text-xl font-serif-brand">
              ॐ
            </div>
            <div>
              <h2 class="text-xl font-bold text-white font-serif-brand tracking-tight">BHUVAN MAPS WELLNESS</h2>
              <p class="text-xs text-slate-400 font-mono-code">Mysore Ashtanga & Hatha Yoga Shala</p>
            </div>
          </div>
          <p class="text-xs text-slate-400">Gokulam 3rd Stage, Mysuru, Karnataka 570002</p>
          <p class="text-xs text-slate-400">WhatsApp: +91 99018 74290 • socialeopvtltd@gmail.com</p>
        </div>

        <div class="text-right">
          <span class="inline-block px-3 py-1 rounded bg-emerald-500/15 text-emerald-400 font-bold text-xs font-mono-code mb-2 border border-emerald-500/30">
            TAX INVOICE (${inv.status.toUpperCase()})
          </span>
          <p class="text-xs font-mono-code text-slate-300">Invoice: <strong>${inv.invoiceNo}</strong></p>
          <p class="text-xs font-mono-code text-slate-400">Date: ${inv.date}</p>
        </div>
      </div>

      <!-- Bill To & Payment Method -->
      <div class="grid grid-cols-2 gap-6 mb-8 text-xs">
        <div>
          <span class="text-[10px] font-mono-code text-slate-500 uppercase font-semibold">Billed To (Practitioner):</span>
          <h4 class="font-bold text-white text-sm mt-1">${inv.studentName}</h4>
          <p class="text-slate-400">${inv.studentAddress}</p>
          <p class="text-slate-400 font-mono-code">${inv.studentPhone} • ${inv.studentEmail}</p>
        </div>
        <div class="text-right">
          <span class="text-[10px] font-mono-code text-slate-500 uppercase font-semibold">Settlement Details:</span>
          <p class="font-mono-code text-slate-300 mt-1">Gateway: <strong>YouPI-PG (Canara Bank)</strong></p>
          <p class="font-mono-code text-emerald-400">UTR / Ref: ${inv.utrNumber}</p>
          <p class="font-mono-code text-slate-400">VPA: bhuvanhl2000-2@okhdfcbank</p>
        </div>
      </div>

      <!-- Itemized Table -->
      <table class="w-full text-left border-collapse text-xs mb-6">
        <thead>
          <tr class="border-b border-slate-700 bg-slate-900/40 text-slate-300 font-semibold uppercase">
            <th class="py-3 px-3">Description</th>
            <th class="py-3 px-3">SAC Code</th>
            <th class="py-3 px-3 text-right">Taxable Value</th>
            <th class="py-3 px-3 text-right">GST (0%)</th>
            <th class="py-3 px-3 text-right">Total</th>
          </tr>
        </thead>
        <tbody class="divide-y divide-slate-800">
          <tr>
            <td class="py-3 px-3">
              <strong class="text-white">${inv.planName}</strong>
              <p class="text-[10px] text-slate-400">5:45 AM IST Daily Google Meet Sessions & LMS Vault Access</p>
            </td>
            <td class="py-3 px-3 font-mono-code text-slate-400">${inv.sacCode}</td>
            <td class="py-3 px-3 text-right font-mono-code">₹${inv.baseAmount.toLocaleString('en-IN')}</td>
            <td class="py-3 px-3 text-right font-mono-code text-slate-400">₹0.00</td>
            <td class="py-3 px-3 text-right font-mono-code font-bold text-white">₹${inv.totalAmount.toLocaleString('en-IN')}</td>
          </tr>
        </tbody>
      </table>

      <!-- Total & Bank Stamp -->
      <div class="flex justify-between items-end border-t border-slate-800 pt-6">
        <div class="text-xs text-slate-400 max-w-sm">
          <p class="font-semibold text-slate-300 mb-1">Official Notes:</p>
          <p class="text-[11px] leading-relaxed">${inv.notes}</p>
        </div>

        <div class="text-right">
          <div class="space-y-1 mb-4 text-xs font-mono-code">
            <div class="flex justify-between gap-6 text-slate-400">
              <span>Subtotal:</span>
              <span>₹${inv.baseAmount.toLocaleString('en-IN')}</span>
            </div>
            <div class="flex justify-between gap-6 text-slate-400">
              <span>CGST + SGST (0%):</span>
              <span>₹0.00</span>
            </div>
            <div class="flex justify-between gap-6 text-white text-sm font-bold border-t border-slate-700 pt-2">
              <span>Grand Total:</span>
              <span class="text-emerald-400">₹${inv.totalAmount.toLocaleString('en-IN')}</span>
            </div>
          </div>

          <div class="inline-block text-center border-t border-slate-700 pt-2">
            <p class="font-serif-brand font-bold text-white text-xs">Bhuvan H L</p>
            <p class="text-[9px] text-slate-400 uppercase tracking-widest font-mono-code">Lead Acharya & Signatory</p>
          </div>
        </div>
      </div>

    </div>
  `;

  modal.classList.remove('hidden');
  if (window.lucide) window.lucide.createIcons();

  document.getElementById('close-invoice-modal-btn')?.addEventListener('click', () => modal.classList.add('hidden'));
  document.getElementById('print-invoice-btn')?.addEventListener('click', () => {
    window.print();
  });
}

// ============================================================================
// MODULE 7: BOOKINGS & GOOGLE MEET CLASSES
// ============================================================================
function renderBookingsView(container) {
  const bookings = BMWStore.data.bookings;
  const students = BMWStore.getStudents().filter(s => s.status === 'Active');

  container.innerHTML = `
    <div class="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-2">
      <div>
        <h2 class="text-2xl font-bold tracking-tight text-white font-serif-brand">Live Sessions & Google Meet Schedule</h2>
        <p class="text-xs text-slate-400">Daily 5:45 AM morning practice, Saturday alignment clinics, and roster attendance.</p>
      </div>

      <div class="flex items-center gap-2">
        <a href="https://meet.google.com/xyz-bhuvan-yoga" target="_blank"
          class="flex items-center gap-2 px-3.5 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-semibold shadow-lg shadow-emerald-950 transition">
          <i data-lucide="video" class="w-4 h-4"></i>
          <span>Launch Google Meet Room</span>
        </a>
      </div>
    </div>

    <!-- Active Class Cards -->
    <div class="grid grid-cols-1 md:grid-cols-3 gap-6">
      ${bookings.map(b => `
        <div class="orbyn-card p-5 space-y-4">
          <div class="flex items-center justify-between">
            <span class="text-[10px] font-mono-code uppercase px-2 py-0.5 rounded bg-emerald-950/60 text-emerald-300 border border-emerald-800/40">
              ${b.recurrence}
            </span>
            <span class="text-xs font-semibold text-emerald-400">${b.timing}</span>
          </div>

          <div>
            <h3 class="text-base font-bold text-white font-serif-brand">${b.title}</h3>
            <p class="text-xs text-slate-400 mt-1 line-clamp-2">${b.description}</p>
          </div>

          <div class="p-3 rounded-xl bg-[#151E2E] border border-slate-800 flex items-center justify-between text-xs">
            <div>
              <span class="text-slate-400 block text-[10px]">Today's Attendance</span>
              <span class="font-mono-code font-bold text-white">${b.todayAttendance} / ${b.enrolled} Sadhakas</span>
            </div>
            <span class="text-[10px] font-mono-code text-emerald-400 font-semibold">${Math.round((b.todayAttendance/b.enrolled)*100)}% PRESENCE</span>
          </div>

          <div class="flex items-center justify-between pt-2">
            <button class="copy-meet-btn text-xs text-slate-400 hover:text-white flex items-center gap-1 font-mono-code" data-url="${b.meetUrl}">
              <i data-lucide="copy" class="w-3.5 h-3.5"></i>
              <span>Copy Link</span>
            </button>
            <a href="${b.meetUrl}" target="_blank" class="text-xs font-semibold text-emerald-400 hover:underline">
              Enter Class →
            </a>
          </div>
        </div>
      `).join('')}
    </div>

    <!-- Interactive Participant Attendance Checklist -->
    <div class="orbyn-card overflow-hidden">
      <div class="p-5 border-b border-slate-800 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h3 class="text-sm font-semibold text-white">August Batch Practitioner Roster (5:45 AM IST)</h3>
          <p class="text-xs text-slate-400">Toggle live attendance for active Google Meet participants.</p>
        </div>
        <button id="send-meet-reminder-btn" class="flex items-center gap-2 px-3 py-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-200 text-xs font-semibold border border-slate-700">
          <i data-lucide="send" class="w-3.5 h-3.5 text-emerald-400"></i>
          <span>Send Meet Link to WhatsApp Group</span>
        </button>
      </div>

      <div class="overflow-x-auto">
        <table class="w-full text-left border-collapse text-xs">
          <thead>
            <tr class="border-b border-slate-800 bg-slate-900/50 text-slate-400 font-medium uppercase tracking-wider">
              <th class="py-3 px-4">Sadhaka</th>
              <th class="py-3 px-4">Batch Plan</th>
              <th class="py-3 px-4">Historical Attendance</th>
              <th class="py-3 px-4">Today's Class</th>
            </tr>
          </thead>
          <tbody class="divide-y divide-slate-800">
            ${students.map(s => `
              <tr class="hover:bg-slate-800/40 transition">
                <td class="py-3 px-4 flex items-center gap-3">
                  <img src="${s.avatar}" class="w-7 h-7 rounded-full object-cover">
                  <div>
                    <span class="font-semibold text-white">${s.name}</span>
                    <p class="text-[10px] text-slate-400">${s.city}</p>
                  </div>
                </td>
                <td class="py-3 px-4 text-slate-300">${s.planName}</td>
                <td class="py-3 px-4 font-mono-code text-slate-300">${s.attendance}% (${s.classesAttended} classes)</td>
                <td class="py-3 px-4">
                  <button class="roster-toggle-btn px-3 py-1 rounded-lg text-xs font-medium font-mono-code transition ${
                    s.attendedToday ? 'bg-emerald-600 text-white' : 'bg-slate-800 text-slate-400 hover:text-white'
                  }" data-id="${s.id}">
                    ${s.attendedToday ? '✓ Present' : 'Absent'}
                  </button>
                </td>
              </tr>
            `).join('')}
          </tbody>
        </table>
      </div>
    </div>
  `;

  container.querySelectorAll('.copy-meet-btn').forEach(btn => {
    btn.addEventListener('click', () => {
      navigator.clipboard.writeText(btn.dataset.url);
      showToast('Google Meet link copied to clipboard!', 'success');
    });
  });

  document.getElementById('send-meet-reminder-btn')?.addEventListener('click', () => {
    showToast('Class link dispatched to WhatsApp Sadhana Circle!', 'success');
  });

  container.querySelectorAll('.roster-toggle-btn').forEach(btn => {
    btn.addEventListener('click', () => {
      const student = students.find(s => s.id === btn.dataset.id);
      if (student) {
        student.attendedToday = !student.attendedToday;
        BMWStore.save();
        renderBookingsView(container);
      }
    });
  });
}

// ============================================================================
// MODULE 8: COMMUNICATION HUB
// ============================================================================
function renderCommunicationView(container) {
  const comms = BMWStore.data.communications;

  container.innerHTML = `
    <div class="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-2">
      <div>
        <h2 class="text-2xl font-bold tracking-tight text-white font-serif-brand">Communication & Broadcast Hub</h2>
        <p class="text-xs text-slate-400">Automated WhatsApp message templates, onboarding broadcasts, and history.</p>
      </div>

      <button id="comm-broadcast-btn" class="flex items-center gap-2 px-3.5 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-semibold shadow-lg shadow-emerald-950 transition">
        <i data-lucide="send" class="w-4 h-4"></i>
        <span>New Broadcast</span>
      </button>
    </div>

    <!-- Pre-built Message Templates -->
    <div class="grid grid-cols-1 md:grid-cols-2 gap-6">
      ${comms.templates.map(tpl => `
        <div class="orbyn-card p-5 space-y-3 flex flex-col justify-between">
          <div>
            <div class="flex items-center justify-between mb-2">
              <span class="text-[10px] font-mono-code uppercase px-2 py-0.5 rounded bg-slate-800 text-slate-300 border border-slate-700">
                ${tpl.channel}
              </span>
              <span class="text-xs text-emerald-400 font-mono-code font-semibold">${tpl.id}</span>
            </div>
            <h3 class="text-sm font-bold text-white font-serif-brand">${tpl.name}</h3>
            
            <div class="mt-3 p-3 rounded-xl bg-[#151E2E] border border-slate-800 text-xs font-mono-code text-slate-300 whitespace-pre-line leading-relaxed max-h-48 overflow-y-auto">
              ${tpl.content}
            </div>
          </div>

          <div class="pt-3 border-t border-slate-800 flex items-center justify-between">
            <span class="text-[10px] text-slate-500">Auto Variables: {Student_Name}, {Plan_Name}</span>
            <button class="copy-tpl-btn flex items-center gap-1 text-xs font-semibold text-emerald-400 hover:text-emerald-300" data-text="${encodeURIComponent(tpl.content)}">
              <i data-lucide="copy" class="w-3.5 h-3.5"></i>
              <span>Copy Template</span>
            </button>
          </div>
        </div>
      `).join('')}
    </div>

    <!-- Communication Broadcast Logs -->
    <div class="orbyn-card overflow-hidden">
      <div class="p-5 border-b border-slate-800">
        <h3 class="text-sm font-semibold text-white">Broadcast Delivery History</h3>
      </div>
      <div class="overflow-x-auto">
        <table class="w-full text-left border-collapse text-xs">
          <thead>
            <tr class="border-b border-slate-800 bg-slate-900/50 text-slate-400 font-medium uppercase tracking-wider">
              <th class="py-3 px-4">Timestamp</th>
              <th class="py-3 px-4">Recipient Cohort</th>
              <th class="py-3 px-4">Subject</th>
              <th class="py-3 px-4">Channel</th>
              <th class="py-3 px-4">Status</th>
            </tr>
          </thead>
          <tbody class="divide-y divide-slate-800">
            ${comms.logs.map(log => `
              <tr class="hover:bg-slate-800/40 transition">
                <td class="py-3 px-4 font-mono-code text-slate-400">${log.date}</td>
                <td class="py-3 px-4 font-semibold text-white">${log.recipient}</td>
                <td class="py-3 px-4 text-slate-300">${log.title}</td>
                <td class="py-3 px-4 text-slate-400">${log.channel}</td>
                <td class="py-3 px-4">
                  <span class="inline-flex items-center gap-1 px-2 py-0.5 rounded text-[10px] font-mono-code bg-emerald-500/15 text-emerald-400">
                    ${log.status}
                  </span>
                </td>
              </tr>
            `).join('')}
          </tbody>
        </table>
      </div>
    </div>
  `;

  document.getElementById('comm-broadcast-btn')?.addEventListener('click', openBroadcastModal);

  container.querySelectorAll('.copy-tpl-btn').forEach(btn => {
    btn.addEventListener('click', () => {
      navigator.clipboard.writeText(decodeURIComponent(btn.dataset.text));
      showToast('Message template copied to clipboard!', 'success');
    });
  });
}

function openBroadcastModal() {
  const modal = document.getElementById('broadcast-modal');
  const content = document.getElementById('broadcast-modal-content');

  content.innerHTML = `
    <div class="flex items-center justify-between pb-4 border-b border-slate-800">
      <h3 class="text-lg font-bold text-white font-serif-brand">Broadcast Announcement</h3>
      <button id="close-broadcast-btn" class="p-1.5 rounded-lg text-slate-400 hover:text-white hover:bg-slate-800">
        <i data-lucide="x" class="w-5 h-5"></i>
      </button>
    </div>

    <form id="broadcast-form" class="py-4 space-y-4 text-xs">
      <div>
        <label class="block font-semibold text-slate-300 mb-1">Target Audience</label>
        <select id="bc-audience" class="w-full bg-[#151E2E] border border-slate-700 rounded-lg p-2.5 text-white focus:outline-none focus:border-emerald-500">
          <option value="all">All Enrolled Students (148 Sadhakas)</option>
          <option value="morning">August Morning Batch (42 Students)</option>
          <option value="vip">6-Month Mastery VIP Cohort (28 Students)</option>
          <option value="expired">Past Batches for Renewal (32 Students)</option>
        </select>
      </div>

      <div>
        <label class="block font-semibold text-slate-300 mb-1">Announcement Subject</label>
        <input type="text" id="bc-subject" required placeholder="e.g. Tomorrow's Alignment Session Focus"
          class="w-full bg-[#151E2E] border border-slate-700 rounded-lg p-2.5 text-white focus:outline-none focus:border-emerald-500">
      </div>

      <div>
        <label class="block font-semibold text-slate-300 mb-1">Message Content (WhatsApp / Email)</label>
        <textarea id="bc-message" rows="5" required placeholder="Write announcement here..."
          class="w-full bg-[#151E2E] border border-slate-700 rounded-lg p-2.5 text-white focus:outline-none focus:border-emerald-500 leading-relaxed"></textarea>
      </div>

      <div class="pt-4 border-t border-slate-800 flex items-center justify-end gap-3">
        <button type="button" id="cancel-broadcast-btn" class="px-4 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-300 font-semibold">
          Cancel
        </button>
        <button type="submit" class="px-5 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white font-semibold shadow-lg shadow-emerald-950 flex items-center gap-1.5">
          <i data-lucide="send" class="w-4 h-4"></i>
          <span>Send Broadcast</span>
        </button>
      </div>
    </form>
  `;

  modal.classList.remove('hidden');
  if (window.lucide) window.lucide.createIcons();

  const closeModal = () => modal.classList.add('hidden');
  document.getElementById('close-broadcast-btn')?.addEventListener('click', closeModal);
  document.getElementById('cancel-broadcast-btn')?.addEventListener('click', closeModal);

  document.getElementById('broadcast-form')?.addEventListener('submit', (e) => {
    e.preventDefault();
    const audSelect = document.getElementById('bc-audience');
    BMWStore.data.communications.logs.unshift({
      id: 'LOG-' + Date.now(),
      date: 'Just now',
      recipient: audSelect.options[audSelect.selectedIndex].text,
      title: document.getElementById('bc-subject').value,
      channel: 'WhatsApp Broadcast',
      status: 'Dispatched (100%)'
    });
    BMWStore.save();
    showToast('Broadcast dispatched to student WhatsApp devices!', 'success');
    closeModal();
    renderCommunicationView(document.getElementById('app-view'));
  });
}

// ============================================================================
// MODULE 9: ANALYTICS & REPORTS
// ============================================================================
function renderAnalyticsView(container) {
  container.innerHTML = `
    <div class="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-2">
      <div>
        <h2 class="text-2xl font-bold tracking-tight text-white font-serif-brand">Analytics & Conversion Funnel</h2>
        <p class="text-xs text-slate-400">Cohort retention, program distribution, and organic traffic conversion.</p>
      </div>

      <div class="flex items-center gap-2">
        <button id="export-analytics-btn" class="flex items-center gap-2 px-3 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-200 text-xs font-semibold border border-slate-700 transition">
          <i data-lucide="download" class="w-4 h-4 text-emerald-400"></i>
          <span>Export Analytics Summary</span>
        </button>
      </div>
    </div>

    <!-- Visual Charts Grid -->
    <div class="grid grid-cols-1 lg:grid-cols-3 gap-6">
      
      <!-- Plan Revenue Breakdown Doughnut -->
      <div class="orbyn-card p-5">
        <h3 class="text-sm font-semibold text-white mb-1">Plan Distribution</h3>
        <p class="text-xs text-slate-400 mb-4">Enrolment share across the 3 core Sadhana programs.</p>
        <div class="h-56 relative flex items-center justify-center">
          <canvas id="analytics-plan-chart"></canvas>
        </div>
      </div>

      <!-- Funnel Metrics -->
      <div class="orbyn-card p-5 lg:col-span-2">
        <h3 class="text-sm font-semibold text-white mb-1">Sadhaka Acquisition Funnel</h3>
        <p class="text-xs text-slate-400 mb-4">Traffic conversion from website landing to verified UTR payment.</p>

        <div class="space-y-4 text-xs">
          <div>
            <div class="flex justify-between mb-1">
              <span class="text-slate-300">1. Website Visitors</span>
              <span class="font-mono-code font-bold text-white">4,820 Visitors</span>
            </div>
            <div class="w-full bg-slate-800 h-3 rounded-full overflow-hidden">
              <div class="bg-slate-600 h-full rounded-full" style="width: 100%"></div>
            </div>
          </div>

          <div>
            <div class="flex justify-between mb-1">
              <span class="text-slate-300">2. Registration Modal Opened</span>
              <span class="font-mono-code font-bold text-blue-400">980 Inquiries (20.3%)</span>
            </div>
            <div class="w-full bg-slate-800 h-3 rounded-full overflow-hidden">
              <div class="bg-blue-500 h-full rounded-full" style="width: 60%"></div>
            </div>
          </div>

          <div>
            <div class="flex justify-between mb-1">
              <span class="text-slate-300">3. YouPI Intent QR Generated</span>
              <span class="font-mono-code font-bold text-teal-400">290 Checkouts (6.0%)</span>
            </div>
            <div class="w-full bg-slate-800 h-3 rounded-full overflow-hidden">
              <div class="bg-teal-500 h-full rounded-full" style="width: 38%"></div>
            </div>
          </div>

          <div>
            <div class="flex justify-between mb-1">
              <span class="text-slate-300">4. Verified Active Sadhakas</span>
              <span class="font-mono-code font-bold text-emerald-400">148 Active (3.1% Net Conversion)</span>
            </div>
            <div class="w-full bg-slate-800 h-3 rounded-full overflow-hidden">
              <div class="bg-emerald-500 h-full rounded-full" style="width: 24%"></div>
            </div>
          </div>
        </div>
      </div>

    </div>

    <!-- Geographic & Demographic Stats -->
    <div class="grid grid-cols-1 md:grid-cols-2 gap-6">
      <div class="orbyn-card p-5">
        <h3 class="text-sm font-semibold text-white mb-3">Top Practitioner Cities</h3>
        <div class="space-y-3 text-xs">
          <div class="flex items-center justify-between">
            <span class="text-slate-300">Bengaluru, Karnataka</span>
            <span class="font-mono-code text-emerald-400 font-bold">42% (62 Sadhakas)</span>
          </div>
          <div class="flex items-center justify-between">
            <span class="text-slate-300">Mysuru (Heritage Shala Hub)</span>
            <span class="font-mono-code text-emerald-400 font-bold">26% (38 Sadhakas)</span>
          </div>
          <div class="flex items-center justify-between">
            <span class="text-slate-300">Mumbai & Pune</span>
            <span class="font-mono-code text-slate-300">14% (21 Sadhakas)</span>
          </div>
          <div class="flex items-center justify-between">
            <span class="text-slate-300">Delhi NCR</span>
            <span class="font-mono-code text-slate-300">10% (15 Sadhakas)</span>
          </div>
          <div class="flex items-center justify-between">
            <span class="text-slate-300">International (USA, UK, Dubai)</span>
            <span class="font-mono-code text-teal-400">8% (12 Sadhakas)</span>
          </div>
        </div>
      </div>

      <div class="orbyn-card p-5">
        <h3 class="text-sm font-semibold text-white mb-3">Cohort Retention Metrics</h3>
        <div class="space-y-3 text-xs">
          <div class="flex items-center justify-between">
            <span class="text-slate-300">3-Month to 6-Month Upgrade Rate</span>
            <span class="font-mono-code text-emerald-400 font-bold">78.5%</span>
          </div>
          <div class="flex items-center justify-between">
            <span class="text-slate-300">Average Class Attendance</span>
            <span class="font-mono-code text-emerald-400 font-bold">94.2%</span>
          </div>
          <div class="flex items-center justify-between">
            <span class="text-slate-300">LMS Vault Weekly Active Learners</span>
            <span class="font-mono-code text-teal-400 font-bold">88 Sadhakas</span>
          </div>
          <div class="flex items-center justify-between">
            <span class="text-slate-300">Net Promoter Score (NPS)</span>
            <span class="font-mono-code text-emerald-400 font-bold">+86</span>
          </div>
        </div>
      </div>
    </div>
  `;

  // Init Doughnut
  initPlanChart();

  document.getElementById('export-analytics-btn')?.addEventListener('click', () => {
    showToast('Analytics summary downloaded', 'success');
  });
}

function initPlanChart() {
  const ctx = document.getElementById('analytics-plan-chart');
  if (!ctx) return;

  state.charts['planDoughnut'] = new Chart(ctx, {
    type: 'doughnut',
    data: {
      labels: ['3-Month (₹5k)', '6-Month VIP (₹8k)', '1-Month (₹2k)', 'Workshops'],
      datasets: [{
        data: [46, 28, 38, 22],
        backgroundColor: ['#10B981', '#8B5CF6', '#14B8A6', '#F59E0B'],
        borderWidth: 0
      }]
    },
    options: {
      responsive: true,
      maintainAspectRatio: false,
      plugins: {
        legend: {
          position: 'bottom',
          labels: { color: '#94A3B8', font: { size: 10, family: 'Plus Jakarta Sans' }, boxWidth: 10 }
        }
      },
      cutout: '70%'
    }
  });
}

// ============================================================================
// MODULE 10: AUTOMATIONS & WORKFLOWS
// ============================================================================
function renderAutomationsView(container) {
  const autos = BMWStore.data.automations;

  container.innerHTML = `
    <div class="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-2">
      <div>
        <h2 class="text-2xl font-bold tracking-tight text-white font-serif-brand">Automations & AI Workflows</h2>
        <p class="text-xs text-slate-400">Zero-maintenance triggers connecting YouPI-PG, Gemini OCR, and Google Meet rosters.</p>
      </div>
    </div>

    <!-- Visual Automation Cards -->
    <div class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
      ${autos.map(a => `
        <div class="orbyn-card p-5 flex flex-col justify-between space-y-4">
          <div>
            <div class="flex items-center justify-between mb-3">
              <span class="text-[10px] font-mono-code uppercase px-2 py-0.5 rounded bg-slate-800 text-slate-300 border border-slate-700">
                ${a.category}
              </span>
              
              <!-- Toggle Switch -->
              <label class="relative inline-flex items-center cursor-pointer">
                <input type="checkbox" class="sr-only peer auto-toggle" data-id="${a.id}" ${a.isActive ? 'checked' : ''}>
                <div class="w-9 h-5 bg-slate-800 peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-4 after:w-4 after:transition-all peer-checked:bg-emerald-500"></div>
              </label>
            </div>

            <h3 class="text-base font-bold text-white font-serif-brand">${a.title}</h3>
            <p class="text-xs text-slate-400 mt-2 leading-relaxed">${a.description}</p>
          </div>

          <div class="pt-3 border-t border-slate-800 flex items-center justify-between text-xs">
            <span class="text-slate-400 font-mono-code">${a.executionCount} triggered</span>
            <span class="text-[10px] text-emerald-400 font-mono-code">${a.lastTriggered}</span>
          </div>
        </div>
      `).join('')}
    </div>
  `;

  container.querySelectorAll('.auto-toggle').forEach(input => {
    input.addEventListener('change', () => {
      const res = BMWStore.toggleAutomation(input.dataset.id);
      showToast(`${res.title} is now ${res.isActive ? 'ACTIVE' : 'PAUSED'}`, res.isActive ? 'success' : 'info');
    });
  });
}

// ============================================================================
// MODULE 11: BLOG POST MANAGER
// ============================================================================
function renderBlogsView(container) {
  const blogs = BMWStore.data.blogs;

  container.innerHTML = `
    <div class="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-2">
      <div>
        <h2 class="text-2xl font-bold tracking-tight text-white font-serif-brand">Yogic Blog & Articles</h2>
        <p class="text-xs text-slate-400">Content marketing, SEO articles, Mysore tradition philosophy, and Pranayama guides.</p>
      </div>

      <button id="create-blog-btn" class="flex items-center gap-2 px-3.5 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-semibold shadow-lg shadow-emerald-950 transition">
        <i data-lucide="plus-circle" class="w-4 h-4"></i>
        <span>Write New Article</span>
      </button>
    </div>

    <!-- Blog Posts Table -->
    <div class="orbyn-card overflow-hidden">
      <div class="overflow-x-auto">
        <table class="w-full text-left border-collapse text-xs">
          <thead>
            <tr class="border-b border-slate-800 bg-slate-900/50 text-slate-400 font-medium uppercase tracking-wider">
              <th class="py-3 px-4">Article</th>
              <th class="py-3 px-4">Category</th>
              <th class="py-3 px-4">Word Count</th>
              <th class="py-3 px-4">Status</th>
              <th class="py-3 px-4">Views</th>
              <th class="py-3 px-4 text-right">Actions</th>
            </tr>
          </thead>
          <tbody class="divide-y divide-slate-800">
            ${blogs.map(b => `
              <tr class="hover:bg-slate-800/40 transition">
                <td class="py-3 px-4 flex items-center gap-3">
                  <img src="${b.featuredImage}" class="w-12 h-9 rounded object-cover">
                  <div>
                    <h4 class="font-semibold text-white line-clamp-1">${b.title}</h4>
                    <p class="text-[10px] text-slate-400 font-mono-code">/${b.slug} • ${b.date}</p>
                  </div>
                </td>
                <td class="py-3 px-4 text-slate-300">${b.category}</td>
                <td class="py-3 px-4 font-mono-code text-slate-400">${b.wordCount} words (${b.readTime})</td>
                <td class="py-3 px-4">
                  <span class="inline-flex items-center gap-1 px-2 py-0.5 rounded text-[10px] font-semibold ${
                    b.status === 'Published' ? 'bg-emerald-500/15 text-emerald-400 border border-emerald-500/30' :
                    'bg-slate-800 text-slate-400 border border-slate-700'
                  }">
                    ${b.status}
                  </span>
                </td>
                <td class="py-3 px-4 font-mono-code text-slate-300">${b.views.toLocaleString()}</td>
                <td class="py-3 px-4 text-right">
                  <button class="edit-blog-btn p-1.5 rounded-lg text-slate-400 hover:text-emerald-400 hover:bg-slate-800" data-id="${b.id}" title="Edit">
                    <i data-lucide="edit-3" class="w-4 h-4"></i>
                  </button>
                  <button class="delete-blog-btn p-1.5 rounded-lg text-slate-400 hover:text-rose-400 hover:bg-slate-800" data-id="${b.id}" title="Delete">
                    <i data-lucide="trash-2" class="w-4 h-4"></i>
                  </button>
                </td>
              </tr>
            `).join('')}
          </tbody>
        </table>
      </div>
    </div>
  `;

  document.getElementById('create-blog-btn')?.addEventListener('click', () => openBlogEditorModal());

  container.querySelectorAll('.edit-blog-btn').forEach(btn => {
    btn.addEventListener('click', () => openBlogEditorModal(btn.dataset.id));
  });

  container.querySelectorAll('.delete-blog-btn').forEach(btn => {
    btn.addEventListener('click', async () => {
      if (confirm('Delete this blog article?')) {
        await AdminAPI.deleteBlog(btn.dataset.id);
        showToast('Blog article deleted', 'info');
        renderBlogsView(container);
      }
    });
  });
}

function openBlogEditorModal(blogId = null) {
  const isEdit = Boolean(blogId);
  const blog = isEdit ? BMWStore.data.blogs.find(b => b.id === blogId) : null;
  const modal = document.getElementById('blog-editor-modal');
  const content = document.getElementById('blog-editor-content');

  content.innerHTML = `
    <div class="flex items-center justify-between pb-4 border-b border-slate-800">
      <h3 class="text-lg font-bold text-white font-serif-brand">${isEdit ? 'Edit Yogic Article' : 'Compose New Article'}</h3>
      <button id="close-blog-modal-btn" class="p-1.5 rounded-lg text-slate-400 hover:text-white hover:bg-slate-800">
        <i data-lucide="x" class="w-5 h-5"></i>
      </button>
    </div>

    <form id="blog-editor-form" class="py-4 space-y-4 text-xs">
      <div>
        <label class="block font-semibold text-slate-300 mb-1">Article Title *</label>
        <input type="text" id="bf-title" required value="${blog ? blog.title : ''}" placeholder="e.g. The Science of 5:45 AM Sadhana"
          class="w-full bg-[#151E2E] border border-slate-700 rounded-lg p-2.5 text-white focus:outline-none focus:border-emerald-500 font-semibold">
      </div>

      <div class="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div>
          <label class="block font-semibold text-slate-300 mb-1">Category</label>
          <select id="bf-category" class="w-full bg-[#151E2E] border border-slate-700 rounded-lg p-2.5 text-white focus:outline-none focus:border-emerald-500">
            <option value="Lifestyle & Sadhana">Lifestyle & Sadhana</option>
            <option value="Hatha Yoga">Hatha Yoga</option>
            <option value="Mental Wellness">Mental Wellness</option>
            <option value="Ayurveda & Nutrition">Ayurveda & Nutrition</option>
          </select>
        </div>
        <div>
          <label class="block font-semibold text-slate-300 mb-1">Publication Status</label>
          <select id="bf-status" class="w-full bg-[#151E2E] border border-slate-700 rounded-lg p-2.5 text-white focus:outline-none focus:border-emerald-500">
            <option value="Published" ${blog && blog.status === 'Published' ? 'selected' : ''}>Published</option>
            <option value="Draft" ${blog && blog.status === 'Draft' ? 'selected' : ''}>Draft</option>
          </select>
        </div>
        <div>
          <label class="block font-semibold text-slate-300 mb-1">Featured Image URL</label>
          <input type="url" id="bf-image" value="${blog ? blog.featuredImage : 'https://images.unsplash.com/photo-1506126613408-eca07ce68773?auto=format&fit=crop&w=800&q=80'}"
            class="w-full bg-[#151E2E] border border-slate-700 rounded-lg p-2.5 text-white focus:outline-none focus:border-emerald-500 font-mono-code">
        </div>
      </div>

      <div>
        <label class="block font-semibold text-slate-300 mb-1">Article Body (Markdown)</label>
        <textarea id="bf-content" rows="8" class="w-full bg-[#151E2E] border border-slate-700 rounded-lg p-3 text-white focus:outline-none focus:border-emerald-500 font-mono-code leading-relaxed">${blog ? blog.content : ''}</textarea>
        <div class="flex justify-between text-[11px] text-slate-400 mt-1">
          <span id="bf-word-count">0 words • 0 min read</span>
          <span>Markdown Supported</span>
        </div>
      </div>

      <div class="p-4 rounded-xl bg-slate-900/40 border border-slate-800 space-y-3">
        <h4 class="font-semibold text-slate-200">SEO Metadata</h4>
        <div class="grid grid-cols-2 gap-3">
          <input type="text" id="bf-seo-title" placeholder="Meta Title" value="${blog ? blog.seoTitle : ''}"
            class="bg-[#151E2E] border border-slate-700 rounded-lg p-2 text-white">
          <input type="text" id="bf-keywords" placeholder="Focus Keywords (comma separated)" value="${blog ? blog.keywords : ''}"
            class="bg-[#151E2E] border border-slate-700 rounded-lg p-2 text-white">
        </div>
      </div>

      <div class="pt-4 border-t border-slate-800 flex items-center justify-end gap-3">
        <button type="button" id="cancel-blog-modal-btn" class="px-4 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-300 font-semibold">
          Cancel
        </button>
        <button type="submit" class="px-5 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white font-semibold shadow-lg shadow-emerald-950">
          Save Article
        </button>
      </div>
    </form>
  `;

  modal.classList.remove('hidden');
  if (window.lucide) window.lucide.createIcons();

  const countWords = () => {
    const text = document.getElementById('bf-content').value.trim();
    const words = text ? text.split(/\s+/).length : 0;
    const mins = Math.max(1, Math.ceil(words / 200));
    document.getElementById('bf-word-count').textContent = `${words} words • ${mins} min read`;
  };

  document.getElementById('bf-content')?.addEventListener('input', countWords);
  countWords();

  const closeModal = () => modal.classList.add('hidden');
  document.getElementById('close-blog-modal-btn')?.addEventListener('click', closeModal);
  document.getElementById('cancel-blog-modal-btn')?.addEventListener('click', closeModal);

  document.getElementById('blog-editor-form')?.addEventListener('submit', async (e) => {
    e.preventDefault();
    const title = document.getElementById('bf-title').value;
    const contentText = document.getElementById('bf-content').value;
    const words = contentText ? contentText.split(/\s+/).length : 0;
    const statusVal = document.getElementById('bf-status').value;

    await AdminAPI.saveBlog({
      id: blog ? blog.id : null,
      title,
      slug: title.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)/g, ''),
      category: document.getElementById('bf-category').value,
      status: statusVal,
      isPublished: statusVal === 'Published',
      featuredImage: document.getElementById('bf-image').value,
      content: contentText,
      wordCount: words,
      readTime: `${Math.max(1, Math.ceil(words / 200))} min read`,
      seoTitle: document.getElementById('bf-seo-title').value,
      keywords: document.getElementById('bf-keywords').value,
      author: 'Bhuvan H L'
    });

    showToast(`Article "${title}" saved`, 'success');
    closeModal();
    renderBlogsView(document.getElementById('app-view'));
  });
}

// ============================================================================
// MODULE 12: SETTINGS
// ============================================================================
function renderSettingsView(container) {
  const inst = BMWStore.data.instructor;

  container.innerHTML = `
    <div class="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-2">
      <div>
        <h2 class="text-2xl font-bold tracking-tight text-white font-serif-brand">System & Gateway Settings</h2>
        <p class="text-xs text-slate-400">Configure YouPI-PG UPI endpoints, instructor credentials, and batch preferences.</p>
      </div>
    </div>

    <div class="grid grid-cols-1 lg:grid-cols-3 gap-6">
      
      <!-- Left 2 Cols: Form -->
      <div class="orbyn-card p-6 lg:col-span-2 space-y-6">
        <form id="settings-form" class="space-y-6 text-xs">
          
          <!-- Section 1: YouPI-PG Gateway Settings -->
          <div>
            <div class="flex items-center gap-2 pb-2 mb-4 border-b border-slate-800">
              <i data-lucide="credit-card" class="w-4 h-4 text-emerald-400"></i>
              <h3 class="text-sm font-bold text-white uppercase tracking-wider">YouPI-PG 0% Fee UPI Gateway</h3>
            </div>

            <div class="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label class="block font-semibold text-slate-300 mb-1">Primary Payee UPI ID (VPA) *</label>
                <input type="text" id="set-upi" value="${inst.upiId}" required
                  class="w-full bg-[#151E2E] border border-slate-700 rounded-lg p-2.5 text-white font-mono-code focus:outline-none focus:border-emerald-500">
              </div>
              <div>
                <label class="block font-semibold text-slate-300 mb-1">Secondary Backup VPA</label>
                <input type="text" id="set-upi-sec" value="${inst.upiIdSecondary}"
                  class="w-full bg-[#151E2E] border border-slate-700 rounded-lg p-2.5 text-white font-mono-code focus:outline-none focus:border-emerald-500">
              </div>
            </div>

            <div class="grid grid-cols-1 sm:grid-cols-3 gap-4 mt-4">
              <div>
                <label class="block font-semibold text-slate-300 mb-1">Settlement Bank</label>
                <input type="text" id="set-bank" value="${inst.bankName}"
                  class="w-full bg-[#151E2E] border border-slate-700 rounded-lg p-2.5 text-white focus:outline-none focus:border-emerald-500">
              </div>
              <div>
                <label class="block font-semibold text-slate-300 mb-1">Account Number</label>
                <input type="text" id="set-acc" value="${inst.accountNumber}"
                  class="w-full bg-[#151E2E] border border-slate-700 rounded-lg p-2.5 text-white font-mono-code focus:outline-none focus:border-emerald-500">
              </div>
              <div>
                <label class="block font-semibold text-slate-300 mb-1">IFSC Code</label>
                <input type="text" id="set-ifsc" value="${inst.ifsc}"
                  class="w-full bg-[#151E2E] border border-slate-700 rounded-lg p-2.5 text-white font-mono-code focus:outline-none focus:border-emerald-500">
              </div>
            </div>
          </div>

          <!-- Section 2: Instructor & Shala Profile -->
          <div>
            <div class="flex items-center gap-2 pb-2 mb-4 border-b border-slate-800">
              <i data-lucide="user-check" class="w-4 h-4 text-emerald-400"></i>
              <h3 class="text-sm font-bold text-white uppercase tracking-wider">Instructor Credentials</h3>
            </div>

            <div class="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label class="block font-semibold text-slate-300 mb-1">Instructor Name</label>
                <input type="text" id="set-name" value="${inst.name}"
                  class="w-full bg-[#151E2E] border border-slate-700 rounded-lg p-2.5 text-white focus:outline-none focus:border-emerald-500">
              </div>
              <div>
                <label class="block font-semibold text-slate-300 mb-1">Certification Details</label>
                <input type="text" id="set-cert" value="${inst.certification}"
                  class="w-full bg-[#151E2E] border border-slate-700 rounded-lg p-2.5 text-white focus:outline-none focus:border-emerald-500">
              </div>
            </div>

            <div class="grid grid-cols-1 sm:grid-cols-2 gap-4 mt-4">
              <div>
                <label class="block font-semibold text-slate-300 mb-1">Instructor WhatsApp</label>
                <input type="text" id="set-phone" value="${inst.phone}"
                  class="w-full bg-[#151E2E] border border-slate-700 rounded-lg p-2.5 text-white font-mono-code focus:outline-none focus:border-emerald-500">
              </div>
              <div>
                <label class="block font-semibold text-slate-300 mb-1">Instructor Email</label>
                <input type="email" id="set-email" value="${inst.email}"
                  class="w-full bg-[#151E2E] border border-slate-700 rounded-lg p-2.5 text-white focus:outline-none focus:border-emerald-500">
              </div>
            </div>
          </div>

          <!-- Section 3: AI Verification Threshold -->
          <div>
            <div class="flex items-center gap-2 pb-2 mb-4 border-b border-slate-800">
              <i data-lucide="cpu" class="w-4 h-4 text-emerald-400"></i>
              <h3 class="text-sm font-bold text-white uppercase tracking-wider">Vision AI Verification Engine</h3>
            </div>

            <div>
              <div class="flex justify-between font-semibold text-slate-300 mb-1">
                <span>Auto-Approve Confidence Threshold</span>
                <span id="set-thresh-val" class="font-mono-code text-emerald-400">${inst.autoVerifyThreshold}%</span>
              </div>
              <input type="range" id="set-thresh" min="70" max="99" value="${inst.autoVerifyThreshold}"
                class="w-full accent-emerald-500 cursor-pointer">
              <p class="text-[11px] text-slate-400 mt-1">Receipt screenshots with AI OCR confidence score at or above this threshold will be flagged for 1-click instant approval.</p>
            </div>
          </div>

          <div class="pt-4 border-t border-slate-800 flex items-center justify-between">
            <button type="button" id="reset-defaults-btn" class="text-xs text-rose-400 hover:text-rose-300 font-medium">
              Reset to Factory Seed Data
            </button>
            <button type="submit" class="px-6 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white font-semibold shadow-lg shadow-emerald-950">
              Save Settings
            </button>
          </div>
        </form>
      </div>

      <!-- Right 1 Col: Shala Info Card & Quick Check -->
      <div class="space-y-6">
        <div class="orbyn-card p-5">
          <div class="flex items-center gap-3 mb-4">
            <div class="w-12 h-12 rounded-xl bg-emerald-500/20 border border-emerald-500/30 flex items-center justify-center text-emerald-400 font-bold text-xl font-serif-brand">
              ॐ
            </div>
            <div>
              <h4 class="font-bold text-white font-serif-brand">Shala Credentials</h4>
              <p class="text-[11px] text-slate-400">Mysuru Central Hub</p>
            </div>
          </div>

          <div class="space-y-3 text-xs">
            <div class="p-3 rounded-lg bg-slate-900/60 border border-slate-800">
              <span class="text-slate-400 block text-[10px]">Morning Batch</span>
              <span class="font-semibold text-emerald-400">5:45 AM - 6:45 AM IST</span>
            </div>
            <div class="p-3 rounded-lg bg-slate-900/60 border border-slate-800">
              <span class="text-slate-400 block text-[10px]">Cloudflare Edge D1 DB</span>
              <span class="font-mono-code text-slate-300">bhuvan_wellness_db (Online)</span>
            </div>
            <div class="p-3 rounded-lg bg-slate-900/60 border border-slate-800">
              <span class="text-slate-400 block text-[10px]">SAC Billing Classification</span>
              <span class="font-mono-code text-slate-300">9992 Yoga Training</span>
            </div>
          </div>
        </div>
      </div>

    </div>
  `;

  const slider = document.getElementById('set-thresh');
  const valLabel = document.getElementById('set-thresh-val');
  if (slider && valLabel) {
    slider.addEventListener('input', (e) => {
      valLabel.textContent = `${e.target.value}%`;
    });
  }

  document.getElementById('settings-form')?.addEventListener('submit', async (e) => {
    e.preventDefault();
    BMWStore.data.instructor.upiId = document.getElementById('set-upi').value;
    BMWStore.data.instructor.upiIdSecondary = document.getElementById('set-upi-sec').value;
    BMWStore.data.instructor.bankName = document.getElementById('set-bank').value;
    BMWStore.data.instructor.accountNumber = document.getElementById('set-acc').value;
    BMWStore.data.instructor.ifsc = document.getElementById('set-ifsc').value;
    BMWStore.data.instructor.name = document.getElementById('set-name').value;
    BMWStore.data.instructor.certification = document.getElementById('set-cert').value;
    BMWStore.data.instructor.phone = document.getElementById('set-phone').value;
    BMWStore.data.instructor.email = document.getElementById('set-email').value;
    BMWStore.data.instructor.autoVerifyThreshold = parseInt(slider.value) || 90;
    BMWStore.save();

    await AdminAPI.updateSettings({
      instructor: document.getElementById('set-name').value,
      instructorEmail: document.getElementById('set-email').value,
      whatsapp: document.getElementById('set-phone').value,
      payeeVpa: document.getElementById('set-upi').value,
      bankName: document.getElementById('set-bank').value,
      bankAccount: document.getElementById('set-acc').value,
      bankIfsc: document.getElementById('set-ifsc').value,
      autoVerifyThreshold: parseInt(slider.value) || 90
    }).catch(err => console.info('Settings remote sync note:', err.message));

    showToast('System and YouPI-PG settings saved successfully', 'success');
  });

  document.getElementById('reset-defaults-btn')?.addEventListener('click', () => {
    if (confirm('Reset all demo data back to clean factory seed state?')) {
      BMWStore.reset();
      showToast('Dashboard restored to default seed catalog', 'info');
      renderRoute(state.currentRoute);
    }
  });
}

// ============================================================================
// UTILITIES: TOASTS, CSV EXPORT
// ============================================================================
window.BMWShowToast = (message, type = 'info') => showToast(message, type);

function showToast(message, type = 'info') {
  const container = document.getElementById('toast-container');
  if (!container) return;

  const toast = document.createElement('div');
  toast.className = `toast-item px-4 py-3 rounded-xl shadow-2xl border text-xs font-medium flex items-center gap-2.5 max-w-sm ${
    type === 'success' ? 'bg-[#064E3B] text-emerald-100 border-emerald-500/50' :
    type === 'error' ? 'bg-rose-950 text-rose-100 border-rose-600/50' :
    'bg-[#111827] text-slate-100 border-slate-700'
  }`;

  const iconName = type === 'success' ? 'check-circle-2' : type === 'error' ? 'alert-triangle' : 'info';

  toast.innerHTML = `
    <i data-lucide="${iconName}" class="w-4 h-4 shrink-0 ${type === 'success' ? 'text-emerald-400' : type === 'error' ? 'text-rose-400' : 'text-blue-400'}"></i>
    <span class="flex-1">${message}</span>
  `;

  container.appendChild(toast);
  if (window.lucide) window.lucide.createIcons();

  setTimeout(() => {
    toast.style.opacity = '0';
    toast.style.transform = 'translateY(10px)';
    setTimeout(() => toast.remove(), 250);
  }, 3200);
}

function downloadCSV(csvContent, fileName) {
  const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
  const link = document.createElement('a');
  link.href = URL.createObjectURL(blob);
  link.setAttribute('download', fileName);
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
}
