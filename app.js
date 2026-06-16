/* ═══════════════════════════════════════════════════════════════
   app.js — المنطق الرئيسي
   التنقل + CRUD + فلترة + بحث + إشعارات
   ═══════════════════════════════════════════════════════════════ */

/* ─── ثوابت ─── */
const PAGE_TITLES = {
  overview: 'نظرة عامة',
  branches: 'إدارة الفروع',
  staff: 'الطاقم الطبي',
  patients: 'قاعدة بيانات المرضى',
  services: 'الخدمات والأسعار',
  reports: 'التقارير والتحليلات',
  profile: 'الملف الشخصي'
};

const ROLE_LABELS = { doctor: 'طبيب', receptionist: 'استقبال', nurse: 'تمريض' };
const PERMISSION_LABELS = { view: 'عرض فقط', edit: 'عرض وتعديل', admin: 'مدير فرع' };
const SERVICE_TYPE_LABELS = {
  checkup: 'كشف عادي', urgent: 'كشف مستعجل', consultation: 'استشارة',
  radiology: 'أشعة', ecg: 'رسم قلب', lab: 'تحاليل', followup: 'متابعة'
};
const STATUS_LABELS = { completed: 'تم', cancelled: 'ملغي', 'no-show': 'لم يحضر' };
const DAY_NAMES = {
  saturday: 'السبت', sunday: 'الأحد', monday: 'الاثنين',
  tuesday: 'الثلاثاء', wednesday: 'الأربعاء', thursday: 'الخميس', friday: 'الجمعة'
};
const DAY_KEYS = ['saturday','sunday','monday','tuesday','wednesday','thursday','friday'];

let currentPage = 'overview';

/* ═══════════════════════════════════════
   تسجيل الدخول / الخروج
   ═══════════════════════════════════════ */
function initAuth() {
  const session = DataService.getSession();
  if (session) {
    showApp();
  }

  document.getElementById('loginForm').addEventListener('submit', function(e) {
    e.preventDefault();
    const email = document.getElementById('loginEmail').value;
    const pass = document.getElementById('loginPassword').value;
    if (email === 'admin@clinic.com' && pass === 'admin123') {
      DataService.setSession({ email, name: 'د. عبد الرحمن نبيل', role: 'admin' });
      showApp();
    } else {
      alert('بيانات الدخول غلط. جرب: admin@clinic.com / admin123');
    }
  });

  document.getElementById('logoutBtn').addEventListener('click', function() {
    DataService.clearSession();
    document.getElementById('appWrapper').classList.remove('active');
    document.getElementById('loginPage').style.display = 'flex';
  });
}

function showApp() {
  document.getElementById('loginPage').style.display = 'none';
  document.getElementById('appWrapper').classList.add('active');
  navigateTo('overview');
  updateNotifBadge();
  populateBranchFilters();
}

/* ═══════════════════════════════════════
   التنقل بين الصفحات
   ═══════════════════════════════════════ */
function initNavigation() {
  document.querySelectorAll('.nav-item[data-page]').forEach(item => {
    item.addEventListener('click', () => {
      navigateTo(item.dataset.page);
    });
  });
}

function navigateTo(page) {
  currentPage = page;

  // تحديث الـ nav
  document.querySelectorAll('.nav-item').forEach(n => n.classList.remove('active'));
  document.querySelector(`.nav-item[data-page="${page}"]`)?.classList.add('active');

  // تحديث العنوان
  document.getElementById('pageTitle').textContent = PAGE_TITLES[page] || '';

  // إظهار الشاشة
  document.querySelectorAll('.screen').forEach(s => {
    s.classList.remove('active');
  });
  const screen = document.getElementById('screen-' + page);
  if (screen) {
    // نضيف timeout صغير عشان الـ animation يشتغل
    requestAnimationFrame(() => {
      screen.classList.add('active');
    });
  }

  // تحميل البيانات
  switch (page) {
    case 'overview': renderOverview(); break;
    case 'branches': renderBranches(); break;
    case 'staff': renderStaff(); break;
    case 'patients': renderPatients(); break;
    case 'services': renderServices(); break;
    case 'reports': renderReports(); break;
    case 'profile': renderProfile(); break;
  }
}

/* ═══════════════════════════════════════
   شاشة: الملف الشخصي
   ═══════════════════════════════════════ */
function renderProfile() {
  const session = DataService.getSession();
  if (session) {
    document.getElementById('profileName').value = session.name || 'د. عبد الرحمن نبيل';
    document.getElementById('profileEmail').value = session.email || 'admin@clinic.com';
  }
  document.getElementById('profileCurrentPassword').value = '';
  document.getElementById('profileNewPassword').value = '';
  document.getElementById('profileConfirmPassword').value = '';
}

function saveProfile() {
  const newPass = document.getElementById('profileNewPassword').value;
  const confirmPass = document.getElementById('profileConfirmPassword').value;
  
  if (newPass || confirmPass) {
    if (newPass !== confirmPass) {
      alert('كلمة المرور الجديدة غير متطابقة!');
      return;
    }
  }
  
  const name = document.getElementById('profileName').value;
  const email = document.getElementById('profileEmail').value;
  
  const session = DataService.getSession() || {};
  session.name = name;
  session.email = email;
  DataService.setSession(session);
  
  document.getElementById('userName').textContent = name;
  
  // Clear password fields
  document.getElementById('profileCurrentPassword').value = '';
  document.getElementById('profileNewPassword').value = '';
  document.getElementById('profileConfirmPassword').value = '';
  
  alert('تم حفظ التعديلات بنجاح!');
}

/* ═══════════════════════════════════════
   شاشة: الرئيسية
   ═══════════════════════════════════════ */
function renderOverview() {
  const stats = DataService.getOverviewStats();

  // Count-up animation
  animateValue('statPatients', stats.totalPatients);
  animateValue('statBookings', stats.todayBookings);
  animateValue('statRevenue', stats.monthlyRevenue, true);
  animateValue('statAttendance', stats.attendanceRate, false, '%');

  // الرسومات
  setTimeout(() => {
    renderAllOverviewCharts();
  }, 100);

  // آخر الحجوزات
  const visits = DataService.getRecentVisits(7);
  const branches = DataService.getBranches();
  const patients = DataService.getPatients();
  const tbody = document.getElementById('recentVisitsTable');
  tbody.innerHTML = visits.map(v => {
    const patient = patients.find(p => p.id === v.patientId);
    const branch = branches.find(b => b.id === v.branchId);
    return `<tr>
      <td>${patient ? patient.name : '—'}</td>
      <td>${branch ? branch.name : '—'}</td>
      <td>${v.serviceName}</td>
      <td>${v.doctorName}</td>
      <td>${formatDate(v.date)}</td>
      <td><span class="badge badge-${v.status}"><span class="badge-dot"></span>${STATUS_LABELS[v.status] || v.status}</span></td>
    </tr>`;
  }).join('');
}

function animateValue(elementId, target, isCurrency, suffix) {
  const el = document.getElementById(elementId);
  if (!el) return;
  const duration = 800;
  const start = 0;
  const startTime = performance.now();

  function update(currentTime) {
    const elapsed = currentTime - startTime;
    const progress = Math.min(elapsed / duration, 1);
    // easeOutExpo
    const ease = progress === 1 ? 1 : 1 - Math.pow(2, -10 * progress);
    const current = Math.floor(start + (target - start) * ease);

    if (isCurrency) {
      el.textContent = current.toLocaleString('ar-EG');
    } else {
      el.textContent = current.toLocaleString('ar-EG') + (suffix || '');
    }

    if (progress < 1) {
      requestAnimationFrame(update);
    }
  }

  requestAnimationFrame(update);
}

/* ═══════════════════════════════════════
   شاشة: الفروع
   ═══════════════════════════════════════ */
function renderBranches() {
  let branches = DataService.getBranches();

  // فلترة
  const search = document.getElementById('branchSearch').value.toLowerCase().trim();
  const status = document.getElementById('branchStatusFilter').value;

  if (search) branches = branches.filter(b => b.name.includes(search) || b.address.includes(search));
  if (status !== 'all') branches = branches.filter(b => b.status === status);

  const tbody = document.getElementById('branchesTable');

  if (branches.length === 0) {
    tbody.innerHTML = `<tr><td colspan="6"><div class="empty-state"><h4>لا توجد فروع</h4><p>لم يتم العثور على نتائج مطابقة</p></div></td></tr>`;
    return;
  }

  tbody.innerHTML = branches.map(b => `
    <tr>
      <td style="font-weight:600;">${b.name}</td>
      <td style="max-width:200px;font-size:0.82rem;color:var(--clr-text-secondary);">${b.address}</td>
      <td dir="ltr" style="text-align:right;font-size:0.85rem;">${b.phones.join('<br>')}</td>
      <td>${b.doctorCount || 0}</td>
      <td>
        <span class="badge badge-${b.status}">
          <span class="badge-dot"></span>
          ${b.status === 'active' ? 'نشط' : 'متوقف'}
        </span>
        ${b.maintenanceReason ? `<div style="font-size:0.72rem;color:var(--clr-text-muted);margin-top:3px;max-width:160px;">${b.maintenanceReason}</div>` : ''}
      </td>
      <td>
        <div class="table-actions">
          <button class="btn-icon" data-tooltip="تعديل" onclick="editBranch('${b.id}')">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><path d="M11 4H4a2 2 0 00-2 2v14a2 2 0 002 2h14a2 2 0 002-2v-7"/><path d="M18.5 2.5a2.121 2.121 0 013 3L12 15l-4 1 1-4 9.5-9.5z"/></svg>
          </button>
          ${b.status === 'active' ?
            `<button class="btn-icon" data-tooltip="إيقاف مؤقت" onclick="openMaintenanceModal('${b.id}')">
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><circle cx="12" cy="12" r="10"/><line x1="10" y1="15" x2="10" y2="9"/><line x1="14" y1="15" x2="14" y2="9"/></svg>
            </button>` :
            `<button class="btn-icon" data-tooltip="إعادة تشغيل" onclick="reactivateBranch('${b.id}')">
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><polygon points="5 3 19 12 5 21 5 3"/></svg>
            </button>`
          }
          <button class="btn-icon danger" data-tooltip="حذف" onclick="deleteBranch('${b.id}')">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><polyline points="3 6 5 6 21 6"/><path d="M19 6v14a2 2 0 01-2 2H7a2 2 0 01-2-2V6m3 0V4a2 2 0 012-2h4a2 2 0 012 2v2"/></svg>
          </button>
        </div>
      </td>
    </tr>
  `).join('');
}

function openBranchModal(editId) {
  const modal = document.getElementById('branchModal');
  document.getElementById('branchModalTitle').textContent = editId ? 'تعديل بيانات الفرع' : 'إضافة فرع جديد';
  document.getElementById('branchEditId').value = editId || '';

  // تنظيف
  document.getElementById('branchName').value = '';
  document.getElementById('branchAddress').value = '';
  document.getElementById('branchLat').value = '';
  document.getElementById('branchLng').value = '';

  // أرقام التليفون
  const phonesContainer = document.getElementById('branchPhones');
  phonesContainer.innerHTML = '<div class="phone-row"><input type="tel" class="form-control" placeholder="01XXXXXXXXX" dir="ltr"></div>';

  // مواعيد العمل
  renderHoursGrid();

  if (editId) {
    const branch = DataService.getBranch(editId);
    if (branch) {
      document.getElementById('branchName').value = branch.name;
      document.getElementById('branchAddress').value = branch.address;
      document.getElementById('branchLat').value = branch.lat || '';
      document.getElementById('branchLng').value = branch.lng || '';

      // أرقام التليفون
      if (branch.phones && branch.phones.length > 0) {
        phonesContainer.innerHTML = branch.phones.map(p =>
          `<div class="phone-row"><input type="tel" class="form-control" value="${p}" dir="ltr">${branch.phones.length > 1 ? '<button class="remove-phone-btn" onclick="this.parentElement.remove()">✕</button>' : ''}</div>`
        ).join('');
      }

      // مواعيد العمل
      if (branch.workingHours) {
        renderHoursGrid(branch.workingHours);
      }
    }
  }

  openModal('branchModal');
}

function renderHoursGrid(hours) {
  const grid = document.getElementById('branchHoursGrid');
  grid.innerHTML = DAY_KEYS.map(day => {
    const h = hours ? hours[day] : { open: '09:00', close: '21:00', active: day !== 'friday' };
    return `
      <div class="hours-row" data-day="${day}">
        <input type="checkbox" ${h.active ? 'checked' : ''}>
        <span class="day-name">${DAY_NAMES[day]}</span>
        <input type="time" value="${h.open}" ${!h.active ? 'disabled' : ''}>
        <span style="font-size:0.8rem;color:var(--clr-text-muted);">إلى</span>
        <input type="time" value="${h.close}" ${!h.active ? 'disabled' : ''}>
      </div>
    `;
  }).join('');

  // Toggle الأيام
  grid.querySelectorAll('input[type="checkbox"]').forEach(cb => {
    cb.addEventListener('change', function() {
      const row = this.closest('.hours-row');
      row.querySelectorAll('input[type="time"]').forEach(t => t.disabled = !this.checked);
    });
  });
}

function saveBranch() {
  const editId = document.getElementById('branchEditId').value;
  const name = document.getElementById('branchName').value.trim();
  const address = document.getElementById('branchAddress').value.trim();

  if (!name || !address) {
    alert('الاسم والعنوان مطلوبين');
    return;
  }

  // تجميع الأرقام
  const phones = [];
  document.querySelectorAll('#branchPhones .phone-row input').forEach(inp => {
    if (inp.value.trim()) phones.push(inp.value.trim());
  });

  // تجميع المواعيد
  const workingHours = {};
  document.querySelectorAll('#branchHoursGrid .hours-row').forEach(row => {
    const day = row.dataset.day;
    const active = row.querySelector('input[type="checkbox"]').checked;
    const times = row.querySelectorAll('input[type="time"]');
    workingHours[day] = { open: times[0].value, close: times[1].value, active };
  });

  const data = {
    name, address, phones,
    lat: parseFloat(document.getElementById('branchLat').value) || 0,
    lng: parseFloat(document.getElementById('branchLng').value) || 0,
    workingHours
  };

  if (editId) {
    DataService.updateBranch(editId, data);
  } else {
    DataService.addBranch(data);
  }

  closeModal('branchModal');
  renderBranches();
}

function editBranch(id) {
  openBranchModal(id);
}

function deleteBranch(id) {
  if (confirm('هل أنت متأكد من حذف هذا الفرع؟')) {
    DataService.deleteBranch(id);
    renderBranches();
  }
}

function openMaintenanceModal(branchId) {
  document.getElementById('maintenanceBranchId').value = branchId;
  document.getElementById('maintenanceReason').value = '';
  openModal('maintenanceModal');
}

function confirmMaintenance() {
  const branchId = document.getElementById('maintenanceBranchId').value;
  const reason = document.getElementById('maintenanceReason').value.trim();
  DataService.toggleBranchStatus(branchId, reason);
  closeModal('maintenanceModal');
  renderBranches();
}

function reactivateBranch(id) {
  DataService.toggleBranchStatus(id);
  renderBranches();
}

/* ═══════════════════════════════════════
   شاشة: الطاقم
   ═══════════════════════════════════════ */
function renderStaff() {
  let staff = DataService.getStaff();
  const branches = DataService.getBranches();

  const search = document.getElementById('staffSearch').value.toLowerCase().trim();
  const roleFilter = document.getElementById('staffRoleFilter').value;
  const branchFilter = document.getElementById('staffBranchFilter').value;

  if (search) staff = staff.filter(s => s.name.includes(search));
  if (roleFilter !== 'all') staff = staff.filter(s => s.role === roleFilter);
  if (branchFilter !== 'all') staff = staff.filter(s => s.branchIds.includes(branchFilter));

  const tbody = document.getElementById('staffTable');

  if (staff.length === 0) {
    tbody.innerHTML = `<tr><td colspan="8"><div class="empty-state"><h4>لا توجد نتائج</h4></div></td></tr>`;
    return;
  }

  tbody.innerHTML = staff.map(s => {
    const branchNames = s.branchIds.map(bid => {
      const b = branches.find(br => br.id === bid);
      return b ? b.name.replace('فرع ', '') : '';
    }).filter(Boolean).join('، ');

    return `<tr>
      <td style="font-weight:600;">${s.name}</td>
      <td><span class="badge badge-${s.role}">${ROLE_LABELS[s.role]}</span></td>
      <td style="font-size:0.82rem;color:var(--clr-text-secondary);">${s.specialty || '—'}</td>
      <td style="font-size:0.82rem;">${branchNames}</td>
      <td dir="ltr" style="text-align:right;font-size:0.85rem;">${s.phone}</td>
      <td style="font-size:0.82rem;">${PERMISSION_LABELS[s.permissions]}</td>
      <td><span class="badge badge-${s.status === 'active' ? 'active' : 'inactive'}"><span class="badge-dot"></span>${s.status === 'active' ? 'نشط' : 'غير نشط'}</span></td>
      <td>
        <div class="table-actions">
          <button class="btn-icon" data-tooltip="تعديل" onclick="editStaff('${s.id}')">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><path d="M11 4H4a2 2 0 00-2 2v14a2 2 0 002 2h14a2 2 0 002-2v-7"/><path d="M18.5 2.5a2.121 2.121 0 013 3L12 15l-4 1 1-4 9.5-9.5z"/></svg>
          </button>
          <button class="btn-icon danger" data-tooltip="حذف" onclick="deleteStaff('${s.id}')">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><polyline points="3 6 5 6 21 6"/><path d="M19 6v14a2 2 0 01-2 2H7a2 2 0 01-2-2V6m3 0V4a2 2 0 012-2h4a2 2 0 012 2v2"/></svg>
          </button>
        </div>
      </td>
    </tr>`;
  }).join('');
}

function openStaffModal(editId) {
  document.getElementById('staffModalTitle').textContent = editId ? 'تعديل بيانات الموظف' : 'إضافة موظف جديد';
  document.getElementById('staffEditId').value = editId || '';
  document.getElementById('staffName').value = '';
  document.getElementById('staffRole').value = '';
  document.getElementById('staffSpecialty').value = '';
  document.getElementById('staffPhone').value = '';
  document.getElementById('staffEmail').value = '';
  document.getElementById('staffPermissions').value = 'view';

  // جدول مواعيد الفروع
  renderStaffSchedule();

  if (editId) {
    const member = DataService.getStaffMember(editId);
    if (member) {
      document.getElementById('staffName').value = member.name;
      document.getElementById('staffRole').value = member.role;
      document.getElementById('staffSpecialty').value = member.specialty || '';
      document.getElementById('staffPhone').value = member.phone;
      document.getElementById('staffEmail').value = member.email;
      document.getElementById('staffPermissions').value = member.permissions;
      renderStaffSchedule(member.branchIds, member.schedule);
    }
  }

  openModal('staffModal');
}

function renderStaffSchedule(selectedBranches, schedule) {
  const branches = DataService.getBranches();
  const grid = document.getElementById('staffScheduleGrid');
  const daysShort = { saturday: 'سبت', sunday: 'أحد', monday: 'اثنين', tuesday: 'ثلاثاء', wednesday: 'أربعاء', thursday: 'خميس' };

  grid.innerHTML = branches.filter(b => b.status === 'active').map(b => {
    const selected = selectedBranches ? selectedBranches.includes(b.id) : false;
    const branchSchedule = schedule ? (schedule[b.id] || []) : [];

    return `
      <div class="schedule-branch-row" data-branch-id="${b.id}">
        <label class="form-switch" style="margin-bottom:8px;">
          <input type="checkbox" class="branch-toggle" ${selected ? 'checked' : ''}>
          <span class="switch-track"></span>
          <span class="switch-label branch-label">${b.name}</span>
        </label>
        <div class="schedule-days" style="${selected ? '' : 'display:none;'}">
          ${Object.entries(daysShort).map(([key, label]) =>
            `<span class="schedule-day-chip ${branchSchedule.includes(key) ? 'selected' : ''}" data-day="${key}">${label}</span>`
          ).join('')}
        </div>
      </div>
    `;
  }).join('');

  // Toggle days visibility
  grid.querySelectorAll('.branch-toggle').forEach(cb => {
    cb.addEventListener('change', function() {
      const days = this.closest('.schedule-branch-row').querySelector('.schedule-days');
      days.style.display = this.checked ? '' : 'none';
    });
  });

  // Toggle day chips
  grid.querySelectorAll('.schedule-day-chip').forEach(chip => {
    chip.addEventListener('click', function() {
      this.classList.toggle('selected');
    });
  });
}

function saveStaff() {
  const editId = document.getElementById('staffEditId').value;
  const name = document.getElementById('staffName').value.trim();
  const role = document.getElementById('staffRole').value;

  if (!name || !role) {
    alert('الاسم والدور مطلوبين');
    return;
  }

  // تجميع الفروع والمواعيد
  const branchIds = [];
  const schedule = {};
  document.querySelectorAll('#staffScheduleGrid .schedule-branch-row').forEach(row => {
    const bid = row.dataset.branchId;
    const checked = row.querySelector('.branch-toggle').checked;
    if (checked) {
      branchIds.push(bid);
      schedule[bid] = [];
      row.querySelectorAll('.schedule-day-chip.selected').forEach(chip => {
        schedule[bid].push(chip.dataset.day);
      });
    }
  });

  const data = {
    name, role,
    specialty: document.getElementById('staffSpecialty').value.trim(),
    phone: document.getElementById('staffPhone').value.trim(),
    email: document.getElementById('staffEmail').value.trim(),
    permissions: document.getElementById('staffPermissions').value,
    branchIds, schedule
  };

  if (editId) {
    DataService.updateStaff(editId, data);
  } else {
    DataService.addStaff(data);
  }

  closeModal('staffModal');
  renderStaff();
}

function editStaff(id) { openStaffModal(id); }

function deleteStaff(id) {
  if (confirm('هل أنت متأكد من حذف هذا الموظف؟')) {
    DataService.deleteStaff(id);
    renderStaff();
  }
}

/* ═══════════════════════════════════════
   شاشة: المرضى
   ═══════════════════════════════════════ */
function renderPatients() {
  let patients = DataService.getPatients();
  const branches = DataService.getBranches();

  const search = document.getElementById('patientSearch').value.toLowerCase().trim();
  const branchFilter = document.getElementById('patientBranchFilter').value;

  if (search) patients = DataService.searchPatients(search);
  if (branchFilter !== 'all') patients = patients.filter(p => p.branchId === branchFilter);

  const tbody = document.getElementById('patientsTable');

  if (patients.length === 0) {
    tbody.innerHTML = `<tr><td colspan="6"><div class="empty-state"><h4>لا توجد نتائج</h4></div></td></tr>`;
    return;
  }

  tbody.innerHTML = patients.map(p => {
    const branch = branches.find(b => b.id === p.branchId);
    return `<tr class="clickable-row" onclick="openPatientPanel('${p.id}')">
      <td style="font-weight:600;">${p.name}</td>
      <td dir="ltr" style="text-align:right;font-size:0.85rem;">${p.phone}</td>
      <td style="font-size:0.82rem;">${branch ? branch.name.replace('فرع ', '') : '—'}</td>
      <td>${p.visitCount}</td>
      <td>${formatDate(p.lastVisit)}</td>
      <td style="font-size:0.82rem;color:var(--clr-text-secondary);">${formatDate(p.registeredAt)}</td>
    </tr>`;
  }).join('');
}

function openPatientPanel(patientId) {
  const patient = DataService.getPatient(patientId);
  if (!patient) return;

  const branches = DataService.getBranches();
  const branch = branches.find(b => b.id === patient.branchId);

  document.getElementById('patientPanelName').textContent = patient.name;

  // البيانات الشخصية
  const infoGrid = document.getElementById('patientInfoGrid');
  infoGrid.innerHTML = `
    <div class="patient-info-item"><span class="info-label">التليفون</span><span class="info-value" dir="ltr" style="text-align:right;">${patient.phone}</span></div>
    <div class="patient-info-item"><span class="info-label">النوع</span><span class="info-value">${patient.gender === 'male' ? 'ذكر' : 'أنثى'}</span></div>
    <div class="patient-info-item"><span class="info-label">تاريخ الميلاد</span><span class="info-value">${formatDate(patient.birthDate)}</span></div>
    <div class="patient-info-item"><span class="info-label">الفرع</span><span class="info-value">${branch ? branch.name : '—'}</span></div>
    <div class="patient-info-item"><span class="info-label">عدد الزيارات</span><span class="info-value">${patient.visitCount}</span></div>
    <div class="patient-info-item"><span class="info-label">تاريخ التسجيل</span><span class="info-value">${formatDate(patient.registeredAt)}</span></div>
  `;

  // سجل الزيارات
  const visits = DataService.getPatientVisits(patientId);
  const timeline = document.getElementById('patientVisitTimeline');

  if (visits.length === 0) {
    timeline.innerHTML = '<p style="color:var(--clr-text-muted);font-size:0.85rem;">لا توجد زيارات مسجلة</p>';
  } else {
    timeline.innerHTML = visits.map(v => {
      const vBranch = branches.find(b => b.id === v.branchId);
      return `
        <div class="visit-timeline-item">
          <div class="visit-date">${formatDate(v.date)} — ${v.time}</div>
          <div class="visit-detail">
            <strong>${v.serviceName}</strong> — ${v.doctorName}
            <span class="badge badge-${v.status}" style="margin-right:8px;font-size:0.7rem;">${STATUS_LABELS[v.status]}</span>
          </div>
          <div class="visit-detail" style="font-size:0.78rem;color:var(--clr-text-secondary);">${vBranch ? vBranch.name : ''}</div>
          ${v.notes ? `<div class="visit-notes">${v.notes}</div>` : ''}
        </div>
      `;
    }).join('');
  }

  document.getElementById('patientPanel').classList.add('show');
  document.getElementById('patientPanelOverlay').classList.add('show');
}

function closePatientPanel() {
  document.getElementById('patientPanel').classList.remove('show');
  document.getElementById('patientPanelOverlay').classList.remove('show');
}

/* ═══════════════════════════════════════
   شاشة: الخدمات
   ═══════════════════════════════════════ */
function renderServices() {
  let services = DataService.getServices();

  const search = document.getElementById('serviceSearch').value.toLowerCase().trim();
  const typeFilter = document.getElementById('serviceTypeFilter').value;

  if (search) services = services.filter(s => s.name.includes(search));
  if (typeFilter !== 'all') services = services.filter(s => s.type === typeFilter);

  const tbody = document.getElementById('servicesTable');

  if (services.length === 0) {
    tbody.innerHTML = `<tr><td colspan="5"><div class="empty-state"><h4>لا توجد خدمات</h4></div></td></tr>`;
    return;
  }

  tbody.innerHTML = services.map(s => `
    <tr>
      <td style="font-weight:600;">${s.name}</td>
      <td><span class="badge" style="background:rgba(27,73,101,0.06);color:var(--clr-primary);">${SERVICE_TYPE_LABELS[s.type] || s.type}</span></td>
      <td style="font-weight:600;">${s.basePrice.toLocaleString('ar-EG')} ج.م</td>
      <td>${s.uniformPrice ? '<span style="color:var(--clr-success);">✓ موحد</span>' : '<span style="color:var(--clr-warning);">مختلف</span>'}</td>
      <td>
        <div class="table-actions">
          <button class="btn-icon" data-tooltip="تعديل" onclick="editService('${s.id}')">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><path d="M11 4H4a2 2 0 00-2 2v14a2 2 0 002 2h14a2 2 0 002-2v-7"/><path d="M18.5 2.5a2.121 2.121 0 013 3L12 15l-4 1 1-4 9.5-9.5z"/></svg>
          </button>
          <button class="btn-icon danger" data-tooltip="حذف" onclick="deleteService('${s.id}')">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><polyline points="3 6 5 6 21 6"/><path d="M19 6v14a2 2 0 01-2 2H7a2 2 0 01-2-2V6m3 0V4a2 2 0 012-2h4a2 2 0 012 2v2"/></svg>
          </button>
        </div>
      </td>
    </tr>
  `).join('');
}

function openServiceModal(editId) {
  document.getElementById('serviceModalTitle').textContent = editId ? 'تعديل الخدمة' : 'إضافة خدمة جديدة';
  document.getElementById('serviceEditId').value = editId || '';
  document.getElementById('serviceName').value = '';
  document.getElementById('serviceType').value = '';
  document.getElementById('servicePrice').value = '';
  document.getElementById('serviceUniform').checked = true;
  document.getElementById('branchPricesSection').style.display = 'none';

  renderBranchPricesGrid();

  if (editId) {
    const service = DataService.getService(editId);
    if (service) {
      document.getElementById('serviceName').value = service.name;
      document.getElementById('serviceType').value = service.type;
      document.getElementById('servicePrice').value = service.basePrice;
      document.getElementById('serviceUniform').checked = service.uniformPrice;
      if (!service.uniformPrice) {
        document.getElementById('branchPricesSection').style.display = 'block';
        renderBranchPricesGrid(service.branchPrices);
      }
    }
  }

  openModal('serviceModal');
}

function renderBranchPricesGrid(prices) {
  const branches = DataService.getBranches();
  const grid = document.getElementById('branchPricesGrid');
  grid.innerHTML = branches.filter(b => b.status === 'active').map(b => `
    <div class="branch-price-row">
      <span class="branch-name">${b.name}</span>
      <input type="number" class="branch-price-input" data-branch-id="${b.id}" value="${prices ? (prices[b.id] || '') : ''}" placeholder="السعر" dir="ltr">
      <span style="font-size:0.82rem;color:var(--clr-text-muted);">ج.م</span>
    </div>
  `).join('');
}

function saveService() {
  const editId = document.getElementById('serviceEditId').value;
  const name = document.getElementById('serviceName').value.trim();
  const type = document.getElementById('serviceType').value;
  const basePrice = parseInt(document.getElementById('servicePrice').value) || 0;
  const uniformPrice = document.getElementById('serviceUniform').checked;

  if (!name || !type || !basePrice) {
    alert('الاسم والنوع والسعر مطلوبين');
    return;
  }

  const branchPrices = {};
  if (!uniformPrice) {
    document.querySelectorAll('.branch-price-input').forEach(inp => {
      if (inp.value) branchPrices[inp.dataset.branchId] = parseInt(inp.value);
    });
  }

  const data = { name, type, basePrice, uniformPrice, branchPrices };

  if (editId) {
    DataService.updateService(editId, data);
  } else {
    DataService.addService(data);
  }

  closeModal('serviceModal');
  renderServices();
}

function editService(id) { openServiceModal(id); }

function deleteService(id) {
  if (confirm('هل أنت متأكد من حذف هذه الخدمة؟')) {
    DataService.deleteService(id);
    renderServices();
  }
}

/* ═══════════════════════════════════════
   شاشة: التقارير
   ═══════════════════════════════════════ */
function renderReports() {
  const period = document.getElementById('reportPeriod').value;
  const branchId = document.getElementById('reportBranch').value;

  const report = DataService.getRevenueReport(period, branchId);
  const topBranch = DataService.getTopBranch(period);

  // بطاقات الإحصاء
  const statsGrid = document.getElementById('reportStats');
  statsGrid.innerHTML = `
    <div class="report-stat-card highlight">
      <div class="report-stat-label">إجمالي الإيرادات</div>
      <div class="report-stat-value">${report.totalRevenue.toLocaleString('ar-EG')}</div>
      <div class="report-stat-sub">جنيه مصري</div>
    </div>
    <div class="report-stat-card">
      <div class="report-stat-label">متوسط الإيراد اليومي</div>
      <div class="report-stat-value">${report.avgDailyRevenue.toLocaleString('ar-EG')}</div>
      <div class="report-stat-sub">ج.م / يوم</div>
    </div>
    <div class="report-stat-card">
      <div class="report-stat-label">أعلى فرع إيراداً</div>
      <div class="report-stat-value" style="font-size:1.05rem;">${topBranch.name.replace('فرع ', '')}</div>
      <div class="report-stat-sub">${topBranch.total.toLocaleString('ar-EG')} ج.م</div>
    </div>
    <div class="report-stat-card">
      <div class="report-stat-label">عدد الحجوزات</div>
      <div class="report-stat-value">${report.totalBookings.toLocaleString('ar-EG')}</div>
      <div class="report-stat-sub">حضور ${report.attendanceRate}% — إلغاء ${report.cancelRate}%</div>
    </div>
    <div class="report-stat-card">
      <div class="report-stat-label">نسبة الحضور</div>
      <div class="report-stat-value">${report.attendanceRate}%</div>
      <div class="report-stat-sub">من إجمالي الحجوزات</div>
    </div>
    <div class="report-stat-card">
      <div class="report-stat-label">نسبة الإلغاء</div>
      <div class="report-stat-value">${report.cancelRate}%</div>
      <div class="report-stat-sub">${report.totalCancelled.toLocaleString('ar-EG')} حجز ملغي</div>
    </div>
    <div class="report-stat-card">
      <div class="report-stat-label">لم يحضر</div>
      <div class="report-stat-value">${report.totalNoShow.toLocaleString('ar-EG')}</div>
      <div class="report-stat-sub">مريض</div>
    </div>
    <div class="report-stat-card">
      <div class="report-stat-label">متوسط وقت الانتظار</div>
      <div class="report-stat-value">${report.avgWaitTime}</div>
      <div class="report-stat-sub">دقيقة</div>
    </div>
  `;

  // الرسومات البيانية
  setTimeout(() => {
    renderAllReportCharts(report, branchId);
  }, 100);
}

/* ═══════════════════════════════════════
   الإشعارات
   ═══════════════════════════════════════ */
function updateNotifBadge() {
  const count = DataService.getUnreadCount();
  const badge = document.getElementById('notifBadge');
  badge.textContent = count;
  badge.classList.toggle('hidden', count === 0);
}

function renderNotifications() {
  const notifs = DataService.getNotifications();
  const list = document.getElementById('notifList');

  const iconMap = {
    booking: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><rect x="3" y="4" width="18" height="18" rx="2"/><path d="M16 2v4M8 2v4M3 10h18"/></svg>`,
    cancel: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><circle cx="12" cy="12" r="10"/><line x1="15" y1="9" x2="9" y2="15"/><line x1="9" y1="9" x2="15" y2="15"/></svg>`,
    warning: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><path d="M10.29 3.86L1.82 18a2 2 0 001.71 3h16.94a2 2 0 001.71-3L13.71 3.86a2 2 0 00-3.42 0z"/><line x1="12" y1="9" x2="12" y2="13"/><line x1="12" y1="17" x2="12.01" y2="17"/></svg>`,
    system: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><circle cx="12" cy="12" r="3"/><path d="M19.4 15a1.65 1.65 0 00.33 1.82l.06.06a2 2 0 01-2.83 2.83l-.06-.06a1.65 1.65 0 00-1.82-.33 1.65 1.65 0 00-1 1.51V21a2 2 0 01-4 0v-.09A1.65 1.65 0 009 19.4a1.65 1.65 0 00-1.82.33l-.06.06a2 2 0 01-2.83-2.83l.06-.06A1.65 1.65 0 004.68 15a1.65 1.65 0 00-1.51-1H3a2 2 0 010-4h.09A1.65 1.65 0 004.6 9a1.65 1.65 0 00-.33-1.82l-.06-.06a2 2 0 012.83-2.83l.06.06A1.65 1.65 0 009 4.68a1.65 1.65 0 001-1.51V3a2 2 0 014 0v.09a1.65 1.65 0 001 1.51 1.65 1.65 0 001.82-.33l.06-.06a2 2 0 012.83 2.83l-.06.06A1.65 1.65 0 0019.4 9a1.65 1.65 0 001.51 1H21a2 2 0 010 4h-.09a1.65 1.65 0 00-1.51 1z"/></svg>`
  };

  list.innerHTML = notifs.slice(0, 7).map(n => `
    <div class="notif-item ${n.read ? '' : 'unread'}" onclick="markNotifRead('${n.id}')">
      <div class="notif-icon-wrap ${n.type}">${iconMap[n.type] || iconMap.system}</div>
      <div class="notif-content">
        <div class="notif-title">${n.title}</div>
        <div class="notif-message">${n.message}</div>
        <div class="notif-time">${formatTimeAgo(n.time)}</div>
      </div>
    </div>
  `).join('');
}

function markNotifRead(id) {
  DataService.markAsRead(id);
  updateNotifBadge();
  renderNotifications();
}

function markAllNotifRead() {
  DataService.markAllRead();
  updateNotifBadge();
  renderNotifications();
}

/* ═══════════════════════════════════════
   Modals — فتح/إغلاق
   ═══════════════════════════════════════ */
function openModal(id) {
  document.getElementById(id).classList.add('show');
}

function closeModal(id) {
  document.getElementById(id).classList.remove('show');
}

/* ═══════════════════════════════════════
   أدوات مساعدة
   ═══════════════════════════════════════ */
function formatDate(dateStr) {
  if (!dateStr) return '—';
  const d = new Date(dateStr);
  if (isNaN(d)) return dateStr;
  const months = ['يناير','فبراير','مارس','أبريل','مايو','يونيو','يوليو','أغسطس','سبتمبر','أكتوبر','نوفمبر','ديسمبر'];
  return `${d.getDate()} ${months[d.getMonth()]} ${d.getFullYear()}`;
}

function formatTimeAgo(isoStr) {
  const diff = Date.now() - new Date(isoStr).getTime();
  const mins = Math.floor(diff / 60000);
  if (mins < 1) return 'الآن';
  if (mins < 60) return `منذ ${mins} دقيقة`;
  const hours = Math.floor(mins / 60);
  if (hours < 24) return `منذ ${hours} ساعة`;
  const days = Math.floor(hours / 24);
  if (days < 7) return `منذ ${days} يوم`;
  return formatDate(isoStr);
}

function populateBranchFilters() {
  const branches = DataService.getBranches();
  const options = branches.map(b => `<option value="${b.id}">${b.name}</option>`).join('');

  ['staffBranchFilter', 'patientBranchFilter', 'reportBranch'].forEach(id => {
    const select = document.getElementById(id);
    if (select) {
      const firstOption = select.querySelector('option:first-child').outerHTML;
      select.innerHTML = firstOption + options;
    }
  });
}

/* ═══════════════════════════════════════
   تصدير التقارير
   ═══════════════════════════════════════ */
function exportCSV() {
  const period = document.getElementById('reportPeriod').value;
  const branchId = document.getElementById('reportBranch').value;
  const report = DataService.getRevenueReport(period, branchId);

  let csv = '\uFEFF'; // BOM for Arabic
  csv += 'التاريخ,الفرع,الإيرادات,الحجوزات,الحضور,الإلغاء\n';
  report.rawData.forEach(r => {
    const branch = DataService.getBranch(r.branchId);
    csv += `${r.date},${branch ? branch.name : ''},${r.amount},${r.bookings},${r.attended},${r.cancelled}\n`;
  });

  const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
  const link = document.createElement('a');
  link.href = URL.createObjectURL(blob);
  link.download = `تقرير_${period}_${new Date().toISOString().split('T')[0]}.csv`;
  link.click();
}

function exportPDF() {
  // PDF export — يحتاج مكتبة خارجية، بنعمل print كبديل
  window.print();
}

/* ═══════════════════════════════════════
   التهيئة الرئيسية
   ═══════════════════════════════════════ */
document.addEventListener('DOMContentLoaded', function() {
  initAuth();
  initNavigation();

  // أزرار الإضافة
  document.getElementById('addBranchBtn').addEventListener('click', () => openBranchModal());
  document.getElementById('addStaffBtn').addEventListener('click', () => openStaffModal());
  document.getElementById('addServiceBtn').addEventListener('click', () => openServiceModal());

  // حفظ
  document.getElementById('saveBranchBtn').addEventListener('click', saveBranch);
  document.getElementById('saveStaffBtn').addEventListener('click', saveStaff);
  document.getElementById('saveServiceBtn').addEventListener('click', saveService);
  document.getElementById('confirmMaintenanceBtn').addEventListener('click', confirmMaintenance);

  // إشعارات
  document.getElementById('notifBtn').addEventListener('click', function(e) {
    e.stopPropagation();
    const dd = document.getElementById('notifDropdown');
    dd.classList.toggle('show');
    if (dd.classList.contains('show')) renderNotifications();
  });
  document.getElementById('markAllReadBtn').addEventListener('click', markAllNotifRead);

  // قائمة المستخدم
  document.getElementById('userMenu').addEventListener('click', function(e) {
    e.stopPropagation();
    document.getElementById('userDropdown').classList.toggle('show');
  });

  document.getElementById('profileBtn').addEventListener('click', function() {
    navigateTo('profile');
    document.getElementById('userDropdown').classList.remove('show');
  });

  document.getElementById('passwordBtn').addEventListener('click', function() {
    navigateTo('profile');
    document.getElementById('userDropdown').classList.remove('show');
    setTimeout(() => {
      document.getElementById('profileCurrentPassword').focus();
    }, 300);
  });

  // حفظ الملف الشخصي
  if (document.getElementById('saveProfileBtn')) {
    document.getElementById('saveProfileBtn').addEventListener('click', saveProfile);
  }

  // إغلاق الدروب داون عند الضغط برا
  document.addEventListener('click', function() {
    document.getElementById('notifDropdown').classList.remove('show');
    document.getElementById('userDropdown').classList.remove('show');
  });

  // إغلاق المودال عند الضغط على الـ overlay
  document.querySelectorAll('.modal-overlay').forEach(overlay => {
    overlay.addEventListener('click', function(e) {
      if (e.target === this) this.classList.remove('show');
    });
  });

  // إغلاق لوحة المريض
  document.getElementById('closePatientPanel').addEventListener('click', closePatientPanel);
  document.getElementById('patientPanelOverlay').addEventListener('click', closePatientPanel);

  // إضافة رقم تليفون
  document.getElementById('addPhoneBtn').addEventListener('click', function() {
    const container = document.getElementById('branchPhones');
    const row = document.createElement('div');
    row.className = 'phone-row';
    row.innerHTML = `<input type="tel" class="form-control" placeholder="01XXXXXXXXX" dir="ltr"><button class="remove-phone-btn" onclick="this.parentElement.remove()">✕</button>`;
    container.appendChild(row);
  });

  // Toggle أسعار الفروع
  document.getElementById('serviceUniform').addEventListener('change', function() {
    document.getElementById('branchPricesSection').style.display = this.checked ? 'none' : 'block';
    if (!this.checked) renderBranchPricesGrid();
  });

  // فلترة الجداول (بحث + فلاتر)
  ['branchSearch', 'branchStatusFilter'].forEach(id => {
    document.getElementById(id).addEventListener('input', renderBranches);
    document.getElementById(id).addEventListener('change', renderBranches);
  });

  ['staffSearch', 'staffRoleFilter', 'staffBranchFilter'].forEach(id => {
    document.getElementById(id).addEventListener('input', renderStaff);
    document.getElementById(id).addEventListener('change', renderStaff);
  });

  document.getElementById('patientSearch').addEventListener('input', renderPatients);
  document.getElementById('patientBranchFilter').addEventListener('change', renderPatients);

  ['serviceSearch', 'serviceTypeFilter'].forEach(id => {
    document.getElementById(id).addEventListener('input', renderServices);
    document.getElementById(id).addEventListener('change', renderServices);
  });

  // فلاتر التقارير
  document.getElementById('reportPeriod').addEventListener('change', renderReports);
  document.getElementById('reportBranch').addEventListener('change', renderReports);

  // تصدير
  document.getElementById('exportCSV').addEventListener('click', exportCSV);
  document.getElementById('exportPDF').addEventListener('click', exportPDF);

  // البحث العام
  document.getElementById('globalSearch').addEventListener('input', function() {
    const q = this.value.trim();
    if (q.length >= 2) {
      // بحث في المرضى
      const results = DataService.searchPatients(q);
      if (results.length > 0) {
        navigateTo('patients');
        document.getElementById('patientSearch').value = q;
        renderPatients();
      }
    }
  });
});
