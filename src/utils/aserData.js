/**
 * aserData.js
 *
 * Data adapter for ASER CSV files already present in the repository.
 *
 * SOURCE FILES (raw data — never modified here):
 *   src/data/aser/foundational_learning_2022_2024.csv   ← PRIMARY: state × grade × subject, 2022 & 2024
 *   src/data/aser/aser_2023_youth_readiness.csv         ← SECONDARY: district × age group, 2023
 *   src/data/aser/aser_2020_learning_access.csv         ← CONTEXT: learning access/support, 2020
 *   src/data/aser/aser_2021_education_context.csv       ← CONTEXT: enrolment by gender/grade, 2021
 *
 * This module parses and transforms the CSV data into structured objects
 * ready to be consumed by the DEO dashboard.
 *
 * IMPORTANT: No values are invented, estimated, or rounded beyond the
 * precision present in the source files.
 */

// ── Raw CSV imports ────────────────────────────────────────────────────────
// Vite handles ?raw imports as plain text strings
import foundationalRaw from '../data/aser/foundational_learning_2022_2024.csv?raw';
import youthRaw from '../data/aser/aser_2023_youth_readiness.csv?raw';
import accessRaw from '../data/aser/aser_2020_learning_access.csv?raw';
import enrolmentRaw from '../data/aser/aser_2021_education_context.csv?raw';

// ── CSV parser ─────────────────────────────────────────────────────────────

/**
 * Parses a raw CSV string into an array of row objects keyed by header name.
 * Handles quoted fields with commas inside them.
 * Skips blank rows.
 */
function parseCSV(raw) {
  const lines = raw.trim().split('\n');
  const headers = splitCSVRow(lines[0]);
  const rows = [];

  for (let i = 1; i < lines.length; i++) {
    const line = lines[i].trim();
    if (!line) continue;
    const values = splitCSVRow(line);
    const row = {};
    headers.forEach((h, idx) => {
      row[h.trim()] = values[idx] !== undefined ? values[idx].trim() : '';
    });
    rows.push(row);
  }
  return rows;
}

/** Splits a single CSV row respecting quoted fields. */
function splitCSVRow(line) {
  const result = [];
  let inQuotes = false;
  let current = '';

  for (let i = 0; i < line.length; i++) {
    const ch = line[i];
    if (ch === '"') {
      inQuotes = !inQuotes;
    } else if (ch === ',' && !inQuotes) {
      result.push(current);
      current = '';
    } else {
      current += ch;
    }
  }
  result.push(current);
  return result;
}

/** Converts a string to a float; returns null for empty/invalid values. */
function toFloat(val) {
  const n = parseFloat(val);
  return isNaN(n) ? null : n;
}

// ── Parsed raw rows (done once at module load) ─────────────────────────────

const foundationalRows = parseCSV(foundationalRaw);
const youthRows        = parseCSV(youthRaw);
const accessRows       = parseCSV(accessRaw);
const enrolmentRows    = parseCSV(enrolmentRaw);

// ══════════════════════════════════════════════════════════════════════════
// METRIC 1 — Foundational Learning by State, Grade & Year
// Source: foundational_learning_2022_2024.csv
// Columns: Year, State, Grade, Subject, Indicator, Percentage
// Grades covered: Std III, Std V, Std VIII
// Years covered: 2022, 2024
// Reading indicator: "Can read Std II level text"
// Arithmetic indicator (Std III): "Can do at least subtraction"
// Arithmetic indicator (Std V & VIII): "Can do division"
// ══════════════════════════════════════════════════════════════════════════

/**
 * Returns all foundational learning rows as structured objects.
 * @returns {Array<{year, state, grade, subject, indicator, percentage}>}
 */
export function getFoundationalRows() {
  return foundationalRows.map((r) => ({
    year:       parseInt(r.Year, 10),
    state:      r.State,
    grade:      r.Grade,
    subject:    r.Subject,     // 'Reading' | 'Arithmetic'
    indicator:  r.Indicator,
    percentage: toFloat(r.Percentage),
  }));
}

/**
 * Returns the list of all states present in the foundational data.
 * @returns {string[]}
 */
export function getFoundationalStates() {
  const set = new Set(foundationalRows.map((r) => r.State));
  return [...set].sort();
}

/**
 * Returns the available years in the foundational data.
 * @returns {number[]}
 */
export function getFoundationalYears() {
  const set = new Set(foundationalRows.map((r) => parseInt(r.Year, 10)));
  return [...set].sort();
}

/**
 * Returns foundational data filtered by options.
 * @param {{ year?, grade?, subject?, state? }} filters
 * @returns {Array<{year, state, grade, subject, indicator, percentage}>}
 */
export function getFoundationalData(filters = {}) {
  return getFoundationalRows().filter((r) => {
    if (filters.year    && r.year    !== filters.year)    return false;
    if (filters.grade   && r.grade   !== filters.grade)   return false;
    if (filters.subject && r.subject !== filters.subject) return false;
    if (filters.state   && r.state   !== filters.state)   return false;
    return true;
  });
}

/**
 * Returns the national average (mean of all states) for a specific
 * year / grade / subject combination.
 * @param {number} year
 * @param {string} grade   e.g. 'Std III'
 * @param {string} subject e.g. 'Reading'
 * @returns {{ average: number, stateCount: number } | null}
 */
export function getNationalAverage(year, grade, subject) {
  const rows = getFoundationalData({ year, grade, subject }).filter(
    (r) => r.percentage !== null
  );
  if (rows.length === 0) return null;
  const sum = rows.reduce((acc, r) => acc + r.percentage, 0);
  return {
    average: parseFloat((sum / rows.length).toFixed(1)),
    stateCount: rows.length,
  };
}

/**
 * Returns year-on-year change (2024 − 2022) for all states at a given
 * grade and subject.  Positive = improvement.
 * @param {string} grade
 * @param {string} subject
 * @returns {Array<{ state, pct2022, pct2024, change }>}
 */
export function getYearOnYearChange(grade, subject) {
  const rows2022 = getFoundationalData({ year: 2022, grade, subject });
  const rows2024 = getFoundationalData({ year: 2024, grade, subject });

  const map2022 = Object.fromEntries(rows2022.map((r) => [r.state, r.percentage]));
  const map2024 = Object.fromEntries(rows2024.map((r) => [r.state, r.percentage]));

  const states = [...new Set([...Object.keys(map2022), ...Object.keys(map2024)])].sort();

  return states
    .map((state) => {
      const pct2022 = map2022[state] ?? null;
      const pct2024 = map2024[state] ?? null;
      const change =
        pct2022 !== null && pct2024 !== null
          ? parseFloat((pct2024 - pct2022).toFixed(1))
          : null;
      return { state, pct2022, pct2024, change };
    })
    .filter((r) => r.pct2022 !== null && r.pct2024 !== null);
}

// ══════════════════════════════════════════════════════════════════════════
// METRIC 2 — Youth Readiness by District (2023)
// Source: aser_2023_youth_readiness.csv
// Columns: Year, State, District, Age_Group, Gender, Metric, Percentage
// Metrics: "Can read at least Std II level text"
//          "Can do at least division"
//          "Can read at least sentences in English"
// Age groups: 14-16, 17-18
// ══════════════════════════════════════════════════════════════════════════

/**
 * Returns all youth readiness rows as structured objects.
 * @returns {Array<{year, state, district, ageGroup, gender, metric, percentage}>}
 */
export function getYouthRows() {
  return youthRows.map((r) => ({
    year:       parseInt(r.Year, 10),
    state:      r.State,
    district:   r.District,
    ageGroup:   r.Age_Group,
    gender:     r.Gender,
    metric:     r.Metric,
    percentage: toFloat(r.Percentage),
  }));
}

/**
 * Returns district-level youth readiness for a specific metric and age group,
 * for gender 'All'.
 * @param {string} metric    e.g. 'Can read at least Std II level text'
 * @param {string} ageGroup  e.g. '14-16'
 * @returns {Array<{ state, district, percentage }>}
 */
export function getYouthByDistrict(metric, ageGroup = '14-16') {
  return getYouthRows()
    .filter(
      (r) =>
        r.metric === metric &&
        r.ageGroup === ageGroup &&
        r.gender === 'All' &&
        r.percentage !== null
    )
    .map(({ state, district, percentage }) => ({ state, district, percentage }))
    .sort((a, b) => a.percentage - b.percentage); // ascending (lowest first)
}

// ══════════════════════════════════════════════════════════════════════════
// METRIC 3 — Learning Access Context (2020)
// Source: aser_2020_learning_access.csv
// Columns: Year, Geography, Grade_Group, School_Type, Metric, Percentage
// Metrics: "Has textbooks for current grade"
//          "Has smartphone available at home"
//          "Receives help from family while studying at home"
//          "Received learning materials/activities during reference week"
// ══════════════════════════════════════════════════════════════════════════

/**
 * Returns access context rows filtered to Govt & Pvt combined and a given metric.
 * @param {string} metric
 * @param {string} [gradeGroup]  optional grade group filter
 * @returns {Array<{ gradeGroup, metric, percentage }>}
 */
export function getAccessData(metric, gradeGroup = null) {
  return accessRows
    .filter((r) => {
      if (r.School_Type !== 'Govt & Pvt') return false;
      if (r.Metric !== metric) return false;
      if (gradeGroup && r.Grade_Group !== gradeGroup) return false;
      return true;
    })
    .map((r) => ({
      gradeGroup:  r.Grade_Group,
      metric:      r.Metric,
      percentage:  toFloat(r.Percentage),
    }));
}

// ══════════════════════════════════════════════════════════════════════════
// METRIC 4 — Enrolment Context (2021)
// Source: aser_2021_education_context.csv
// Columns: Year, Geography, Dimension, Group, Category, Percentage
// Metric: "Enrolled in government school" by grade + gender
// ══════════════════════════════════════════════════════════════════════════

/**
 * Returns all 2021 enrolment context rows.
 * @returns {Array<{ dimension, group, category, percentage }>}
 */
export function getEnrolmentData() {
  return enrolmentRows.map((r) => ({
    dimension:  r.Dimension,
    group:      r.Group,
    category:   r.Category,
    percentage: toFloat(r.Percentage),
  }));
}

// ══════════════════════════════════════════════════════════════════════════
// DASHBOARD SUMMARY — pre-computed values for quick rendering
// ══════════════════════════════════════════════════════════════════════════

/**
 * Returns a ready-to-render summary object for the DEO dashboard's
 * Historical ASER Insights section.
 *
 * All values are derived from the actual source files.
 */
export function getDashboardSummary() {
  // National averages for the two benchmark grades
  const reading_g3_2022  = getNationalAverage(2022, 'Std III', 'Reading');
  const reading_g3_2024  = getNationalAverage(2024, 'Std III', 'Reading');
  const reading_g5_2022  = getNationalAverage(2022, 'Std V',   'Reading');
  const reading_g5_2024  = getNationalAverage(2024, 'Std V',   'Reading');
  const reading_g8_2022  = getNationalAverage(2022, 'Std VIII','Reading');
  const reading_g8_2024  = getNationalAverage(2024, 'Std VIII','Reading');

  const arith_g3_2022    = getNationalAverage(2022, 'Std III', 'Arithmetic');
  const arith_g3_2024    = getNationalAverage(2024, 'Std III', 'Arithmetic');
  const arith_g5_2022    = getNationalAverage(2022, 'Std V',   'Arithmetic');
  const arith_g5_2024    = getNationalAverage(2024, 'Std V',   'Arithmetic');
  const arith_g8_2022    = getNationalAverage(2022, 'Std VIII','Arithmetic');
  const arith_g8_2024    = getNationalAverage(2024, 'Std VIII','Arithmetic');

  // Year-on-year change for Std III (the early warning grade)
  const yoyReading  = getYearOnYearChange('Std III', 'Reading');
  const yoyArith    = getYearOnYearChange('Std III', 'Arithmetic');

  const improvedReading  = yoyReading.filter((r) => (r.change ?? 0) > 0).length;
  const improvedArith    = yoyArith.filter((r)  => (r.change ?? 0) > 0).length;
  const totalStates      = yoyReading.length;

  return {
    years: [2022, 2024],
    stateCount: getFoundationalStates().length,

    reading: {
      stdIII: { yr2022: reading_g3_2022, yr2024: reading_g3_2024 },
      stdV:   { yr2022: reading_g5_2022, yr2024: reading_g5_2024 },
      stdVIII:{ yr2022: reading_g8_2022, yr2024: reading_g8_2024 },
    },
    arithmetic: {
      stdIII: { yr2022: arith_g3_2022,   yr2024: arith_g3_2024   },
      stdV:   { yr2022: arith_g5_2022,   yr2024: arith_g5_2024   },
      stdVIII:{ yr2022: arith_g8_2022,   yr2024: arith_g8_2024   },
    },

    // How many states improved between 2022 and 2024 (Std III)
    yoyStdIII: {
      totalStates,
      readingImproved:  improvedReading,
      arithImproved:    improvedArith,
    },

    // Raw rows available for charts
    yoyReadingRows: yoyReading,
    yoyArithRows:   yoyArith,
  };
}
