import { courses, getAllLessons } from '../data/course-index.js';
import { extraChallenges } from '../data/data-challenges.js';
import { projects } from '../data/data-projects.js';

const STORAGE_KEY = 'kodingu.progress.v1';
export const LAST_LESSON_KEY = 'kodingu.ui.lastLesson';
const CORRUPT_KEY = 'kodingu.progress.corrupt.v1';
const DRAFT_PREFIXES = [
  'kodingu.draft.',
  'kodingu.challengeDraft.',
  'kodingu.projectDraft.'
];

export const PROGRESS_FORMAT = 'kodingu-progress';
export const PROGRESS_VERSION = 2;
export const MAX_IMPORT_BYTES = 1024 * 1024;
export const MAX_DRAFT_BACKUP_BYTES = 16 * 1024 * 1024;
export const CERTIFICATE_NAME_KEY = 'kodingu.certificate.name';

const ALL_LESSONS = courses.flatMap((course) => getAllLessons(course));
const LESSON_BY_ID = new Map(ALL_LESSONS.map((lesson) => [lesson.id, lesson]));
const CHALLENGE_BY_ID = new Map(extraChallenges.map((item) => [item.id, item]));
const PROJECT_BY_ID = new Map(projects.map((item) => [item.id, item]));
const DEFAULT_CATALOGS = { challenges: CHALLENGE_BY_ID, projects: PROJECT_BY_ID };
const safeKey = (key) => /^[a-z0-9-]{1,100}$/.test(key) && !['constructor', 'prototype'].includes(key);

let storageOk;
let memoryProgress = null;
let progressReadError = null;
let corruptRaw = null;
let protectedProgressSlot = false;
// Undefined means the slot has not been read successfully; null means empty.
let observedProgressRaw;
let revisionConflict = false;
let deletionWarning = null;
let reviewBoundary;

export function storageAvailable() {
  if (storageOk !== undefined) return storageOk;
  try {
    const probe = '__kodingu_probe__';
    localStorage.setItem(probe, '1');
    localStorage.removeItem(probe);
    storageOk = true;
  } catch (error) {
    // Local storage is optional; the caller falls back to memory.
    storageOk = false;
    console.warn('Kodingu: local storage is unavailable.', error);
  }
  return storageOk;
}

function defaultProgress() {
  return {
    version: PROGRESS_VERSION,
    xp: 0,
    streak: 0,
    lastLessonDay: null,
    completed: {},
    completedChallenges: {},
    completedProjects: {},
    projectChecks: {},
    quizzes: {},
    history: [],
    activity: []
  };
}

const objectOrEmpty = (value) =>
  value && typeof value === 'object' && !Array.isArray(value) ? value : {};

const finiteNumber = (value, fallback = 0) => {
  const number = Number(value);
  return Number.isFinite(number) ? number : fallback;
};

const nonNegative = (value, fallback = 0) => Math.max(0, finiteNumber(value, fallback));

const HISTORY_TYPES = new Set(['lesson', 'challenge', 'project']);
const ACTIVITY_TYPES = new Set(['visit', 'check']);
const MAX_STREAK_DAYS = 3650;
const DAY_KEY_PATTERN = /^\d{4}-\d{2}-\d{2}$/;

function validTimestamp(value) {
  if (typeof value !== 'string' || !value) return null;
  return Number.isNaN(new Date(value).getTime()) ? null : value;
}

function validDayKey(value) {
  if (typeof value !== 'string' || !DAY_KEY_PATTERN.test(value)) return null;
  const date = new Date(`${value}T00:00:00`);
  return Number.isNaN(date.getTime()) || dayKey(date) !== value ? null : value;
}

function normalizeDayKey(value) {
  const key = validDayKey(value);
  if (!key) return null;
  const gap = dayDifference(key, dayKey());
  return Number.isFinite(gap) && gap >= 0 ? key : null;
}

function completionMap(value, catalog = null) {
  const source = objectOrEmpty(value);
  const result = {};
  for (const [id, entry] of Object.entries(source)) {
    if (!safeKey(id)) continue;
    const item = catalog?.get(id);
    if (catalog && !item) continue;
    if (!entry || typeof entry !== 'object' || Array.isArray(entry)) continue;
    result[id] = {
      at: validTimestamp(entry.at),
      xp: nonNegative(item?.xp, entry.xp)
    };
  }
  return result;
}

function projectCheckMap(value, strict = false) {
  const source = objectOrEmpty(value);
  return Object.fromEntries(
    Object.entries(source)
      .filter(([id, checks]) => safeKey(id) && Array.isArray(checks) && (!strict || PROJECT_BY_ID.has(id)))
      .map(([id, checks]) => [
        id,
        checks.filter((entry) => (typeof entry === 'string' && entry.length <= 512) || (Number.isInteger(entry) && entry >= 0 && entry < 100)).slice(0, 100)
      ])
  );
}

function quizMap(value) {
  const source = objectOrEmpty(value);
  return Object.fromEntries(
    Object.entries(source)
      .filter(([id, entry]) => LESSON_BY_ID.has(id) && objectOrEmpty(entry).correct === true)
      .map(([id, entry]) => [id, { correct: true, at: validTimestamp(entry.at) }])
  );
}

function historyCatalog(type, catalogs) {
  if (type === 'lesson') return LESSON_BY_ID;
  if (type === 'challenge') return catalogs.challenges;
  return catalogs.projects;
}

function historyEntries(value, catalogs = {}) {
  if (!Array.isArray(value)) return [];
  return value
    .slice(0, 50)
    .map((entry) => {
      if (!entry || typeof entry !== 'object' || Array.isArray(entry)) return null;
      const { type, id } = entry;
      if (!HISTORY_TYPES.has(type) || typeof id !== 'string' || !id) return null;
      const catalog = historyCatalog(type, catalogs);
      const item = catalog?.get(id);
      if (catalog && !item) return null;
      const at = validTimestamp(entry.at);
      if (!at) return null;
      return {
        type,
        id,
        title: item?.title || (typeof entry.title === 'string' ? entry.title.slice(0, 120) : ''),
        xp: nonNegative(item?.xp, entry.xp),
        at
      };
    })
    .filter(Boolean);
}

function activityEntries(value) {
  if (!Array.isArray(value)) return [];
  return value
    .slice(0, 200)
    .map((entry) => {
      if (!entry || typeof entry !== 'object' || Array.isArray(entry)) return null;
      if (!ACTIVITY_TYPES.has(entry.type)) return null;
      if (typeof entry.lessonId !== 'string' || !LESSON_BY_ID.has(entry.lessonId)) return null;
      const at = validTimestamp(entry.at);
      return at ? { type: entry.type, lessonId: entry.lessonId, at } : null;
    })
    .filter(Boolean);
}

function normalizeStreak(value, lastLessonDay) {
  const streak = Math.min(Math.floor(nonNegative(value)), MAX_STREAK_DAYS);
  if (!streak || !lastLessonDay) return streak;
  const gap = dayDifference(lastLessonDay, dayKey());
  return Number.isFinite(gap) && gap >= 0 ? streak : 0;
}

function normalizeProgress(parsed, catalogs = DEFAULT_CATALOGS, strict = false) {
  const data = objectOrEmpty(parsed);
  const lastLessonDay = normalizeDayKey(data.lastLessonDay);
  const streak = data.lastLessonDay && !lastLessonDay
    ? 0
    : normalizeStreak(data.streak, lastLessonDay);
  return {
    version: PROGRESS_VERSION,
    xp: nonNegative(data.xp),
    streak,
    lastLessonDay,
    completed: completionMap(data.completed, LESSON_BY_ID),
    completedChallenges: completionMap(data.completedChallenges, catalogs.challenges),
    completedProjects: completionMap(data.completedProjects, catalogs.projects),
    projectChecks: projectCheckMap(data.projectChecks, strict),
    quizzes: quizMap(data.quizzes),
    history: historyEntries(data.history, catalogs),
    activity: activityEntries(data.activity)
  };
}

function completionXp(progress) {
  return [progress.completed, progress.completedChallenges, progress.completedProjects].reduce(
    (total, map) =>
      total +
      Object.values(map).reduce((sum, entry) => sum + nonNegative(entry.xp), 0),
    0
  );
}

const PROGRESS_MIGRATIONS = {
  0: (data) => ({ ...data, version: 1 }),
  1: (data) => ({ ...data, version: 2 }),
  2: (data) => data
};

export function migrateProgress(parsed, { strict = false, catalogs = DEFAULT_CATALOGS } = {}) {
  let data = objectOrEmpty(parsed);
  let version = Number(data.version);
  if (!Number.isInteger(version) || version < 0) version = 0;
  if (version > PROGRESS_VERSION) {
    if (strict) {
      throw new Error(`This file uses progress version ${version}. This site supports version ${PROGRESS_VERSION}.`);
    }
    return normalizeProgress({ ...data, version: PROGRESS_VERSION }, catalogs, strict);
  }
  while (version < PROGRESS_VERSION) {
    const migrate = PROGRESS_MIGRATIONS[version];
    if (!migrate) throw new Error(`No migration path from progress version ${version}.`);
    data = migrate(data);
    version += 1;
  }
  const normalized = normalizeProgress({ ...data, version: PROGRESS_VERSION }, catalogs, strict);
  // Preserve pre-versioned legacy totals until the dedicated migration audit.
  // Current version records and imports derive XP from known completions.
  if (strict || parsed?.version === PROGRESS_VERSION) normalized.xp = completionXp(normalized);
  return normalized;
}

export function getProgressReadError() {
  return progressReadError;
}

function storedRecoveryRecord() {
  try {
    const stored = localStorage.getItem(CORRUPT_KEY);
    if (stored === null) return null;
    let parsed;
    try { parsed = JSON.parse(stored); } catch { return { savedAt: null, raw: stored }; }
    if (parsed && typeof parsed === 'object' && typeof parsed.raw === 'string') {
      return {
        savedAt: typeof parsed.savedAt === 'string' ? parsed.savedAt : null,
        raw: parsed.raw
      };
    }
    return { savedAt: null, raw: stored };
  } catch (error) {
    // Nothing can be restored from an unreadable backup; the page still works without it.
    console.warn('Kodingu: the saved recovery record could not be read.', error);
    return null;
  }
}

function recoveryRecord() {
  return typeof corruptRaw === 'string' ? { savedAt: null, raw: corruptRaw } : storedRecoveryRecord();
}

export function createRecoveryExport() {
  getProgress();
  const records = [recoveryRecord(), storedRecoveryRecord()].filter(Boolean);
  return { format: 'kodingu-recovery', version: 1,
    records: records.filter((record, index) => records.findIndex((other) => other.raw === record.raw) === index) };
}

export function getProgressRecovery() {
  return recoveryRecord();
}

function preserveCorruptRaw() {
  if (typeof corruptRaw !== 'string') return true;
  try {
    const previous = localStorage.getItem(CORRUPT_KEY);
    if (previous !== null) {
      // One recovery slot cannot safely hold two distinct unreadable records.
      let previousRaw = previous;
      try { previousRaw = JSON.parse(previous)?.raw ?? previous; } catch { /* legacy raw backup */ }
      if (previousRaw !== corruptRaw) return false;
    } else {
      localStorage.setItem(
        CORRUPT_KEY,
        JSON.stringify({ savedAt: new Date().toISOString(), raw: corruptRaw })
      );
    }
    corruptRaw = null;
    return true;
  } catch (error) {
    console.warn('Kodingu: the unreadable saved progress could not be backed up.', error);
    return false;
  }
}

function markProgressConflict() {
  revisionConflict = true;
  storageOk = false;
  progressReadError = 'Saved progress changed in another tab. New work stays in this tab. Back up this tab and the saved progress separately before reloading.';
}

function hasFutureProgressVersion(record) {
  return Number(record?.version) > PROGRESS_VERSION;
}

function parseProgressRecord(raw) {
  const parsed = JSON.parse(raw);
  if (!parsed || typeof parsed !== 'object' || Array.isArray(parsed)) {
    throw new Error('Saved progress is not an object.');
  }
  return parsed;
}

// Review epochs are local envelope metadata, not portable progress.
function reviewEpoch(raw) {
  try {
    const epoch = JSON.parse(raw)?.reviewEpoch;
    return typeof epoch === 'string' ? epoch : null;
  } catch { return null; }
}

function observeReviewBoundary(raw) {
  if (reviewBoundary !== undefined &&
      (reviewEpoch(reviewBoundary) !== reviewEpoch(raw) || (reviewBoundary !== null && raw === null))) {
    projectReviews.clear();
  }
  reviewBoundary = raw;
}

function serializeProgress(progress, epoch = reviewEpoch(observedProgressRaw)) {
  return JSON.stringify(epoch ? { ...progress, reviewEpoch: epoch } : progress);
}

function checkMemoryProgressRevision() {
  if (protectedProgressSlot || observedProgressRaw === undefined) return;
  try {
    const current = localStorage.getItem(STORAGE_KEY);
    observeReviewBoundary(current);
    if (current !== observedProgressRaw) markProgressConflict();
  } catch {
    // Keep the in-memory work and existing warning when reads fail again.
  }
}

export function getProgress() {
  if (memoryProgress) {
    checkMemoryProgressRevision();
    return memoryProgress;
  }
  let raw = null;
  try {
    raw = localStorage.getItem(STORAGE_KEY);
    observedProgressRaw = raw;
    observeReviewBoundary(raw);
    revisionConflict = false;
    protectedProgressSlot = false;
    corruptRaw = null;
    progressReadError = null;
    if (raw === null) return defaultProgress();
    const parsed = parseProgressRecord(raw);
    if (hasFutureProgressVersion(parsed)) {
      protectedProgressSlot = true;
      corruptRaw = raw;
      progressReadError = 'Saved progress uses a newer version. Back it up and reload an updated Kodingu before replacing it.';
      return defaultProgress();
    }
    const progress = migrateProgress(parsed);
    if (progress.xp !== completionXp(progress)) {
      corruptRaw = raw;
      progressReadError = 'Legacy XP includes an unverified total. The original record will be kept as recovery; new saves use completed work.';
    }
    return progress;
  } catch (error) {
    if (raw === null) {
      observedProgressRaw = undefined;
      protectedProgressSlot = true;
      storageOk = false;
      progressReadError = 'Saved progress could not be read. New work stays in this tab. Back up available progress and reload before replacing it.';
      return defaultProgress();
    }
    corruptRaw = raw;
    progressReadError = 'Saved progress could not be read. Export it to keep a copy, then reset progress.';
    console.warn('Kodingu: saved progress could not be read.', error);
    return defaultProgress();
  }
}

// Optimistic revision guard, not an atomic cross-tab transaction. In-memory
// work from a failed write must not overwrite a newer revision or resurrect a
// record deleted by another tab. Only initially unknown slots can adopt empty.
function canWriteProgress() {
  if (revisionConflict) return false;
  try {
    const current = localStorage.getItem(STORAGE_KEY);
    if (protectedProgressSlot || observedProgressRaw === undefined) {
      if (current !== null) return false;
      protectedProgressSlot = false;
      observedProgressRaw = null;
      return true;
    }
    if (current !== observedProgressRaw) {
      markProgressConflict();
      return false;
    }
    return true;
  } catch {
    return false;
  }
}

export function saveProgress(progress) {
  memoryProgress = progress;
  if (canWriteProgress() && preserveCorruptRaw()) {
    try {
      progress.xp = completionXp(progress);
      const raw = serializeProgress(progress);
      localStorage.setItem(STORAGE_KEY, raw);
      observedProgressRaw = raw;
      observeReviewBoundary(raw);
      memoryProgress = null;
      storageOk = true;
      progressReadError = null;
    } catch (error) {
      storageOk = false;
      progressReadError ||= 'New progress could not be saved. Back up this tab before leaving or reloading.';
      console.warn('Kodingu: progress will stay in memory because local storage could not be written.', error);
    }
  } else {
    storageOk = false;
    progressReadError ||= 'Saved progress could not be safely replaced. New work stays in this tab. Back up progress before reloading.';
  }
  window.dispatchEvent(new CustomEvent('kodingu:progress', { detail: progress }));
}

function draftKeys() {
  const keys = [];
  for (let index = 0; index < localStorage.length; index += 1) {
    const key = localStorage.key(index);
    if (key && DRAFT_PREFIXES.some((prefix) => key.startsWith(prefix))) keys.push(key);
  }
  return keys.sort((first, second) => first.localeCompare(second));
}

export function readDeletionRevision() {
  return [...draftKeys(), CERTIFICATE_NAME_KEY, CORRUPT_KEY, LAST_LESSON_KEY, STORAGE_KEY]
    .map((key) => [key, localStorage.getItem(key)]);
}

export function getDeletionWarning() {
  return deletionWarning;
}

export function resetProgress({ expectedRevision = null } = {}) {
  deletionWarning = null;
  let removed = 0;
  try {
    const revision = readDeletionRevision();
    if (expectedRevision && JSON.stringify(expectedRevision) !== JSON.stringify(revision)) {
      deletionWarning = 'Delete could not finish. Learning data changed while the confirmation was open. Review it and try again.';
      return false;
    }
    for (const [key, value] of revision) {
      if (localStorage.getItem(key) !== value) throw new Error('Learning data changed.');
      if (value === null) continue;
      localStorage.removeItem(key);
      removed += 1;
    }
  } catch (error) {
    deletionWarning = removed
      ? 'Delete could not finish. Some learning data was already removed; back up what remains and retry.'
      : 'Delete could not finish. Check browser storage permissions and try again.';
    projectReviews.clear();
    console.warn('Kodingu: the saved progress could not be removed.', error);
    return false;
  }
  memoryProgress = null;
  corruptRaw = null;
  protectedProgressSlot = false;
  revisionConflict = false;
  observedProgressRaw = null;
  observeReviewBoundary(null);
  progressReadError = null;
  storageOk = undefined;
  projectReviews.clear();
  window.dispatchEvent(new CustomEvent('kodingu:progress', { detail: defaultProgress() }));
  return true;
}

function validDraftKey(key) {
  return typeof key === 'string' && DRAFT_PREFIXES.some((prefix) =>
    key.startsWith(prefix) && safeKey(key.slice(prefix.length)));
}

function validateDraftBackup(payload) {
  if (payload?.format !== 'kodingu-drafts' || payload.version !== 1 ||
      !Array.isArray(payload.drafts)) throw new Error('Choose a Kodingu draft backup.');
  const seen = new Set();
  for (const draft of payload.drafts) {
    if (!draft || !validDraftKey(draft.key) || typeof draft.source !== 'string' || seen.has(draft.key)) {
      throw new Error('The draft backup contains an invalid or duplicate entry.');
    }
    seen.add(draft.key);
  }
  if (new Blob([JSON.stringify(payload)]).size > MAX_DRAFT_BACKUP_BYTES) {
    throw new Error('The draft backup exceeds the 16 MiB limit. Download individual code files instead.');
  }
}

export function createDraftExport() {
  const payload = {
    format: 'kodingu-drafts', version: 1, exportedAt: new Date().toISOString(),
    drafts: draftKeys().map((key) => ({ key, source: localStorage.getItem(key) }))
  };
  validateDraftBackup(payload);
  return payload;
}

export function importDraftPayload(payload) {
  validateDraftBackup(payload);
  const result = { restored: 0, unchanged: 0, conflicts: 0, failed: 0 };
  for (const { key, source } of payload.drafts) {
    try {
      const current = localStorage.getItem(key);
      if (current === source) result.unchanged += 1;
      else if (current !== null) result.conflicts += 1;
      else {
        localStorage.setItem(key, source);
        result.restored += 1;
      }
    } catch { result.failed += 1; }
  }
  return result;
}

export function createProgressExport() {
  let certificateName = '';
  try {
    certificateName = (localStorage.getItem(CERTIFICATE_NAME_KEY) || '').slice(0, 60);
  } catch (error) {
    // A blocked store still exports the in-memory progress.
  }
  const progress = getProgress();
  const recovery = recoveryRecord();
  return {
    format: PROGRESS_FORMAT,
    version: PROGRESS_VERSION,
    exportedAt: new Date().toISOString(),
    progress,
    profile: { certificateName },
    ...(recovery ? { recovery } : {})
  };
}

// Capture all three persisted records before the confirmation dialog. Keep
// raw values local; never include them in errors or diagnostic messages.
export function readProgressRevision() {
  try {
    return {
      progress: localStorage.getItem(STORAGE_KEY),
      profile: localStorage.getItem(CERTIFICATE_NAME_KEY),
      recovery: localStorage.getItem(CORRUPT_KEY)
    };
  } catch {
    throw new Error('Saved learning data could not be read. Reload before restoring a backup.');
  }
}

function sameProgressRevision(first, second) {
  return first.progress === second.progress && first.profile === second.profile && first.recovery === second.recovery;
}

function preserveRestoreRecovery(raw) {
  if (raw === null) return;
  try {
    const parsed = parseProgressRecord(raw);
    if (!hasFutureProgressVersion(parsed)) return;
  } catch {
    // Invalid JSON and non-object records also need recovery.
  }
  corruptRaw = raw;
  if (!preserveCorruptRaw()) {
    throw new Error('The unreadable record could not be preserved. Back up available records before replacing progress.');
  }
}

export async function importProgressPayload(payload, { expectedRevision = null } = {}) {
  if (!payload || typeof payload !== 'object' || payload.format !== PROGRESS_FORMAT) {
    throw new Error('This file is not a Kodingu progress export.');
  }
  if (!Number.isInteger(payload.version) || payload.version < 1) {
    throw new Error('This export does not include a valid progress version.');
  }
  if (!payload.progress || typeof payload.progress !== 'object' || Array.isArray(payload.progress)) {
    throw new Error('This export does not include a progress object.');
  }

  const progress = migrateProgress(
    { ...payload.progress, version: payload.version },
    { strict: true }
  );
  // An export cannot invent XP: totals come from the work that survived validation.
  progress.xp = completionXp(progress);
  const profile = objectOrEmpty(payload.profile);
  const certificateName = typeof profile.certificateName === 'string'
    ? profile.certificateName.trim().slice(0, 60)
    : '';
  const revision = readProgressRevision();
  if (expectedRevision && !sameProgressRevision(expectedRevision, revision)) {
    throw new Error('Saved learning data changed while the restore was open. Review the current data and try again.');
  }
  preserveRestoreRecovery(revision.progress);
  // Commit progress first. A failed progress write must not modify the profile,
  // clear recovery, replace pending memory work, or report a successful restore.
  const raw = serializeProgress(progress, Array.from(crypto.getRandomValues(new Uint32Array(4))).join('-'));
  try {
    localStorage.setItem(STORAGE_KEY, raw);
  } catch {
    throw new Error('Progress could not be restored to browser storage. Your previous progress and certificate name were not replaced.');
  }
  observedProgressRaw = raw;
  observeReviewBoundary(raw);
  memoryProgress = null;
  corruptRaw = null;
  protectedProgressSlot = false;
  revisionConflict = false;
  progressReadError = null;
  storageOk = true;
  projectReviews.clear();

  // Separate localStorage keys cannot be committed atomically. Report a
  // partial restore explicitly rather than claiming the certificate was saved.
  let restoreWarning;
  try {
    if (certificateName) localStorage.setItem(CERTIFICATE_NAME_KEY, certificateName);
    else localStorage.removeItem(CERTIFICATE_NAME_KEY);
  } catch {
    restoreWarning = 'Progress restored, but the certificate name could not be saved. Check the name before printing a certificate.';
  }
  window.dispatchEvent(new CustomEvent('kodingu:progress', { detail: progress }));
  return restoreWarning ? { ...progress, restoreWarning } : progress;
}

export function dayKey(date = new Date()) {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

function yesterdayKey() {
  const now = new Date();
  return dayKey(new Date(now.getFullYear(), now.getMonth(), now.getDate() - 1));
}

function dayDifference(fromKey, toKey) {
  const from = new Date(`${fromKey}T00:00:00`);
  const to = new Date(`${toKey}T00:00:00`);
  if (Number.isNaN(from.getTime()) || Number.isNaN(to.getTime())) return Number.NaN;
  return Math.round((to - from) / 86400000);
}

export function getStreakState(progress = getProgress()) {
  const streak = Number(progress.streak) || 0;
  if (!progress.lastLessonDay || !streak) return { streak: 0 };
  const gap = dayDifference(progress.lastLessonDay, dayKey());
  return gap === 0 || gap === 1 ? { streak } : { streak: 0 };
}

export function currentStreak(progress = getProgress()) {
  return getStreakState(progress).streak;
}

export function completeLesson(candidate) {
  const progress = getProgress();
  const lesson = LESSON_BY_ID.get(candidate?.id);
  if (!lesson || progress.completed[lesson.id]) {
    return { completed: false, progress };
  }

  const now = new Date();
  const today = dayKey(now);
  const previousDay = progress.lastLessonDay;
  let streak = progress.streak || 0;

  if (previousDay === today) streak = Math.max(1, streak);
  else if (previousDay === yesterdayKey()) streak += 1;
  else streak = 1;

  progress.completed[lesson.id] = {
    at: now.toISOString(),
    xp: lesson.xp
  };
  progress.xp = (progress.xp || 0) + lesson.xp;
  progress.streak = streak;
  progress.lastLessonDay = today;
  progress.history = [
    {
      type: 'lesson',
      id: lesson.id,
      title: lesson.title,
      xp: lesson.xp,
      at: now.toISOString()
    },
    ...(progress.history || [])
  ].slice(0, 50);

  saveProgress(progress);
  return { completed: true, progress, xpEarned: lesson.xp };
}

export function completeChallenge(candidate) {
  const progress = getProgress();
  const challenge = extraChallenges.find((entry) => entry.id === candidate?.id);
  if (!challenge || progress.completedChallenges[challenge.id]) {
    return { completed: false, progress };
  }

  const now = new Date();
  const xpEarned = challenge.xp || 0;
  progress.completedChallenges[challenge.id] = {
    at: now.toISOString(),
    xp: xpEarned
  };
  progress.xp = (progress.xp || 0) + xpEarned;
  progress.history = [
    {
      type: 'challenge',
      id: challenge.id,
      title: challenge.title,
      xp: xpEarned,
      at: now.toISOString()
    },
    ...(progress.history || [])
  ].slice(0, 50);
  saveProgress(progress);
  return { completed: true, progress, xpEarned };
}

// Exact source identity is session-local. Unfinished reviews must be repeated
// after reload; legacy check arrays cannot establish which source was tested.
const projectReviews = new Map();

window.addEventListener('storage', (event) => {
  if (event.key !== STORAGE_KEY && event.key !== null) return;
  const next = event.key === null ? null : event.newValue;
  if (event.key === null || next === null || reviewEpoch(event.oldValue) !== reviewEpoch(next)) projectReviews.clear();
  if (memoryProgress && !protectedProgressSlot && observedProgressRaw !== undefined && next !== observedProgressRaw) markProgressConflict();
});

export function getProjectChecks(project, source) {
  const progress = getProgress();
  const requirements = project.requirements || [];
  if (progress.completedProjects[project.id]) return [...requirements];
  if (project.rubricVersion) {
    const review = projectReviews.get(project.id);
    if (!review || review.source !== source || review.version !== project.rubricVersion) return [];
    return requirements.filter((item) => review.checks.has(project.rubric.find((criterion) => criterion.requirement === item)?.id));
  }
  const saved = progress.projectChecks[project.id];
  const stored = Array.isArray(saved) ? saved : [];
  const requirementSet = new Set(requirements);
  const checks = new Set(
    stored
      .map((entry) => (Number.isInteger(entry) ? requirements[entry] : entry))
      .filter((entry) => requirementSet.has(entry))
  );
  return requirements.filter((requirement) => checks.has(requirement));
}

export function invalidateProjectReview(project) {
  projectReviews.delete(project.id);
}

export function toggleProjectRequirement(project, requirement, checked, source) {
  const progress = getProgress();
  const requirements = project.requirements || [];
  if (progress.completedProjects[project.id] || !requirements.includes(requirement)) {
    return getProjectChecks(project, source);
  }
  if (project.rubricVersion && typeof source !== 'string') return [];
  const checks = new Set(getProjectChecks(project, source));
  if (checked) checks.add(requirement);
  else checks.delete(requirement);
  if (project.rubricVersion) {
    const ids = new Set(project.rubric.filter((criterion) => checks.has(criterion.requirement)).map((criterion) => criterion.id));
    projectReviews.set(project.id, { source, version: project.rubricVersion, checks: ids });
  }
  progress.projectChecks[project.id] = requirements.filter((item) => checks.has(item));
  saveProgress(progress);
  return progress.projectChecks[project.id];
}

export function completeProject(candidate, source) {
  const progress = getProgress();
  const project = projects.find((entry) => entry.id === candidate?.id);
  if (!project || progress.completedProjects[project.id]) {
    return { completed: false, progress };
  }
  const checks = new Set(getProjectChecks(project, source));
  const ready = project.requirements.every((item) => checks.has(item));
  if (!ready) {
    return { completed: false, reason: 'Check every requirement first.', progress };
  }

  const now = new Date();
  const xpEarned = project.xp || 0;
  progress.completedProjects[project.id] = {
    at: now.toISOString(),
    xp: xpEarned
  };
  progress.xp = (progress.xp || 0) + xpEarned;
  progress.history = [
    {
      type: 'project',
      id: project.id,
      title: project.title,
      xp: xpEarned,
      at: now.toISOString()
    },
    ...(progress.history || [])
  ].slice(0, 50);
  saveProgress(progress);
  return { completed: true, progress, xpEarned };
}

export function recordQuiz(lessonId, correct) {
  if (correct !== true || !LESSON_BY_ID.has(lessonId)) return;
  const progress = getProgress();
  if (progress.quizzes[lessonId]?.correct === true) return;
  progress.quizzes[lessonId] = { at: new Date().toISOString(), correct: true };
  saveProgress(progress);
}

export function recordActivity(type, lessonId) {
  if (!LESSON_BY_ID.has(lessonId) || (type !== 'visit' && type !== 'check')) return;
  const progress = getProgress();
  const today = dayKey();
  const activity = Array.isArray(progress.activity) ? progress.activity : [];
  const earlier = activity.filter((entry) =>
    !(entry.type === type && entry.lessonId === lessonId && dayKey(new Date(entry.at)) === today)
  );
  progress.activity = [
    { type, lessonId, at: new Date().toISOString() },
    ...earlier
  ].slice(0, 200);
  saveProgress(progress);
}

export function readLastLesson() {
  try {
    const visit = JSON.parse(localStorage.getItem(LAST_LESSON_KEY));
    return LESSON_BY_ID.has(visit?.lesson) && getAllLessons(courses.find((course) => course.id === visit.course))
      .some((lesson) => lesson.id === visit.lesson) ? visit : null;
  } catch {
    return null;
  }
}

export function hasDraft(key) {
  try {
    return localStorage.getItem(key) !== null;
  } catch {
    return false;
  }
}

export function lessonActivity(progress) {
  return [
    ...progress.activity,
    ...progress.history.filter(({ type }) => type === 'lesson').map(({ id, at }) => ({ lessonId: id, at })),
    ...Object.entries({ ...progress.quizzes, ...progress.completed }).map(([lessonId, { at }]) => ({ lessonId, at }))
  ].filter(({ lessonId }) => LESSON_BY_ID.has(lessonId))
    .sort((a, b) => (Date.parse(b.at) || 0) - (Date.parse(a.at) || 0));
}

export function getCourseStats(course, progress = getProgress(), last = readLastLesson(), activity = lessonActivity(progress)) {
  const lessons = getAllLessons(course);
  const completed = lessons.filter((lesson) => progress.completed[lesson.id]).length;
  const percent = lessons.length ? Math.round((completed / lessons.length) * 100) : 0;
  const ids = new Set(lessons.map(({ id }) => id));
  const visits = activity.filter(({ lessonId }) => ids.has(lessonId));
  const recent = visits.find(({ lessonId }) => !progress.completed[lessonId]);
  const lastId = last?.course === course.id ? last.lesson : null;
  const draft = lessons.find(({ id }) => !progress.completed[id] && hasDraft(`kodingu.draft.${id}`));
  const anchor = lastId && !progress.completed[lastId]
    ? lastId : recent?.lessonId || draft?.id || lastId || visits[0]?.lessonId;
  const index = lessons.findIndex(({ id }) => id === anchor);
  const ordered = index < 0 ? lessons : [...lessons.slice(index), ...lessons.slice(0, index)];
  const nextLesson = ordered.find(({ id }) => !progress.completed[id]) || lessons[0] || null;
  return { total: lessons.length, completed, percent, nextLesson, started: Boolean(completed || anchor) };
}

export function getTodayCount(progress = getProgress()) {
  const today = dayKey();
  return Object.values(progress.completed || {}).filter((entry) => {
    if (!entry.at) return false;
    const date = new Date(entry.at);
    return !Number.isNaN(date.getTime()) && dayKey(date) === today;
  }).length;
}

export function formatRelativeDate(iso) {
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return '';
  const key = dayKey(date);
  if (key === dayKey()) return 'Today';
  if (key === yesterdayKey()) return 'Yesterday';
  const sameYear = date.getFullYear() === new Date().getFullYear();
  return new Intl.DateTimeFormat('en', {
    month: 'short',
    day: 'numeric',
    ...(sameYear ? {} : { year: 'numeric' })
  }).format(date);
}

export function formatFullDate(iso) {
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return '';
  return new Intl.DateTimeFormat('en', {
    month: 'long',
    day: 'numeric',
    year: 'numeric'
  }).format(date);
}
