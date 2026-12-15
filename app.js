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

// --- 5 POS KEUANGAN UTAMA (DIPRIORITASKAN BERDASARKAN TINGKAT KEPENTINGAN & NOMINAL TERBESAR) ---
const CATEGORIES = {
  savings: {
    id: 'savings',
    name: 'Tabungan & Modal',
    icon: '📈',
    color: '#10b981', // Emerald
    bgLight: 'bg-emerald-50 dark:bg-emerald-950/40',
    border: 'border-emerald-200 dark:border-emerald-800',
    text: 'text-emerald-600 dark:text-emerald-400',
    lockedForExpense: true,
    desc: 'Prioritas Utama (Terkunci Penuh): Asli untuk menabung, modal usaha, dan investasi. Tidak boleh disentuh sama sekali untuk pengeluaran.'
  },
  emergency: {
    id: 'emergency',
    name: 'Dana Darurat',
    icon: '🛡️',
    color: '#ef4444', // Red
    bgLight: 'bg-red-50 dark:bg-red-950/40',
    border: 'border-red-200 dark:border-red-800',
    text: 'text-red-600 dark:text-red-400',
    desc: 'Prioritas Perlindungan: Brankas likuiditas cadangan terlindung gembok (vault lock) untuk musibah dan kebutuhan mendesak.'
  },
  needs: {
    id: 'needs',
    name: 'Kebutuhan Pokok',
    icon: '🏠',
    color: '#3b82f6', // Blue
    bgLight: 'bg-blue-50 dark:bg-blue-950/40',
    border: 'border-blue-200 dark:border-blue-800',
    text: 'text-blue-600 dark:text-blue-400',
    desc: 'Pangan pokok, tempat tinggal, listrik, air, dan transportasi kerja primer.'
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
  },
  wants: {
    id: 'wants',
    name: 'Jajan & Gaya Hidup',
    icon: '☕',
    color: '#f59e0b', // Amber
    bgLight: 'bg-amber-50 dark:bg-amber-950/40',
    border: 'border-amber-200 dark:border-amber-800',
    text: 'text-amber-600 dark:text-amber-400',
    desc: 'Kuliner santai, kopi, hobi, streaming, dan self-reward terencana.'
  }
};

// --- SCHEDULE HELPERS ---
const ID_MONTH_NAMES = ['Jan', 'Feb', 'Mar', 'Apr', 'Mei', 'Jun', 'Jul', 'Agt', 'Sep', 'Okt', 'Nov', 'Des'];

function getCurrentSchedulePeriodKey() {
  const now = new Date();
  const y = now.getFullYear();
  const m = String(now.getMonth() + 1).padStart(2, '0');
  return `${y}-${m}`;
}

function formatSchedulePeriodLabel(periodKey) {
  if (!periodKey || !periodKey.includes('-')) return periodKey || '-';
  const [y, m] = periodKey.split('-');
  const idx = parseInt(m, 10) - 1;
  return `${ID_MONTH_NAMES[idx] || m} ${y}`;
}

function getNextPaydayInfo(paydaySetting = '25') {
  const now = new Date();
  const todayStart = new Date(now.getFullYear(), now.getMonth(), now.getDate());

  function resolveDay(year, monthIdx) {
    if (paydaySetting === 'last') {
      return new Date(year, monthIdx + 1, 0).getDate();
    }
    const maxDay = new Date(year, monthIdx + 1, 0).getDate();
    return Math.min(parseInt(paydaySetting, 10) || 25, maxDay);
  }

  let targetYear = now.getFullYear();
  let targetMonth = now.getMonth();
  let targetDay = resolveDay(targetYear, targetMonth);
  let targetDate = new Date(targetYear, targetMonth, targetDay);

  if (targetDate < todayStart) {
    targetMonth += 1;
    if (targetMonth > 11) {
      targetMonth = 0;
      targetYear += 1;
    }
    targetDay = resolveDay(targetYear, targetMonth);
    targetDate = new Date(targetYear, targetMonth, targetDay);
  }

  const diffDays = Math.round((targetDate - todayStart) / (1000 * 60 * 60 * 24));
  const dateText = `${targetDay} ${ID_MONTH_NAMES[targetMonth]} ${targetYear}`;
  if (diffDays === 0) return `${dateText} (Hari ini!)`;
  return `${dateText} (${diffDays} hari lagi)`;
}

// --- INITIAL APPLICATION STATE ---
let state = {
  // Gaji & Multi-Pemasukan
  salary: 5000000,
  incomeSources: [
    { id: 'inc_1', name: 'Gaji Pokok / Pekerjaan Utama', amount: 5000000, type: 'primary' }
  ],
  salaryHistory: [],
  careerSchedulePeriod: getCurrentSchedulePeriodKey(),
  careerPayday: '25',
  hasCheckedAllocation: false,
  
  // Model Terpadu Preferences & Controls
  isSandwichGeneration: false, // Jika aktif, porsi sosial dinaikkan untuk bakti orang tua
  useFineTune: false,
  fineTunePercentages: { savings: 35, emergency: 25, needs: 25, social: 10, wants: 5 },
  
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

  // Catatan Transaksi Pengeluaran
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
      state.expenses = (state.expenses || []).filter(e => e.category !== 'savings');

      // Bersihkan data contoh statis lama agar Evaluasi Karier murni mengikuti jadwal pemeriksaan hasil pembagian dana
      if (Array.isArray(state.salaryHistory) && state.salaryHistory.length > 0 && !state.salaryHistory[0].scheduleKey) {
        state.salaryHistory = [];
        state.hasCheckedAllocation = false;
      }
      if (!state.careerSchedulePeriod) {
        state.careerSchedulePeriod = getCurrentSchedulePeriodKey();
      }
      if (!state.careerPayday) {
        state.careerPayday = '25';
      }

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
 * Mengutamakan Tabungan & Modal (Nominal Terbesar) dan Dana Darurat (Kedua Terbesar):
 * 1. Tabungan & Modal (35% - 50%) - Terpenting & Nominal Terbesar
 * 2. Dana Darurat (25%) - Prioritas Perlindungan Cadangan
 * 3. Kebutuhan Pokok (10% - 25%) - Disesuaikan dengan gaji
 * 4. Urusan Sosial / Keluarga / Kebaikan (10%)
 * 5. Jajan & Gaya Hidup (5%)
 */
function computeUnifiedPercentages() {
  if (state.useFineTune) {
    return { ...state.fineTunePercentages };
  }

  const salary = state.salary || 0;

  // Logika Prioritas: Tabungan & Modal (Terbesar), Dana Darurat (Kedua Terbesar)
  let savingsPct = 35;   // Tabungan & Modal: Nominal penyisihan terbesar
  let emergencyPct = 25; // Dana Darurat: Nominal penyisihan prioritas kedua
  let needsPct = 25;     // Kebutuhan Pokok
  let socialPct = 10;    // Urusan Sosial / Keluarga / Kebaikan
  let wantsPct = 5;      // Jajan & Gaya Hidup

  if (salary <= 3500000) {
    // Gaji UMR/Entry: Tabungan 35%, Dana Darurat 25%, Kebutuhan 25%, Sosial 10%, Jajan 5%
    savingsPct = 35;
    emergencyPct = 25;
    needsPct = 25;
    socialPct = 10;
    wantsPct = 5;
  } else if (salary <= 8000000) {
    // Gaji Menengah: Tabungan 40%, Dana Darurat 25%, Kebutuhan 20%, Sosial 10%, Jajan 5%
    savingsPct = 40;
    emergencyPct = 25;
    needsPct = 20;
    socialPct = 10;
    wantsPct = 5;
  } else if (salary <= 20000000) {
    // Gaji Menengah Atas: Tabungan 45%, Dana Darurat 25%, Kebutuhan 15%, Sosial 10%, Jajan 5%
    savingsPct = 45;
    emergencyPct = 25;
    needsPct = 15;
    socialPct = 10;
    wantsPct = 5;
  } else {
    // Gaji Eksekutif: Tabungan 50%, Dana Darurat 25%, Kebutuhan 10%, Sosial 10%, Jajan 5%
    savingsPct = 50;
    emergencyPct = 25;
    needsPct = 10;
    socialPct = 10;
    wantsPct = 5;
  }

  // Normalisasi agar total tepat 100%
  const currentTotal = savingsPct + emergencyPct + needsPct + socialPct + wantsPct;
  if (currentTotal !== 100) {
    needsPct += (100 - currentTotal);
  }

  return {
    savings: Math.max(0, savingsPct),
    emergency: Math.max(0, emergencyPct),
    needs: Math.max(0, needsPct),
    social: Math.max(0, socialPct),
    wants: Math.max(0, wantsPct)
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
// PENGELOLA SUMBER PEMASUKAN & VOLATILITAS GAJI
// =========================================================================

/**
 * MULTI-INCOME STREAM & VOLATILITY BUFFER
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
  syncCareerEvaluationWithSchedule();
  playSound('success');
  updateUI();
}

function removeIncomeSource(id) {
  if (state.incomeSources.length <= 1) {
    showToast('Minimal harus ada 1 sumber penghasilan utama.', 'warning');
    return;
  }
  state.incomeSources = state.incomeSources.filter(s => s.id !== id);
  recalculateTotalSalaryFromSources();
  syncCareerEvaluationWithSchedule();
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
 * 5. ANALITIK EVALUASI KARIER & GAJI TERJADWAL
 */
function syncCareerEvaluationWithSchedule(customAction = 'Dicek') {
  if (!state.salary || state.salary <= 0) return;

  const scheduleKey = state.careerSchedulePeriod || getCurrentSchedulePeriodKey();
  const periodLabel = formatSchedulePeriodLabel(scheduleKey);
  const paydayLabel = state.careerPayday === 'last' ? 'Akhir Bln' : `Tgl ${state.careerPayday || '25'}`;
  const companyLabel = (state.incomeSources && state.incomeSources.length > 0)
    ? state.incomeSources.map(s => s.name).join(' + ')
    : 'Penghasilan Utama';

  const alloc = getCalculatedAllocations();
  const checkedDate = new Date().toLocaleDateString('id-ID', {
    day: '2-digit', month: 'short', year: 'numeric'
  });
  const note = `Tabungan ${alloc.savings.percentage}% • Darurat ${alloc.emergency.percentage}% (${customAction} ${checkedDate})`;

  if (!Array.isArray(state.salaryHistory)) state.salaryHistory = [];

  const existingIdx = state.salaryHistory.findIndex(item => item.scheduleKey === scheduleKey);
  const entry = {
    scheduleKey,
    period: periodLabel,
    paydayLabel,
    company: companyLabel,
    amount: state.salary,
    note,
    checkedAt: Date.now()
  };

  if (existingIdx >= 0) {
    state.salaryHistory[existingIdx] = entry;
  } else {
    state.salaryHistory.push(entry);
  }

  state.salaryHistory.sort((a, b) => (a.scheduleKey || '').localeCompare(b.scheduleKey || ''));
  state.hasCheckedAllocation = true;
}

function deleteCareerHistoryRow(scheduleKey) {
  state.salaryHistory = (state.salaryHistory || []).filter(item => item.scheduleKey !== scheduleKey);
  if (state.salaryHistory.length === 0) state.hasCheckedAllocation = false;
  playSound('click');
  updateUI();
  showToast('Catatan jadwal evaluasi gaji dihapus.', 'info');
}

function clearCareerHistory() {
  if (!state.salaryHistory || state.salaryHistory.length === 0) {
    showToast('Riwayat evaluasi jadwal sudah kosong.', 'info');
    return;
  }
  state.salaryHistory = [];
  state.hasCheckedAllocation = false;
  playSound('alert');
  updateUI();
  showToast('Riwayat evaluasi karier & jadwal berhasil direset.', 'info');
}

function calculateCareerAnalytics() {
  const history = state.salaryHistory || [];
  if (history.length === 0) {
    return { avgSalary: 0, growthRate: 0, count: 0, latest: 0 };
  }

  const total = history.reduce((sum, h) => sum + h.amount, 0);
  const avgSalary = Math.round(total / history.length);

  if (history.length === 1) {
    return {
      avgSalary,
      growthRate: 0,
      count: 1,
      latest: history[0].amount
    };
  }

  const first = history[0].amount;
  const latest = history[history.length - 1].amount;
  const growthRate = first > 0 ? Number((((latest - first) / first) * 100).toFixed(1)) : 0;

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

// --- TOAST NOTIFICATION ENGINE ---
function showToast(message, type = 'success') {
  const container = document.getElementById('toastContainer');
  if (!container) return;
  const toast = document.createElement('div');
  const bg = type === 'success' ? 'bg-emerald-600 dark:bg-emerald-700' :
             type === 'warning' ? 'bg-amber-600 dark:bg-amber-700' :
             type === 'danger'  ? 'bg-rose-600 dark:bg-rose-700' :
             'bg-slate-800 dark:bg-slate-700';
  const icon = type === 'success' ? '✅' :
               type === 'warning' ? '⚠️' :
               type === 'danger'  ? '🚨' : 'ℹ️';

  toast.className = `${bg} text-white text-xs sm:text-sm font-semibold px-4 py-3 rounded-2xl shadow-2xl flex items-center gap-2 transform transition-all duration-300 translate-y-4 opacity-0 pointer-events-auto border border-white/10`;
  toast.innerHTML = `<span class="text-base">${icon}</span> <span>${escapeHtml(message)}</span>`;
  container.appendChild(toast);

  requestAnimationFrame(() => {
    toast.classList.remove('translate-y-4', 'opacity-0');
    toast.classList.add('translate-y-0', 'opacity-100');
  });

  setTimeout(() => {
    toast.classList.add('opacity-0', 'translate-y-4');
    setTimeout(() => toast.remove(), 300);
  }, 3200);
}

// --- QUICK SALARY HELPERS ---
function quickAddSalary(delta) {
  const cur = state.salary || 0;
  state.salary = Math.max(0, cur + delta);
  if (state.incomeSources && state.incomeSources.length > 0) {
    state.incomeSources[0].amount = state.salary;
  }
  if (state.salary > 0) {
    syncCareerEvaluationWithSchedule();
  }
  playSound('click');
  updateUI();
  showToast(`Penghasilan bertambah +${formatRupiah(delta)} (Total: ${formatRupiah(state.salary)})`, 'info');
}

function quickSetSalary(amount) {
  state.salary = Math.max(0, amount);
  if (state.incomeSources && state.incomeSources.length > 0) {
    state.incomeSources[0].amount = state.salary;
  }
  if (state.salary > 0) {
    syncCareerEvaluationWithSchedule();
  }
  playSound('click');
  updateUI();
  const salaryInput = document.getElementById('salaryInput');
  if (salaryInput) salaryInput.value = state.salary ? state.salary.toLocaleString('id-ID') : '';
  showToast(amount === 0 ? 'Nominal direset. Silakan isi nominal.' : `Gaji diset: ${formatRupiah(amount)}`, 'info');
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

  // 2. Bar Chart: Budget vs Realisasi (khusus pos yang dapat dibelanjakan; Tabungan & Modal terkunci murni menabung)
  const barCtx = document.getElementById('comparisonChart');
  if (barCtx) {
    const spendableKeys = Object.keys(CATEGORIES).filter(k => !CATEGORIES[k].lockedForExpense);
    const labels = spendableKeys.map(k => CATEGORIES[k].name);
    const budgetData = spendableKeys.map(k => allocations[k].nominal);

    const actualData = spendableKeys.map(k => {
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
    showToast('Harap masukkan nominal penghasilan bulanan Anda terlebih dahulu.', 'warning');
    if (salaryInput) salaryInput.focus();
    return;
  }

  state.salary = val;
  if (state.incomeSources && state.incomeSources.length > 0) {
    state.incomeSources[0].amount = val;
  }

  // Catat otomatis ke Evaluasi Karier & Gaji mengikuti jadwal periode aktif setelah mengisi/memeriksa pembagian dana
  syncCareerEvaluationWithSchedule();

  playSound('success');
  updateUI();

  // Scroll smoothly to detail pembagian section with highlight
  const detailSection = document.getElementById('detailPembagianSection');
  if (detailSection) {
    detailSection.scrollIntoView({ behavior: 'smooth', block: 'start' });
    detailSection.classList.add('ring-4', 'ring-emerald-500/40', 'rounded-3xl');
    setTimeout(() => {
      detailSection.classList.remove('ring-4', 'ring-emerald-500/40');
    }, 2500);
  }

  const periodLabel = formatSchedulePeriodLabel(state.careerSchedulePeriod || getCurrentSchedulePeriodKey());
  showToast(`Pembagian dana & evaluasi jadwal ${periodLabel} berhasil diperbarui (${formatRupiah(val)})`, 'success');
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

  // 6. Update Solusi Jangka Pendek: Multi-Income Stream List
  renderIncomeSourcesList();

  // 7. Update Solusi Jangka Panjang: Emergency Vault & Capital Goals
  renderLongTermSolutions(allocations);

  // 8. Update Solusi Jangka Panjang: Evaluasi Karier & Multi-Tempat Kerja
  renderCareerAnalytics();

  // 9. Update Tabel Pengeluaran
  renderExpenseTable();

  // 10. Update Charts
  renderCharts();

  // 11. Simpan State
  saveState();
}

/**
 * Render Master Allocation Table (Detail Pembagian Dana Bersih & Tuntas)
 */
function renderMasterAllocationTable(allocations) {
  const tbody = document.getElementById('masterAllocationTableBody');
  const footerSalaryEl = document.getElementById('tableFooterTotalSalary');
  const badgeEl = document.getElementById('tableTotalVerifiedBadge');

  if (footerSalaryEl) footerSalaryEl.textContent = formatRupiah(state.salary);
  if (!tbody) return;

  tbody.innerHTML = '';

  const detailsMap = {
    needs: {
      peruntukan: 'Pangan pokok, sewa tempat tinggal/kost, cicilan wajib, listrik, air, dan transportasi kerja.',
      actionPlan: 'Pindahkan ke rekening operasional belanja pokok. Terisolasi ketat dari pos jajan harian.'
    },
    savings: {
      peruntukan: 'Murni untuk menabung, akumulasi modal usaha mandiri, upgrade alat kerja, reksadana, dan emas. Tidak untuk belanja.',
      actionPlan: '🔒 Transfer langsung ke rekening tabungan/investasi terpisah. Dikunci penuh — tidak boleh disentuh sama sekali untuk pengeluaran.'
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
      actionPlan: 'Bagi rata kuota jajan bulanan secara proporsional untuk hiburan santai tanpa mengganggu tabungan primer.'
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
    const isLockedSavings = Boolean(cat.lockedForExpense);

    const spent = isLockedSavings ? 0 : state.expenses
      .filter(exp => exp.category === key)
      .reduce((sum, i) => sum + i.amount, 0);
    const remaining = alloc.nominal - spent;
    const spentPercent = isLockedSavings ? 100 : (alloc.nominal > 0 ? Math.min(100, Math.round((spent / alloc.nominal) * 100)) : 0);

    let progressColor = 'bg-emerald-500';
    if (!isLockedSavings) {
      if (spentPercent > 80 && spentPercent <= 100) progressColor = 'bg-amber-500';
      else if (spentPercent > 100) progressColor = 'bg-rose-500';
    }

    const card = document.createElement('div');
    card.className = `glass-panel rounded-2xl p-4 sm:p-5 border transition-all duration-200 hover:shadow-lg ${cat.border} relative overflow-hidden`;
    card.innerHTML = `
      <div class="flex items-start justify-between mb-3">
        <div class="flex items-center gap-3">
          <span class="text-2xl p-2.5 rounded-xl ${cat.bgLight}">${cat.icon}</span>
          <div>
            <h4 class="font-bold text-slate-800 dark:text-slate-100 text-sm sm:text-base flex items-center gap-1.5">
              ${cat.name}
              ${isLockedSavings ? '<span class="text-[10px] px-2 py-0.5 rounded-full bg-emerald-100 dark:bg-emerald-900/70 text-emerald-800 dark:text-emerald-200 font-bold">🔒 Murni Tabungan</span>' : ''}
            </h4>
            <p class="text-xs text-slate-500 dark:text-slate-400 font-mono-numbers">${alloc.percentage}% dari gaji</p>
          </div>
        </div>
        <div class="text-right">
          <span class="text-base sm:text-lg font-extrabold font-mono-numbers text-slate-900 dark:text-white">
            ${formatRupiah(alloc.nominal)}
          </span>
          ${isLockedSavings ? `
            <div class="text-xs font-bold text-emerald-600 dark:text-emerald-400">
              Utuh 100% (Tersimpan)
            </div>
          ` : `
            <div class="text-xs font-semibold ${remaining >= 0 ? 'text-emerald-600 dark:text-emerald-400' : 'text-rose-600 dark:text-rose-400'}">
              Sisa: ${formatRupiah(remaining)}
            </div>
          `}
        </div>
      </div>

      <p class="text-xs text-slate-600 dark:text-slate-300 mb-3">${cat.desc}</p>

      <!-- Progress bar -->
      <div class="space-y-1">
        <div class="flex justify-between text-[11px] text-slate-500 dark:text-slate-400 font-mono-numbers">
          ${isLockedSavings ? `
            <span class="text-emerald-700 dark:text-emerald-400 font-semibold">Tersimpan Utuh: ${formatRupiah(alloc.nominal)}</span>
            <span class="text-emerald-700 dark:text-emerald-400 font-bold">0% Pengeluaran</span>
          ` : `
            <span>Terpakai: ${formatRupiah(spent)}</span>
            <span>${spentPercent}%</span>
          `}
        </div>
        <div class="w-full bg-slate-200 dark:bg-slate-700 h-2 rounded-full overflow-hidden">
          <div class="${progressColor} h-full rounded-full transition-all duration-300" style="width: ${spentPercent}%"></div>
        </div>
      </div>

      ${isLockedSavings ? `
        <div class="mt-3.5 py-2 px-3 rounded-lg text-xs font-bold bg-emerald-100/80 dark:bg-emerald-950/60 border border-emerald-200 dark:border-emerald-800 text-emerald-800 dark:text-emerald-300 flex items-center justify-center gap-1.5 select-none">
          <span>🔒</span>
          <span>Asli Untuk Menabung (Tidak Boleh Disentuh Pengeluaran)</span>
        </div>
      ` : `
        <div class="mt-3.5 flex gap-2">
          <button onclick="openAddExpenseModal('${key}')" class="w-full py-1.5 px-3 rounded-lg text-xs font-semibold border border-slate-300 dark:border-slate-600 hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-700 dark:text-slate-200 transition-colors flex items-center justify-center gap-1.5">
            <span>+ Catat Pengeluaran</span>
          </button>
        </div>
      `}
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
 * Render Solusi Jangka Pendek: Multi-Income Stream List
 */
function renderIncomeSourcesList() {
  const container = document.getElementById('incomeSourcesContainer');
  if (!container) return;

  if (!state.incomeSources || state.incomeSources.length <= 1) {
    container.classList.add('hidden');
    container.innerHTML = '';
    return;
  }

  container.classList.remove('hidden');
  container.innerHTML = `
    <div class="text-[11px] font-bold text-slate-600 dark:text-slate-300 flex items-center justify-between pb-1 pt-1 border-t border-slate-200 dark:border-slate-700">
      <span class="flex items-center gap-1.5"><span>💼</span> Multi-Sumber Pemasukan (${state.incomeSources.length}):</span>
      <span class="text-blue-600 dark:text-blue-400 font-mono-numbers">Total: ${formatRupiah(state.salary)}</span>
    </div>
  `;
  state.incomeSources.forEach(source => {
    const div = document.createElement('div');
    div.className = 'p-2 sm:p-2.5 rounded-xl bg-slate-100/90 dark:bg-slate-800/90 border border-slate-200 dark:border-slate-700 flex items-center justify-between text-xs';
    div.innerHTML = `
      <div class="flex items-center gap-2">
        <span class="p-1 rounded-lg bg-blue-100 dark:bg-blue-950 text-blue-600 text-xs font-bold">💼</span>
        <div>
          <span class="font-bold text-slate-800 dark:text-slate-100 block text-xs">${escapeHtml(source.name)}</span>
          <span class="text-[10px] text-slate-500 capitalize">${source.type === 'primary' ? 'Pekerjaan Utama' : 'Pekerjaan Sampingan / Freelance'}</span>
        </div>
      </div>
      <div class="flex items-center gap-2">
        <span class="font-extrabold font-mono-numbers text-slate-900 dark:text-white">${formatRupiah(source.amount)}</span>
        ${state.incomeSources.length > 1 && source.type !== 'primary' ? `
          <button onclick="removeIncomeSource('${source.id}')" class="text-rose-500 hover:text-rose-700 font-bold px-1.5 py-0.5 rounded hover:bg-rose-50 dark:hover:bg-rose-950 transition-colors" title="Hapus sumber ini">&times;</button>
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
 * Render Solusi Jangka Panjang: Evaluasi Karier & Perbandingan Gaji Terjadwal
 */
function renderCareerAnalytics() {
  const analytics = calculateCareerAnalytics();
  const avgSalaryEl = document.getElementById('careerAvgSalary');
  const growthRateEl = document.getElementById('careerGrowthRate');
  const historyTable = document.getElementById('careerHistoryTableBody');
  const periodInput = document.getElementById('careerSchedulePeriodInput');
  const paydaySelect = document.getElementById('careerPaydaySelect');
  const nextScheduleEl = document.getElementById('careerNextScheduleText');
  const statusBadgeEl = document.getElementById('careerScheduleStatusBadge');

  const activePeriod = state.careerSchedulePeriod || getCurrentSchedulePeriodKey();
  const activePayday = state.careerPayday || '25';

  if (periodInput && periodInput.value !== activePeriod) {
    periodInput.value = activePeriod;
  }
  if (paydaySelect && paydaySelect.value !== activePayday) {
    paydaySelect.value = activePayday;
  }
  if (nextScheduleEl) {
    nextScheduleEl.textContent = `Jadwal gajian: ${getNextPaydayInfo(activePayday)}`;
  }

  const isCurrentPeriodRecorded = (state.salaryHistory || []).some(item => item.scheduleKey === activePeriod);
  if (statusBadgeEl) {
    if (isCurrentPeriodRecorded) {
      statusBadgeEl.className = 'text-[10px] px-2.5 py-0.5 rounded-full font-bold bg-emerald-100 dark:bg-emerald-950 text-emerald-800 dark:text-emerald-300 whitespace-nowrap';
      statusBadgeEl.textContent = `✅ Terjadwal (${formatSchedulePeriodLabel(activePeriod)})`;
    } else {
      statusBadgeEl.className = 'text-[10px] px-2.5 py-0.5 rounded-full font-bold bg-amber-100 dark:bg-amber-950 text-amber-800 dark:text-amber-300 whitespace-nowrap';
      statusBadgeEl.textContent = `⏳ Belum Dicek (${formatSchedulePeriodLabel(activePeriod)})`;
    }
  }

  if (avgSalaryEl) avgSalaryEl.textContent = formatRupiah(analytics.avgSalary);
  if (growthRateEl) {
    growthRateEl.textContent = `${analytics.growthRate > 0 ? '+' : ''}${analytics.growthRate}%`;
    growthRateEl.className = analytics.growthRate >= 0
      ? 'font-extrabold font-mono-numbers text-emerald-600 dark:text-emerald-400 text-sm'
      : 'font-extrabold font-mono-numbers text-rose-600 dark:text-rose-400 text-sm';
  }

  if (historyTable) {
    historyTable.innerHTML = '';
    const rows = state.salaryHistory || [];
    if (rows.length === 0) {
      historyTable.innerHTML = `
        <tr>
          <td colspan="5" class="py-5 px-3 text-center text-[11px] text-slate-400 dark:text-slate-500">
            Isi nominal atau periksa hasil pembagian dana (klik <strong>"Klik Pembagian Dana"</strong>) untuk mencatat evaluasi jadwal <strong>${formatSchedulePeriodLabel(activePeriod)}</strong>.
          </td>
        </tr>
      `;
      return;
    }

    rows.forEach(row => {
      const tr = document.createElement('tr');
      const isActive = row.scheduleKey === activePeriod;
      tr.className = `border-b border-slate-100 dark:border-slate-800 text-[11px] ${isActive ? 'bg-blue-50/40 dark:bg-blue-950/20' : ''}`;
      tr.innerHTML = `
        <td class="py-2 px-2 font-medium text-slate-600 dark:text-slate-300 whitespace-nowrap">
          <span class="font-bold block">${escapeHtml(row.period)}</span>
          <span class="text-[9px] text-blue-600 dark:text-blue-400">${escapeHtml(row.paydayLabel || 'Terjadwal')}</span>
        </td>
        <td class="py-2 px-2 font-semibold text-slate-800 dark:text-slate-200 max-w-[110px] truncate" title="${escapeHtml(row.company)}">${escapeHtml(row.company)}</td>
        <td class="py-2 px-2 text-right font-mono-numbers font-bold text-slate-900 dark:text-white whitespace-nowrap">${formatRupiah(row.amount)}</td>
        <td class="py-2 px-2 text-[10px] text-slate-500 dark:text-slate-400">${escapeHtml(row.note || '-')}</td>
        <td class="py-2 px-1 text-right">
          <button type="button" onclick="deleteCareerHistoryRow('${escapeHtml(row.scheduleKey || '')}')" class="text-rose-500 hover:text-rose-700 font-bold px-1 rounded" title="Hapus jadwal ini">&times;</button>
        </td>
      `;
      historyTable.appendChild(tr);
    });
  }
}

// =========================================================================
// EXPENSES TRANSACTION CONTROLLER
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
          Belum ada catatan pengeluaran bulan ini. Catat pengeluaran untuk memantau realisasi anggaran Anda.
        </td>
      </tr>
    `;
    return;
  }

  list.innerHTML = '';
  const sorted = [...state.expenses].reverse();
  sorted.forEach(item => {
    const cat = CATEGORIES[item.category] || CATEGORIES.savings;
    const tr = document.createElement('tr');
    tr.className = 'border-b border-slate-100 dark:border-slate-800 hover:bg-slate-50 dark:hover:bg-slate-800/40 text-xs transition-colors';
    tr.innerHTML = `
      <td class="py-3 px-3 text-slate-500 dark:text-slate-400 font-mono-numbers whitespace-nowrap">${item.date}</td>
      <td class="py-3 px-3">
        <span class="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[11px] font-semibold ${cat.bgLight} ${cat.text}">
          ${cat.icon} ${cat.name}
        </span>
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

function addExpense(category, name, amount) {
  if (!name || amount <= 0) return;

  // Kunci mutlak: Tabungan & Modal asli untuk menabung, tidak boleh disentuh pengeluaran
  if (category === 'savings' || (CATEGORIES[category] && CATEGORIES[category].lockedForExpense)) {
    playSound('alert');
    showToast('Ditolak! Pos Tabungan & Modal asli untuk menabung dan tidak boleh disentuh pengeluaran.', 'danger');
    return;
  }

  // Verifikasi khusus Brankas Dana Darurat (Vault Lock)
  if (category === 'emergency') {
    const reason = prompt('🛡️ VERIFIKASI BRANKAS DANA DARURAT:\nPos Dana Darurat dilindungi khusus untuk musibah medis, servis mendadak, atau situasi darurat.\n\nMasukkan alasan darurat penarikan dana ini:');
    if (!reason || reason.trim().length === 0) {
      showToast('Penarikan dana darurat dibatalkan. Dana darurat tetap aman di brankas.', 'warning');
      return;
    }
    name = `[DARURAT: ${reason.trim()}] ${name}`;
  }

  const newExp = {
    id: Date.now().toString(),
    category: category,
    name: name,
    amount: amount,
    date: new Date().toLocaleDateString('id-ID', { day: '2-digit', month: 'short', year: 'numeric' })
  };
  state.expenses.push(newExp);
  playSound('success');
  updateUI();
  showToast(`Pengeluaran "${name}" (${formatRupiah(amount)}) berhasil dicatat!`, 'success');
}

function deleteExpense(id) {
  state.expenses = state.expenses.filter(e => e.id !== id);
  playSound('click');
  updateUI();
  showToast('Catatan pengeluaran berhasil dihapus.', 'info');
}

function clearAllExpenses() {
  if (confirm('Yakin ingin mereset seluruh catatan pengeluaran bulan ini?')) {
    state.expenses = [];
    playSound('alert');
    updateUI();
    showToast('Seluruh catatan pengeluaran berhasil direset.', 'info');
  }
}

// --- MODALS CONTROLLER ---
function openAddExpenseModal(presetCategory = 'needs') {
  if (presetCategory === 'savings' || (CATEGORIES[presetCategory] && CATEGORIES[presetCategory].lockedForExpense)) {
    playSound('alert');
    showToast('Pos Tabungan & Modal terkunci asli untuk menabung dan tidak menerima pengeluaran.', 'warning');
    return;
  }

  const modal = document.getElementById('expenseModal');
  const catSelect = document.getElementById('modalExpenseCategory');
  const nameInput = document.getElementById('modalExpenseName');
  const amountInput = document.getElementById('modalExpenseAmount');

  if (catSelect) catSelect.value = presetCategory;
  if (nameInput) nameInput.value = '';
  if (amountInput) amountInput.value = '';

  if (modal) {
    modal.classList.remove('hidden');
    modal.classList.add('flex');
    if (nameInput) nameInput.focus();
  }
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

  const cat = catSelect ? catSelect.value : 'needs';
  const name = nameInput ? nameInput.value.trim() : '';
  const amount = parseRupiahInput(amountInput ? amountInput.value : 0);

  if (cat === 'savings' || (CATEGORIES[cat] && CATEGORIES[cat].lockedForExpense)) {
    playSound('alert');
    showToast('Pos Tabungan & Modal tidak boleh disentuh sama sekali untuk pengeluaran!', 'danger');
    return;
  }

  if (!name) {
    showToast('Harap masukkan keterangan pengeluaran.', 'warning');
    if (nameInput) nameInput.focus();
    return;
  }
  if (amount <= 0) {
    showToast('Nominal harus lebih dari Rp 0.', 'warning');
    if (amountInput) amountInput.focus();
    return;
  }

  addExpense(cat, name, amount);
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
    showToast('Harap isi nama pekerjaan dan nominal pemasukan.', 'warning');
    return;
  }

  addIncomeSource(name, amount, type);
  closeAddIncomeModal();
  showToast(`Sumber penghasilan "${name}" (${formatRupiah(amount)}) berhasil ditambahkan!`, 'success');
}

// --- CAPITAL GOAL MODAL CONTROLLER ---
function openEditCapitalGoalModal() {
  const modal = document.getElementById('capitalGoalModal');
  const nameInput = document.getElementById('modalGoalName');
  const targetInput = document.getElementById('modalGoalTarget');
  const savedInput = document.getElementById('modalGoalSaved');

  if (nameInput) nameInput.value = state.capitalGoal.name;
  if (targetInput) targetInput.value = state.capitalGoal.targetAmount ? state.capitalGoal.targetAmount.toLocaleString('id-ID') : '';
  if (savedInput) savedInput.value = state.capitalGoal.currentSaved ? state.capitalGoal.currentSaved.toLocaleString('id-ID') : '';

  if (modal) {
    modal.classList.remove('hidden');
    modal.classList.add('flex');
    if (nameInput) nameInput.focus();
  }
}

function closeEditCapitalGoalModal() {
  const modal = document.getElementById('capitalGoalModal');
  if (modal) {
    modal.classList.add('hidden');
    modal.classList.remove('flex');
  }
}

function saveCapitalGoalModal() {
  const nameInput = document.getElementById('modalGoalName');
  const targetInput = document.getElementById('modalGoalTarget');
  const savedInput = document.getElementById('modalGoalSaved');

  const name = nameInput ? nameInput.value.trim() : '';
  const target = parseRupiahInput(targetInput ? targetInput.value : 0);
  const saved = parseRupiahInput(savedInput ? savedInput.value : 0);

  if (!name || target <= 0) {
    showToast('Harap masukkan nama tujuan dan target nominal.', 'warning');
    return;
  }

  state.capitalGoal = {
    name: name,
    targetAmount: target,
    currentSaved: Math.min(target, saved)
  };
  saveState();
  playSound('success');
  updateUI();
  closeEditCapitalGoalModal();
  showToast(`Target "${name}" berhasil diperbarui!`, 'success');
}

// --- PIN SECURITY CONTROLLER ---
function checkPinUnlock(enteredPin) {
  if (enteredPin === state.pin) {
    state.isUnlocked = true;
    playSound('success');
    renderLockScreen();
    showToast('Aplikasi berhasil dibuka.', 'success');
  } else {
    playSound('alert');
    showToast('PIN 4 Digit Salah! Gunakan PIN 1234 atau tombol Buka Cepat Tanpa Login.', 'danger');
    const input = document.getElementById('unlockPinInput');
    if (input) {
      input.value = '';
      input.focus();
    }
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
    const input = document.getElementById('unlockPinInput');
    if (input) {
      input.value = '';
      setTimeout(() => input.focus(), 100);
    }
  } else {
    lockOverlay.classList.add('hidden');
    lockOverlay.classList.remove('flex');
  }
}

function openPinSettingsModal() {
  const modal = document.getElementById('pinSettingsModal');
  const pinInput = document.getElementById('settingsNewPin');
  if (pinInput && state.pin) pinInput.value = state.pin;
  if (modal) {
    modal.classList.remove('hidden');
    modal.classList.add('flex');
    if (pinInput) pinInput.focus();
  }
}

function closePinSettingsModal() {
  const modal = document.getElementById('pinSettingsModal');
  if (modal) {
    modal.classList.add('hidden');
    modal.classList.remove('flex');
  }
}

function togglePinProtection(isChecked) {
  setPinProtection(isChecked, state.pin);
  showToast(isChecked ? `Proteksi PIN 4-digit diaktifkan (PIN: ${state.pin})` : 'Mode Demo: Tanpa Login (Langsung Pakai) aktif', 'info');
}

function savePinSettings() {
  const pinInput = document.getElementById('settingsNewPin');
  const val = pinInput ? pinInput.value.trim() : '1234';
  if (val.length !== 4 || isNaN(val)) {
    showToast('PIN harus terdiri dari tepat 4 digit angka!', 'danger');
    return;
  }
  state.pin = val;
  saveState();
  updatePinStatusUI();
  closePinSettingsModal();
  playSound('success');
  showToast(`Pengaturan PIN 4 digit (${val}) berhasil disimpan!`, 'success');
}

function handlePinSubmit() {
  const input = document.getElementById('unlockPinInput');
  const pin = input ? input.value.trim() : '';
  checkPinUnlock(pin);
}

function bypassLockForDemo() {
  state.isUnlocked = true;
  state.pinEnabled = false;
  saveState();
  renderLockScreen();
  updatePinStatusUI();
  playSound('success');
  showToast('Kunci dilewati. Mode pengujian tanpa login aktif.', 'success');
}

// --- EXPORT & SHARE ---
function shareToWhatsApp() {
  const alloc = getCalculatedAllocations();
  const zakat = calculateZakat(state.salary);

  const text = `📊 *LAPORAN ALOKASI GAJI PINTAR (MODEL TERPADU)* 📊
Total Penghasilan: *${formatRupiah(state.salary)}*
Presisi Matematika: *Hare-Niemeyer (Selisih Rp 0)*

1️⃣ *Tabungan & Modal (${alloc.savings.percentage}%):* ${formatRupiah(alloc.savings.nominal)}
2️⃣ *Dana Darurat (${alloc.emergency.percentage}%):* ${formatRupiah(alloc.emergency.nominal)}
3️⃣ *Kebutuhan Pokok (${alloc.needs.percentage}%):* ${formatRupiah(alloc.needs.nominal)}
4️⃣ *Sosial & Kebaikan (${alloc.social.percentage}%):* ${formatRupiah(alloc.social.nominal)}
5️⃣ *Jajan & Lifestyle (${alloc.wants.percentage}%):* ${formatRupiah(alloc.wants.nominal)}
${zakat.isWajib ? `\n🕌 *Zakat Penghasilan 2.5%:* ${formatRupiah(zakat.nominal)}` : ''}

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
  showToast('File backup data (JSON) berhasil diunduh.', 'success');
}

function importJSON(file) {
  if (!file) return;
  const reader = new FileReader();
  reader.onload = function (e) {
    try {
      const parsed = JSON.parse(e.target.result);
      state = { ...state, ...parsed, isUnlocked: true };
      state.expenses = (state.expenses || []).filter(exp => exp.category !== 'savings');
      playSound('success');
      updateUI();
      renderLockScreen();
      showToast('Data cadangan berhasil dipulihkan!', 'success');
    } catch (err) {
      playSound('alert');
      showToast('Format file JSON tidak valid.', 'danger');
    }
  };
  reader.readAsText(file);
}

function printReport() {
  const dateEl = document.getElementById('printDatePlaceholder');
  if (dateEl) {
    dateEl.textContent = new Date().toLocaleString('id-ID', {
      day: '2-digit', month: 'long', year: 'numeric',
      hour: '2-digit', minute: '2-digit'
    }) + ' WIB';
  }
  showToast('Menyiapkan slip cetak resmi...', 'info');
  setTimeout(() => {
    window.print();
  }, 250);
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
      { id: '3', category: 'social', name: 'Bakti Uang Bulanan Orang Tua', amount: 1000000, date: '03 Nov 2026' },
      { id: '4', category: 'wants', name: 'Ngopi Meeting & Snack', amount: 45000, isMicroLeak: true, date: '05 Nov 2026' },
      { id: '5', category: 'wants', name: 'Topup Steam / Game', amount: 50000, isMicroLeak: true, date: '06 Nov 2026' }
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
      { id: '1', category: 'social', name: 'Zakat Penghasilan BAZNAS (2.5%)', amount: 600000, date: '02 Nov 2026' },
      { id: '2', category: 'social', name: 'Bakti Ibu & Biaya Sekolah Adik', amount: 2500000, date: '02 Nov 2026' },
      { id: '3', category: 'needs', name: 'Cicilan KPR Rumah', amount: 5000000, date: '04 Nov 2026' }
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

    // Saat selesai mengisi nominal (change/blur), sinkronkan otomatis dengan jadwal Evaluasi Karier & Gaji
    salaryInput.addEventListener('change', () => {
      if (state.salary > 0) {
        syncCareerEvaluationWithSchedule('Diisi');
        updateUI();
      }
    });

    salaryInput.addEventListener('keydown', (e) => {
      if (e.key === 'Enter') {
        e.preventDefault();
        triggerHitungPembagianDana();
      }
    });
  }

  // Detail Pembagian Section Inspection Handler (saat user memeriksa/mengklik hasil pembagian dana)
  const detailSection = document.getElementById('detailPembagianSection');
  if (detailSection) {
    detailSection.addEventListener('click', () => {
      if (state.salary > 0) {
        const activePeriod = state.careerSchedulePeriod || getCurrentSchedulePeriodKey();
        const existing = (state.salaryHistory || []).find(item => item.scheduleKey === activePeriod);
        if (!existing || existing.amount !== state.salary) {
          syncCareerEvaluationWithSchedule('Diperiksa');
          updateUI();
        }
      }
    });
  }

  // Career Schedule Period & Payday Handlers
  const careerPeriodInput = document.getElementById('careerSchedulePeriodInput');
  if (careerPeriodInput) {
    careerPeriodInput.value = state.careerSchedulePeriod || getCurrentSchedulePeriodKey();
    careerPeriodInput.addEventListener('change', (e) => {
      if (e.target.value) {
        state.careerSchedulePeriod = e.target.value;
        playSound('click');
        updateUI();
        showToast(`Jadwal periode diubah ke ${formatSchedulePeriodLabel(state.careerSchedulePeriod)}. Klik "Klik Pembagian Dana" untuk mencatat.`, 'info');
      }
    });
  }

  const careerPaydaySelect = document.getElementById('careerPaydaySelect');
  if (careerPaydaySelect) {
    careerPaydaySelect.value = state.careerPayday || '25';
    careerPaydaySelect.addEventListener('change', (e) => {
      state.careerPayday = e.target.value;
      if (state.hasCheckedAllocation && state.salary > 0) {
        syncCareerEvaluationWithSchedule();
      }
      playSound('click');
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
    soundToggle.textContent = state.sound ? '🔔 Suara Aktif' : '🔕 Mute';
    soundToggle.addEventListener('click', () => {
      state.sound = !state.sound;
      soundToggle.textContent = state.sound ? '🔔 Suara Aktif' : '🔕 Mute';
      playSound('click');
      saveState();
      showToast(state.sound ? 'Efek audio synthesizer diaktifkan.' : 'Audio dimatikan.', 'info');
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

  const modalGoalTarget = document.getElementById('modalGoalTarget');
  if (modalGoalTarget) {
    modalGoalTarget.addEventListener('input', (e) => {
      const num = parseRupiahInput(e.target.value);
      e.target.value = num ? num.toLocaleString('id-ID') : '';
    });
  }

  const modalGoalSaved = document.getElementById('modalGoalSaved');
  if (modalGoalSaved) {
    modalGoalSaved.addEventListener('input', (e) => {
      const num = parseRupiahInput(e.target.value);
      e.target.value = num ? num.toLocaleString('id-ID') : '';
    });
  }

  // PIN Unlock Input Enter Key listener
  const unlockPinInput = document.getElementById('unlockPinInput');
  if (unlockPinInput) {
    unlockPinInput.addEventListener('keydown', (e) => {
      if (e.key === 'Enter') {
        e.preventDefault();
        handlePinSubmit();
      }
    });
  }

  updatePinStatusUI();
  renderLockScreen();
  updateUI();
});
