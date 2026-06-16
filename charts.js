/* ═══════════════════════════════════════════════════════════════
   charts.js — إعدادات ورسم الرسومات البيانية (Chart.js 4.x)
   ═══════════════════════════════════════════════════════════════ */

const ChartColors = {
  primary: '#1B4965',
  primaryLight: 'rgba(27, 73, 101, 0.15)',
  secondary: '#5FA8D3',
  secondaryLight: 'rgba(95, 168, 211, 0.15)',
  accent: '#CAA53D',
  accentLight: 'rgba(202, 165, 61, 0.15)',
  success: '#27AE60',
  successLight: 'rgba(39, 174, 96, 0.15)',
  warning: '#E67E22',
  danger: '#C0392B',
  text: '#2D3436',
  textMuted: '#6C7A89',
  border: '#E2E6EA',
  branchColors: ['#1B4965', '#5FA8D3', '#CAA53D', '#27AE60']
};

/* الإعدادات الافتراضية */
Chart.defaults.font.family = "'Noto Sans Arabic', 'Segoe UI', sans-serif";
Chart.defaults.font.size = 12;
Chart.defaults.color = ChartColors.textMuted;
Chart.defaults.plugins.legend.rtl = true;
Chart.defaults.plugins.legend.labels.usePointStyle = true;
Chart.defaults.plugins.legend.labels.padding = 16;
Chart.defaults.plugins.tooltip.rtl = true;

const chartInstances = {};

/* ─── تدمير chart موجود ─── */
function destroyChart(id) {
  if (chartInstances[id]) {
    chartInstances[id].destroy();
    delete chartInstances[id];
  }
}

/* ═══ رسم بياني: حجوزات الأسبوع (خطي) ═══ */
function renderWeeklyBookingsChart() {
  destroyChart('weeklyBookings');
  const ctx = document.getElementById('weeklyBookingsChart');
  if (!ctx) return;

  const data = DataService.getWeeklyBookingsData();

  chartInstances['weeklyBookings'] = new Chart(ctx, {
    type: 'line',
    data: {
      labels: data.labels,
      datasets: [{
        label: 'عدد الحجوزات',
        data: data.data,
        borderColor: ChartColors.primary,
        backgroundColor: ChartColors.primaryLight,
        fill: true,
        tension: 0.4,
        borderWidth: 2.5,
        pointBackgroundColor: ChartColors.primary,
        pointBorderColor: '#fff',
        pointBorderWidth: 2,
        pointRadius: 5,
        pointHoverRadius: 7
      }]
    },
    options: {
      responsive: true,
      maintainAspectRatio: false,
      locale: 'ar-EG',
      scales: {
        x: {
          grid: { display: false },
          border: { display: false }
        },
        y: {
          position: 'right',
          beginAtZero: true,
          grid: {
            color: 'rgba(226,230,234,0.4)',
            drawBorder: false
          },
          border: { display: false },
          ticks: { stepSize: 5 }
        }
      },
      plugins: {
        legend: { display: false },
        tooltip: {
          backgroundColor: ChartColors.primary,
          titleFont: { family: "'Noto Kufi Arabic'" },
          bodyFont: { family: "'Noto Sans Arabic'" },
          padding: 12,
          cornerRadius: 8,
          displayColors: false,
          callbacks: {
            label: function(ctx) {
              return ctx.parsed.y + ' حجز';
            }
          }
        }
      }
    }
  });
}

/* ═══ رسم بياني: توزيع الفروع (دائري) ═══ */
function renderBranchDistChart() {
  destroyChart('branchDist');
  const ctx = document.getElementById('branchDistChart');
  if (!ctx) return;

  const data = DataService.getBranchDistribution();

  chartInstances['branchDist'] = new Chart(ctx, {
    type: 'doughnut',
    data: {
      labels: data.map(d => d.name),
      datasets: [{
        data: data.map(d => d.count),
        backgroundColor: ChartColors.branchColors,
        borderWidth: 0,
        hoverOffset: 6
      }]
    },
    options: {
      responsive: true,
      maintainAspectRatio: false,
      cutout: '62%',
      plugins: {
        legend: {
          position: 'bottom',
          labels: {
            font: { size: 11, family: "'Noto Sans Arabic'" },
            padding: 14
          }
        },
        tooltip: {
          backgroundColor: ChartColors.primary,
          padding: 10,
          cornerRadius: 8,
          callbacks: {
            label: function(ctx) {
              const total = ctx.dataset.data.reduce((a, b) => a + b, 0);
              const pct = Math.round((ctx.parsed / total) * 100);
              return ctx.label + ': ' + ctx.parsed + ' حجز (' + pct + '%)';
            }
          }
        }
      }
    }
  });
}

/* ═══ رسم بياني: مقارنة إيرادات الفروع (أعمدة) ═══ */
function renderBranchRevenueChart(report) {
  destroyChart('branchRevenue');
  const ctx = document.getElementById('branchRevenueChart');
  if (!ctx) return;

  const branches = Object.values(report.branchRevenue);

  chartInstances['branchRevenue'] = new Chart(ctx, {
    type: 'bar',
    data: {
      labels: branches.map(b => b.name.replace('فرع ', '')),
      datasets: [{
        label: 'الإيرادات (ج.م)',
        data: branches.map(b => b.total),
        backgroundColor: ChartColors.branchColors.map(c => c + 'CC'),
        borderColor: ChartColors.branchColors,
        borderWidth: 1.5,
        borderRadius: 6,
        maxBarThickness: 56
      }]
    },
    options: {
      responsive: true,
      maintainAspectRatio: false,
      locale: 'ar-EG',
      scales: {
        x: {
          grid: { display: false },
          border: { display: false }
        },
        y: {
          position: 'right',
          beginAtZero: true,
          grid: {
            color: 'rgba(226,230,234,0.4)',
            drawBorder: false
          },
          border: { display: false },
          ticks: {
            callback: function(val) {
              return (val / 1000).toFixed(0) + ' ألف';
            }
          }
        }
      },
      plugins: {
        legend: { display: false },
        tooltip: {
          backgroundColor: ChartColors.primary,
          padding: 10,
          cornerRadius: 8,
          callbacks: {
            label: function(ctx) {
              return ctx.parsed.y.toLocaleString('ar-EG') + ' ج.م';
            }
          }
        }
      }
    }
  });
}

/* ═══ رسم بياني: اتجاه الإيرادات (خطي) ═══ */
function renderRevenueTrendChart(report) {
  destroyChart('revenueTrend');
  const ctx = document.getElementById('revenueTrendChart');
  if (!ctx) return;

  const sorted = Object.entries(report.dailyTrend).sort((a, b) => a[0].localeCompare(b[0]));
  // تجميع أسبوعياً لو كتير
  let labels, values;
  if (sorted.length > 35) {
    // تجميع أسبوعي
    const weeks = {};
    sorted.forEach(([date, val]) => {
      const weekStart = getWeekStart(date);
      if (!weeks[weekStart]) weeks[weekStart] = 0;
      weeks[weekStart] += val;
    });
    const weekEntries = Object.entries(weeks).sort((a, b) => a[0].localeCompare(b[0]));
    labels = weekEntries.map(e => formatShortDate(e[0]));
    values = weekEntries.map(e => e[1]);
  } else {
    labels = sorted.map(e => formatShortDate(e[0]));
    values = sorted.map(e => e[1]);
  }

  chartInstances['revenueTrend'] = new Chart(ctx, {
    type: 'line',
    data: {
      labels,
      datasets: [{
        label: 'الإيرادات',
        data: values,
        borderColor: ChartColors.accent,
        backgroundColor: ChartColors.accentLight,
        fill: true,
        tension: 0.35,
        borderWidth: 2,
        pointRadius: sorted.length > 20 ? 0 : 4,
        pointHoverRadius: 5,
        pointBackgroundColor: ChartColors.accent
      }]
    },
    options: {
      responsive: true,
      maintainAspectRatio: false,
      scales: {
        x: {
          grid: { display: false },
          border: { display: false },
          ticks: { maxRotation: 45, font: { size: 10 } }
        },
        y: {
          position: 'right',
          beginAtZero: true,
          grid: { color: 'rgba(226,230,234,0.4)', drawBorder: false },
          border: { display: false },
          ticks: {
            callback: function(val) { return (val / 1000).toFixed(0) + 'K'; }
          }
        }
      },
      plugins: {
        legend: { display: false },
        tooltip: {
          backgroundColor: ChartColors.primary,
          padding: 10,
          cornerRadius: 8,
          callbacks: {
            label: function(ctx) { return ctx.parsed.y.toLocaleString('ar-EG') + ' ج.م'; }
          }
        }
      }
    }
  });
}

/* ═══ رسم بياني: أوقات الذروة (أعمدة) ═══ */
function renderPeakHoursChart(branchId) {
  destroyChart('peakHours');
  const ctx = document.getElementById('peakHoursChart');
  if (!ctx) return;

  const data = DataService.getPeakHours(branchId);

  chartInstances['peakHours'] = new Chart(ctx, {
    type: 'bar',
    data: {
      labels: data.labels,
      datasets: [{
        label: 'عدد الزيارات',
        data: data.data,
        backgroundColor: data.data.map(v => {
          const max = Math.max(...data.data);
          const ratio = v / max;
          if (ratio > 0.8) return ChartColors.danger + 'BB';
          if (ratio > 0.5) return ChartColors.warning + 'BB';
          return ChartColors.secondary + '88';
        }),
        borderRadius: 4,
        maxBarThickness: 36
      }]
    },
    options: {
      responsive: true,
      maintainAspectRatio: false,
      scales: {
        x: {
          grid: { display: false },
          border: { display: false }
        },
        y: {
          position: 'right',
          beginAtZero: true,
          grid: { color: 'rgba(226,230,234,0.4)', drawBorder: false },
          border: { display: false }
        }
      },
      plugins: {
        legend: { display: false },
        tooltip: {
          backgroundColor: ChartColors.primary,
          padding: 10,
          cornerRadius: 8,
          callbacks: {
            label: function(ctx) { return ctx.parsed.y + ' زيارة'; }
          }
        }
      }
    }
  });
}

/* ─── أدوات مساعدة ─── */
function getWeekStart(dateStr) {
  const d = new Date(dateStr);
  const day = d.getDay();
  const diff = d.getDate() - day + (day === 0 ? -6 : 1);
  d.setDate(diff);
  return d.toISOString().split('T')[0];
}

function formatShortDate(dateStr) {
  const d = new Date(dateStr);
  const months = ['يناير','فبراير','مارس','أبريل','مايو','يونيو','يوليو','أغسطس','سبتمبر','أكتوبر','نوفمبر','ديسمبر'];
  return d.getDate() + ' ' + months[d.getMonth()];
}

/* ═══ تحديث كل الرسومات ═══ */
function renderAllOverviewCharts() {
  renderWeeklyBookingsChart();
  renderBranchDistChart();
}

function renderAllReportCharts(report, branchId) {
  renderBranchRevenueChart(report);
  renderRevenueTrendChart(report);
  renderPeakHoursChart(branchId || 'all');
}
