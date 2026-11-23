/**
 * GajiPintar ID — Smart Unified Adaptive Financial Engine
 * Model Finansial Tunggal Terpadu (Single Unified Adaptive Engine)
 * 
 * Mengintegrasikan:
 * 1. Kurva Maslow Adaptif (penyesuaian otomatis fluktuasi gaji)
 * 2. Keseimbangan Holistik (Baseline 50/15/15/10/10)
 * 3. Prioritas Perlindungan Darurat (Safety-First Guarding)
 * 4. Akselerasi Investasi & Modal Usaha (F.I.R.E Growth)
 * 5. Amplop Bakti & Sosial Terencana (Zakat Nisab & Family Support)
 * 6. Algoritma Rekonsiliasi Hare-Niemeyer (Selisih Rp 0 Pas & Pasti)
 */

// --- 5 POS KEUANGAN UTAMA ---
const CATEGORIES = {
  needs: {
    id: 'needs',
    name: 'Kebutuhan Pokok',
    icon: '🏠',
    color: '#3b82f6', // Blue
    bgLight: 'bg-blue-50 dark:bg-blue-950/40',
    border: 'border-blue-200 dark:border-blue-800',
    text: 'text-blue-600 dark:text-blue-400',
    desc: 'Pangan, tempat tinggal, cicilan wajib, listrik, air, transportasi pokok. Terisolasi dari pos jajan.'
  },
  savings: {
    id: 'savings',
    name: 'Tabungan & Modal',
    icon: '📈',
    color: '#10b981', // Emerald
    bgLight: 'bg-emerald-50 dark:bg-emerald-950/40',
    border: 'border-emerald-200 dark:border-emerald-800',
    text: 'text-emerald-600 dark:text-emerald-400',
    desc: 'Akumulasi modal usaha, upgrade alat kerja, reksadana, pasar modal, dan persiapan masa depan.'
  },
  wants: {
    id: 'wants',
    name: 'Jajan & Gaya Hidup',
    icon: '☕',
    color: '#f59e0b', // Amber
    bgLight: 'bg-amber-50 dark:bg-amber-950/40',
    border: 'border-amber-200 dark:border-amber-800',
    text: 'text-amber-600 dark:text-amber-400',
    desc: 'Kuliner santai, kopi, hobi, streaming, dan self-reward. Terpantau radar bocor halus harian.'
  },
  emergency: {
    id: 'emergency',
    name: 'Dana Darurat',
    icon: '🛡️',
    color: '#ef4444', // Red
    bgLight: 'bg-red-50 dark:bg-red-950/40',
    border: 'border-red-200 dark:border-red-800',
    text: 'text-red-600 dark:text-red-400',
    desc: 'Brankas likuiditas cadangan terlindung gembok (vault lock) untuk musibah dan kebutuhan mendesak.'
  },
  social: {
    id: 'social',
    name: 'Sosial & Kebaikan',
    icon: '🤝',
    color: '#8b5cf6', // Purple
    bgLight: 'bg-purple-50 dark:bg-purple-950/40',
    border: 'border-purple-200 dark:border-purple-800',
    text: 'text-purple-600 dark:text-purple-400',
    desc: 'Bakti orang tua (sandwich generation), zakat profesi BAZNAS, sedekah, dan sumbangan terencana.'
  }
};

// --- INITIAL APPLICATION STATE ---
let state = {
  // Gaji & Multi-Pemasukan
  salary: 5000000,
  incomeSources: [
    { id: 'inc_1', name: 'Gaji Pokok / Pekerjaan Utama', amount: 5000000, type: 'primary' }
  ],
  salaryHistory: [
    { period: 'Agt 2026', company: 'PT Mitra Solusi Digital', amount: 4500000, note: 'Gaji awal' },
    { period: 'Sep 2026', company: 'PT Mitra Solusi Digital', amount: 4700000, note: 'Kenaikan masa percobaan' },
    { period: 'Okt 2026', company: 'PT Mitra Solusi Digital', amount: 5000000, note: 'Karyawan tetap' },
    { period: 'Nov 2026', company: 'PT Mitra Solusi Digital', amount: 5000000, note: 'Bulan berjalan' }
  ],
  
  // Model Terpadu Preferences & Controls
  isSandwichGeneration: false, // Jika aktif, porsi sosial dinaikkan untuk bakti orang tua
  useFineTune: false,
  fineTunePercentages: { needs: 50, savings: 20, wants: 10, emergency: 10, social: 10 },
  
  // Posisi Finansial
  emergencyMultiplier: 6, // Target 3, 6, 9, atau 12 bulan
  currentEmergencyFund: 3500000,
  investmentReturn: 0.07, // 7% rata-rata instrumen investasi
  
  // Target Modal & Alat Kerja (Jangka Panjang)
  capitalGoal: {
    name: 'Modal Usaha / Upgrade Laptop Kerja',
    targetAmount: 12000000,
    currentSaved: 4200000
  },

  // Transaksi & Bocor Halus
  expenses: [],
  
  // Sistem Keamanan
  pin: '1234',
  pinEnabled: false, // Default: Tanpa login langsung pakai
  isUnlocked: true,
  
  // Preferensi UI
  theme: 'light',
  sound: true
};

// --- PERSISTENCE: LOCALSTORAGE ---
function loadState() {
  try {
    const saved = localStorage.getItem('gajiPintarUnifiedState');
    if (saved) {
      const parsed = JSON.parse(saved);
      state = { ...state, ...parsed };
      if (state.pinEnabled && state.pin) {
        state.isUnlocked = false;
      } else {
        state.isUnlocked = true;
      }
    }
  } catch (e) {
    console.error('Failed to load state', e);
  }
}

function saveState() {
  try {
    localStorage.setItem('gajiPintarUnifiedState', JSON.stringify(state));
  } catch (e) {
    console.error('Failed to save state', e);
  }
}

// --- SOUND ENGINE (Web Audio API Synthesizer) ---
function playSound(type = 'click') {
  if (!state.sound) return;
  try {
    const AudioCtx = window.AudioContext || window.webkitAudioContext;
    if (!AudioCtx) return;
    const ctx = new AudioCtx();
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();

    osc.connect(gain);
    gain.connect(ctx.destination);

    const now = ctx.currentTime;
    if (type === 'click') {
      osc.frequency.setValueAtTime(600, now);
      osc.frequency.exponentialRampToValueAtTime(800, now + 0.05);
      gain.gain.setValueAtTime(0.1, now);
      gain.gain.exponentialRampToValueAtTime(0.01, now + 0.05);
      osc.start(now);
      osc.stop(now + 0.05);
    } else if (type === 'success') {
      osc.frequency.setValueAtTime(440, now);
      osc.frequency.setValueAtTime(554.37, now + 0.08); // C#
      osc.frequency.setValueAtTime(659.25, now + 0.16); // E
      gain.gain.setValueAtTime(0.12, now);
      gain.gain.exponentialRampToValueAtTime(0.01, now + 0.3);
      osc.start(now);
      osc.stop(now + 0.3);
    } else if (type === 'alert') {
      osc.frequency.setValueAtTime(700, now);
      osc.frequency.setValueAtTime(350, now + 0.1);
      gain.gain.setValueAtTime(0.15, now);
      gain.gain.exponentialRampToValueAtTime(0.01, now + 0.25);
      osc.start(now);
      osc.stop(now + 0.25);
    }
  } catch (e) {
    // silently ignore browser audio restrictions
  }
}

// =========================================================================
// INTI MODEL FINANSIAL TERPADU (THE UNIFIED ADAPTIVE FINANCIAL ENGINE)
// =========================================================================

/**
 * Menghitung rasio alokasi terpadu secara otomatis dalam SATU MODEL yang utuh:
 * Menggabungkan kondisi:
 * 1. Kurva Penghasilan Maslow (UMR vs Menengah vs Mapan)
 * 2. Status Kesiapan Dana Darurat (Emergency Guard vs Balanced vs F.I.R.E)
 * 3. Kewajiban Bakti & Zakat Nisab
 */
function computeUnifiedPercentages() {
  if (state.useFineTune) {
    return { ...state.fineTunePercentages };
  }

  const salary = state.salary || 0;
  
  // 1. Tentukan Kebutuhan Pokok Dasar (Base Needs) berdasarkan kurva Maslow
  let baseNeeds = 50;
  if (salary <= 3500000) {
    baseNeeds = 65; // Gaji UMR/Survival butuh porsi primer lebih tinggi
  } else if (salary <= 8000000) {
    baseNeeds = 50; // Kelas menengah stabil
  } else if (salary <= 20000000) {
    baseNeeds = 40; // Kelas menengah atas
  } else {
    baseNeeds = 30; // High Net Worth
  }

  // 2. Evaluasi Ketahanan Dana Darurat (Emergency Runway Ratio)
  // Menghitung berapa bulan pengeluaran pokok yang sudah terlindungi
  const estimatedMonthlyNeeds = (salary * baseNeeds) / 100;
  const emergencyMonthsRunway = estimatedMonthlyNeeds > 0 ? (state.currentEmergencyFund / estimatedMonthlyNeeds) : 0;

  let emergencyPct = 10;
  let savingsPct = 20;
  let wantsPct = 10;
  let socialPct = 10;

  // Evaluasi Status Sandwich Generation / Bakti Orang Tua
  if (state.isSandwichGeneration) {
    socialPct = (salary <= 3500000) ? 10 : 18;
  } else {
    socialPct = (salary <= 3500000) ? 5 : 10;
  }

  // --- LOGIKA PENENTUAN FASE TERPADU (EMERGENCY FIRST -> BALANCED -> F.I.R.E) ---
  if (emergencyMonthsRunway < 3) {
    // FASE 1: EMERGENCY GUARD (Prioritas Dana Darurat jika belum aman 3 bulan)
    if (salary <= 3500000) {
      emergencyPct = 15;
      savingsPct = 5;
      wantsPct = Math.max(5, 100 - baseNeeds - emergencyPct - savingsPct - socialPct);
    } else {
      emergencyPct = 20; // Pompa dana darurat hingga 20%
      savingsPct = 10;
      wantsPct = Math.max(5, 100 - baseNeeds - emergencyPct - savingsPct - socialPct);
    }
  } else if (emergencyMonthsRunway >= 3 && emergencyMonthsRunway < 6) {
    // FASE 2: BALANCED STABILITY (Bantalan aman sudah ada, seimbangkan pertumbuhan)
    emergencyPct = 10;
    if (salary <= 3500000) {
      savingsPct = 10;
      wantsPct = Math.max(5, 100 - baseNeeds - emergencyPct - savingsPct - socialPct);
    } else if (salary <= 8000000) {
      savingsPct = 20;
      wantsPct = Math.max(10, 100 - baseNeeds - emergencyPct - savingsPct - socialPct);
    } else {
      savingsPct = 25;
      wantsPct = Math.max(10, 100 - baseNeeds - emergencyPct - savingsPct - socialPct);
    }
  } else {
    // FASE 3: F.I.R.E & ACCELERATION (Dana darurat sudah penuh >= 6 bulan, alihkan surplus ke investasi modal)
    emergencyPct = 5; // Hanya perawatan cadangan
    if (salary <= 8000000) {
      savingsPct = 30; // Pompa modal & tabungan
      wantsPct = Math.max(5, 100 - baseNeeds - emergencyPct - savingsPct - socialPct);
    } else if (salary <= 20000000) {
      savingsPct = 35;
      wantsPct = Math.max(5, 100 - baseNeeds - emergencyPct - savingsPct - socialPct);
    } else {
      savingsPct = 45; // Agresif kebebasan finansial
      wantsPct = Math.max(5, 100 - baseNeeds - emergencyPct - savingsPct - socialPct);
    }
  }

  // Normalisasi agar total tepat 100%
  const currentTotal = baseNeeds + savingsPct + wantsPct + emergencyPct + socialPct;
  if (currentTotal !== 100) {
    wantsPct += (100 - currentTotal);
  }

  return {
    needs: Math.max(0, baseNeeds),
    savings: Math.max(0, savingsPct),
    wants: Math.max(0, wantsPct),
    emergency: Math.max(0, emergencyPct),
    social: Math.max(0, socialPct)
  };
}

/**
 * REKONSILIASI MATEMATIKA HARE-NIEMEYER (LARGEST REMAINDER METHOD)
 * Menjamin 100% presisi akurasi pas & pasti:
 * Total alokasi 5 pos SELALU sama persis dengan Gaji Bersih (Selisih = Rp 0).
 */
function getCalculatedAllocations() {
  const pcts = computeUnifiedPercentages();
  const keys = Object.keys(CATEGORIES);
  const totalPercentage = keys.reduce((sum, k) => sum + (pcts[k] || 0), 0);

  if (state.salary <= 0 || totalPercentage <= 0) {
    const res = {};
    keys.forEach(k => {
      res[k] = { percentage: pcts[k] || 0, nominal: 0, exactFloat: 0 };
    });
    return res;
  }

  // 1. Hitung alokasi desimal eksak dan nilai floor
  const items = keys.map(k => {
    const pct = pcts[k] || 0;
    const exactNominal = (state.salary * pct) / totalPercentage;
    const floorNominal = Math.floor(exactNominal);
    const remainder = exactNominal - floorNominal;
    return {
      key: k,
      percentage: pct,
      exactNominal,
      floorNominal,
      remainder
    };
  });

  // 2. Hitung deviasi pembulatan
  const floorSum = items.reduce((sum, item) => sum + item.floorNominal, 0);
  let discrepancy = Math.round(state.salary - floorSum);

  // 3. Urutkan sisa desimal terbesar
  items.sort((a, b) => b.remainder - a.remainder);

  // 4. Bagikan selisih Rp 1 per Rp 1
  for (let i = 0; i < discrepancy; i++) {
    items[i % items.length].floorNominal += 1;
  }

  // 5. Mapping hasil akhir
  const res = {};
  items.forEach(item => {
    res[item.key] = {
      percentage: item.percentage,
      nominal: item.floorNominal,
      exactFloat: item.exactNominal
    };
  });

  return res;
}

// =========================================================================
// SOLUSI JANGKA PENDEK (1–3 BULAN PERTAMA)
// =========================================================================

/**
 * 1. RADAR DETEKTOR BOCOR HALUS (Micro-Expense Leakage Detector)
 * Menghitung kuota jajan aman per hari agar pengeluaran receh tidak menggerus kebutuhan pokok.
 */
function calculateLeakageRadar(wantsAllocationNominal) {
  // Saring transaksi pos jajan
  const wantsExpenses = state.expenses.filter(e => e.category === 'wants');
  const spentWants = wantsExpenses.reduce((sum, e) => sum + e.amount, 0);
  const remainingWants = Math.max(0, wantsAllocationNominal - spentWants);

  // Hitung jumlah transaksi bocor halus (micro-leaks: <= Rp 50.000 atau ditandai)
  const microLeaks = wantsExpenses.filter(e => e.isMicroLeak || e.amount <= 50000);
  const totalMicroLeaksAmount = microLeaks.reduce((sum, e) => sum + e.amount, 0);

  // Hitung sisa hari dalam bulan berjalan
  const now = new Date();
  const daysInMonth = new Date(now.getFullYear(), now.getMonth() + 1, 0).getDate();
  const currentDay = now.getDate();
  const remainingDays = Math.max(1, (daysInMonth - currentDay) + 1);

  // Kuota jajan aman per hari
  const dailySafeBurnRate = Math.floor(remainingWants / remainingDays);

  // Persentase pemakaian
  const spentPercent = wantsAllocationNominal > 0 ? Math.round((spentWants / wantsAllocationNominal) * 100) : 0;
  
  // Status burn rate
  let status = 'safe'; // safe | warning | danger
  let message = 'Pemakaian jajan masih dalam kuota aman.';
  if (spentPercent > 80 && remainingDays > 7) {
    status = 'danger';
    message = 'Waspada bocor halus! Kuota jajan sudah terpakai >80% padahal masih ada ' + remainingDays + ' hari.';
  } else if (spentPercent > 50 && remainingDays > 15) {
    status = 'warning';
    message = 'Pengeluaran jajan melaju cepat di awal bulan. Jaga pengeluaran kopi & cemilan harian.';
  }

  return {
    spentWants,
    remainingWants,
    spentPercent,
    dailySafeBurnRate,
    remainingDays,
    microLeaksCount: microLeaks.length,
    totalMicroLeaksAmount,
    status,
    message
  };
}

/**
 * 2. MULTI-INCOME STREAM & VOLATILITY BUFFER
 * Menghitung total gaji dari berbagai sumber & deteksi fluktuasi
 */
function recalculateTotalSalaryFromSources() {
  if (state.incomeSources && state.incomeSources.length > 0) {
    const total = state.incomeSources.reduce((sum, item) => sum + item.amount, 0);
    state.salary = total;
  }
}

function addIncomeSource(name, amount, type = 'side_job') {
  if (!name || amount <= 0) return;
  const newSource = {
    id: 'inc_' + Date.now(),
    name: name,
    amount: amount,
    type: type
  };
  state.incomeSources.push(newSource);
  recalculateTotalSalaryFromSources();
  playSound('success');
  updateUI();
}

function removeIncomeSource(id) {
  if (state.incomeSources.length <= 1) {
    alert('Minimal harus ada 1 sumber penghasilan utama.');
    return;
  }
  state.incomeSources = state.incomeSources.filter(s => s.id !== id);
  recalculateTotalSalaryFromSources();
  playSound('click');
  updateUI();
}

// =========================================================================
// SOLUSI JANGKA MENENGAH & PANJANG (6 BULAN – BEBERAPA TAHUN)
// =========================================================================

/**
 * 3. BRANKAS DANA DARURAT BERTAHAP (Smart Emergency Vault)
 */
function calculateEmergencyVaultStatus(needsNominal, emergencyMonthlyAllocation) {
  const targetNominal = Math.round(needsNominal * state.emergencyMultiplier);
  const remaining = Math.max(0, targetNominal - state.currentEmergencyFund);
  const currentMonths = needsNominal > 0 ? (state.currentEmergencyFund / needsNominal).toFixed(1) : 0;
  
  let monthsToTarget = 0;
  if (emergencyMonthlyAllocation > 0 && remaining > 0) {
    monthsToTarget = Math.ceil(remaining / emergencyMonthlyAllocation);
  }

  // Level Ketahanan
  let level = 1;
  let levelTitle = 'Level 1: Penyangga Siaga (< 3 Bulan)';
  let levelColor = 'text-amber-600 bg-amber-50 dark:bg-amber-950/40 border-amber-200';
  if (currentMonths >= 6) {
    level = 3;
    levelTitle = 'Level 3: Perisai Kebal Krisis (≥ 6 Bulan)';
    levelColor = 'text-purple-600 bg-purple-50 dark:bg-purple-950/40 border-purple-200';
  } else if (currentMonths >= 3) {
    level = 2;
    levelTitle = 'Level 2: Bantalan Aman (3–5 Bulan)';
    levelColor = 'text-emerald-600 bg-emerald-50 dark:bg-emerald-950/40 border-emerald-200';
  }

  return {
    targetNominal,
    currentMonths,
    remaining,
    monthsToTarget,
    level,
    levelTitle,
    levelColor,
    isComplete: remaining === 0
  };
}

/**
 * 4. AKUMULATOR TABUNGAN & MODAL USAHA / ALAT KERJA
 */
function calculateCapitalGoalProgress(monthlySavingsAllocation) {
  const goal = state.capitalGoal || { name: 'Modal Usaha', targetAmount: 10000000, currentSaved: 3000000 };
  const remaining = Math.max(0, goal.targetAmount - goal.currentSaved);
  let monthsToGoal = 0;
  if (monthlySavingsAllocation > 0 && remaining > 0) {
    monthsToGoal = Math.ceil(remaining / monthlySavingsAllocation);
  }
  const progressPercent = goal.targetAmount > 0 ? Math.min(100, Math.round((goal.currentSaved / goal.targetAmount) * 100)) : 0;

  return {
    name: goal.name,
    targetAmount: goal.targetAmount,
    currentSaved: goal.currentSaved,
    remaining,
    monthsToGoal,
    progressPercent,
    isAchieved: remaining === 0
  };
}

/**
 * 5. ANALITIK EVALUASI KARIER & GAJI MULTI-PERIODE
 */
function calculateCareerAnalytics() {
  const history = state.salaryHistory || [];
  if (history.length === 0) return { avgSalary: state.salary, trend: 0 };

  const total = history.reduce((sum, h) => sum + h.amount, 0);
  const avgSalary = Math.round(total / history.length);
  
  const first = history[0].amount;
  const latest = history[history.length - 1].amount;
  const growthRate = first > 0 ? (((latest - first) / first) * 100).toFixed(1) : 0;

  return {
    avgSalary,
    growthRate,
    count: history.length,
    latest
  };
}

/**
 * Zakat Penghasilan calculation (Standar Nisab Emas BAZNAS)
 */
function calculateZakat(salary) {
  const NISAB_BULANAN = 8500000;
  if (salary >= NISAB_BULANAN) {
    const zakatNominal = Math.round(salary * 0.025);
    return {
      isWajib: true,
      nominal: zakatNominal,
      keterangan: `Gaji Anda melampaui nisab (Rp 8.500.000/bln). Kewajiban zakat penghasilan 2.5% adalah ${formatRupiah(zakatNominal)}.`
    };
  }
  return {
    isWajib: false,
    nominal: 0,
    keterangan: 'Penghasilan belum mencapai nisab wajib zakat. Disarankan sedekah & infak sukarela pada amplop Kebaikan.'
  };
}

/**
 * Proyeksi Bunga Majemuk Future Value
 */
function calculateFutureValue(monthlyPMT, annualRate, years) {
  const r = annualRate / 12;
  const n = years * 12;
  if (r === 0) return monthlyPMT * n;
  const fv = monthlyPMT * ((Math.pow(1 + r, n) - 1) / r);
  return Math.round(fv);
}

// --- UTILITY FORMATTERS ---
function formatRupiah(num) {
  if (num === null || num === undefined || isNaN(num)) return 'Rp 0';
  return 'Rp ' + Math.round(num).toString().replace(/\B(?=(\d{3})+(?!\d))/g, '.');
}

function parseRupiahInput(val) {
  if (typeof val === 'number') return val;
  const clean = val.toString().replace(/[^0-9]/g, '');
  return parseInt(clean, 10) || 0;
}

// --- CHART INSTANCES ---
let allocationChartInstance = null;
let comparisonChartInstance = null;

function renderCharts() {
  const allocations = getCalculatedAllocations();
  const isDark = document.documentElement.classList.contains('dark');
  const textColor = isDark ? '#cbd5e1' : '#334155';

  // 1. Donut Chart: Alokasi Anggaran
  const donutCtx = document.getElementById('allocationChart');
  if (donutCtx) {
    const labels = Object.keys(CATEGORIES).map(k => `${CATEGORIES[k].name} (${allocations[k].percentage}%)`);
    const data = Object.keys(CATEGORIES).map(k => allocations[k].nominal);
    const bgColors = Object.keys(CATEGORIES).map(k => CATEGORIES[k].color);

    if (allocationChartInstance) {
      allocationChartInstance.destroy();
    }

    allocationChartInstance = new Chart(donutCtx, {
      type: 'doughnut',
      data: {
        labels: labels,
        datasets: [{
          data: data,
          backgroundColor: bgColors,
          borderWidth: 2,
          borderColor: isDark ? '#1e293b' : '#ffffff',
          hoverOffset: 8
        }]
      },
      options: {
        responsive: true,
        maintainAspectRatio: false,
        plugins: {
          legend: {
            position: 'bottom',
            labels: {
              boxWidth: 12,
              padding: 12,
              color: textColor,
              font: { family: "'Plus Jakarta Sans', sans-serif", size: 11, weight: '500' }
            }
          },
          tooltip: {
            callbacks: {
              label: function (context) {
                const val = context.raw || 0;
                return ` ${formatRupiah(val)} (${((val / state.salary) * 100).toFixed(1)}%)`;
              }
            }
          }
        },
        cutout: '68%'
      }
    });
  }

  // 2. Bar Chart: Budget vs Realisasi
  const barCtx = document.getElementById('comparisonChart');
  if (barCtx) {
    const labels = Object.keys(CATEGORIES).map(k => CATEGORIES[k].name);
    const budgetData = Object.keys(CATEGORIES).map(k => allocations[k].nominal);

    const actualData = Object.keys(CATEGORIES).map(k => {
      return state.expenses
        .filter(exp => exp.category === k)
        .reduce((sum, item) => sum + item.amount, 0);
    });

    if (comparisonChartInstance) {
      comparisonChartInstance.destroy();
    }

    comparisonChartInstance = new Chart(barCtx, {
      type: 'bar',
      data: {
        labels: labels,
        datasets: [
          {
            label: 'Budget Alokasi Pas',
            data: budgetData,
            backgroundColor: '#3b82f6',
            borderRadius: 6
          },
          {
            label: 'Pengeluaran Riil',
            data: actualData,
            backgroundColor: '#f43f5e',
            borderRadius: 6
          }
        ]
      },
      options: {
        responsive: true,
        maintainAspectRatio: false,
        scales: {
          x: {
            ticks: { color: textColor, font: { size: 10 } },
            grid: { display: false }
          },
          y: {
            ticks: {
              color: textColor,
              callback: function (val) {
                return 'Rp ' + (val / 1000000).toFixed(1) + ' jt';
              }
            },
            grid: { color: isDark ? 'rgba(255,255,255,0.06)' : 'rgba(0,0,0,0.05)' }
          }
        },
        plugins: {
          legend: { position: 'top', labels: { color: textColor, boxWidth: 12 } },
          tooltip: {
            callbacks: {
              label: function (ctx) {
                return ` ${ctx.dataset.label}: ${formatRupiah(ctx.raw)}`;
              }
            }
          }
        }
      }
    });
  }
}

// =========================================================================
// UI CONTROLLER & RENDERING
// =========================================================================

function triggerHitungPembagianDana() {
  const salaryInput = document.getElementById('salaryInput');
  const val = parseRupiahInput(salaryInput ? salaryInput.value : 0);
  
  if (val <= 0) {
    alert('Harap masukkan nominal penghasilan bulanan Anda terlebih dahulu.');
    if (salaryInput) salaryInput.focus();
    return;
  }

  state.salary = val;
  if (state.incomeSources && state.incomeSources.length > 0) {
    state.incomeSources[0].amount = val;
  }

  playSound('success');
  updateUI();

  // Scroll smoothly to detail pembagian section with highlight
  const detailSection = document.getElementById('detailPembagianSection');
  if (detailSection) {
    detailSection.scrollIntoView({ behavior: 'smooth', block: 'start' });
    detailSection.classList.add('ring-4', 'ring-emerald-500/30', 'rounded-3xl');
    setTimeout(() => {
      detailSection.classList.remove('ring-4', 'ring-emerald-500/30');
    }, 2500);
  }
}

function updateUI() {
  const allocations = getCalculatedAllocations();
  const pcts = computeUnifiedPercentages();

  // 1. Update salary input
  const salaryInput = document.getElementById('salaryInput');
  if (salaryInput && document.activeElement !== salaryInput) {
    salaryInput.value = state.salary ? state.salary.toLocaleString('id-ID') : '';
  }

  // 2. Render Status Fase Finansial Terpadu
  renderUnifiedPhaseBanner(allocations);

  // 3. Render Master Allocation Table (Detail Bersih & Tuntas)
  renderMasterAllocationTable(allocations);

  // 4. Render 5 Cards Pos Keuangan
  renderAllocationCards(allocations);

  // 5. Update Rekonsiliasi Matematika Pas & Pasti
  renderAccuracyReconciliation(allocations);

  // 6. Update Solusi Jangka Pendek: Radar Bocor Halus
  renderLeakageRadar(allocations.wants.nominal);

  // 7. Update Solusi Jangka Pendek: Multi-Income Stream List
  renderIncomeSourcesList();

  // 8. Update Solusi Jangka Panjang: Emergency Vault & Capital Goals
  renderLongTermSolutions(allocations);

  // 9. Update Solusi Jangka Panjang: Evaluasi Karier & Multi-Tempat Kerja
  renderCareerAnalytics();

  // 10. Update Tabel Pengeluaran
  renderExpenseTable();

  // 11. Update Charts
  renderCharts();

  // 12. Simpan State
  saveState();
}

/**
 * Render Master Allocation Table (Langkah 3: Detail Pembagian Dana Bersih & Tuntas)
 */
function renderMasterAllocationTable(allocations) {
  const tbody = document.getElementById('masterAllocationTableBody');
  const footerSalaryEl = document.getElementById('tableFooterTotalSalary');
  const badgeEl = document.getElementById('tableTotalVerifiedBadge');

  if (footerSalaryEl) footerSalaryEl.textContent = formatRupiah(state.salary);
  if (!tbody) return;

  tbody.innerHTML = '';

  const radar = calculateLeakageRadar(allocations.wants.nominal);

  const detailsMap = {
    needs: {
      peruntukan: 'Pangan pokok, sewa tempat tinggal/kost, cicilan wajib, listrik, air, dan transportasi kerja.',
      actionPlan: 'Pindahkan ke rekening operasional belanja pokok. Terisolasi ketat dari pos jajan harian.'
    },
    savings: {
      peruntukan: 'Akumulasi modal usaha mandiri, upgrade alat kerja/laptop, reksadana, pasar modal, dan emas.',
      actionPlan: 'Transfer langsung ke rekening investasi / modal bisnis. Jangan dicampur uang belanja rutin.'
    },
    emergency: {
      peruntukan: 'Brankas likuiditas cadangan untuk musibah medis, servis mendadak, atau kehilangan nafkah.',
      actionPlan: 'Kunci di rekening bank terpisah tanpa kartu debit. Hanya ditarik saat kondisi darurat.'
    },
    social: {
      peruntukan: 'Nafkah bulanan orang tua (sandwich generation), zakat profesi BAZNAS (2.5%), infak & sedekah.',
      actionPlan: 'Kirimkan uang orang tua & tunaikan zakat di awal hari gajian agar tidak terpakai konsumtif.'
    },
    wants: {
      peruntukan: 'Kuliner santai, ngopi, nonton film, hobi, rekreasi, dan self-reward terencana.',
      actionPlan: `Bagi rata kuota jajan harian (${formatRupiah(radar.dailySafeBurnRate)}/hari). Pantau radar bocor halus.`
    }
  };

  Object.keys(CATEGORIES).forEach(key => {
    const cat = CATEGORIES[key];
    const alloc = allocations[key];
    const meta = detailsMap[key];

    const tr = document.createElement('tr');
    tr.className = 'hover:bg-slate-50 dark:hover:bg-slate-800/40 transition-colors';
    tr.innerHTML = `
      <td class="py-3.5 px-4 font-bold text-slate-800 dark:text-slate-100 flex items-center gap-2.5">
        <span class="p-2 rounded-xl ${cat.bgLight} ${cat.text} text-lg shadow-sm">${cat.icon}</span>
        <div>
          <span class="block">${cat.name}</span>
          <span class="text-[10px] font-normal text-slate-400 sm:hidden">${alloc.percentage}% dari gaji</span>
        </div>
      </td>
      <td class="py-3.5 px-3 text-center font-mono-numbers font-bold text-slate-700 dark:text-slate-300">
        <span class="px-2.5 py-1 rounded-full ${cat.bgLight} ${cat.text} text-xs font-mono font-bold">
          ${alloc.percentage}%
        </span>
      </td>
      <td class="py-3.5 px-4 text-right font-mono-numbers font-extrabold text-slate-900 dark:text-white text-sm sm:text-base whitespace-nowrap">
        ${formatRupiah(alloc.nominal)}
      </td>
      <td class="py-3.5 px-4 text-xs text-slate-600 dark:text-slate-300 leading-relaxed max-w-xs">
        ${meta.peruntukan}
      </td>
      <td class="py-3.5 px-4 text-xs text-emerald-700 dark:text-emerald-300 font-semibold leading-relaxed max-w-xs">
        ${meta.actionPlan}
      </td>
    `;
    tbody.appendChild(tr);
  });
}

/**
 * Render Banner Fase Model Terpadu
 */
function renderUnifiedPhaseBanner(allocations) {
  const banner = document.getElementById('unifiedModelStatusBanner');
  if (!banner) return;

  const estimatedMonthlyNeeds = allocations.needs.nominal;
  const runwayMonths = estimatedMonthlyNeeds > 0 ? (state.currentEmergencyFund / estimatedMonthlyNeeds).toFixed(1) : 0;

  let phaseBadge = '';
  let phaseTitle = '';
  let phaseDesc = '';

  if (runwayMonths < 3) {
    phaseBadge = '<span class="bg-amber-100 text-amber-800 dark:bg-amber-950 dark:text-amber-300 px-3 py-1 rounded-full text-xs font-bold flex items-center gap-1.5">🛡️ Fase 1: Perisai Darurat Aktif</span>';
    phaseTitle = 'Prioritas Pembentukan Bantalan Darurat';
    phaseDesc = `Dana darurat Anda saat ini mencukupi ${runwayMonths} bulan pengeluaran. Model terpadu otomatis memprioritaskan alokasi dana darurat (${allocations.emergency.percentage}%) agar Anda tidak panik saat ada pengeluaran mendadak.`;
  } else if (runwayMonths >= 3 && runwayMonths < 6) {
    phaseBadge = '<span class="bg-blue-100 text-blue-800 dark:bg-blue-950 dark:text-blue-300 px-3 py-1 rounded-full text-xs font-bold flex items-center gap-1.5">⚖️ Fase 2: Stabilitas & Pertumbuhan</span>';
    phaseTitle = 'Keseimbangan Holistik & Akumulasi';
    phaseDesc = `Bantalan darurat Anda sudah aman (${runwayMonths} bulan). Model terpadu menjaga stabilitas 5 pos seimbang: kebutuhan pokok terlindungi, investasi tabungan berjalan stabil (${allocations.savings.percentage}%), dan pos sosial terencana.`;
  } else {
    phaseBadge = '<span class="bg-emerald-100 text-emerald-800 dark:bg-emerald-950 dark:text-emerald-300 px-3 py-1 rounded-full text-xs font-bold flex items-center gap-1.5">🚀 Fase 3: Akselerasi F.I.R.E & Modal</span>';
    phaseTitle = 'Akselerasi Kebebasan Finansial & Modal Usaha';
    phaseDesc = `Luar biasa! Dana darurat Anda telah kebal krisis (${runwayMonths} bulan). Model terpadu otomatis mengalihkan surplus ke Tabungan & Modal Usaha (${allocations.savings.percentage}%) untuk percepatan kemandirian finansial.`;
  }

  banner.innerHTML = `
    <div class="flex flex-wrap items-center justify-between gap-2 pb-2 border-b border-slate-200 dark:border-slate-700">
      <div class="flex items-center gap-2">
        <span class="text-xs font-extrabold uppercase tracking-wider text-emerald-600 dark:text-emerald-400">
          ⚡ Model Finansial Tunggal Terpadu
        </span>
      </div>
      <div>${phaseBadge}</div>
    </div>
    <div class="space-y-1">
      <h4 class="font-extrabold text-sm sm:text-base text-slate-900 dark:text-white">${phaseTitle}</h4>
      <p class="text-xs text-slate-600 dark:text-slate-300 leading-relaxed">${phaseDesc}</p>
    </div>
  `;

  // Toggle sandwich badge
  const sandwichCheckbox = document.getElementById('sandwichToggle');
  if (sandwichCheckbox) sandwichCheckbox.checked = state.isSandwichGeneration;
}

/**
 * Render Kartu 5 Pos Alokasi
 */
function renderAllocationCards(allocations) {
  const cardsContainer = document.getElementById('allocationCards');
  if (!cardsContainer) return;
  cardsContainer.innerHTML = '';

  Object.keys(CATEGORIES).forEach(key => {
    const cat = CATEGORIES[key];
    const alloc = allocations[key];

    const spent = state.expenses
      .filter(exp => exp.category === key)
      .reduce((sum, i) => sum + i.amount, 0);
    const remaining = alloc.nominal - spent;
    const spentPercent = alloc.nominal > 0 ? Math.min(100, Math.round((spent / alloc.nominal) * 100)) : 0;

    let progressColor = 'bg-emerald-500';
    if (spentPercent > 80 && spentPercent <= 100) progressColor = 'bg-amber-500';
    else if (spentPercent > 100) progressColor = 'bg-rose-500';

    const card = document.createElement('div');
    card.className = `glass-panel rounded-2xl p-4 sm:p-5 border transition-all duration-200 hover:shadow-lg ${cat.border} relative overflow-hidden`;
    card.innerHTML = `
      <div class="flex items-start justify-between mb-3">
        <div class="flex items-center gap-3">
          <span class="text-2xl p-2.5 rounded-xl ${cat.bgLight}">${cat.icon}</span>
          <div>
            <h4 class="font-bold text-slate-800 dark:text-slate-100 text-sm sm:text-base">${cat.name}</h4>
            <p class="text-xs text-slate-500 dark:text-slate-400 font-mono-numbers">${alloc.percentage}% dari gaji</p>
          </div>
        </div>
        <div class="text-right">
          <span class="text-base sm:text-lg font-extrabold font-mono-numbers text-slate-900 dark:text-white">
            ${formatRupiah(alloc.nominal)}
          </span>
          <div class="text-xs font-semibold ${remaining >= 0 ? 'text-emerald-600 dark:text-emerald-400' : 'text-rose-600 dark:text-rose-400'}">
            Sisa: ${formatRupiah(remaining)}
          </div>
        </div>
      </div>

      <p class="text-xs text-slate-600 dark:text-slate-300 mb-3">${cat.desc}</p>

      <!-- Progress bar -->
      <div class="space-y-1">
        <div class="flex justify-between text-[11px] text-slate-500 dark:text-slate-400 font-mono-numbers">
          <span>Terpakai: ${formatRupiah(spent)}</span>
          <span>${spentPercent}%</span>
        </div>
        <div class="w-full bg-slate-200 dark:bg-slate-700 h-2 rounded-full overflow-hidden">
          <div class="${progressColor} h-full rounded-full transition-all duration-300" style="width: ${spentPercent}%"></div>
        </div>
      </div>

      <div class="mt-3.5 flex gap-2">
        <button onclick="openAddExpenseModal('${key}')" class="flex-1 py-1.5 px-3 rounded-lg text-xs font-semibold border border-slate-300 dark:border-slate-600 hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-700 dark:text-slate-200 transition-colors flex items-center justify-center gap-1.5">
          <span>+ Catat Pengeluaran</span>
        </button>
        ${key === 'wants' ? `
          <button onclick="openAddMicroLeakModal()" class="py-1.5 px-2.5 rounded-lg text-xs font-bold bg-amber-100 text-amber-800 dark:bg-amber-950/60 dark:text-amber-300 hover:bg-amber-200 border border-amber-300 dark:border-amber-700" title="Catat Bocor Halus (Kopi, Snack, Top-Up)">
            ⚡ Bocor Halus
          </button>
        ` : ''}
      </div>
    `;
    cardsContainer.appendChild(card);
  });
}

/**
 * Render Rekonsiliasi Matematika Pas & Pasti
 */
function renderAccuracyReconciliation(allocations) {
  const sum5Pos = Object.values(allocations).reduce((sum, item) => sum + item.nominal, 0);
  const selisihRupiah = state.salary - sum5Pos;
  const accTotalEl = document.getElementById('accuracyTotalNominal');
  const accDeltaEl = document.getElementById('accuracyDelta');

  if (accTotalEl) accTotalEl.textContent = formatRupiah(sum5Pos);
  if (accDeltaEl) {
    if (selisihRupiah === 0) {
      accDeltaEl.textContent = 'Rp 0 (Pas & Pasti)';
      accDeltaEl.className = 'font-bold font-mono-numbers text-emerald-600 dark:text-emerald-400';
    } else {
      accDeltaEl.textContent = formatRupiah(selisihRupiah);
      accDeltaEl.className = 'font-bold font-mono-numbers text-rose-600 dark:text-rose-400';
    }
  }
}

/**
 * Render Solusi Jangka Pendek: Radar Bocor Halus
 */
function renderLeakageRadar(wantsNominal) {
  const radar = calculateLeakageRadar(wantsNominal);

  const dailyAllowanceEl = document.getElementById('radarDailyAllowance');
  const remainingDaysEl = document.getElementById('radarRemainingDays');
  const microCountEl = document.getElementById('radarMicroCount');
  const microTotalEl = document.getElementById('radarMicroTotal');
  const radarAlertEl = document.getElementById('radarAlertBanner');

  if (dailyAllowanceEl) dailyAllowanceEl.textContent = formatRupiah(radar.dailySafeBurnRate);
  if (remainingDaysEl) remainingDaysEl.textContent = `${radar.remainingDays} Hari Lagi`;
  if (microCountEl) microCountEl.textContent = `${radar.microLeaksCount} Transaksi`;
  if (microTotalEl) microTotalEl.textContent = formatRupiah(radar.totalMicroLeaksAmount);

  if (radarAlertEl) {
    if (radar.status === 'danger') {
      radarAlertEl.className = 'p-3 rounded-xl border border-rose-200 dark:border-rose-900 bg-rose-50 dark:bg-rose-950/40 text-rose-800 dark:text-rose-200 text-xs flex items-center gap-2';
      radarAlertEl.innerHTML = `<span>🚨</span> <strong>${radar.message}</strong>`;
      radarAlertEl.classList.remove('hidden');
    } else if (radar.status === 'warning') {
      radarAlertEl.className = 'p-3 rounded-xl border border-amber-200 dark:border-amber-900 bg-amber-50 dark:bg-amber-950/40 text-amber-800 dark:text-amber-200 text-xs flex items-center gap-2';
      radarAlertEl.innerHTML = `<span>⚠️</span> <strong>${radar.message}</strong>`;
      radarAlertEl.classList.remove('hidden');
    } else {
      radarAlertEl.classList.add('hidden');
    }
  }
}

/**
 * Render Solusi Jangka Pendek: Multi-Income Stream List
 */
function renderIncomeSourcesList() {
  const container = document.getElementById('incomeSourcesContainer');
  if (!container) return;

  container.innerHTML = '';
  (state.incomeSources || []).forEach(source => {
    const div = document.createElement('div');
    div.className = 'p-3 rounded-xl bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 flex items-center justify-between text-xs';
    div.innerHTML = `
      <div class="flex items-center gap-2.5">
        <span class="p-1.5 rounded-lg bg-emerald-50 dark:bg-emerald-950 text-emerald-600 font-bold">💼</span>
        <div>
          <span class="font-bold text-slate-800 dark:text-slate-100 block">${escapeHtml(source.name)}</span>
          <span class="text-[11px] text-slate-500 capitalize">${source.type === 'primary' ? 'Pekerjaan Utama' : 'Freelance / Sampingan'}</span>
        </div>
      </div>
      <div class="flex items-center gap-3">
        <span class="font-extrabold font-mono-numbers text-slate-900 dark:text-white">${formatRupiah(source.amount)}</span>
        ${state.incomeSources.length > 1 ? `
          <button onclick="removeIncomeSource('${source.id}')" class="text-rose-500 hover:text-rose-700 p-1 font-bold" title="Hapus sumber ini">&times;</button>
        ` : ''}
      </div>
    `;
    container.appendChild(div);
  });
}

/**
 * Render Solusi Jangka Menengah & Panjang: Emergency Vault & Capital Goals
 */
function renderLongTermSolutions(allocations) {
  // 1. Emergency Vault Status
  const vault = calculateEmergencyVaultStatus(allocations.needs.nominal, allocations.emergency.nominal);
  const vaultLevelEl = document.getElementById('vaultLevelBadge');
  const vaultMonthsEl = document.getElementById('vaultCurrentMonths');
  const vaultTargetEl = document.getElementById('vaultTargetAmount');
  const vaultETAEl = document.getElementById('vaultETAMonths');
  const vaultProgressEl = document.getElementById('vaultProgressBar');

  if (vaultLevelEl) {
    vaultLevelEl.className = `px-2.5 py-0.5 rounded-full text-xs font-bold border ${vault.levelColor}`;
    vaultLevelEl.textContent = vault.levelTitle;
  }
  if (vaultMonthsEl) vaultMonthsEl.textContent = `${vault.currentMonths} Bulan Pengeluaran`;
  if (vaultTargetEl) vaultTargetEl.textContent = formatRupiah(vault.targetNominal);
  if (vaultETAEl) {
    vaultETAEl.textContent = vault.isComplete ? 'Target Sempurna Tercapai' : `${vault.monthsToTarget} Bulan lagi`;
  }
  if (vaultProgressEl) {
    const pct = vault.targetNominal > 0 ? Math.min(100, Math.round((state.currentEmergencyFund / vault.targetNominal) * 100)) : 0;
    vaultProgressEl.style.width = `${pct}%`;
  }

  // 2. Capital Growth Goal (Modal Usaha / Alat Kerja)
  const capital = calculateCapitalGoalProgress(allocations.savings.nominal);
  const capNameEl = document.getElementById('capitalGoalName');
  const capTargetEl = document.getElementById('capitalGoalTarget');
  const capSavedEl = document.getElementById('capitalGoalSaved');
  const capETAEl = document.getElementById('capitalGoalETA');
  const capProgressEl = document.getElementById('capitalGoalProgress');

  if (capNameEl) capNameEl.textContent = capital.name;
  if (capTargetEl) capTargetEl.textContent = formatRupiah(capital.targetAmount);
  if (capSavedEl) capSavedEl.textContent = formatRupiah(capital.currentSaved);
  if (capETAEl) {
    capETAEl.textContent = capital.isAchieved ? '🎉 Modal Siap Diluncurkan' : `Estimasi Siap dalam ${capital.monthsToGoal} Bulan`;
  }
  if (capProgressEl) {
    capProgressEl.style.width = `${capital.progressPercent}%`;
  }

  // 3. Proyeksi Investasi FV
  const fv1 = calculateFutureValue(allocations.savings.nominal, state.investmentReturn, 1);
  const fv3 = calculateFutureValue(allocations.savings.nominal, state.investmentReturn, 3);
  const fv5 = calculateFutureValue(allocations.savings.nominal, state.investmentReturn, 5);

  const fv1El = document.getElementById('fvYear1');
  const fv3El = document.getElementById('fvYear3');
  const fv5El = document.getElementById('fvYear5');
  if (fv1El) fv1El.textContent = formatRupiah(fv1);
  if (fv3El) fv3El.textContent = formatRupiah(fv3);
  if (fv5El) fv5El.textContent = formatRupiah(fv5);

  // 4. Zakat & Social Insight
  const zakat = calculateZakat(state.salary);
  const zakatBanner = document.getElementById('zakatInsightBanner');
  if (zakatBanner) {
    if (zakat.isWajib) {
      zakatBanner.className = 'p-3.5 rounded-xl border border-purple-200 dark:border-purple-800 bg-purple-50 dark:bg-purple-950/40 text-purple-900 dark:text-purple-200 text-xs';
      zakatBanner.innerHTML = `
        <div class="flex items-start gap-2.5">
          <span class="text-xl">🕌</span>
          <div>
            <strong class="font-bold">Zakat Penghasilan Terencana (2.5%):</strong>
            <p class="mt-0.5">${zakat.keterangan}</p>
            <p class="mt-1 text-[11px] text-purple-700 dark:text-purple-300">
              Sisa alokasi pos Kebaikan (${formatRupiah(allocations.social.nominal - zakat.nominal)}) otomatis disiapkan untuk uang bulanan orang tua dan sedekah tanpa mengganggu pos kebutuhan dasar.
            </p>
          </div>
        </div>
      `;
    } else {
      zakatBanner.className = 'p-3.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800/40 text-slate-700 dark:text-slate-300 text-xs';
      zakatBanner.innerHTML = `
        <div class="flex items-start gap-2.5">
          <span class="text-xl">✨</span>
          <div>
            <strong class="font-bold">Amplop Kebaikan & Bakti Keluarga:</strong>
            <p class="mt-0.5">${zakat.keterangan}</p>
          </div>
        </div>
      `;
    }
  }
}

/**
 * Render Solusi Jangka Panjang: Evaluasi Karier & Perbandingan Gaji Multi-Tempat Kerja
 */
function renderCareerAnalytics() {
  const analytics = calculateCareerAnalytics();
  const avgSalaryEl = document.getElementById('careerAvgSalary');
  const growthRateEl = document.getElementById('careerGrowthRate');
  const historyTable = document.getElementById('careerHistoryTableBody');

  if (avgSalaryEl) avgSalaryEl.textContent = formatRupiah(analytics.avgSalary);
  if (growthRateEl) {
    growthRateEl.textContent = `${analytics.growthRate >= 0 ? '+' : ''}${analytics.growthRate}%`;
    growthRateEl.className = analytics.growthRate >= 0 ? 'text-emerald-600 font-extrabold font-mono-numbers' : 'text-rose-600 font-extrabold font-mono-numbers';
  }

  if (historyTable) {
    historyTable.innerHTML = '';
    (state.salaryHistory || []).forEach(row => {
      const tr = document.createElement('tr');
      tr.className = 'border-b border-slate-100 dark:border-slate-800 text-[11px]';
      tr.innerHTML = `
        <td class="py-2 px-3 font-medium text-slate-500">${row.period}</td>
        <td class="py-2 px-3 font-semibold text-slate-800 dark:text-slate-200">${escapeHtml(row.company)}</td>
        <td class="py-2 px-3 text-right font-mono-numbers font-bold text-slate-900 dark:text-white">${formatRupiah(row.amount)}</td>
        <td class="py-2 px-3 text-slate-500">${escapeHtml(row.note || '-')}</td>
      `;
      historyTable.appendChild(tr);
    });
  }
}

// =========================================================================
// EXPENSES & BOCOR HALUS TRANSACTION CONTROLLER
// =========================================================================

function renderExpenseTable() {
  const list = document.getElementById('expenseList');
  const countBadge = document.getElementById('expenseCountBadge');
  const totalSpentEl = document.getElementById('totalSpentSummary');

  if (!list) return;

  const totalSpent = state.expenses.reduce((s, i) => s + i.amount, 0);
  if (countBadge) countBadge.textContent = state.expenses.length;
  if (totalSpentEl) totalSpentEl.textContent = formatRupiah(totalSpent);

  if (state.expenses.length === 0) {
    list.innerHTML = `
      <tr>
        <td colspan="5" class="text-center py-8 text-slate-400 dark:text-slate-500 text-xs">
          Belum ada catatan pengeluaran bulan ini. Catat pengeluaran atau tandai bocor halus untuk memantau radar jajan Anda.
        </td>
      </tr>
    `;
    return;
  }

  list.innerHTML = '';
  const sorted = [...state.expenses].reverse();
  sorted.forEach(item => {
    const cat = CATEGORIES[item.category] || CATEGORIES.needs;
    const tr = document.createElement('tr');
    tr.className = 'border-b border-slate-100 dark:border-slate-800 hover:bg-slate-50 dark:hover:bg-slate-800/40 text-xs transition-colors';
    tr.innerHTML = `
      <td class="py-3 px-3 text-slate-500 dark:text-slate-400 font-mono-numbers whitespace-nowrap">${item.date}</td>
      <td class="py-3 px-3">
        <span class="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[11px] font-semibold ${cat.bgLight} ${cat.text}">
          ${cat.icon} ${cat.name}
        </span>
        ${item.isMicroLeak ? `
          <span class="inline-flex items-center gap-0.5 ml-1 px-1.5 py-0.2 rounded text-[10px] bg-amber-100 text-amber-800 dark:bg-amber-950 dark:text-amber-300 font-bold">
            ⚡ Bocor Halus
          </span>
        ` : ''}
      </td>
      <td class="py-3 px-3 font-medium text-slate-800 dark:text-slate-200">${escapeHtml(item.name)}</td>
      <td class="py-3 px-3 text-right font-mono-numbers font-bold text-slate-900 dark:text-white">${formatRupiah(item.amount)}</td>
      <td class="py-3 px-3 text-right">
        <button onclick="deleteExpense('${item.id}')" class="text-rose-500 hover:text-rose-700 font-semibold p-1 rounded hover:bg-rose-50 dark:hover:bg-rose-950 transition-colors" title="Hapus">
          🗑️
        </button>
      </td>
    `;
    list.appendChild(tr);
  });
}

function addExpense(category, name, amount, isMicroLeak = false) {
  if (!name || amount <= 0) return;

  // Verifikasi khusus Brankas Dana Darurat (Vault Lock)
  if (category === 'emergency') {
    const reason = prompt('🛡️ VERIFIKASI BRANKAS DANA DARURAT:\nPos Dana Darurat dilindungi khusus untuk musibah medis, servis mendadak, atau situasi darurat.\n\nMasukkan alasan darurat penarikan dana ini:');
    if (!reason || reason.trim().length === 0) {
      alert('Penarikan dana darurat dibatalkan. Dana darurat tetap aman di brankas.');
      return;
    }
    name = `[DARURAT: ${reason.trim()}] ${name}`;
  }

  const newExp = {
    id: Date.now().toString(),
    category: category,
    name: name,
    amount: amount,
    isMicroLeak: isMicroLeak,
    date: new Date().toLocaleDateString('id-ID', { day: '2-digit', month: 'short', year: 'numeric' })
  };
  state.expenses.push(newExp);
  playSound('success');
  updateUI();
}

function deleteExpense(id) {
  state.expenses = state.expenses.filter(e => e.id !== id);
  playSound('click');
  updateUI();
}

function clearAllExpenses() {
  if (confirm('Yakin ingin mereset seluruh catatan pengeluaran bulan ini?')) {
    state.expenses = [];
    playSound('alert');
    updateUI();
  }
}

// --- MODALS CONTROLLER ---
function openAddExpenseModal(presetCategory = 'needs') {
  const modal = document.getElementById('expenseModal');
  const catSelect = document.getElementById('modalExpenseCategory');
  const nameInput = document.getElementById('modalExpenseName');
  const amountInput = document.getElementById('modalExpenseAmount');
  const microCheckbox = document.getElementById('modalIsMicroLeak');

  if (catSelect) catSelect.value = presetCategory;
  if (nameInput) nameInput.value = '';
  if (amountInput) amountInput.value = '';
  if (microCheckbox) microCheckbox.checked = false;

  if (modal) {
    modal.classList.remove('hidden');
    modal.classList.add('flex');
    if (nameInput) nameInput.focus();
  }
}

function openAddMicroLeakModal() {
  openAddExpenseModal('wants');
  const microCheckbox = document.getElementById('modalIsMicroLeak');
  const nameInput = document.getElementById('modalExpenseName');
  if (microCheckbox) microCheckbox.checked = true;
  if (nameInput) nameInput.placeholder = 'Contoh: Es Kopi Susu / Top-Up Game / Snack';
}

function closeExpenseModal() {
  const modal = document.getElementById('expenseModal');
  if (modal) {
    modal.classList.add('hidden');
    modal.classList.remove('flex');
  }
}

function submitExpenseFromModal() {
  const catSelect = document.getElementById('modalExpenseCategory');
  const nameInput = document.getElementById('modalExpenseName');
  const amountInput = document.getElementById('modalExpenseAmount');
  const microCheckbox = document.getElementById('modalIsMicroLeak');

  const cat = catSelect ? catSelect.value : 'needs';
  const name = nameInput ? nameInput.value.trim() : '';
  const amount = parseRupiahInput(amountInput ? amountInput.value : 0);
  const isMicro = microCheckbox ? microCheckbox.checked : false;

  if (!name) {
    alert('Harap masukkan keterangan pengeluaran.');
    return;
  }
  if (amount <= 0) {
    alert('Nominal harus lebih dari 0.');
    return;
  }

  addExpense(cat, name, amount, isMicro);
  closeExpenseModal();
}

// Modal Tambah Sumber Pemasukan
function openAddIncomeModal() {
  const modal = document.getElementById('incomeSourceModal');
  const nameInput = document.getElementById('modalIncomeName');
  const amountInput = document.getElementById('modalIncomeAmount');
  if (nameInput) nameInput.value = '';
  if (amountInput) amountInput.value = '';

  if (modal) {
    modal.classList.remove('hidden');
    modal.classList.add('flex');
    if (nameInput) nameInput.focus();
  }
}

function closeAddIncomeModal() {
  const modal = document.getElementById('incomeSourceModal');
  if (modal) {
    modal.classList.add('hidden');
    modal.classList.remove('flex');
  }
}

function submitIncomeFromModal() {
  const nameInput = document.getElementById('modalIncomeName');
  const amountInput = document.getElementById('modalIncomeAmount');
  const typeSelect = document.getElementById('modalIncomeType');

  const name = nameInput ? nameInput.value.trim() : '';
  const amount = parseRupiahInput(amountInput ? amountInput.value : 0);
  const type = typeSelect ? typeSelect.value : 'side_job';

  if (!name || amount <= 0) {
    alert('Harap isi nama tempat kerja dan nominal pemasukan.');
    return;
  }

  addIncomeSource(name, amount, type);
  closeAddIncomeModal();
}

// --- PIN SECURITY CONTROLLER ---
function checkPinUnlock(enteredPin) {
  if (enteredPin === state.pin) {
    state.isUnlocked = true;
    playSound('success');
    renderLockScreen();
  } else {
    alert('PIN 4 Digit Salah! Silakan coba lagi atau gunakan tombol Buka Cepat Tanpa Login.');
  }
}

function setPinProtection(enabled, newPin = '1234') {
  state.pinEnabled = enabled;
  if (newPin) state.pin = newPin;
  saveState();
  renderLockScreen();
  updatePinStatusUI();
}

function generateRandomPin() {
  const rand = Math.floor(1000 + Math.random() * 9000).toString();
  const pinInput = document.getElementById('settingsNewPin');
  if (pinInput) pinInput.value = rand;
  playSound('click');
}

function updatePinStatusUI() {
  const statusEl = document.getElementById('currentPinBadge');
  const toggleCheckbox = document.getElementById('pinToggleCheckbox');
  if (statusEl) {
    if (state.pinEnabled) {
      statusEl.innerHTML = `<span class="bg-emerald-100 text-emerald-800 dark:bg-emerald-950 dark:text-emerald-300 px-2.5 py-0.5 rounded-full text-xs font-bold">Aktif (PIN: ${state.pin})</span>`;
    } else {
      statusEl.innerHTML = `<span class="bg-slate-100 text-slate-700 dark:bg-slate-800 dark:text-slate-300 px-2.5 py-0.5 rounded-full text-xs font-bold">Tanpa Login (Langsung Pakai)</span>`;
    }
  }
  if (toggleCheckbox) {
    toggleCheckbox.checked = state.pinEnabled;
  }
}

function renderLockScreen() {
  const lockOverlay = document.getElementById('pinLockOverlay');
  if (!lockOverlay) return;

  if (state.pinEnabled && !state.isUnlocked) {
    lockOverlay.classList.remove('hidden');
    lockOverlay.classList.add('flex');
  } else {
    lockOverlay.classList.add('hidden');
    lockOverlay.classList.remove('flex');
  }
}

// --- EXPORT & SHARE ---
function shareToWhatsApp() {
  const alloc = getCalculatedAllocations();
  const zakat = calculateZakat(state.salary);
  const radar = calculateLeakageRadar(alloc.wants.nominal);

  const text = `📊 *LAPORAN ALOKASI GAJI PINTAR (MODEL TERPADU)* 📊
Total Penghasilan: *${formatRupiah(state.salary)}*
Presisi Matematika: *Hare-Niemeyer (Selisih Rp 0)*

🔹 *Kebutuhan Pokok (${alloc.needs.percentage}%):* ${formatRupiah(alloc.needs.nominal)}
🔹 *Tabungan & Modal (${alloc.savings.percentage}%):* ${formatRupiah(alloc.savings.nominal)}
🔹 *Dana Darurat (${alloc.emergency.percentage}%):* ${formatRupiah(alloc.emergency.nominal)}
🔹 *Sosial & Kebaikan (${alloc.social.percentage}%):* ${formatRupiah(alloc.social.nominal)}
🔹 *Jajan & Lifestyle (${alloc.wants.percentage}%):* ${formatRupiah(alloc.wants.nominal)}

⚡ *Radar Jajan Aman:* ${formatRupiah(radar.dailySafeBurnRate)} / hari (${radar.remainingDays} hari tersisa)
${zakat.isWajib ? `🕌 *Zakat Penghasilan 2.5%:* ${formatRupiah(zakat.nominal)}` : ''}

_Dibuat dengan Aplikasi Web GajiPintar ID - Siap Pakai & Akurasi Pas_`;

  const url = `https://api.whatsapp.com/send?text=${encodeURIComponent(text)}`;
  window.open(url, '_blank');
}

function exportJSON() {
  const dataStr = 'data:text/json;charset=utf-8,' + encodeURIComponent(JSON.stringify(state, null, 2));
  const a = document.createElement('a');
  a.setAttribute('href', dataStr);
  a.setAttribute('download', `gaji_pintar_unified_${Date.now()}.json`);
  document.body.appendChild(a);
  a.click();
  a.remove();
  playSound('success');
}

function importJSON(file) {
  const reader = new FileReader();
  reader.onload = function (e) {
    try {
      const parsed = JSON.parse(e.target.result);
      state = { ...state, ...parsed, isUnlocked: true };
      playSound('success');
      updateUI();
      renderLockScreen();
      alert('Data cadangan berhasil dipulihkan!');
    } catch (err) {
      alert('Format file JSON tidak valid.');
    }
  };
  reader.readAsText(file);
}

function printReport() {
  window.print();
}

// --- DEMO SCENARIOS ---
function loadDemoScenario(type) {
  if (type === 'umr') {
    state.salary = 3200000;
    state.incomeSources = [
      { id: '1', name: 'Gaji Pokok Kasir / Staf UMR', amount: 3200000, type: 'primary' }
    ];
    state.currentEmergencyFund = 800000;
    state.isSandwichGeneration = false;
    state.expenses = [
      { id: '1', category: 'needs', name: 'Kost & Listrik Bulanan', amount: 950000, date: '01 Nov 2026' },
      { id: '2', category: 'needs', name: 'Beras & Belanja Pangan Pokok', amount: 800000, date: '03 Nov 2026' },
      { id: '3', category: 'wants', name: 'Kopi Susu & Cemilan Sore', amount: 35000, isMicroLeak: true, date: '04 Nov 2026' },
      { id: '4', category: 'wants', name: 'Paket Data Internet 25GB', amount: 75000, isMicroLeak: false, date: '05 Nov 2026' },
      { id: '5', category: 'social', name: 'Kirim Uang Ibu di Kampung', amount: 160000, isMicroLeak: false, date: '02 Nov 2026' }
    ];
  } else if (type === 'middle') {
    state.salary = 8500000;
    state.incomeSources = [
      { id: '1', name: 'PT Inovasi Cipta Mandiri (Gaji Pokok)', amount: 7000000, type: 'primary' },
      { id: '2', name: 'Freelance UI Design (Proyek Sampingan)', amount: 1500000, type: 'side_job' }
    ];
    state.currentEmergencyFund = 14000000;
    state.isSandwichGeneration = true;
    state.expenses = [
      { id: '1', category: 'needs', name: 'Sewa Kost Studio & IPL', amount: 2200000, date: '01 Nov 2026' },
      { id: '2', category: 'needs', name: 'Cicilan Kendaraan & Bensin', amount: 850000, date: '02 Nov 2026' },
      { id: '3', category: 'savings', name: 'Setor Reksadana Bibit (Modal Usaha)', amount: 1700000, date: '03 Nov 2026' },
      { id: '4', category: 'social', name: 'Bakti Uang Bulanan Orang Tua', amount: 1000000, date: '03 Nov 2026' },
      { id: '5', category: 'wants', name: 'Ngopi Meeting & Snack', amount: 45000, isMicroLeak: true, date: '05 Nov 2026' },
      { id: '6', category: 'wants', name: 'Topup Steam / Game', amount: 50000, isMicroLeak: true, date: '06 Nov 2026' }
    ];
  } else if (type === 'high') {
    state.salary = 24000000;
    state.incomeSources = [
      { id: '1', name: 'Tech Lead - Startup Unicorn', amount: 20000000, type: 'primary' },
      { id: '2', name: 'Konsultan IT & Mentoring', amount: 4000000, type: 'side_job' }
    ];
    state.currentEmergencyFund = 50000000;
    state.isSandwichGeneration = true;
    state.expenses = [
      { id: '1', category: 'savings', name: 'Investasi Portofolio Saham & Emas', amount: 8000000, date: '01 Nov 2026' },
      { id: '2', category: 'social', name: 'Zakat Penghasilan BAZNAS (2.5%)', amount: 600000, date: '02 Nov 2026' },
      { id: '3', category: 'social', name: 'Bakti Ibu & Biaya Sekolah Adik', amount: 2500000, date: '02 Nov 2026' },
      { id: '4', category: 'needs', name: 'Cicilan KPR Rumah', amount: 5000000, date: '04 Nov 2026' }
    ];
  }
  playSound('success');
  updateUI();
}

function escapeHtml(text) {
  if (!text) return '';
  return text.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
}

// --- INITIALIZATION ---
document.addEventListener('DOMContentLoaded', () => {
  loadState();

  if (state.theme === 'dark' || (!('theme' in state) && window.matchMedia('(prefers-color-scheme: dark)').matches)) {
    document.documentElement.classList.add('dark');
  } else {
    document.documentElement.classList.remove('dark');
  }

  // Salary Input Handler
  const salaryInput = document.getElementById('salaryInput');
  if (salaryInput) {
    salaryInput.value = state.salary ? state.salary.toLocaleString('id-ID') : '';
    salaryInput.addEventListener('input', (e) => {
      const val = parseRupiahInput(e.target.value);
      state.salary = val;
      // Perbarui sumber pemasukan utama
      if (state.incomeSources && state.incomeSources.length > 0) {
        state.incomeSources[0].amount = val;
      }
      e.target.value = val ? val.toLocaleString('id-ID') : '';
      updateUI();
    });
  }

  // Emergency Fund Current Savings Input
  const curEmergencyInput = document.getElementById('currentEmergencyInput');
  if (curEmergencyInput) {
    curEmergencyInput.value = state.currentEmergencyFund ? state.currentEmergencyFund.toLocaleString('id-ID') : '';
    curEmergencyInput.addEventListener('input', (e) => {
      const val = parseRupiahInput(e.target.value);
      state.currentEmergencyFund = val;
      e.target.value = val ? val.toLocaleString('id-ID') : '';
      updateUI();
    });
  }

  // Sandwich Generation Toggle
  const sandwichToggle = document.getElementById('sandwichToggle');
  if (sandwichToggle) {
    sandwichToggle.addEventListener('change', (e) => {
      state.isSandwichGeneration = e.target.checked;
      playSound('click');
      updateUI();
    });
  }

  // Emergency Multiplier Select
  const emergencyMultSelect = document.getElementById('emergencyMultiplierSelect');
  if (emergencyMultSelect) {
    emergencyMultSelect.value = state.emergencyMultiplier.toString();
    emergencyMultSelect.addEventListener('change', (e) => {
      state.emergencyMultiplier = parseInt(e.target.value, 10);
      playSound('click');
      updateUI();
    });
  }

  // Investment Return Select
  const invReturnSelect = document.getElementById('investmentReturnSelect');
  if (invReturnSelect) {
    invReturnSelect.value = state.investmentReturn.toString();
    invReturnSelect.addEventListener('change', (e) => {
      state.investmentReturn = parseFloat(e.target.value);
      playSound('click');
      updateUI();
    });
  }

  // Theme Toggle
  const themeToggle = document.getElementById('themeToggleBtn');
  if (themeToggle) {
    themeToggle.addEventListener('click', () => {
      document.documentElement.classList.toggle('dark');
      state.theme = document.documentElement.classList.contains('dark') ? 'dark' : 'light';
      playSound('click');
      saveState();
      renderCharts();
    });
  }

  // Sound Toggle
  const soundToggle = document.getElementById('soundToggleBtn');
  if (soundToggle) {
    soundToggle.addEventListener('click', () => {
      state.sound = !state.sound;
      soundToggle.textContent = state.sound ? '🔔 Suara Aktif' : '🔕 Mute';
      playSound('click');
      saveState();
    });
  }

  // Format currency on modal amount inputs
  const modalAmount = document.getElementById('modalExpenseAmount');
  if (modalAmount) {
    modalAmount.addEventListener('input', (e) => {
      const num = parseRupiahInput(e.target.value);
      e.target.value = num ? num.toLocaleString('id-ID') : '';
    });
  }

  const modalIncAmount = document.getElementById('modalIncomeAmount');
  if (modalIncAmount) {
    modalIncAmount.addEventListener('input', (e) => {
      const num = parseRupiahInput(e.target.value);
      e.target.value = num ? num.toLocaleString('id-ID') : '';
    });
  }

  updatePinStatusUI();
  renderLockScreen();
  updateUI();
});
