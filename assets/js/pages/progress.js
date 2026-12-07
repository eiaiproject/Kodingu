import { courses, getAllLessons, getCourse } from '../data/course-index.js';
import { projects } from '../data/data-projects.js';
import {
  createProgressExport,
  createDraftExport,
  createRecoveryExport,
  getDeletionWarning,
  importDraftPayload,
  MAX_DRAFT_BACKUP_BYTES,
  readDeletionRevision,
  currentStreak,
  escapeHtml,
  formatFullDate,
  formatRelativeDate,
  getCourseStats,
  getProgress,
  getProgressReadError,
  getProgressRecovery,
  getResumeTarget,
  getTodayCount,
  icon,
  importProgressPayload,
  initChrome,
  learnerState,
  MAX_IMPORT_BYTES,
  pluralize,
  progressBar,
  readProgressRevision,
  resetProgress,
  setPageTitle,
  storageAvailable,
  toast
} from '../core/app.js';

function renderStats() {
  const mount = document.querySelector('#stats');
  if (!mount) return;
  const progress = getProgress();
  const completed = Object.keys(progress.completed).length;
  const projectsDone = Object.keys(progress.completedProjects).length;
  const today = getTodayCount(progress);
  const streak = currentStreak(progress);
  const streakNote = streak ? `${pluralize(streak, 'day')} in a row` : 'Finish a lesson today to start';

  mount.innerHTML = `
    <div class="stat">
      <p class="stat-label">XP</p>
      <p class="stat-value">${progress.xp || 0}</p>
      <p class="stat-note">Total earned</p>
    </div>
    <div class="stat">
      <p class="stat-label">Streak</p>
      <p class="stat-value">${streak}</p>
      <p class="stat-note">${streakNote}</p>
    </div>
    <div class="stat">
      <p class="stat-label">Lessons</p>
      <p class="stat-value">${completed}</p>
      <p class="stat-note">${today ? `${today} finished today` : 'None finished today'}</p>
    </div>
    <div class="stat">
      <p class="stat-label">Projects</p>
      <p class="stat-value">${projectsDone}</p>
      <p class="stat-note">${projectsDone} of ${pluralize(projects.length, 'project')} complete</p>
    </div>
  `;
}

function renderResume() {
  const mount = document.querySelector('#resume');
  if (!mount) return;

  const progress = getProgress();
  const target = getResumeTarget();
  const targetUrl = new URL(target.href, location.origin);
  const course = getCourse(targetUrl.searchParams.get('course'));
  const lessons = course ? getAllLessons(course) : [];
  const stats = course ? getCourseStats(course) : null;
  const targetLesson = lessons.find((lesson) => lesson.id === targetUrl.searchParams.get('lesson'));
  const lessonNumber = targetLesson ? lessons.findIndex((lesson) => lesson.id === targetLesson.id) + 1 : 0;
  const completedLessons = Object.keys(progress.completed).length;
  const allComplete = completedLessons > 0 && completedLessons === courses.reduce((total, item) => total + getAllLessons(item).length, 0);
  const fresh = target.label.startsWith('Start ');

  const courseTitle = escapeHtml(course?.title || 'Kodingu');
  const position = lessonNumber ? ` · lesson ${String(lessonNumber).padStart(2, '0')}` : '';
  const total = lessonNumber ? ` of ${lessons.length}` : '';
  const completion = stats ? ` · ${stats.completed} of ${pluralize(lessons.length, 'lesson')} complete` : '';
  let kicker = 'Pick up where you left off';
  let detail = `${courseTitle}${position}${total}${completion}.`;
  if (fresh) {
    kicker = 'Start here';
    const duration = targetLesson ? ` · ${targetLesson.minutes} minutes` : '';
    detail = `${courseTitle}${position}${duration}. No account and no setup.`;
  } else if (allComplete) {
    kicker = 'All lessons complete';
    detail = 'Every course is complete. Review a lesson, open a certificate, or keep practicing with a project.';
  }

  mount.innerHTML = `
    <section class="resume-card" aria-labelledby="resume-heading">
      <div class="resume-copy">
        <p class="section-label">${kicker}</p>
        <h2 id="resume-heading">${escapeHtml(target.title)}</h2>
        <p class="resume-detail">${detail}</p>
      </div>
      <div class="resume-actions">
        <a class="button button-primary" href="${target.href}" aria-label="${escapeHtml(target.label)}: ${escapeHtml(target.title)}">
          ${escapeHtml(target.label)}
          ${icon('ArrowRight', { size: 18 })}
        </a>
        ${course ? `<a class="button button-secondary" href="/course-${encodeURIComponent(course.id)}">Open ${escapeHtml(course.title)}</a>` : '<a class="button button-secondary" href="catalog.html">Open the learning path</a>'}
      </div>
    </section>
  `;
}

function renderCourses() {
  const mount = document.querySelector('#courses');
  if (!mount) return;

  mount.innerHTML = `
    <div class="progress-heading">
      <div>
        <p class="section-label">Courses</p>
        <h2 id="courses-heading">Your courses</h2>
      </div>
      <p>Each course keeps its own next lesson. You can switch at any time.</p>
    </div>
    <ol class="course-progress-list">
      ${courses
        .map((course) => {
          const lessons = getAllLessons(course);
          const stats = getCourseStats(course);
          const state = learnerState(stats);
          const nextNumber = stats.nextLesson
            ? lessons.findIndex((lesson) => lesson.id === stats.nextLesson.id) + 1
            : 0;
          const href = stats.percent === 100 || !stats.nextLesson
            ? `/course-${encodeURIComponent(course.id)}`
            : `lesson.html?course=${encodeURIComponent(course.id)}&amp;lesson=${encodeURIComponent(stats.nextLesson.id)}`;
          let action = 'Start lesson 01';
          if (stats.percent === 100) action = 'Review course';
          else if (stats.started) action = `Continue lesson ${String(nextNumber).padStart(2, '0')}`;
          let next = 'Lessons are being written.';
          if (stats.percent === 100) next = 'All lessons complete.';
          else if (stats.nextLesson) next = `Next: ${escapeHtml(stats.nextLesson.title)}`;
          return `
            <li class="progress-course">
              <div class="progress-course-head">
                <h3 class="progress-course-name"><a href="/course-${encodeURIComponent(course.id)}">${escapeHtml(course.title)}</a></h3>
                <span class="status ${state.className}">${state.label}</span>
              </div>
              <div class="progress-course-meter">
                ${lessons.length ? progressBar(stats.percent, `${course.title} progress`) : '<span class="muted">No lessons yet</span>'}
                <span class="progress-course-meta">${lessons.length ? `${stats.completed} of ${pluralize(lessons.length, 'lesson')} complete` : 'Being written'}</span>
              </div>
              <p class="progress-course-next">${next}</p>
              <a class="button button-secondary button-small" href="${href}">${action}</a>
            </li>
          `;
        })
        .join('')}
    </ol>
  `;
}

function renderCertificates() {
  const mount = document.querySelector('#certificates');
  if (!mount) return;
  const eligible = courses.filter((course) => getAllLessons(course).length);

  mount.innerHTML = `
    <div class="section-heading">
      <div>
        <p class="section-label">Certificates</p>
        <h2 id="certificates-heading">Finish a course, keep a record.</h2>
      </div>
      <p class="section-note">A certificate opens when every lesson in a course is complete. It is a local record, not a verified credential.</p>
    </div>
    <div class="certificate-list">
      ${eligible
        .map((course) => {
          const lessons = getAllLessons(course);
          const stats = getCourseStats(course);
          const complete = stats.percent === 100;
          const remaining = lessons.length - stats.completed;
          const nextHref = stats.nextLesson
            ? `lesson.html?course=${encodeURIComponent(course.id)}&amp;lesson=${encodeURIComponent(stats.nextLesson.id)}`
            : `course-${encodeURIComponent(course.id)}`;
          return `
            <article class="certificate-card${complete ? ' is-ready' : ''}">
              <span class="certificate-card-icon">${icon('Award', { size: 20 })}</span>
              <div class="certificate-card-body">
                <h3>${escapeHtml(course.title)}</h3>
                <p>${complete ? `${pluralize(lessons.length, 'lesson')} complete` : `${pluralize(remaining, 'lesson')} remaining`}</p>
              </div>
              ${complete
                ? `<a class="button button-secondary button-small" href="certificate.html?course=${encodeURIComponent(course.id)}">Open certificate</a>`
                : `<a class="button button-secondary button-small" href="${nextHref}">Continue ${escapeHtml(course.title)}</a>`}
            </article>
          `;
        })
        .join('')}
    </div>
  `;
}

function historyCard(entry) {
  const course = entry.type === 'lesson'
    ? courses.find((item) => getAllLessons(item).some((lesson) => lesson.id === entry.id))
    : null;
  let label = course?.title || 'Lesson';
  let href = `lesson.html?course=${encodeURIComponent(course?.id || 'html')}&amp;lesson=${encodeURIComponent(entry.id)}`;
  if (entry.type === 'challenge') {
    label = 'Extra practice';
    href = `challenge.html?challenge=${encodeURIComponent(entry.id)}`;
  } else if (entry.type === 'project') {
    label = 'Project';
    href = `project.html?project=${encodeURIComponent(entry.id)}`;
  }
  return `
    <li class="history-card">
      <div class="history-card-top">
        <span class="history-icon">${icon('CircleCheck', { size: 16, label: 'Finished' })}</span>
        <span class="history-course">${escapeHtml(label)}</span>
      </div>
      <p class="history-card-title"><a href="${href}">${escapeHtml(entry.title || entry.id)}</a></p>
      <div class="history-card-foot">
        <span class="history-xp">+${Number(entry.xp) || 0} XP</span>
        <span class="history-date" title="${escapeHtml(formatFullDate(entry.at))}">${escapeHtml(formatRelativeDate(entry.at))}</span>
      </div>
    </li>
  `;
}

function renderHistory() {
  const mount = document.querySelector('#history-section');
  if (!mount) return;
  const progress = getProgress();
  const history = (progress.history || []).filter(
    (entry) => entry && typeof entry === 'object' && !Array.isArray(entry)
  );

  if (!history.length) {
    mount.innerHTML = `
      <div class="progress-heading">
        <div>
          <p class="section-label">Recent activity</p>
          <h2 id="history-heading">Nothing finished yet.</h2>
        </div>
      </div>
      <div class="empty">
        <p>Your first finished lesson will appear here with the XP you earned.</p>
        <a class="button button-primary" href="lesson.html?course=html&amp;lesson=html-01">Open lesson 01</a>
      </div>
    `;
    return;
  }

  const recent = history.slice(0, 6);
  const older = history.slice(6);
  mount.innerHTML = `
    <div class="progress-heading">
      <p class="section-label">Recent activity</p>
      <h2 id="history-heading">What you finished</h2>
      <p class="section-note">${pluralize(history.length, 'finished item')} in this browser.</p>
    </div>
    <ul class="history-grid">${recent.map(historyCard).join('')}</ul>
    ${older.length
      ? `<details class="history-all">
           <summary>Show all ${history.length} finished items</summary>
           <ul class="history-grid">${older.map(historyCard).join('')}</ul>
         </details>`
      : ''}
  `;
}

function renderSafely(render, label) {
  try {
    render();
  } catch (error) {
    console.warn(`Kodingu: the ${label} section could not be rendered.`, error);
  }
}

function renderAll() {
  renderSafely(renderResume, 'resume');
  renderSafely(renderStats, 'stats');
  renderSafely(renderCourses, 'courses');
  renderSafely(renderCertificates, 'certificates');
  renderSafely(renderHistory, 'history');
}

function renderDataNote() {
  const note = document.querySelector('#data-note');
  if (!note) return;
  const readError = getProgressReadError();
  const recovery = getProgressRecovery();
  if (readError) setDataStatus(readError, true);
  else if (recovery) {
    setDataStatus('An older saved record could not be read. A backup keeps its raw text under recovery.raw.');
  }
  note.querySelector('#storage-warning').hidden = storageAvailable();
  const recoveryButton = document.querySelector('#export-recovery');
  if (recoveryButton) recoveryButton.hidden = !createRecoveryExport().records.length;
}

function setDataStatus(message, isError = false) {
  // The background document is inert while a modal is open.
  const status = document.querySelector('#confirm-dialog[open] #confirm-status') ||
    document.querySelector('#data-status');
  if (!status) return;
  if (status.textContent !== message) status.textContent = message;
  status.classList.toggle('is-error', isError);
}

function downloadJson(payload, filename) {
  const blob = new Blob([JSON.stringify(payload)], { type: 'application/json' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = filename;
  document.body.append(link);
  link.click();
  link.remove();
  window.setTimeout(() => URL.revokeObjectURL(url), 1000);
}

function exportProgress() {
  try {
    const payload = createProgressExport();
    const recovery = createRecoveryExport();
    let separateRecovery = recovery.records.length > 1;
    if (new Blob([JSON.stringify(payload)]).size > MAX_IMPORT_BYTES) {
      delete payload.recovery;
      separateRecovery = true;
    }
    if (new Blob([JSON.stringify(payload)]).size > MAX_IMPORT_BYTES) {
      throw new Error('Progress is too large for a restorable backup. Download recovery evidence before changing saved data.');
    }
    downloadJson(payload, `kodingu-progress-${payload.exportedAt.slice(0, 10)}.json`);
    let status = 'Backup downloaded. Code drafts are not included.';
    if (separateRecovery) {
      status = 'Progress backup downloaded. Use Download recovery records to keep all separate recovery evidence. Code drafts are not included.';
    } else if (payload.recovery) {
      status = 'Backup downloaded with the unreadable record under recovery.raw. Code drafts are not included.';
    }
    setDataStatus(status);
    return true;
  } catch (error) {
    setDataStatus(error.message || 'The backup could not be downloaded.', true);
    return false;
  }
}

function exportDrafts() {
  try {
    const payload = createDraftExport();
    downloadJson(payload, `kodingu-drafts-${payload.exportedAt.slice(0, 10)}.json`);
    setDataStatus(`Backup downloaded: ${payload.drafts.length} saved code drafts. Unsaved editor text is not included.`);
  } catch (error) {
    setDataStatus(error.message || 'Saved drafts could not be backed up.', true);
  }
}

async function importDrafts(file) {
  try {
    if (file.size > MAX_DRAFT_BACKUP_BYTES) throw new Error('That draft backup exceeds 16 MiB.');
    const payload = JSON.parse(await file.text());
    const result = importDraftPayload(payload);
    setDataStatus(`Draft restore: ${result.restored} restored, ${result.unchanged} unchanged, ${result.conflicts} conflicting drafts kept, ${result.failed} failed. Keep the backup file for conflicts or failures.`,
      Boolean(result.conflicts || result.failed));
    renderAll();
  } catch (error) {
    setDataStatus(error.message || 'That draft backup could not be restored.', true);
  }
}

function hasLearningData(progress, profile, recovery) {
  return Boolean(
    progress.xp ||
    progress.streak ||
    progress.lastLessonDay ||
    profile.certificateName ||
    recovery ||
    getProgressReadError() ||
    [
      progress.completed,
      progress.completedChallenges,
      progress.completedProjects,
      progress.projectChecks,
      progress.quizzes,
      progress.history,
      progress.activity
    ].some((entries) => Object.keys(entries).length > 0)
  );
}

let confirmationPending = false;

function confirmAction({ title, body, confirmLabel, backup = false, returnFocus = null }) {
  const dialog = document.querySelector('#confirm-dialog');
  if (confirmationPending || dialog?.open) return Promise.resolve(null);
  // Never omit the destructive scope if the browser cannot show a dialog.
  if (!dialog?.showModal) {
    setDataStatus('This browser cannot open the confirmation. Use a supported browser to change saved data.', true);
    return Promise.resolve(null);
  }
  confirmationPending = true;

  return new Promise((resolve) => {
    const previous = returnFocus || document.activeElement;
    dialog.querySelector('#confirm-title').textContent = title;
    dialog.querySelector('#confirm-body').innerHTML = body;
    const status = dialog.querySelector('#confirm-status');
    status.textContent = '';
    status.classList.remove('is-error');
    dialog.querySelector('#confirm-action').textContent = confirmLabel;
    const backupButton = dialog.querySelector('#confirm-backup');
    backupButton.hidden = !backup;
    backupButton.textContent = 'Back up first';
    dialog.returnValue = '';

    const onClose = () => {
      dialog.removeEventListener('close', onClose);
      const confirmed = dialog.returnValue === 'confirm';
      // WebKit restores focus to main after the close event. Capture the
      // result first, then restore focus before allowing another dialog.
      window.setTimeout(() => {
        if (previous?.isConnected && !previous.disabled && previous.getClientRects().length) previous.focus();
        else document.querySelector('#main')?.focus();
        confirmationPending = false;
        resolve(confirmed);
      }, 0);
    };

    dialog.addEventListener('close', onClose);
    try {
      dialog.showModal();
      dialog.querySelector('#confirm-cancel')?.focus();
    } catch {
      dialog.removeEventListener('close', onClose);
      confirmationPending = false;
      setDataStatus('Confirmation could not open. Saved data was not changed.', true);
      resolve(null);
    }
  });
}

async function importProgress(file) {
  if (file.size > MAX_IMPORT_BYTES) {
    setDataStatus('That file is larger than 1 MB. Choose a Kodingu backup JSON file.', true);
    return;
  }

  let payload;
  try {
    payload = JSON.parse(await file.text());
  } catch (error) {
    setDataStatus('That file is not valid JSON.', true);
    return;
  }

  if (payload?.format !== 'kodingu-progress') {
    setDataStatus('This file is not a Kodingu backup. Choose a JSON file exported from this page.', true);
    return;
  }

  let expectedRevision;
  try {
    expectedRevision = readProgressRevision();
  } catch (error) {
    setDataStatus(error.message, true);
    return;
  }
  const { progress, profile, recovery } = createProgressExport();
  if (hasLearningData(progress, profile, recovery)) {
    const confirmed = await confirmAction({
      title: 'Restore this backup?',
      body: `
        <p>This replaces the progress, quiz answers, project checklists, certificate name, history, and activity in this browser with the file you chose.</p>
        <p>Your lesson, challenge, and project code drafts are not in the backup and will stay as they are.</p>
        <p>Back up the current progress first if you want to keep it. Close other Kodingu tabs before restoring.</p>
        <p>If the file is not a Kodingu backup, nothing changes.</p>
      `,
      confirmLabel: 'Restore backup',
      backup: true,
      returnFocus: importButton
    });
    if (confirmed === null) return;
    if (!confirmed) {
      const warning = getProgressReadError();
      setDataStatus(warning ? `${warning} Restore cancelled.` : 'Restore cancelled.', Boolean(warning));
      return;
    }
  }

  try {
    const restored = await importProgressPayload(payload, { expectedRevision });
    renderAll();
    renderDataNote();
    if (restored.restoreWarning) {
      setDataStatus(restored.restoreWarning, true);
      toast('Progress restored with a warning.');
    } else {
      setDataStatus(`Restored ${restored.xp} XP and ${Object.keys(restored.completed).length} finished lessons.`);
      toast('Backup restored.');
    }
  } catch (error) {
    setDataStatus(error.message || 'That file could not be restored.', true);
    toast('Restore failed.');
  }
}

setPageTitle('Progress');
initChrome();
renderAll();
renderDataNote();

const exportButton = document.querySelector('#export-progress');
exportButton?.addEventListener('click', exportProgress);

const importButton = document.querySelector('#import-progress');
const importFile = document.querySelector('#import-file');
importButton?.addEventListener('click', () => importFile?.click());
importFile?.addEventListener('change', () => {
  const file = importFile.files?.[0];
  importFile.value = '';
  if (file) void importProgress(file);
});

document.querySelector('#export-drafts')?.addEventListener('click', exportDrafts);
document.querySelector('#export-recovery')?.addEventListener('click', () => {
  try {
    downloadJson(createRecoveryExport(), 'kodingu-recovery.json');
    setDataStatus('Recovery evidence downloaded. This file is not a restorable backup.');
  } catch (error) { setDataStatus(error.message || 'Recovery evidence could not be downloaded.', true); }
});
const draftFile = document.querySelector('#draft-file');
document.querySelector('#import-drafts')?.addEventListener('click', () => draftFile?.click());
draftFile?.addEventListener('change', () => {
  const file = draftFile.files?.[0];
  draftFile.value = '';
  if (file) void importDrafts(file);
});

const resetButton = document.querySelector('#reset-progress');
resetButton?.addEventListener('click', async () => {
  let expectedRevision;
  try {
    expectedRevision = readDeletionRevision();
  } catch {
    setDataStatus('Delete could not finish. Saved learning data could not be read.', true);
    return;
  }
  const confirmed = await confirmAction({
    title: 'Delete learning data?',
    body: `
      <p>This deletes the progress, XP, streak, quiz answers, project checklists, history, activity, and certificate name stored in this browser.</p>
      <p>It also deletes any saved lesson, challenge, and project code drafts and your last lesson visit.</p>
      <p>This cannot be undone. Back up progress first if you want a copy. A progress backup does not include code drafts. Cancel and use Back up drafts to save them first. Preferences and offline content remain. Close other Kodingu tabs first.</p>
    `,
    confirmLabel: 'Delete learning data',
    backup: true,
    returnFocus: resetButton
  });
  if (confirmed === null) return;
  if (!confirmed) {
    const warning = getProgressReadError();
    setDataStatus(warning ? `${warning} Delete cancelled.` : 'Delete cancelled.', Boolean(warning));
    return;
  }

  const cleared = resetProgress({ expectedRevision });
  renderAll();
  renderDataNote();
  if (cleared) {
    setDataStatus('');
    toast('Progress, drafts, and certificate name cleared.');
  } else {
    setDataStatus(getDeletionWarning() || 'Delete could not finish.', true);
  }
});

const backupFirst = document.querySelector('#confirm-backup');
backupFirst?.addEventListener('click', () => {
  if (exportProgress()) backupFirst.textContent = 'Backup downloaded';
});

function refreshFromStorage(event) {
  if (event?.key && !event.key.startsWith('kodingu.')) return;
  renderAll();
  renderDataNote();
}

window.addEventListener('storage', refreshFromStorage);
window.addEventListener('kodingu:progress', () => refreshFromStorage());
window.addEventListener('pageshow', () => refreshFromStorage());
