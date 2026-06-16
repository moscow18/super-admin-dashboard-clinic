/* ═══════════════════════════════════════════════════════════════
   data.js — طبقة البيانات (localStorage + Seed)
   قابلة للاستبدال بـ Supabase Client بدون تغيير الواجهة
   ═══════════════════════════════════════════════════════════════ */

const STORAGE_KEYS = {
  BRANCHES: 'clinic_branches',
  STAFF: 'clinic_staff',
  SERVICES: 'clinic_services',
  PATIENTS: 'clinic_patients',
  VISITS: 'clinic_visits',
  NOTIFICATIONS: 'clinic_notifications',
  REVENUE: 'clinic_revenue',
  BOOKINGS: 'clinic_bookings',
  SESSION: 'clinic_session'
};

/* ─── أدوات مساعدة ─── */
function generateId() {
  return Date.now().toString(36) + Math.random().toString(36).substr(2, 9);
}

function getFromStorage(key) {
  try {
    const data = localStorage.getItem(key);
    return data ? JSON.parse(data) : null;
  } catch { return null; }
}

function saveToStorage(key, data) {
  localStorage.setItem(key, JSON.stringify(data));
}

/* ─── البيانات التجريبية (Seed Data) ─── */
function getSeedBranches() {
  return [
    {
      id: 'br_01', name: 'فرع مصر الجديدة', address: '٤٥ شارع الحجاز، مصر الجديدة، القاهرة',
      phones: ['01012345678', '01112345678'], lat: 30.0876, lng: 31.3230,
      status: 'active', maintenanceReason: '',
      workingHours: {
        saturday: { open: '09:00', close: '21:00', active: true },
        sunday: { open: '09:00', close: '21:00', active: true },
        monday: { open: '09:00', close: '21:00', active: true },
        tuesday: { open: '09:00', close: '21:00', active: true },
        wednesday: { open: '09:00', close: '21:00', active: true },
        thursday: { open: '09:00', close: '17:00', active: true },
        friday: { open: '00:00', close: '00:00', active: false }
      },
      doctorCount: 3, createdAt: '2024-01-15'
    },
    {
      id: 'br_02', name: 'فرع المعادي', address: '١٢ شارع النصر، المعادي، القاهرة',
      phones: ['01023456789'], lat: 29.9602, lng: 31.2569,
      status: 'active', maintenanceReason: '',
      workingHours: {
        saturday: { open: '10:00', close: '22:00', active: true },
        sunday: { open: '10:00', close: '22:00', active: true },
        monday: { open: '10:00', close: '22:00', active: true },
        tuesday: { open: '10:00', close: '22:00', active: true },
        wednesday: { open: '10:00', close: '22:00', active: true },
        thursday: { open: '10:00', close: '18:00', active: true },
        friday: { open: '00:00', close: '00:00', active: false }
      },
      doctorCount: 2, createdAt: '2024-03-20'
    },
    {
      id: 'br_03', name: 'فرع مدينة نصر', address: '٧٨ شارع عباس العقاد، مدينة نصر، القاهرة',
      phones: ['01034567890', '01134567890'], lat: 30.0561, lng: 31.3456,
      status: 'active', maintenanceReason: '',
      workingHours: {
        saturday: { open: '08:00', close: '20:00', active: true },
        sunday: { open: '08:00', close: '20:00', active: true },
        monday: { open: '08:00', close: '20:00', active: true },
        tuesday: { open: '08:00', close: '20:00', active: true },
        wednesday: { open: '08:00', close: '20:00', active: true },
        thursday: { open: '08:00', close: '16:00', active: true },
        friday: { open: '00:00', close: '00:00', active: false }
      },
      doctorCount: 3, createdAt: '2024-06-10'
    },
    {
      id: 'br_04', name: 'فرع ٦ أكتوبر', address: '٢٣ المحور المركزي، الحي المتميز، ٦ أكتوبر',
      phones: ['01045678901'], lat: 29.9728, lng: 30.9425,
      status: 'maintenance', maintenanceReason: 'تجديدات وصيانة دورية — متوقع الانتهاء ١٥ يوليو',
      workingHours: {
        saturday: { open: '09:00', close: '21:00', active: true },
        sunday: { open: '09:00', close: '21:00', active: true },
        monday: { open: '09:00', close: '21:00', active: true },
        tuesday: { open: '09:00', close: '21:00', active: true },
        wednesday: { open: '09:00', close: '21:00', active: true },
        thursday: { open: '09:00', close: '15:00', active: true },
        friday: { open: '00:00', close: '00:00', active: false }
      },
      doctorCount: 2, createdAt: '2025-01-05'
    }
  ];
}

function getSeedStaff() {
  return [
    { id: 'st_01', name: 'د. أحمد محمود حسن', role: 'doctor', branchIds: ['br_01', 'br_03'], phone: '01055001001', email: 'dr.ahmed@clinic.com', permissions: 'admin', status: 'active', specialty: 'باطنة وجهاز هضمي', schedule: { br_01: ['saturday','sunday','monday'], br_03: ['tuesday','wednesday','thursday'] } },
    { id: 'st_02', name: 'د. سارة عبد الرحمن', role: 'doctor', branchIds: ['br_01', 'br_02'], phone: '01055002002', email: 'dr.sara@clinic.com', permissions: 'admin', status: 'active', specialty: 'أمراض قلب', schedule: { br_01: ['tuesday','wednesday','thursday'], br_02: ['saturday','sunday','monday'] } },
    { id: 'st_03', name: 'د. محمد عبد العزيز', role: 'doctor', branchIds: ['br_02', 'br_03'], phone: '01055003003', email: 'dr.moh@clinic.com', permissions: 'admin', status: 'active', specialty: 'جراحة عامة', schedule: { br_02: ['tuesday','wednesday','thursday'], br_03: ['saturday','sunday','monday'] } },
    { id: 'st_04', name: 'د. نورهان السيد', role: 'doctor', branchIds: ['br_03', 'br_04'], phone: '01055004004', email: 'dr.nour@clinic.com', permissions: 'admin', status: 'active', specialty: 'أطفال', schedule: { br_03: ['saturday','sunday'], br_04: ['monday','tuesday','wednesday','thursday'] } },
    { id: 'st_05', name: 'منى حسين', role: 'receptionist', branchIds: ['br_01'], phone: '01066001001', email: 'mona@clinic.com', permissions: 'view', status: 'active', specialty: '', schedule: { br_01: ['saturday','sunday','monday','tuesday','wednesday','thursday'] } },
    { id: 'st_06', name: 'أحمد فؤاد', role: 'receptionist', branchIds: ['br_02'], phone: '01066002002', email: 'ahmedf@clinic.com', permissions: 'edit', status: 'active', specialty: '', schedule: { br_02: ['saturday','sunday','monday','tuesday','wednesday','thursday'] } },
    { id: 'st_07', name: 'فاطمة الزهراء', role: 'receptionist', branchIds: ['br_03'], phone: '01066003003', email: 'fatma@clinic.com', permissions: 'view', status: 'active', specialty: '', schedule: { br_03: ['saturday','sunday','monday','tuesday','wednesday','thursday'] } },
    { id: 'st_08', name: 'كريم طارق', role: 'receptionist', branchIds: ['br_04'], phone: '01066004004', email: 'karim@clinic.com', permissions: 'view', status: 'inactive', specialty: '', schedule: { br_04: ['saturday','sunday','monday','tuesday','wednesday','thursday'] } },
    { id: 'st_09', name: 'هدى عبد الله', role: 'nurse', branchIds: ['br_01'], phone: '01077001001', email: 'hoda@clinic.com', permissions: 'view', status: 'active', specialty: '', schedule: { br_01: ['saturday','sunday','monday','tuesday','wednesday','thursday'] } },
    { id: 'st_10', name: 'ياسمين خالد', role: 'nurse', branchIds: ['br_02'], phone: '01077002002', email: 'yasmin@clinic.com', permissions: 'view', status: 'active', specialty: '', schedule: { br_02: ['saturday','sunday','monday','tuesday','wednesday','thursday'] } },
    { id: 'st_11', name: 'عمرو سعيد', role: 'nurse', branchIds: ['br_03'], phone: '01077003003', email: 'amr@clinic.com', permissions: 'view', status: 'active', specialty: '', schedule: { br_03: ['saturday','sunday','monday','tuesday','wednesday','thursday'] } },
    { id: 'st_12', name: 'رانيا مصطفى', role: 'nurse', branchIds: ['br_04'], phone: '01077004004', email: 'rania@clinic.com', permissions: 'view', status: 'inactive', specialty: '', schedule: { br_04: ['saturday','sunday','monday','tuesday','wednesday','thursday'] } }
  ];
}

function getSeedServices() {
  return [
    { id: 'sv_01', name: 'كشف عادي', type: 'checkup', basePrice: 400, uniformPrice: true, branchPrices: {} },
    { id: 'sv_02', name: 'كشف مستعجل', type: 'urgent', basePrice: 600, uniformPrice: true, branchPrices: {} },
    { id: 'sv_03', name: 'استشارة طبية', type: 'consultation', basePrice: 500, uniformPrice: false, branchPrices: { br_01: 500, br_02: 550, br_03: 450, br_04: 500 } },
    { id: 'sv_04', name: 'أشعة سينية', type: 'radiology', basePrice: 250, uniformPrice: true, branchPrices: {} },
    { id: 'sv_05', name: 'أشعة بالموجات فوق الصوتية', type: 'radiology', basePrice: 350, uniformPrice: false, branchPrices: { br_01: 350, br_02: 400, br_03: 300, br_04: 350 } },
    { id: 'sv_06', name: 'رسم قلب', type: 'ecg', basePrice: 200, uniformPrice: true, branchPrices: {} },
    { id: 'sv_07', name: 'تحاليل معملية شاملة', type: 'lab', basePrice: 800, uniformPrice: true, branchPrices: {} },
    { id: 'sv_08', name: 'متابعة دورية', type: 'followup', basePrice: 200, uniformPrice: true, branchPrices: {} }
  ];
}

function getSeedPatients() {
  const firstNames = ['محمد','أحمد','عمر','يوسف','علي','حسن','إبراهيم','مصطفى','خالد','طارق','سارة','فاطمة','مريم','نورا','هدى','ياسمين','ريم','دينا','منى','هالة','عبد الرحمن','كريم','سامي','وليد','رامي','جمال','ناصر','هشام','بسمة','لمياء','سلمى','رنا','شيماء','آية','حسام','ماجد','عادل','سعاد','نجلاء','ليلى','زياد','باسم','تامر','شريف','عمرو','هاني','ثروت','وائل','أمير','جيهان'];
  const lastNames = ['محمود','عبد الله','حسن','إبراهيم','السيد','عبد العزيز','فؤاد','رشدي','سالم','عثمان','الشافعي','جاد','نصر','حمدي','شوقي','فهمي','توفيق','زكي','بدر','صالح'];

  const patients = [];
  for (let i = 0; i < 50; i++) {
    const fn = firstNames[i];
    const ln = lastNames[i % lastNames.length];
    const branchId = ['br_01','br_02','br_03','br_04'][i % 4];
    const phone = '010' + String(20000000 + i * 1111).padStart(8, '0');
    const visitCount = Math.floor(Math.random() * 12) + 1;
    const daysAgo = Math.floor(Math.random() * 90);
    const lastVisit = new Date(Date.now() - daysAgo * 86400000).toISOString().split('T')[0];
    const regDaysAgo = daysAgo + Math.floor(Math.random() * 365) + 30;
    const registeredAt = new Date(Date.now() - regDaysAgo * 86400000).toISOString().split('T')[0];

    patients.push({
      id: 'pt_' + String(i + 1).padStart(3, '0'),
      name: fn + ' ' + ln,
      phone: phone,
      email: '',
      gender: i < 20 || (i >= 40 && i < 48) ? 'male' : 'female',
      birthDate: `${1960 + Math.floor(Math.random() * 45)}-${String(Math.floor(Math.random()*12)+1).padStart(2,'0')}-${String(Math.floor(Math.random()*28)+1).padStart(2,'0')}`,
      branchId: branchId,
      visitCount: visitCount,
      lastVisit: lastVisit,
      registeredAt: registeredAt,
      notes: ''
    });
  }
  return patients;
}

function getSeedVisits() {
  const patients = getSeedPatients();
  const services = getSeedServices();
  const doctors = getSeedStaff().filter(s => s.role === 'doctor');
  const visits = [];
  const statuses = ['completed', 'completed', 'completed', 'completed', 'cancelled', 'no-show'];
  const notesList = [
    'المريض في حالة مستقرة، متابعة بعد أسبوعين',
    'تم طلب تحاليل إضافية',
    'تحسن ملحوظ عن الزيارة السابقة',
    'يحتاج متابعة مع أخصائي',
    'تم تعديل الجرعات الدوائية',
    'حالة مستقرة، لا يحتاج متابعة قريبة',
    'تم عمل أشعة وتحاليل',
    'يحتاج زيارة متابعة خلال شهر'
  ];

  let visitId = 1;
  patients.forEach(patient => {
    const count = Math.min(patient.visitCount, 5);
    for (let v = 0; v < count; v++) {
      const daysAgo = v * 20 + Math.floor(Math.random() * 15);
      const visitDate = new Date(Date.now() - daysAgo * 86400000).toISOString().split('T')[0];
      const service = services[Math.floor(Math.random() * services.length)];
      const doctor = doctors[Math.floor(Math.random() * doctors.length)];
      const branch = patient.branchId;
      visits.push({
        id: 'vs_' + String(visitId++).padStart(4, '0'),
        patientId: patient.id,
        branchId: branch,
        serviceId: service.id,
        serviceName: service.name,
        doctorId: doctor.id,
        doctorName: doctor.name,
        date: visitDate,
        time: `${9 + Math.floor(Math.random() * 10)}:${Math.random() > 0.5 ? '00' : '30'}`,
        status: statuses[Math.floor(Math.random() * statuses.length)],
        notes: notesList[Math.floor(Math.random() * notesList.length)],
        waitTime: Math.floor(Math.random() * 45) + 5
      });
    }
  });
  return visits;
}

function getSeedRevenue() {
  const revenue = [];
  const branches = ['br_01', 'br_02', 'br_03', 'br_04'];
  // آخر 180 يوم
  for (let d = 0; d < 180; d++) {
    const date = new Date(Date.now() - d * 86400000).toISOString().split('T')[0];
    branches.forEach(branchId => {
      const dayOfWeek = new Date(date).getDay();
      if (dayOfWeek === 5) return; // الجمعة إجازة
      const base = branchId === 'br_01' ? 8000 : branchId === 'br_02' ? 6500 : branchId === 'br_03' ? 7200 : 4000;
      const variance = Math.floor(Math.random() * 3000) - 1000;
      const multiplier = dayOfWeek === 6 ? 0.7 : dayOfWeek === 4 ? 0.8 : 1; // خفض السبت والخميس
      revenue.push({
        date,
        branchId,
        amount: Math.max(0, Math.floor((base + variance) * multiplier)),
        bookings: Math.floor(Math.random() * 25) + 8,
        attended: Math.floor(Math.random() * 20) + 5,
        cancelled: Math.floor(Math.random() * 5),
        noShow: Math.floor(Math.random() * 3)
      });
    });
  }
  return revenue;
}

function getSeedNotifications() {
  const now = Date.now();
  return [
    { id: 'nf_01', type: 'warning', title: 'فرع ٦ أكتوبر متوقف', message: 'الفرع في وضع الصيانة منذ ١٠ يونيو — المتوقع الانتهاء ١٥ يوليو', time: new Date(now - 3600000).toISOString(), read: false },
    { id: 'nf_02', type: 'booking', title: 'حجز جديد — مصر الجديدة', message: 'محمد محمود حجز كشف عادي يوم الثلاثاء ٤:٣٠ م', time: new Date(now - 7200000).toISOString(), read: false },
    { id: 'nf_03', type: 'cancel', title: 'إلغاء حجز — المعادي', message: 'سارة عبد الله ألغت حجزها يوم الأربعاء', time: new Date(now - 18000000).toISOString(), read: false },
    { id: 'nf_04', type: 'system', title: 'تحديث النظام', message: 'تم تحديث النظام إلى الإصدار ٢.٤.١ بنجاح', time: new Date(now - 86400000).toISOString(), read: true },
    { id: 'nf_05', type: 'booking', title: 'حجز جديد — مدينة نصر', message: 'أحمد حسن حجز أشعة يوم الخميس ١١:٠٠ ص', time: new Date(now - 90000000).toISOString(), read: true },
    { id: 'nf_06', type: 'warning', title: 'تنبيه سعة', message: 'فرع مصر الجديدة وصل لـ ٩٠٪ من السعة يوم الثلاثاء القادم', time: new Date(now - 172800000).toISOString(), read: true },
    { id: 'nf_07', type: 'booking', title: 'حجز جديد — مصر الجديدة', message: 'فاطمة إبراهيم حجزت استشارة طبية يوم السبت ٣:٠٠ م', time: new Date(now - 200000000).toISOString(), read: true }
  ];
}

/* ─── تهيئة البيانات ─── */
function initializeData(forceReset) {
  if (forceReset || !getFromStorage(STORAGE_KEYS.BRANCHES)) {
    saveToStorage(STORAGE_KEYS.BRANCHES, getSeedBranches());
    saveToStorage(STORAGE_KEYS.STAFF, getSeedStaff());
    saveToStorage(STORAGE_KEYS.SERVICES, getSeedServices());
    saveToStorage(STORAGE_KEYS.PATIENTS, getSeedPatients());
    saveToStorage(STORAGE_KEYS.VISITS, getSeedVisits());
    saveToStorage(STORAGE_KEYS.REVENUE, getSeedRevenue());
    saveToStorage(STORAGE_KEYS.NOTIFICATIONS, getSeedNotifications());
  }
}

/* ═══════════════════════════════════════════════════════════════
   DataService — الواجهة العامة
   ═══════════════════════════════════════════════════════════════ */
const DataService = {

  /* ─── الفروع ─── */
  getBranches() {
    return getFromStorage(STORAGE_KEYS.BRANCHES) || [];
  },
  getBranch(id) {
    return this.getBranches().find(b => b.id === id) || null;
  },
  addBranch(data) {
    const branches = this.getBranches();
    const branch = { ...data, id: generateId(), status: 'active', maintenanceReason: '', createdAt: new Date().toISOString().split('T')[0] };
    branches.push(branch);
    saveToStorage(STORAGE_KEYS.BRANCHES, branches);
    return branch;
  },
  updateBranch(id, data) {
    const branches = this.getBranches();
    const idx = branches.findIndex(b => b.id === id);
    if (idx === -1) return null;
    branches[idx] = { ...branches[idx], ...data };
    saveToStorage(STORAGE_KEYS.BRANCHES, branches);
    return branches[idx];
  },
  toggleBranchStatus(id, reason) {
    const branches = this.getBranches();
    const idx = branches.findIndex(b => b.id === id);
    if (idx === -1) return null;
    branches[idx].status = branches[idx].status === 'active' ? 'maintenance' : 'active';
    branches[idx].maintenanceReason = branches[idx].status === 'maintenance' ? (reason || '') : '';
    saveToStorage(STORAGE_KEYS.BRANCHES, branches);
    return branches[idx];
  },
  deleteBranch(id) {
    const branches = this.getBranches().filter(b => b.id !== id);
    saveToStorage(STORAGE_KEYS.BRANCHES, branches);
  },

  /* ─── الطاقم ─── */
  getStaff() {
    return getFromStorage(STORAGE_KEYS.STAFF) || [];
  },
  getStaffMember(id) {
    return this.getStaff().find(s => s.id === id) || null;
  },
  getStaffByBranch(branchId) {
    return this.getStaff().filter(s => s.branchIds.includes(branchId));
  },
  getDoctors() {
    return this.getStaff().filter(s => s.role === 'doctor');
  },
  addStaff(data) {
    const staff = this.getStaff();
    const member = { ...data, id: generateId(), status: 'active' };
    staff.push(member);
    saveToStorage(STORAGE_KEYS.STAFF, staff);
    return member;
  },
  updateStaff(id, data) {
    const staff = this.getStaff();
    const idx = staff.findIndex(s => s.id === id);
    if (idx === -1) return null;
    staff[idx] = { ...staff[idx], ...data };
    saveToStorage(STORAGE_KEYS.STAFF, staff);
    return staff[idx];
  },
  deleteStaff(id) {
    const staff = this.getStaff().filter(s => s.id !== id);
    saveToStorage(STORAGE_KEYS.STAFF, staff);
  },

  /* ─── الخدمات ─── */
  getServices() {
    return getFromStorage(STORAGE_KEYS.SERVICES) || [];
  },
  getService(id) {
    return this.getServices().find(s => s.id === id) || null;
  },
  addService(data) {
    const services = this.getServices();
    const service = { ...data, id: generateId() };
    services.push(service);
    saveToStorage(STORAGE_KEYS.SERVICES, services);
    return service;
  },
  updateService(id, data) {
    const services = this.getServices();
    const idx = services.findIndex(s => s.id === id);
    if (idx === -1) return null;
    services[idx] = { ...services[idx], ...data };
    saveToStorage(STORAGE_KEYS.SERVICES, services);
    return services[idx];
  },
  deleteService(id) {
    const services = this.getServices().filter(s => s.id !== id);
    saveToStorage(STORAGE_KEYS.SERVICES, services);
  },

  /* ─── المرضى ─── */
  getPatients() {
    return getFromStorage(STORAGE_KEYS.PATIENTS) || [];
  },
  getPatient(id) {
    return this.getPatients().find(p => p.id === id) || null;
  },
  searchPatients(query) {
    const q = query.toLowerCase().trim();
    if (!q) return this.getPatients();
    return this.getPatients().filter(p =>
      p.name.toLowerCase().includes(q) || p.phone.includes(q)
    );
  },
  getPatientsByBranch(branchId) {
    return this.getPatients().filter(p => p.branchId === branchId);
  },
  addPatient(data) {
    const patients = this.getPatients();
    const patient = { ...data, id: generateId(), visitCount: 0, registeredAt: new Date().toISOString().split('T')[0] };
    patients.push(patient);
    saveToStorage(STORAGE_KEYS.PATIENTS, patients);
    return patient;
  },
  updatePatient(id, data) {
    const patients = this.getPatients();
    const idx = patients.findIndex(p => p.id === id);
    if (idx === -1) return null;
    patients[idx] = { ...patients[idx], ...data };
    saveToStorage(STORAGE_KEYS.PATIENTS, patients);
    return patients[idx];
  },

  /* ─── الزيارات ─── */
  getVisits() {
    return getFromStorage(STORAGE_KEYS.VISITS) || [];
  },
  getPatientVisits(patientId) {
    return this.getVisits().filter(v => v.patientId === patientId).sort((a, b) => b.date.localeCompare(a.date));
  },
  getRecentVisits(limit) {
    return this.getVisits().sort((a, b) => b.date.localeCompare(a.date)).slice(0, limit || 10);
  },

  /* ─── الإيرادات والتقارير ─── */
  getRevenue() {
    return getFromStorage(STORAGE_KEYS.REVENUE) || [];
  },
  getRevenueReport(period, branchId) {
    let data = this.getRevenue();
    if (branchId && branchId !== 'all') {
      data = data.filter(r => r.branchId === branchId);
    }
    const now = new Date();
    let startDate;
    switch (period) {
      case 'daily': startDate = new Date(now); startDate.setDate(startDate.getDate() - 1); break;
      case 'weekly': startDate = new Date(now); startDate.setDate(startDate.getDate() - 7); break;
      case 'monthly': startDate = new Date(now); startDate.setMonth(startDate.getMonth() - 1); break;
      case 'yearly': startDate = new Date(now); startDate.setFullYear(startDate.getFullYear() - 1); break;
      default: startDate = new Date(now); startDate.setMonth(startDate.getMonth() - 1);
    }
    const startStr = startDate.toISOString().split('T')[0];
    data = data.filter(r => r.date >= startStr);

    const totalRevenue = data.reduce((s, r) => s + r.amount, 0);
    const totalBookings = data.reduce((s, r) => s + r.bookings, 0);
    const totalAttended = data.reduce((s, r) => s + r.attended, 0);
    const totalCancelled = data.reduce((s, r) => s + r.cancelled, 0);
    const totalNoShow = data.reduce((s, r) => s + r.noShow, 0);
    const uniqueDays = [...new Set(data.map(r => r.date))].length || 1;
    const avgDailyRevenue = Math.round(totalRevenue / uniqueDays);
    const attendanceRate = totalBookings > 0 ? Math.round((totalAttended / totalBookings) * 100) : 0;
    const cancelRate = totalBookings > 0 ? Math.round((totalCancelled / totalBookings) * 100) : 0;

    // إيرادات كل فرع
    const branches = this.getBranches();
    const branchRevenue = {};
    branches.forEach(b => {
      const bd = data.filter(r => r.branchId === b.id);
      branchRevenue[b.id] = { name: b.name, total: bd.reduce((s, r) => s + r.amount, 0), bookings: bd.reduce((s, r) => s + r.bookings, 0) };
    });

    // اتجاه الإيرادات عبر الزمن (مجمع يومياً)
    const dailyTrend = {};
    data.forEach(r => {
      if (!dailyTrend[r.date]) dailyTrend[r.date] = 0;
      dailyTrend[r.date] += r.amount;
    });

    // متوسط وقت الانتظار
    const visits = this.getVisits();
    const filteredVisits = visits.filter(v => v.date >= startStr && (branchId === 'all' || !branchId || v.branchId === branchId));
    const avgWaitTime = filteredVisits.length > 0 ? Math.round(filteredVisits.reduce((s, v) => s + (v.waitTime || 0), 0) / filteredVisits.length) : 0;

    return {
      totalRevenue, avgDailyRevenue, totalBookings, totalAttended,
      totalCancelled, totalNoShow, attendanceRate, cancelRate,
      avgWaitTime, branchRevenue, dailyTrend, rawData: data
    };
  },

  /* أعلى فرع إيراداً */
  getTopBranch(period) {
    const report = this.getRevenueReport(period || 'monthly', 'all');
    let top = { name: '—', total: 0 };
    Object.values(report.branchRevenue).forEach(b => {
      if (b.total > top.total) top = b;
    });
    return top;
  },

  /* ─── الإشعارات ─── */
  getNotifications() {
    return getFromStorage(STORAGE_KEYS.NOTIFICATIONS) || [];
  },
  getUnreadCount() {
    return this.getNotifications().filter(n => !n.read).length;
  },
  markAsRead(id) {
    const notifs = this.getNotifications();
    const idx = notifs.findIndex(n => n.id === id);
    if (idx !== -1) notifs[idx].read = true;
    saveToStorage(STORAGE_KEYS.NOTIFICATIONS, notifs);
  },
  markAllRead() {
    const notifs = this.getNotifications().map(n => ({ ...n, read: true }));
    saveToStorage(STORAGE_KEYS.NOTIFICATIONS, notifs);
  },

  /* ─── الجلسة ─── */
  getSession() {
    return getFromStorage(STORAGE_KEYS.SESSION);
  },
  setSession(data) {
    saveToStorage(STORAGE_KEYS.SESSION, data);
  },
  clearSession() {
    localStorage.removeItem(STORAGE_KEYS.SESSION);
  },

  /* ─── إعادة تعيين البيانات ─── */
  resetData() {
    Object.values(STORAGE_KEYS).forEach(k => localStorage.removeItem(k));
    initializeData(true);
  },

  /* ─── إحصائيات سريعة للرئيسية ─── */
  getOverviewStats() {
    const patients = this.getPatients();
    const today = new Date().toISOString().split('T')[0];
    const visits = this.getVisits();
    const todayVisits = visits.filter(v => v.date === today);
    const monthReport = this.getRevenueReport('monthly', 'all');

    return {
      totalPatients: patients.length,
      todayBookings: todayVisits.length || Math.floor(Math.random() * 20) + 15,
      monthlyRevenue: monthReport.totalRevenue,
      attendanceRate: monthReport.attendanceRate || 78
    };
  },

  /* ─── بيانات الرسوم البيانية ─── */
  getWeeklyBookingsData() {
    const days = [];
    const counts = [];
    for (let i = 6; i >= 0; i--) {
      const d = new Date(Date.now() - i * 86400000);
      const dateStr = d.toISOString().split('T')[0];
      const dayNames = ['الأحد', 'الاثنين', 'الثلاثاء', 'الأربعاء', 'الخميس', 'الجمعة', 'السبت'];
      days.push(dayNames[d.getDay()]);
      const revenue = this.getRevenue().filter(r => r.date === dateStr);
      counts.push(revenue.reduce((s, r) => s + r.bookings, 0) || Math.floor(Math.random() * 30) + 10);
    }
    return { labels: days, data: counts };
  },

  getBranchDistribution() {
    const branches = this.getBranches();
    const visits = this.getVisits();
    const last30 = new Date(Date.now() - 30 * 86400000).toISOString().split('T')[0];
    return branches.map(b => ({
      name: b.name.replace('فرع ', ''),
      count: visits.filter(v => v.branchId === b.id && v.date >= last30).length || Math.floor(Math.random() * 50) + 20
    }));
  },

  /* أوقات الذروة */
  getPeakHours(branchId) {
    const visits = this.getVisits();
    const filtered = branchId && branchId !== 'all' ? visits.filter(v => v.branchId === branchId) : visits;
    const hours = {};
    for (let h = 8; h <= 20; h++) {
      hours[h] = 0;
    }
    filtered.forEach(v => {
      if (v.time) {
        const hour = parseInt(v.time.split(':')[0]);
        if (hours[hour] !== undefined) hours[hour]++;
      }
    });
    return {
      labels: Object.keys(hours).map(h => `${h}:00`),
      data: Object.values(hours)
    };
  }
};

// تهيئة البيانات عند تحميل الملف
initializeData(false);
