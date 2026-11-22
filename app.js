/**
 * GajiPintar - Smart Salary Budget Allocation & Financial Management
 * Technical Engine & UI Controller
 */

// --- CONFIGURATION & CONSTANTS ---
const CATEGORIES = {
  needs: {
    id: 'needs',
    name: 'Kebutuhan Pokok',
    icon: '🏠',
    color: '#3b82f6', // Blue
    bgLight: 'bg-blue-50 dark:bg-blue-950/40',
    border: 'border-blue-200 dark:border-blue-800',
    text: 'text-blue-600 dark:text-blue-400',
    desc: 'Pangan, tempat tinggal, cicilan wajib, listrik, air, transportasi pokok.'
  },
  savings: {
    id: 'savings',
    name: 'Tabungan & Investasi',
    icon: '📈',
    color: '#10b981', // Emerald
    bgLight: 'bg-emerald-50 dark:bg-emerald-950/40',
    border: 'border-emerald-200 dark:border-emerald-800',
    text: 'text-emerald-600 dark:text-emerald-400',
    desc: 'Masa depan, tabungan berjangka, reksadana, saham, emas, dana pensiun.'
  },
  wants: {
    id: 'wants',
    name: 'Jajan & Gaya Hidup',
    icon: '☕',
    color: '#f59e0b', // Amber
    bgLight: 'bg-amber-50 dark:bg-amber-950/40',
    border: 'border-amber-200 dark:border-amber-800',
    text: 'text-amber-600 dark:text-amber-400',
    desc: 'Nongkrong, kulineran, hobi, bioskop, langganan streaming, liburan.'
  },
  emergency: {
    id: 'emergency',
    name: 'Dana Darurat',
    icon: '🛡️',
    color: '#ef4444', // Red
    bgLight: 'bg-red-50 dark:bg-red-950/40',
    border: 'border-red-200 dark:border-red-800',
    text: 'text-red-600 dark:text-red-400',
    desc: 'Pos cadangan cair untuk musibah, sakit, kehilangan nafkah, perbaikan mendadak.'
  },
  social: {
    id: 'social',
    name: 'Sosial, Keluarga & Kebaikan',
    icon: '🤝',
    color: '#8b5cf6', // Purple
    bgLight: 'bg-purple-50 dark:bg-purple-950/40',
    border: 'border-purple-200 dark:border-purple-800',
    text: 'text-purple-600 dark:text-purple-400',
    desc: 'Bakti orang tua (sandwich generation), zakat, sedekah, infak, hadiah keluarga.'
  }
};

const PRESETS = {
  adaptive: {
    name: '🤖 Otomatis Adaptif (AI Math)',
    desc: 'Menghitung rasio matematis secara dinamis berdasarkan kurva penghasilan Anda.'
  },
  balanced: {
    name: '⚖️ Standar 50/15/15/10/10',
    percentages: { needs: 50, savings: 15, wants: 15, emergency: 10, social: 10 },
    desc: 'Formula seimbang modifikasi 50-30-20 untuk ketenangan finansial holistik.'
  },
  emergency: {
    name: '🛡️ Prioritas Dana Darurat',
    percentages: { needs: 50, savings: 10, wants: 5, emergency: 25, social: 10 },
    desc: 'Sangat direkomendasikan bagi yang belum memiliki bantalan darurat 3 bulan.'
  },
  fire: {
    name: '🔥 Gerakan F.I.R.E (Agresif)',
    percentages: { needs: 35, savings: 40, wants: 5, emergency: 10, social: 10 },
    desc: 'Fokus akumulasi investasi tinggi untuk pensiun dini / kebebasan finansial.'
  },
  sandwich: {
    name: '❤️ Berbakti & Dermawan',
    percentages: { needs: 45, savings: 15, wants: 5, emergency: 10, social: 25 },
    desc: 'Porsi khusus bagi pejuang keluarga / membantu orang tua dan memperbanyak sedekah.'
  },
  custom: {
    name: '⚙️ Kustom Sendiri',
    desc: 'Atur bebas persentase tiap pos sesuai preferensi Anda sendiri.'
  }
};

// --- INITIAL STATE ---
let state = {
  salary: 5000000,
  preset: 'adaptive',
  customPercentages: { needs: 50, savings: 20, wants: 10, emergency: 10, social: 10 },
  percentages: { needs: 50, savings: 20, wants: 10, emergency: 10, social: 10 },
  emergencyMultiplier: 6, // 3, 6, 9, 12 bulan
  currentEmergencyFund: 3000000,
  investmentReturn: 0.07, // 7% per tahun rata-rata reksadana/pasar modal
  expenses: [],
  pin: '1234',
  pinEnabled: false, // default langsung pakai
  isUnlocked: true,
  theme: 'light',
  sound: true
};

// Load saved state from LocalStorage if available
function loadState() {
  try {
    const saved = localStorage.getItem('gajiPintarState');
    if (saved) {
      const parsed = JSON.parse(saved);
      state = { ...state, ...parsed };
      // If PIN is enabled and not demo-bypassed, lock it on fresh load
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
    localStorage.setItem('gajiPintarState', JSON.stringify(state));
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
    } else if (type === 'switch') {
      osc.frequency.setValueAtTime(320, now);
      osc.frequency.exponentialRampToValueAtTime(480, now + 0.06);
      gain.gain.setValueAtTime(0.08, now);
      gain.gain.exponentialRampToValueAtTime(0.01, now + 0.06);
      osc.start(now);
      osc.stop(now + 0.06);
    }
  } catch (e) {
    // audio policy silently ignored
  }
}

// --- MATHEMATICAL FORMULAS ---

/**
 * 1. Adaptive Tiered Income Algorithm
 * Sesuaikan persentase dengan besaran gaji secara matematis:
 * - < 3.5jt: Survival Priority (Kebutuhan tinggi 65%)
 * - 3.5jt - 8jt: Mid-Class Balance (50/20/10/10/10)
 * - 8jt - 20jt: Acceleration Wealth (40/30/10/10/10)
 * - > 20jt: High Earner / Financial Independence (30/40/10/10/10)
 */
function calculateAdaptivePercentages(salary) {
  if (salary <= 3500000) {
    return {
      needs: 65,
      emergency: 10,
      savings: 10,
      wants: 10,
      social: 5
    };
  } else if (salary <= 8000000) {
    return {
      needs: 50,
      savings: 20,
      emergency: 10,
      wants: 10,
      social: 10
    };
  } else if (salary <= 20000000) {
    return {
      needs: 40,
      savings: 30,
      emergency: 10,
      wants: 10,
      social: 10
    };
  } else {
    return {
      needs: 30,
      savings: 40,
      emergency: 10,
      wants: 10,
      social: 10
    };
  }
}

/**
 * Update the effective percentages based on current preset and salary
 */
function updateEffectivePercentages() {
  if (state.preset === 'adaptive') {
    state.percentages = calculateAdaptivePercentages(state.salary);
  } else if (state.preset === 'custom') {
    state.percentages = { ...state.customPercentages };
  } else {
    state.percentages = { ...PRESETS[state.preset].percentages };
  }
}

/**
 * Calculate Rupiah amounts for each pos using Largest Remainder Method (Hare-Niemeyer Algorithm)
 * Menjamin 100% presisi akurasi pas & pasti:
 * Total alokasi 5 pos SELALU sama persis dengan Gaji Bersih (Selisih = Rp 0).
 */
function getCalculatedAllocations() {
  updateEffectivePercentages();
  const keys = Object.keys(CATEGORIES);
  const totalPercentage = keys.reduce((sum, k) => sum + (state.percentages[k] || 0), 0);

  if (state.salary <= 0 || totalPercentage <= 0) {
    const res = {};
    keys.forEach(k => {
      res[k] = {
        percentage: state.percentages[k] || 0,
        nominal: 0,
        exactFloat: 0
      };
    });
    return res;
  }

  // 1. Hitung nilai desimal eksak dan nilai dasar bulat kebawah (floor)
  const items = keys.map(k => {
    const pct = state.percentages[k] || 0;
    const exactNominal = (state.salary * pct) / (totalPercentage > 0 ? totalPercentage : 100);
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

  // 2. Hitung jumlah dasar dan selisih pembulatan (discrepancy)
  const floorSum = items.reduce((sum, item) => sum + item.floorNominal, 0);
  let discrepancy = Math.round(state.salary - floorSum);

  // 3. Urutkan berdasarkan sisa desimal terbesar (Largest Remainder)
  items.sort((a, b) => b.remainder - a.remainder);

  // 4. Bagikan selisih Rp 1 per Rp 1 secara adil ke sisa desimal terbesar
  for (let i = 0; i < discrepancy; i++) {
    items[i % items.length].floorNominal += 1;
  }

  // 5. Kembalikan mapping hasil alokasi presisi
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

/**
 * Zakat Penghasilan calculation
 * Nisab: 85 gram emas per tahun = ~Rp 8.500.000 / bulan
 * Syarat: Gaji >= Nisab -> Zakat = 2.5% x Gaji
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
    keterangan: 'Penghasilan belum mencapai nisab zakat wajib. Sangat dianjurkan untuk sedekah & infak sukarela pada pos Sosial/Kebaikan.'
  };
}

/**
 * Emergency Runway Target Formula
 * Target = Multiplier x Pengeluaran Kebutuhan Bulanan
 * Months to target = (Target - Current) / Monthly Allocation
 */
function calculateEmergencyRunway(monthlyNeedsNominal, monthlyEmergencyAllocation) {
  const targetNominal = Math.round(monthlyNeedsNominal * state.emergencyMultiplier);
  const remaining = Math.max(0, targetNominal - state.currentEmergencyFund);
  const currentMonths = monthlyNeedsNominal > 0 ? (state.currentEmergencyFund / monthlyNeedsNominal).toFixed(1) : 0;
  let monthsToTarget = 0;
  if (monthlyEmergencyAllocation > 0 && remaining > 0) {
    monthsToTarget = Math.ceil(remaining / monthlyEmergencyAllocation);
  }

  return {
    targetNominal,
    currentMonths,
    remaining,
    monthsToTarget,
    isComplete: remaining === 0
  };
}

/**
 * Future Value (Compound Interest) formula for Savings/Investment
 * FV = PMT * [ ((1 + r/12)^(12*n) - 1) / (r/12) ]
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
              padding: 14,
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

  // 2. Bar Chart: Alokasi vs Realisasi Pengeluaran
  const barCtx = document.getElementById('comparisonChart');
  if (barCtx) {
    const labels = Object.keys(CATEGORIES).map(k => CATEGORIES[k].name);
    const budgetData = Object.keys(CATEGORIES).map(k => allocations[k].nominal);

    // Sum actual expenses per category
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
            label: 'Budget Alokasi',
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
          legend: {
            position: 'top',
            labels: { color: textColor, boxWidth: 12 }
          },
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

// --- UI UPDATE & RENDERING FUNCTIONS ---

function updateUI() {
  updateEffectivePercentages();
  const allocations = getCalculatedAllocations();

  // 1. Update salary input display
  const salaryInput = document.getElementById('salaryInput');
  if (salaryInput && document.activeElement !== salaryInput) {
    salaryInput.value = state.salary ? state.salary.toLocaleString('id-ID') : '';
  }

  // 2. Update category cards in Allocation Section
  const cardsContainer = document.getElementById('allocationCards');
  if (cardsContainer) {
    cardsContainer.innerHTML = '';

    Object.keys(CATEGORIES).forEach(key => {
      const cat = CATEGORIES[key];
      const alloc = allocations[key];

      // calculate spent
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
              <h4 class="font-bold text-gray-800 dark:text-gray-100 text-sm sm:text-base">${cat.name}</h4>
              <p class="text-xs text-gray-500 dark:text-gray-400 font-mono-numbers">${alloc.percentage}% dari gaji</p>
            </div>
          </div>
          <div class="text-right">
            <span class="text-base sm:text-lg font-extrabold font-mono-numbers text-gray-900 dark:text-white">
              ${formatRupiah(alloc.nominal)}
            </span>
            <div class="text-xs font-semibold ${remaining >= 0 ? 'text-emerald-600 dark:text-emerald-400' : 'text-rose-600 dark:text-rose-400'}">
              Sisa: ${formatRupiah(remaining)}
            </div>
          </div>
        </div>

        <p class="text-xs text-gray-600 dark:text-gray-300 mb-3">${cat.desc}</p>

        <!-- Progress bar for spent tracking -->
        <div class="space-y-1">
          <div class="flex justify-between text-[11px] text-gray-500 dark:text-gray-400 font-mono-numbers">
            <span>Terpakai: ${formatRupiah(spent)}</span>
            <span>${spentPercent}%</span>
          </div>
          <div class="w-full bg-gray-200 dark:bg-gray-700 h-2 rounded-full overflow-hidden">
            <div class="${progressColor} h-full rounded-full transition-all duration-300" style="width: ${spentPercent}%"></div>
          </div>
        </div>

        <button onclick="openAddExpenseModal('${key}')" class="mt-3.5 w-full py-1.5 px-3 rounded-lg text-xs font-semibold border border-gray-300 dark:border-gray-600 hover:bg-gray-100 dark:hover:bg-gray-800 text-gray-700 dark:text-gray-200 transition-colors flex items-center justify-center gap-1.5">
          <span>+ Catat Pengeluaran Pos Ini</span>
        </button>
      `;
      cardsContainer.appendChild(card);
    });
  }

  // 3. Update Income Tier Badge & Insights
  const tierBadge = document.getElementById('incomeTierBadge');
  const tierSummary = document.getElementById('incomeTierSummary');
  if (tierBadge && tierSummary) {
    if (state.salary <= 3500000) {
      tierBadge.innerHTML = `<span class="bg-amber-100 text-amber-800 dark:bg-amber-950 dark:text-amber-300 px-3 py-1 rounded-full text-xs font-bold flex items-center gap-1.5">🛡️ Tier 1: Survival & UMR</span>`;
      tierSummary.textContent = 'Alokasi otomatis memprioritaskan kebutuhan hidup pokok (65%) agar kebutuhan primer terpenuhi tanpa hutang, disusul porsi darurat & tabungan bertahap.';
    } else if (state.salary <= 8000000) {
      tierBadge.innerHTML = `<span class="bg-blue-100 text-blue-800 dark:bg-blue-950 dark:text-blue-300 px-3 py-1 rounded-full text-xs font-bold flex items-center gap-1.5">⚖️ Tier 2: Kelas Menengah Stabil</span>`;
      tierSummary.textContent = 'Formula 50/20/10/10/10 diterapkan: Kebutuhan 50%, investasi dipercepat 20%, bantalan darurat 10%, serta pos sosial & jajan terjaga seimbang.';
    } else if (state.salary <= 20000000) {
      tierBadge.innerHTML = `<span class="bg-emerald-100 text-emerald-800 dark:bg-emerald-950 dark:text-emerald-300 px-3 py-1 rounded-full text-xs font-bold flex items-center gap-1.5">🚀 Tier 3: Produktif & Wealth Builder</span>`;
      tierSummary.textContent = 'Karena kebutuhan pokok hanya memakan ~40% gaji, alokasi tabungan & investasi dinaikkan menjadi 30% untuk percepatan kebebasan finansial.';
    } else {
      tierBadge.innerHTML = `<span class="bg-purple-100 text-purple-800 dark:bg-purple-950 dark:text-purple-300 px-3 py-1 rounded-full text-xs font-bold flex items-center gap-1.5">👑 Tier 4: High Net Worth / Freedom</span>`;
      tierSummary.textContent = 'Porsi Kebutuhan ditekan ke 30%, sementara porsi Investasi mendominasi 40% untuk memaksimalkan passive income dan warisan jangka panjang.';
    }
  }

  // 3b. Update Mathematical Precision & Accuracy Reconciliation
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

  // 4. Update Emergency Runway Calculator
  const needsNominal = allocations.needs.nominal;
  const emergencyAllocation = allocations.emergency.nominal;
  const runway = calculateEmergencyRunway(needsNominal, emergencyAllocation);

  const runwayTargetEl = document.getElementById('runwayTarget');
  const runwayMonthsEl = document.getElementById('runwayCurrentMonths');
  const runwayProgressEl = document.getElementById('runwayProgress');
  const runwayETAEl = document.getElementById('runwayETA');
  const runwayRemainingEl = document.getElementById('runwayRemaining');

  if (runwayTargetEl) runwayTargetEl.textContent = formatRupiah(runway.targetNominal);
  if (runwayMonthsEl) runwayMonthsEl.textContent = `${runway.currentMonths} Bulan Pengeluaran`;
  if (runwayRemainingEl) runwayRemainingEl.textContent = formatRupiah(runway.remaining);
  if (runwayETAEl) {
    if (runway.isComplete) {
      runwayETAEl.innerHTML = `<span class="text-emerald-600 font-bold">🎉 Target Dana Darurat Tercapai Penuh!</span>`;
    } else if (emergencyAllocation > 0) {
      runwayETAEl.innerHTML = `Estimasi tercapai dalam <strong class="text-blue-600 dark:text-blue-400 font-mono-numbers">${runway.monthsToTarget} bulan</strong> dengan alokasi saat ini.`;
    } else {
      runwayETAEl.textContent = 'Alokasi bulanan Rp 0. Tingkatkan alokasi dana darurat.';
    }
  }

  if (runwayProgressEl) {
    const pct = runway.targetNominal > 0 ? Math.min(100, Math.round((state.currentEmergencyFund / runway.targetNominal) * 100)) : 0;
    runwayProgressEl.style.width = `${pct}%`;
    const label = document.getElementById('runwayProgressLabel');
    if (label) label.textContent = `${pct}%`;
  }

  // 5. Update Investment Future Value Projection
  const monthlySavings = allocations.savings.nominal;
  const fv1 = calculateFutureValue(monthlySavings, state.investmentReturn, 1);
  const fv3 = calculateFutureValue(monthlySavings, state.investmentReturn, 3);
  const fv5 = calculateFutureValue(monthlySavings, state.investmentReturn, 5);

  const fv1El = document.getElementById('fvYear1');
  const fv3El = document.getElementById('fvYear3');
  const fv5El = document.getElementById('fvYear5');
  if (fv1El) fv1El.textContent = formatRupiah(fv1);
  if (fv3El) fv3El.textContent = formatRupiah(fv3);
  if (fv5El) fv5El.textContent = formatRupiah(fv5);

  // 6. Update Zakat & Social Insight
  const zakatInfo = calculateZakat(state.salary);
  const zakatBanner = document.getElementById('zakatInsightBanner');
  if (zakatBanner) {
    if (zakatInfo.isWajib) {
      zakatBanner.className = 'p-3.5 rounded-xl border border-purple-200 dark:border-purple-800 bg-purple-50 dark:bg-purple-950/40 text-purple-900 dark:text-purple-200 text-xs sm:text-sm';
      zakatBanner.innerHTML = `
        <div class="flex items-start gap-2.5">
          <span class="text-xl">🕌</span>
          <div>
            <strong class="font-bold">Kalkulasi Zakat Penghasilan (2.5%):</strong>
            <p class="mt-0.5">${zakatInfo.keterangan}</p>
            <p class="mt-1 text-xs text-purple-700 dark:text-purple-300">
              Sisa alokasi pos Sosial (${formatRupiah(allocations.social.nominal - zakatInfo.nominal)}) dapat disisihkan untuk bakti orang tua, infak masjid, dan donasi kemanusiaan.
            </p>
          </div>
        </div>
      `;
    } else {
      zakatBanner.className = 'p-3.5 rounded-xl border border-gray-200 dark:border-gray-800 bg-gray-50 dark:bg-gray-800/40 text-gray-700 dark:text-gray-300 text-xs sm:text-sm';
      zakatBanner.innerHTML = `
        <div class="flex items-start gap-2.5">
          <span class="text-xl">✨</span>
          <div>
            <strong class="font-bold">Pos Kebaikan & Keluarga:</strong>
            <p class="mt-0.5">${zakatInfo.keterangan}</p>
          </div>
        </div>
      `;
    }
  }

  // 7. Update Expense Table
  renderExpenseTable();

  // 8. Update Custom Sliders if Preset is Custom
  updateCustomSlidersUI();

  // 9. Update Preset Button Styles
  updatePresetButtonStyles();

  // 10. Update Charts
  renderCharts();

  // 11. Save
  saveState();
}

function updatePresetButtonStyles() {
  const container = document.getElementById('presetButtonsContainer');
  if (!container) return;
  const buttons = container.querySelectorAll('[data-preset]');
  buttons.forEach(btn => {
    const p = btn.getAttribute('data-preset');
    if (p === state.preset) {
      btn.className = 'px-3.5 py-2 rounded-xl text-xs sm:text-sm font-bold bg-emerald-600 text-white shadow-md shadow-emerald-500/20 flex items-center justify-center gap-1.5 transition-all';
    } else {
      btn.className = 'px-3.5 py-2 rounded-xl text-xs sm:text-sm font-medium border border-gray-200 dark:border-gray-700 hover:bg-gray-100 dark:hover:bg-gray-800 text-gray-700 dark:text-gray-300 flex items-center justify-center gap-1.5 transition-all';
    }
  });

  // show or hide custom slider drawer
  const customSection = document.getElementById('customSlidersSection');
  if (customSection) {
    if (state.preset === 'custom') {
      customSection.classList.remove('hidden');
    } else {
      customSection.classList.add('hidden');
    }
  }
}

function updateCustomSlidersUI() {
  const container = document.getElementById('customSlidersList');
  if (!container) return;

  const total = Object.values(state.customPercentages).reduce((a, b) => a + b, 0);

  const totalEl = document.getElementById('customSliderTotal');
  if (totalEl) {
    totalEl.textContent = `${total}%`;
    if (total === 100) {
      totalEl.className = 'font-bold text-emerald-600 dark:text-emerald-400 font-mono-numbers';
    } else {
      totalEl.className = 'font-bold text-rose-600 dark:text-rose-400 font-mono-numbers animate-pulse';
    }
  }

  // If already built, just update values so slider drag isn't interrupted
  const existingSliders = container.querySelectorAll('input[type="range"]');
  if (existingSliders.length === Object.keys(CATEGORIES).length) {
    Object.keys(CATEGORIES).forEach(key => {
      const val = state.customPercentages[key] || 0;
      const label = document.getElementById(`sliderVal_${key}`);
      const input = document.getElementById(`sliderInput_${key}`);
      if (label) label.textContent = `${val}%`;
      if (input && document.activeElement !== input) input.value = val;
    });
    return;
  }

  container.innerHTML = '';
  Object.keys(CATEGORIES).forEach(key => {
    const cat = CATEGORIES[key];
    const val = state.customPercentages[key] || 0;

    const row = document.createElement('div');
    row.className = 'space-y-1.5';
    row.innerHTML = `
      <div class="flex justify-between items-center text-xs">
        <span class="font-semibold text-gray-800 dark:text-gray-200 flex items-center gap-1.5">
          <span>${cat.icon}</span> ${cat.name}
        </span>
        <span class="font-mono-numbers font-bold text-gray-700 dark:text-gray-300" id="sliderVal_${key}">${val}%</span>
      </div>
      <input type="range" id="sliderInput_${key}" min="0" max="100" step="1" value="${val}"
        oninput="handleSliderChange('${key}', this.value)"
        class="w-full accent-emerald-500 cursor-pointer" />
    `;
    container.appendChild(row);
  });
}

function handleSliderChange(category, val) {
  state.customPercentages[category] = parseInt(val, 10);
  playSound('click');
  updateUI();
}

function autoBalanceCustomSliders() {
  const keys = Object.keys(CATEGORIES);
  const total = Object.values(state.customPercentages).reduce((a, b) => a + b, 0);
  if (total === 0) {
    keys.forEach(k => state.customPercentages[k] = 20);
  } else {
    let newTotal = 0;
    keys.forEach((k, idx) => {
      if (idx === keys.length - 1) {
        state.customPercentages[k] = Math.max(0, 100 - newTotal);
      } else {
        const scaled = Math.round((state.customPercentages[k] / total) * 100);
        state.customPercentages[k] = scaled;
        newTotal += scaled;
      }
    });
  }
  playSound('success');
  updateUI();
}

// --- EXPENSES MANAGEMENT ---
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
        <td colspan="5" class="text-center py-8 text-gray-400 dark:text-gray-500 text-xs">
          Belum ada catatan pengeluaran bulan ini. Klik "+ Catat Pengeluaran" di pos manapun untuk memulai.
        </td>
      </tr>
    `;
    return;
  }

  list.innerHTML = '';
  // Show latest first
  const sorted = [...state.expenses].reverse();
  sorted.forEach(item => {
    const cat = CATEGORIES[item.category] || CATEGORIES.needs;
    const tr = document.createElement('tr');
    tr.className = 'border-b border-gray-100 dark:border-gray-800 hover:bg-gray-50 dark:hover:bg-gray-800/40 text-xs transition-colors';
    tr.innerHTML = `
      <td class="py-3 px-3 text-gray-500 dark:text-gray-400 font-mono-numbers whitespace-nowrap">${item.date}</td>
      <td class="py-3 px-3">
        <span class="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[11px] font-semibold ${cat.bgLight} ${cat.text}">
          ${cat.icon} ${cat.name}
        </span>
      </td>
      <td class="py-3 px-3 font-medium text-gray-800 dark:text-gray-200">${escapeHtml(item.name)}</td>
      <td class="py-3 px-3 text-right font-mono-numbers font-bold text-gray-900 dark:text-gray-100">${formatRupiah(item.amount)}</td>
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
}

function deleteExpense(id) {
  state.expenses = state.expenses.filter(e => e.id !== id);
  playSound('click');
  updateUI();
}

function clearAllExpenses() {
  if (confirm('Yakin ingin mereset semua data pengeluaran bulan ini?')) {
    state.expenses = [];
    playSound('switch');
    updateUI();
  }
}

// --- MODAL CONTROLLER ---
function openAddExpenseModal(presetCategory = 'needs') {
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

  if (!name) {
    alert('Harap isi nama pengeluaran.');
    return;
  }
  if (amount <= 0) {
    alert('Nominal harus lebih dari 0.');
    return;
  }

  addExpense(cat, name, amount);
  closeExpenseModal();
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
  playSound('switch');
}

function updatePinStatusUI() {
  const statusEl = document.getElementById('currentPinBadge');
  const toggleCheckbox = document.getElementById('pinToggleCheckbox');
  if (statusEl) {
    if (state.pinEnabled) {
      statusEl.innerHTML = `<span class="bg-emerald-100 text-emerald-800 dark:bg-emerald-950 dark:text-emerald-300 px-2.5 py-0.5 rounded-full text-xs font-bold">Aktif (PIN: ${state.pin})</span>`;
    } else {
      statusEl.innerHTML = `<span class="bg-gray-100 text-gray-700 dark:bg-gray-800 dark:text-gray-300 px-2.5 py-0.5 rounded-full text-xs font-bold">Tanpa Login (Langsung Pakai)</span>`;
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

// --- EXPORT & SHARE FUNCTIONS ---
function shareToWhatsApp() {
  const alloc = getCalculatedAllocations();
  const runway = calculateEmergencyRunway(alloc.needs.nominal, alloc.emergency.nominal);
  const zakat = calculateZakat(state.salary);

  const text = `📊 *LAPORAN ALOKASI GAJI PINTAR* 📊
Gaji Bersih: *${formatRupiah(state.salary)}*
Model: ${PRESETS[state.preset].name}

🔹 *Kebutuhan Pokok (${alloc.needs.percentage}%):* ${formatRupiah(alloc.needs.nominal)}
🔹 *Tabungan & Investasi (${alloc.savings.percentage}%):* ${formatRupiah(alloc.savings.nominal)}
🔹 *Dana Darurat (${alloc.emergency.percentage}%):* ${formatRupiah(alloc.emergency.nominal)}
🔹 *Sosial & Kebaikan (${alloc.social.percentage}%):* ${formatRupiah(alloc.social.nominal)}
🔹 *Jajan & Lifestyle (${alloc.wants.percentage}%):* ${formatRupiah(alloc.wants.nominal)}

🛡️ *Target Dana Darurat (${state.emergencyMultiplier} bln):* ${formatRupiah(runway.targetNominal)}
${zakat.isWajib ? `🕌 *Zakat Penghasilan 2.5%:* ${formatRupiah(zakat.nominal)}` : ''}

_Dibuat dengan Aplikasi Web GajiPintar - Siap Pakai & Akurat_`;

  const url = `https://api.whatsapp.com/send?text=${encodeURIComponent(text)}`;
  window.open(url, '_blank');
}

function exportJSON() {
  const dataStr = 'data:text/json;charset=utf-8,' + encodeURIComponent(JSON.stringify(state, null, 2));
  const downloadAnchor = document.createElement('a');
  downloadAnchor.setAttribute('href', dataStr);
  downloadAnchor.setAttribute('download', `gaji_pintar_backup_${Date.now()}.json`);
  document.body.appendChild(downloadAnchor);
  downloadAnchor.click();
  downloadAnchor.remove();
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
      alert('Data backup berhasil diimpor!');
    } catch (err) {
      alert('Format file JSON tidak valid.');
    }
  };
  reader.readAsText(file);
}

function printReport() {
  window.print();
}

// --- DEMO SCENARIO PRESETS ---
function loadDemoScenario(type) {
  if (type === 'umr') {
    state.salary = 3200000;
    state.preset = 'adaptive';
    state.currentEmergencyFund = 500000;
    state.expenses = [
      { id: '1', category: 'needs', name: 'Kost & Listrik', amount: 900000, date: '01 Nov 2026' },
      { id: '2', category: 'needs', name: 'Belanja Pangan & Sembako', amount: 800000, date: '03 Nov 2026' },
      { id: '3', category: 'wants', name: 'Paket Data & Kopi', amount: 150000, date: '05 Nov 2026' },
      { id: '4', category: 'social', name: 'Bantu Ibu & Sedekah', amount: 150000, date: '02 Nov 2026' }
    ];
  } else if (type === 'middle') {
    state.salary = 7500000;
    state.preset = 'adaptive';
    state.currentEmergencyFund = 12000000;
    state.expenses = [
      { id: '1', category: 'needs', name: 'Sewa Apartemen & IPL', amount: 2500000, date: '01 Nov 2026' },
      { id: '2', category: 'needs', name: 'Cicilan Motor & Bensin', amount: 850000, date: '02 Nov 2026' },
      { id: '3', category: 'savings', name: 'Topup Reksadana Bibit', amount: 1500000, date: '03 Nov 2026' },
      { id: '4', category: 'social', name: 'Kirim Uang Orang Tua', amount: 500000, date: '04 Nov 2026' },
      { id: '5', category: 'wants', name: 'Nonton Bioskop & Makan Sushi', amount: 350000, date: '06 Nov 2026' }
    ];
  } else if (type === 'high') {
    state.salary = 22000000;
    state.preset = 'adaptive';
    state.currentEmergencyFund = 45000000;
    state.expenses = [
      { id: '1', category: 'savings', name: 'Investasi Saham Bluechip', amount: 6000000, date: '01 Nov 2026' },
      { id: '2', category: 'savings', name: 'Beli Emas Antam 2 gram', amount: 2800000, date: '02 Nov 2026' },
      { id: '3', category: 'social', name: 'Zakat Penghasilan BAZNAS', amount: 550000, date: '03 Nov 2026' },
      { id: '4', category: 'social', name: 'Uang Bulanan Ortu & Adik', amount: 1500000, date: '03 Nov 2026' },
      { id: '5', category: 'needs', name: 'Cicilan KPR Rumah', amount: 4500000, date: '05 Nov 2026' }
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

  // Apply dark mode if preferred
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
      e.target.value = val ? val.toLocaleString('id-ID') : '';
      updateUI();
    });
  }

  // Emergency Fund Savings Current Input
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

  // Preset Buttons Event Delegation
  const presetContainer = document.getElementById('presetButtonsContainer');
  if (presetContainer) {
    presetContainer.addEventListener('click', (e) => {
      const btn = e.target.closest('[data-preset]');
      if (!btn) return;
      const p = btn.getAttribute('data-preset');
      state.preset = p;
      playSound('click');
      updateUI();
    });
  }

  // Dark Mode Toggle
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

  // Format currency on modal amount input
  const modalAmount = document.getElementById('modalExpenseAmount');
  if (modalAmount) {
    modalAmount.addEventListener('input', (e) => {
      const num = parseRupiahInput(e.target.value);
      e.target.value = num ? num.toLocaleString('id-ID') : '';
    });
  }

  // Setup PIN modal & Settings
  updatePinStatusUI();
  renderLockScreen();
  updateUI();
});
