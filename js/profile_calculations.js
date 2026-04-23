// ═══════════════════════════════════════════════════════════════
// MODULE 10 — PROFILE + CORE CALCULATIONS JS
// Contains: saveProfile(), loadProfileForm(),
//           baseCost(), forecast5(), safeBudget(), emerFund(),
//           fmtINR(), fullINR()
// ═══════════════════════════════════════════════════════════════

// ── Save Profile ───────────────────────────────────────────────
/**
 * Reads all profile form fields, computes BMI,
 * persists to the current user object, and re-renders all panels.
 */
function saveProfile() {
  const p = {
    age:       +document.getElementById('p-age').value      || 35,
    gender:     document.getElementById('p-gender').value,
    height:    +document.getElementById('p-height').value    || 165,
    weight:    +document.getElementById('p-weight').value    || 65,
    city:       document.getElementById('p-city').value,
    state:      document.getElementById('p-state').value,
    income:    +document.getElementById('p-income').value    || 600000,
    expenses:  +document.getElementById('p-exp').value       || 25000,
    savings:   +document.getElementById('p-savings').value   || 150000,
    insurance:  document.getElementById('p-ins').value,
    condition:  document.getElementById('p-cond').value,
    smoking:    document.getElementById('p-smoke').value,
    family:    +document.getElementById('p-fam').value       || 4,
    parents:   +document.getElementById('p-par').value       || 0
  };

  // Derived: BMI
  p.bmi = +(p.weight / ((p.height / 100) ** 2)).toFixed(1);

  // Persist
  cu.profile = p;
  users[cu.username] = cu;
  saveUsers();

  // Success indicator
  const savedEl = document.getElementById('prof-saved');
  savedEl.style.display = 'block';
  setTimeout(() => savedEl.style.display = 'none', 3000);

  addAudit('profile_updated');
  document.getElementById('setup-alert').style.display = 'none';

  // Re-render all data panels
  renderDashboard();
  renderPredictions();
  renderDiet();
  renderEmergency();
  renderSchemes();
  renderSDG();
  loadTreatments();
}

// ── Load Profile Into Form ─────────────────────────────────────
/**
 * Hydrates the profile form with values from cu.profile.
 * Called on enterApp() when an existing profile exists.
 */
function loadProfileForm() {
  const p = cu.profile;
  if (!p || !p.income) return;

  const map = {
    age:       'p-age',
    gender:    'p-gender',
    height:    'p-height',
    weight:    'p-weight',
    city:      'p-city',
    state:     'p-state',
    income:    'p-income',
    expenses:  'p-exp',
    savings:   'p-savings',
    insurance: 'p-ins',
    condition: 'p-cond',
    smoking:   'p-smoke',
    family:    'p-fam',
    parents:   'p-par'
  };

  Object.entries(map).forEach(([k, id]) => {
    const el = document.getElementById(id);
    if (el && p[k] !== undefined) el.value = p[k];
  });
}

// ════════════════════════════════════════════════════════════════
//  CALCULATION ENGINE
// ════════════════════════════════════════════════════════════════

/**
 * Base annual healthcare cost for a given profile.
 * Factors: condition, city tier, age, BMI, smoking, family size, parents.
 *
 * @param {Object} p - user profile object
 * @returns {number} rounded annual cost in INR
 */
function baseCost(p) {
  // Base cost by condition (INR/year at Tier-2 rates)
  const conditionCosts = {
    healthy:      8000,
    diabetes:    24000,
    hypertension:18000,
    heart:       48000,
    respiratory: 20000,
    kidney:      42000,
    thyroid:     15000,
    joint:       16000
  };
  let b = conditionCosts[p.condition] || 12000;

  // City tier multiplier
  const cityMultiplier = { tier1: 1.3, tier2: 1.0, tier3: 0.6 };
  b *= cityMultiplier[p.city] || 1.0;

  // Age multiplier
  if      (p.age > 60) b *= 1.65;
  else if (p.age > 50) b *= 1.35;
  else if (p.age > 40) b *= 1.18;
  else if (p.age > 30) b *= 1.05;

  // BMI multiplier
  if      (p.bmi > 32)   b *= 1.30;
  else if (p.bmi > 27.5) b *= 1.15;
  else if (p.bmi > 23)   b *= 1.05;

  // Smoking multiplier
  if      (p.smoking === 'yes') b *= 1.35;
  else if (p.smoking === 'ex')  b *= 1.10;

  // Additional family members (capped at 5 extra)
  const extraMembers = Math.min(p.family - 1, 5);
  b += extraMembers * 4500;

  // Elderly parents
  b += (p.parents || 0) * 18000;

  return Math.round(b);
}

/**
 * 5-year cost forecast array with 10% annual medical inflation.
 * Returns 6 values: [Year0, Year1, Year2, Year3, Year4, Year5]
 *
 * @param {Object} p - user profile object
 * @returns {number[]}
 */
function forecast5(p) {
  const b = baseCost(p);
  return Array.from({ length: 6 }, (_, i) => Math.round(b * Math.pow(1.10, i)));
}

/**
 * Safe annual healthcare budget based on disposable income.
 * Allocates 13% of disposable income to health.
 *
 * @param {Object} p - user profile object
 * @returns {number}
 */
function safeBudget(p) {
  const annualDisposable = p.income - (p.expenses * 12);
  const disposable = Math.max(annualDisposable, p.income * 0.05);
  return Math.round(disposable * 0.13);
}

/**
 * Estimated emergency fund (liquid reserve for medical crises).
 * = min(30% of savings, 25% of income)
 *
 * @param {Object} p - user profile object
 * @returns {number}
 */
function emerFund(p) {
  const recommended = Math.round(p.income / 4);
  const available   = Math.round(p.savings * 0.30);
  return Math.min(available, recommended);
}

// ── Currency Formatters ────────────────────────────────────────
/**
 * Compact Indian format: ₹1.2L, ₹45K, ₹800
 * @param {number} n
 * @returns {string}
 */
function fmtINR(n) {
  if (n >= 100000) return '₹' + (n / 100000).toFixed(1) + 'L';
  if (n >= 1000)   return '₹' + (n / 1000).toFixed(0)   + 'K';
  return '₹' + n;
}

/**
 * Full Indian locale format: ₹1,20,000
 * @param {number} n
 * @returns {string}
 */
function fullINR(n) {
  return '₹' + n.toLocaleString('en-IN');
}
