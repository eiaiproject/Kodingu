import { distractorHint, lessonReviews } from '../data/quiz-feedback.js';
import { getCourse, getAllLessons } from '../data/course-index.js';
import { renderDiagram } from '../core/diagram.js';
import {
  buildPreviewDocument,
  completeLesson,
  escapeHtml,
  formatRelativeDate,
  getProgress,
  icon,
  initChrome,
  LAST_LESSON_KEY,
  progressBar,
  recordActivity,
  recordQuiz,
  setPageTitle,
  setSocialMeta,
  toast,
  outlineToggleMarkup,
  wireOutlineToggle,
  wireSidebar
} from '../core/app.js';
import {
  mountWorkspace,
  wireCopyCode,
  wireToggle,
  workspaceMarkup
} from '../editor/workspace.js';
import { offlineReadingPaths, probeCachedPaths } from '../core/offline.js';

const STAGES = new Set(['learn', 'quiz', 'code', 'complete']);

function findLesson(course, lessonId) {
  for (const module of course?.modules || []) {
    const lesson = module.lessons.find((item) => item.id === lessonId);
    if (lesson) return { course, module, lesson };
  }
  return null;
}

function getNextLesson(course, lessonId) {
  const lessons = getAllLessons(course);
  const index = lessons.findIndex((lesson) => lesson.id === lessonId);
  return index >= 0 ? lessons[index + 1] || null : null;
}

function getPreviousLesson(course, lessonId) {
  const lessons = getAllLessons(course);
  const index = lessons.findIndex((lesson) => lesson.id === lessonId);
  return index > 0 ? lessons[index - 1] : null;
}

function cacheLessonData(url) {
  if (!navigator.serviceWorker) return;
  navigator.serviceWorker.ready
    .then((registration) => {
      registration.active?.postMessage({ type: 'cache-page', url: url.href });
    })
    .catch((error) => {
      console.warn('Kodingu: lesson data could not be cached.', error);
    });
}

const params = new URLSearchParams(window.location.search);
const courseSummary = getCourse(params.get('course'));
const lessonSummary = findLesson(courseSummary, params.get('lesson'));
let found = null;
let loadFailed = false;
if (lessonSummary) {
  try {
    const lessonDataUrl = new URL(
      `../data/lessons/${lessonSummary.lesson.id}.js`,
      import.meta.url
    );
    const data = await import(lessonDataUrl);
    found = { ...lessonSummary, lesson: data.lesson };
    cacheLessonData(lessonDataUrl);
    for (const path of data.lesson.previewAssets || []) cacheLessonData(new URL('/' + path, location.origin));
  } catch (error) {
    loadFailed = true;
    console.warn('Kodingu: lesson data could not be loaded.', error);
  }
}

function readDraft(lessonId) {
  try {
    return localStorage.getItem(`kodingu.draft.${lessonId}`);
  } catch (error) {
    return null;
  }
}

function rememberLesson(course, lesson) {
  try {
    localStorage.setItem(
      LAST_LESSON_KEY,
      JSON.stringify({ course: course.id, lesson: lesson.id, at: new Date().toISOString() })
    );
  } catch (error) {
    // The header still falls back to activity history when storage is unavailable.
  }
}

function markLoaded(selector) {
  document.querySelector(selector)?.removeAttribute('aria-busy');
}

function codeBlock(code, lang = 'html') {
  const label = lang === 'js' ? 'JavaScript' : lang.toUpperCase();
  return `
    <div class="code-block">
      <div class="code-head">
        <span class="code-lang">${escapeHtml(lang === 'js' ? 'javascript' : lang)}</span>
        <span class="copy-actions">
          <button class="copy-code" type="button" aria-label="Copy ${escapeHtml(label)} code">${icon('Copy', { size: 14 })} Copy</button>
          <span class="copy-status" role="status"></span>
        </span>
      </div>
      <pre><code>${escapeHtml(code)}</code></pre>
    </div>
  `;
}

function listItems(items) {
  return items.map((item) => `<li>${escapeHtml(item)}</li>`).join('');
}

function renderBlock(block) {
  if (block.type === 'p') return `<p>${escapeHtml(block.text)}</p>`;
  if (block.type === 'h3') return `<h3>${escapeHtml(block.text)}</h3>`;
  if (block.type === 'note') {
    return `<aside class="note" aria-label="Note"><span class="note-label">Note</span><p>${escapeHtml(block.text)}</p></aside>`;
  }
  if (block.type === 'list') {
    return `<ul>${listItems(block.items)}</ul>`;
  }
  if (block.type === 'code') return codeBlock(block.code, block.lang || 'html');
  if (block.type === 'diagram') return renderDiagram(block);
  return '';
}

function outlineModules(course, progress) {
  let position = 0;
  return (course.modules || [])
    .map((module, moduleIndex) => {
      const rows = module.lessons
        .map((lesson) => {
          position += 1;
          const complete = Boolean(progress.completed[lesson.id]);
          return `
            <li>
              <a href="lesson.html?course=${encodeURIComponent(course.id)}&amp;lesson=${encodeURIComponent(lesson.id)}"${lesson.id === found.lesson.id ? ' aria-current="page"' : ''}>
                <span class="sidebar-num">${String(position).padStart(2, '0')}</span>
                <span>${escapeHtml(lesson.title)}</span>
                ${complete ? `<span class="sidebar-check">${icon('CircleCheck', { size: 15, label: 'Complete' })}</span>` : ''}
              </a>
            </li>
          `;
        })
        .join('');
      const done = module.lessons.filter((lesson) => progress.completed[lesson.id]).length;
      return `
        <details class="outline-module"${module === found.module ? ' open' : ''}>
          <summary>
            <span class="outline-module-title">Module ${String(moduleIndex + 1).padStart(2, '0')} · ${escapeHtml(module.title)}</span>
            <span class="module-count">${done}/${module.lessons.length}</span>
          </summary>
          <ol class="sidebar-list">${rows}</ol>
        </details>
      `;
    })
    .join('');
}

function renderSidebar() {
  const mount = document.querySelector('#lesson-sidebar');
  if (!mount || !found) return;

  const { course } = found;
  const lessons = getAllLessons(course);
  const progress = getProgress();
  const completed = lessons.filter((item) => progress.completed[item.id]).length;
  const percent = lessons.length ? Math.round((completed / lessons.length) * 100) : 0;

  mount.innerHTML = `
    <p class="sidebar-course">${escapeHtml(course.title)}</p>
    <p class="sidebar-module">Course outline</p>
    <div class="sidebar-progress">
      <div class="sidebar-progress-label"><span>${completed} of ${lessons.length}</span><span>${percent}%</span></div>
      ${progressBar(percent, `${course.title} progress`)}
    </div>
    <button class="sidebar-toggle" id="sidebar-toggle" type="button" aria-expanded="false" aria-controls="sidebar-lessons">
      <span>Lesson index</span>
      <span class="sidebar-toggle-meta">${lessons.length} lessons ${icon('ChevronDown', { size: 16 })}</span>
    </button>
    <nav class="sidebar-lessons" id="sidebar-lessons" aria-label="Lessons" data-open="false">
      ${outlineModules(course, progress)}
    </nav>
  `;

  markLoaded('#lesson-sidebar');
  wireSidebar(mount);

  const active = mount.querySelector('a[aria-current="page"]');
  if (active && mount.scrollHeight > mount.clientHeight) {
    mount.scrollTop = Math.max(0, active.offsetTop - mount.clientHeight / 2);
  }
}

function lessonHeaderMarkup(course, module, lesson, index, total) {
  return `
    <header class="lesson-head">
      <nav class="breadcrumb" aria-label="Breadcrumb">
        <a href="catalog.html">Learn</a>
        <span class="sep" aria-hidden="true">/</span>
        <a href="/course-${encodeURIComponent(course.id)}">${escapeHtml(course.title)}</a>
        <span class="sep" aria-hidden="true">/</span>
        <span>Lesson ${String(index + 1).padStart(2, '0')}</span>
      </nav>
      <div class="lesson-head-row">
        <div>
          <p class="lesson-course-line">${escapeHtml(course.title)} · ${escapeHtml(module.title)}</p>
          <h1 id="lesson-title">${escapeHtml(lesson.title)}</h1>
        </div>
        <a class="button button-secondary lesson-exit" href="/course-${encodeURIComponent(course.id)}">Course overview</a>
      </div>
      <div class="lesson-meta-row">
        <span>${icon('Clock', { size: 16 })} ${lesson.minutes} min</span>
        <span>${icon('Gauge', { size: 16 })} ${lesson.xp} XP</span>
        <span>${icon('Layers', { size: 16 })} Lesson ${index + 1} of ${total}</span>
      </div>
    </header>
  `;
}

function stageBarMarkup() {
  return `
    <div class="stage-bar">
      ${outlineToggleMarkup('lesson-sidebar')}
      <div class="stage-tabs" role="tablist" aria-label="Lesson stages">
        <button class="stage-tab" id="tab-learn" type="button" role="tab" data-stage="learn" aria-controls="panel-learn" aria-selected="true" tabindex="0">Learn</button>
        <button class="stage-tab" id="tab-quiz" type="button" role="tab" data-stage="quiz" aria-controls="panel-quiz" aria-selected="false" tabindex="-1">
          Quiz <span class="stage-mark" data-stage-mark="quiz" aria-hidden="true"></span>
        </button>
        <button class="stage-tab" id="tab-code" type="button" role="tab" data-stage="code" aria-controls="panel-code" aria-selected="false" tabindex="-1">Code</button>
        <button class="stage-tab" id="tab-complete" type="button" role="tab" data-stage="complete" aria-controls="panel-complete" aria-selected="false" tabindex="-1">
          Complete <span class="stage-mark" data-stage-mark="complete" aria-hidden="true"></span>
        </button>
      </div>
    </div>
  `;
}

function quizMarkup(lesson, quizDone) {
  const options = lesson.quiz.options
    .map(
      (option, optionIndex) => `
        <label class="quiz-option${quizDone && optionIndex === lesson.quiz.answer ? ' is-correct' : ''}">
          <input type="radio" name="quiz" value="${optionIndex}"${quizDone && optionIndex === lesson.quiz.answer ? ' checked' : ''}${quizDone ? ' disabled' : ''}>
          <span>${escapeHtml(option)}</span>
        </label>
      `
    )
    .join('');
  const feedback = quizDone
    ? `<output class="feedback is-pass" role="status" tabindex="-1">${icon('CircleCheck', { size: 16 })}<span>Correct. ${escapeHtml(lesson.quiz.explanation)}</span></output>`
    : `<output class="feedback" id="quiz-feedback" role="status" tabindex="-1" hidden></output>`;
  return { options, feedback };
}

function recallMarkup(lesson) {
  const review = lessonReviews[lesson.id];
  if (!review) return '';
  return `
    <details class="module-review lesson-review">
      <summary>Recall and apply (optional)</summary>
      <p class="module-review-prompt">Try to explain this without looking back at the reading. Return tomorrow or later in the week and try again.</p>
      <p class="module-review-prompt" data-recall-prompt>${escapeHtml(review.prompt)}</p>
      <details class="module-review-answer">
        <summary>Compare with an explanation</summary>
        <p data-recall-answer>${escapeHtml(review.answer)}</p>
        <p>Compare the reasoning, not just the words. If a step was unclear, revisit the reading and try the question again later.</p>
      </details>
      <p class="module-review-prompt">This is private practice. It does not award XP or change your quiz, checks or completion.</p>
    </details>
  `;
}

function learnPanelMarkup(lesson) {
  return `
    <section class="stage-panel" id="panel-learn" role="tabpanel" aria-labelledby="tab-learn" data-stage-panel="learn">
      <div class="goal">
        <span class="goal-label">Goal</span>
        <p>${escapeHtml(lesson.objective)}</p>
      </div>
      <div class="theory">
        ${lesson.theory.map(renderBlock).join('')}
      </div>
      ${recallMarkup(lesson)}
      <div class="stage-next">
        <button class="button button-primary" type="button" data-go-stage="code">Write the code ${icon('ArrowRight', { size: 16 })}</button>
        <button class="button button-secondary" type="button" data-go-stage="quiz">Check your reading</button>
        <span class="stage-next-note">You can move between the reading, quiz, and code at any time.</span>
      </div>
    </section>
  `;
}

function quizPanelMarkup(lesson, quiz, quizDone) {
  return `
    <section class="stage-panel" id="panel-quiz" role="tabpanel" aria-labelledby="tab-quiz" data-stage-panel="quiz" hidden>
      <p class="section-label">Quiz</p>
      <h2 class="stage-heading" id="quiz-heading" data-stage-heading tabindex="-1">Check your reading</h2>
      <fieldset class="quiz-options">
        <legend class="quiz-question">${escapeHtml(lesson.quiz.question)}</legend>
        ${quiz.options}
      </fieldset>
      ${quizDone ? '' : `<div class="quiz-actions"><button class="button button-secondary button-small" id="quiz-check" type="button" disabled>Check answer</button></div>`}
      ${quiz.feedback}
    </section>
  `;
}

function languageMetaFor(language) {
  return {
    html: { file: 'index.html', label: 'Your HTML', heading: 'Write the page', frame: 'HTML' },
    css: { file: 'styles.css', label: 'Your CSS', heading: 'Write the styles', frame: 'CSS' },
    js: { file: 'script.js', label: 'Your JavaScript', heading: 'Write the script', frame: 'JavaScript' }
  }[language] || { file: 'index.html', label: 'Your HTML', heading: 'Write the page', frame: 'HTML' };
}

function workspaceSectionMarkup(lesson, languageMeta, draft, language) {
  let previewNote = 'Run after an edit to refresh the page.';
  if (language === 'js') previewNote = 'Snapshot after your script runs. Run again to refresh.';
  else if (lesson.previewDownloads) previewNote = 'Downloads stay inside the preview. Run again after an edit.';
  return `
    <section class="stage-panel" id="panel-code" role="tabpanel" aria-labelledby="tab-code" data-stage-panel="code" hidden>
      <div class="stage-task">
        <div>
          <p class="section-label">Your task</p>
          <p class="challenge-prompt">${escapeHtml(lesson.challenge.prompt)}</p>
        </div>
        <details class="task-details">
          <summary>Requirements · ${lesson.challenge.requirements.length}</summary>
          <ul class="requirements">
            ${lesson.challenge.requirements.map((item) => `<li>${escapeHtml(item)}</li>`).join('')}
          </ul>
          <p class="task-note">Requirements describe the task. Checks test the code, and one requirement can need more than one check.</p>
        </details>
      </div>

      ${workspaceMarkup({
        file: languageMeta.file,
        editorLabel: languageMeta.label,
        value: draft,
        tests: lesson.challenge.tests,
        task: { prompt: lesson.challenge.prompt, requirements: lesson.challenge.requirements },
        frameTitle: `Preview of your ${languageMeta.frame}`,
        frameSandbox: lesson.previewDownloads ? 'allow-downloads' : '',
        previewNote,
        actionNote: 'Ctrl+Enter runs. Ctrl+Shift+Enter checks.'
      })}

      <div class="stage-finish-row">
        <button class="button button-secondary" type="button" data-go-stage="complete">Review and finish</button>
        <span>Finish opens when the quiz is correct and every check passes.</span>
      </div>

      <div class="stage-tools">
        <div class="quiz-actions">
          <button class="button button-secondary button-small" id="hint-toggle" type="button" aria-expanded="false" aria-controls="hint">Get a hint</button>
          <button class="button button-quiet button-small" id="solution-toggle" type="button" aria-expanded="false" aria-controls="solution">Show solution</button>
        </div>
        <div class="hint" id="hint" hidden>${escapeHtml(lesson.challenge.hint)}</div>
        <div class="solution" id="solution" hidden>
          <p class="solution-note">One way to do it. Your page may differ and still pass. Try the hint and your own code first; if you use this example, explain why each part works and then rebuild it without looking.</p>
          ${codeBlock(lesson.challenge.solution, language)}
        </div>
      </div>
    </section>
  `;
}

function completedPanelMarkup() {
  const { course, lesson } = found;
  const lessons = getAllLessons(course);
  const progress = getProgress();
  const entry = progress.completed[lesson.id];
  const next = getNextLesson(course, lesson.id);
  const allDone = lessons.every((item) => progress.completed[item.id]);
  const courseHref = `/course-${encodeURIComponent(course.id)}`;
  let nextHref = courseHref;
  let nextLabel = `Back to ${escapeHtml(course.title)}`;
  if (allDone) {
    nextLabel = 'Review the course';
  } else if (next) {
    nextHref = `lesson.html?course=${encodeURIComponent(course.id)}&amp;lesson=${encodeURIComponent(next.id)}`;
    nextLabel = `Next lesson: ${escapeHtml(next.title)}`;
  }

  return `
    <section class="finish-panel is-complete" id="finish-panel" aria-labelledby="finish-heading">
      <h2 class="finish-title" id="finish-heading" data-stage-heading tabindex="-1">${icon('CircleCheck', { size: 20 })} ${allDone ? 'Course complete' : 'Lesson complete'}</h2>
      <p class="muted">Finished ${escapeHtml(formatRelativeDate(entry?.at))}. You earned ${entry?.xp ?? lesson.xp} XP.</p>
      <p>${escapeHtml(lesson.objective)}</p>
      <p class="muted">Completion is recorded on this device. Editing or checking the draft again does not remove it. It records this exercise, not independent mastery.</p>
      <p>Return to Learn another day and try Recall and apply without looking at the answer.</p>
      <div class="finish-actions">
        <a class="button button-primary" href="${nextHref}">${nextLabel}</a>
        ${allDone ? `<a class="button button-secondary" href="certificate.html?course=${encodeURIComponent(course.id)}">Open certificate</a>` : ''}
        <button class="button button-secondary" type="button" data-go-stage="learn">Review lesson</button>
      </div>
    </section>
  `;
}

function unfinishedPanelMarkup(lesson) {
  return `
    <section class="finish-panel" id="finish-panel" aria-labelledby="finish-heading">
      <p class="section-label">Finish</p>
      <h2 class="finish-title" id="finish-heading" data-stage-heading tabindex="-1">Finish this lesson</h2>
      <p class="muted">A lesson is complete when the quiz is right and every check passes against your current code.</p>
      <div class="finish-status">
        <span id="finish-quiz"><span class="check-pending"></span> Quiz not answered</span>
        <span id="finish-checks"><span class="check-pending"></span> Checks not run</span>
      </div>
      <div class="finish-actions">
        <button class="button button-primary" id="finish-lesson" type="button" aria-describedby="finish-hint" disabled>Finish lesson · +${lesson.xp} XP</button>
        <span class="finish-hint" id="finish-hint">Answer the quiz and pass every check to finish.</span>
      </div>
      <div class="finish-links">
        <button class="button button-quiet button-small" type="button" data-go-stage="quiz">Open the quiz</button>
        <button class="button button-quiet button-small" type="button" data-go-stage="code">Open the code</button>
      </div>
    </section>
  `;
}

function lessonNavMarkup(course, previous, next) {
  const previousLink = previous
    ? `<a href="lesson.html?course=${encodeURIComponent(course.id)}&amp;lesson=${encodeURIComponent(previous.id)}"><span class="lesson-nav-label">Previous</span><span>${escapeHtml(previous.title)}</span></a>`
    : '<span></span>';
  const nextLink = next
    ? `<a class="lesson-nav-next" href="lesson.html?course=${encodeURIComponent(course.id)}&amp;lesson=${encodeURIComponent(next.id)}"><span class="lesson-nav-label">Next</span><span>${escapeHtml(next.title)}</span></a>`
    : `<a class="lesson-nav-next" href="/course-${encodeURIComponent(course.id)}"><span class="lesson-nav-label">Course</span><span>Back to ${escapeHtml(course.title)}</span></a>`;
  return `
    <nav class="lesson-nav" aria-label="Lesson navigation">
      ${previousLink}
      ${nextLink}
    </nav>
  `;
}

function completePanelMarkup(course, lesson, previous, next) {
  const progress = getProgress();
  const complete = Boolean(progress.completed[lesson.id]);
  return `
    <section class="stage-panel" id="panel-complete" role="tabpanel" aria-labelledby="tab-complete" data-stage-panel="complete" hidden>
      ${complete ? completedPanelMarkup() : unfinishedPanelMarkup(lesson)}
      ${lessonNavMarkup(course, previous, next)}
    </section>
  `;
}

function defaultStage() {
  const hash = window.location.hash.replace('#', '');
  if (STAGES.has(hash)) return hash;
  const progress = getProgress();
  return progress.completed[found.lesson.id] ? 'complete' : 'learn';
}

function setupStages(onChange) {
  const tabs = [...document.querySelectorAll('.stage-tab')];
  const panels = [...document.querySelectorAll('[data-stage-panel]')];
  let current = defaultStage();

  const apply = (stage, { focus = false, push = false } = {}) => {
    current = STAGES.has(stage) ? stage : 'learn';
    tabs.forEach((tab) => {
      const active = tab.dataset.stage === current;
      tab.setAttribute('aria-selected', String(active));
      tab.tabIndex = active ? 0 : -1;
      tab.classList.toggle('is-active', active);
    });
    const previousFocus = document.activeElement;
    const focusedPanel = previousFocus?.closest('[data-stage-panel]');
    panels.forEach((panel) => {
      panel.hidden = panel.dataset.stagePanel !== current;
    });
    if (!focus && focusedPanel?.hidden) {
      tabs.find((tab) => tab.dataset.stage === current)?.focus({ preventScroll: true });
    }
    if (push) {
      history.pushState({ stage: current }, '', `#${current}`);
    }
    if (focus) {
      const panel = document.querySelector(`[data-stage-panel="${current}"]`);
      const heading = panel?.querySelector('[data-stage-heading]') || panel;
      if (heading) {
        heading.setAttribute('tabindex', '-1');
        heading.focus({ preventScroll: true });
      }
      const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
      panel?.scrollIntoView({ block: 'start', behavior: reduceMotion ? 'auto' : 'smooth' });
    }
    onChange?.(current);
  };

  const show = (stage, options) => apply(stage, { focus: true, push: true, ...options });

  document.querySelector('.stage-tabs')?.addEventListener('click', (event) => {
    const tab = event.target.closest('.stage-tab');
    if (tab) {
      tab.focus({ preventScroll: true });
      show(tab.dataset.stage, { focus: false });
    }
  });

  document.querySelector('.stage-tabs')?.addEventListener('keydown', (event) => {
    const tabsList = [...document.querySelectorAll('.stage-tab')];
    const index = tabsList.indexOf(document.activeElement);
    if (index < 0) return;
    let next;
    if (event.key === 'ArrowRight') next = (index + 1) % tabsList.length;
    else if (event.key === 'ArrowLeft') next = (index - 1 + tabsList.length) % tabsList.length;
    else if (event.key === 'Home') next = 0;
    else if (event.key === 'End') next = tabsList.length - 1;
    else return;
    event.preventDefault();
    tabsList[next].focus();
    apply(tabsList[next].dataset.stage, { push: true });
  });

  document.addEventListener('click', (event) => {
    const trigger = event.target.closest('[data-go-stage]');
    if (!trigger) return;
    event.preventDefault();
    show(trigger.dataset.goStage);
  });

  const fromHash = () => apply(defaultStage(), { focus: false, push: false });
  window.addEventListener('popstate', fromHash);
  window.addEventListener('hashchange', fromHash);

  apply(current);
  return { apply, show, get: () => current };
}

function wireQuiz(lesson, updateFinishState) {
  const quizCheck = document.querySelector('#quiz-check');
  const feedback = document.querySelector('#quiz-feedback');

  document.querySelectorAll('input[name="quiz"]').forEach((input) => {
    input.addEventListener('change', () => {
      document.querySelectorAll('.quiz-option').forEach((label) => {
        label.classList.remove('is-wrong');
      });
      if (feedback) {
        feedback.hidden = true;
        feedback.className = 'feedback';
      }
      if (quizCheck) quizCheck.disabled = false;
    });
  });

  quizCheck?.addEventListener('click', () => {
    const selected = document.querySelector('input[name="quiz"]:checked');
    if (!selected) {
      toast('Choose an answer first.');
      document.querySelector('input[name="quiz"]')?.focus();
      return;
    }
    const value = Number(selected.value);
    document.querySelectorAll('.quiz-option').forEach((label) => {
      label.classList.remove('is-wrong', 'is-correct');
    });

    if (value === lesson.quiz.answer) {
      selected.closest('.quiz-option')?.classList.add('is-correct');
      document.querySelectorAll('input[name="quiz"]').forEach((input) => {
        input.disabled = true;
      });
      if (feedback) {
        feedback.className = 'feedback is-pass';
        feedback.hidden = false;
        feedback.innerHTML = `${icon('CircleCheck', { size: 16 })}<span>Correct. ${escapeHtml(lesson.quiz.explanation)}</span>`;
        feedback.focus();
      }
      quizCheck.remove();
      recordQuiz(lesson.id, true);
      updateFinishState();
    } else {
      selected.closest('.quiz-option')?.classList.add('is-wrong');
      if (feedback) {
        feedback.className = 'feedback is-fail';
        feedback.hidden = false;
        feedback.innerHTML = `${icon('CircleX', { size: 16 })}<span>That choice is incorrect. Try again. ${escapeHtml(distractorHint(lesson.id, value, lesson.quiz.answer))}</span>`;
        feedback.focus();
      }
    }
  });
}

function finishHint(quizCorrect, testsPassed) {
  if (quizCorrect && testsPassed) return 'Ready when you are.';
  if (!quizCorrect && !testsPassed) return 'Answer the quiz and pass every check to finish.';
  return quizCorrect ? 'Pass every check to finish.' : 'Answer the quiz to finish.';
}

function updateFinishRequirements(finishButton, quizCorrect, testsPassed) {
  const quiz = document.querySelector('#finish-quiz');
  const checks = document.querySelector('#finish-checks');
  const hint = document.querySelector('#finish-hint');
  const completeIcon = icon('CircleCheck', { size: 15 });
  const pendingIcon = '<span class="check-pending"></span>';
  if (quiz) {
    quiz.classList.toggle('is-done', quizCorrect);
    quiz.innerHTML = `${quizCorrect ? completeIcon : pendingIcon} ${quizCorrect ? 'Quiz answered' : 'Quiz not answered'}`;
  }
  if (checks) {
    const summary = document.querySelector('#checks-summary')?.textContent.trim() || 'Not run';
    checks.classList.toggle('is-done', testsPassed);
    checks.innerHTML = `${testsPassed ? completeIcon : pendingIcon} Checks: ${escapeHtml(summary)}`;
  }
  const ready = quizCorrect && testsPassed;
  if (finishButton) {
    if (!ready && document.activeElement === finishButton) {
      const heading = document.querySelector('#finish-heading');
      heading?.setAttribute('tabindex', '-1');
      heading?.focus({ preventScroll: true });
    }
    finishButton.disabled = !ready;
  }
  const message = finishHint(quizCorrect, testsPassed);
  if (hint && hint.textContent !== message) hint.textContent = message;
}

function updateFinishTabs(lessonId, quizCorrect, testsPassed) {
  const quizMark = document.querySelector('[data-stage-mark="quiz"]');
  const quizTab = document.querySelector('#tab-quiz');
  const completeMark = document.querySelector('[data-stage-mark="complete"]');
  const completeTab = document.querySelector('#tab-complete');
  const check = icon('CircleCheck', { size: 14 });
  if (quizMark) quizMark.innerHTML = quizCorrect ? check : '';
  quizTab?.classList.toggle('is-done', quizCorrect);
  quizTab?.setAttribute('aria-label', quizCorrect ? 'Quiz, answered' : 'Quiz');

  const ready = quizCorrect && testsPassed;
  const finished = Boolean(getProgress().completed[lessonId]);
  if (completeMark) completeMark.innerHTML = ready || finished ? check : '';
  completeTab?.classList.toggle('is-done', ready || finished);
  let label = ready ? 'Complete, ready to finish' : 'Complete, not available yet';
  if (finished) label = 'Complete, finished';
  completeTab?.setAttribute('aria-label', label);
}

function wireLesson(lesson, savedDraft) {
  const language = lesson.language || found.course.language || 'html';
  const finishButton = document.querySelector('#finish-lesson');
  let workspace;
  let stages;

  const quizEarned = () => getProgress().quizzes[lesson.id]?.correct === true;
  const updateFinishState = () => {
    const quizCorrect = quizEarned();
    const testsPassed = workspace?.canFinish() === true;
    updateFinishRequirements(finishButton, quizCorrect, testsPassed);
    updateFinishTabs(lesson.id, quizCorrect, testsPassed);
  };

  workspace = mountWorkspace({
    editor: document.querySelector('#editor-code'),
    frame: document.querySelector('#editor-frame'),
    errorMount: document.querySelector('#script-error'),
    runButton: document.querySelector('#run-code'),
    checkButton: document.querySelector('#check-code'),
    resetButton: document.querySelector('#reset-code'),
    language,
    preview: lesson.preview,
    tests: lesson.challenge.tests,
    build: lesson.previewAssets ? async (raw, signal) => {
      const { embedLessonMedia } = await import('../editor/lesson-media.js');
      return embedLessonMedia(await buildPreviewDocument(raw, { signal }), lesson, signal);
    } : undefined,
    starter: lesson.challenge.starter,
    draftKey: `kodingu.draft.${lesson.id}`,
    beforeCheck: () => recordActivity('check', lesson.id),
    onCheck: updateFinishState,
    onEdit: updateFinishState,
    onReset: updateFinishState
  });

  // Restored JavaScript is never executed until the learner asks for it.
  if (!(language === 'js' && savedDraft !== null)) {
    void workspace.runPreview();
  }
  updateFinishState();
  wireQuiz(lesson, updateFinishState);

  wireToggle('#hint-toggle', '#hint', 'Get a hint', 'Hide hint');
  wireToggle('#solution-toggle', '#solution', 'Show solution', 'Hide solution');
  wireOutlineToggle();

  stages = setupStages((stage) => {
    if (stage === 'code') workspace?.showSplit();
    updateFinishState();
  });

  finishButton?.addEventListener('click', () => {
    if (!quizEarned() || !workspace.canFinish()) {
      updateFinishState();
      return;
    }
    workspace.saveDraft();
    const result = completeLesson(lesson);
    if (!result.completed) {
      toast('This lesson is already complete.');
      return;
    }
    toast(`Lesson complete. +${lesson.xp} XP.`);
    renderSidebar();
    found.lesson = lesson;
    const panel = document.querySelector('#finish-panel');
    if (panel) panel.outerHTML = completedPanelMarkup();
    stages?.apply('complete');
    updateFinishState();
    const heading = document.querySelector('#finish-heading');
    heading?.setAttribute('tabindex', '-1');
    heading?.focus();
  });

  wireCopyCode(document.querySelector('#lesson-main'));
}

function renderMain() {
  const { course, module, lesson } = found;
  const lessons = getAllLessons(course);
  const progress = getProgress();
  const index = lessons.findIndex((item) => item.id === lesson.id);
  const previous = getPreviousLesson(course, lesson.id);
  const next = getNextLesson(course, lesson.id);
  const quizDone = progress.quizzes[lesson.id]?.correct === true;
  const savedDraft = readDraft(lesson.id);
  const draft = savedDraft ?? lesson.challenge.starter;
  const language = lesson.language || course.language || 'html';
  const languageMeta = languageMetaFor(language);
  const main = document.querySelector('#lesson-main');
  if (!main) return;

  const quiz = quizMarkup(lesson, quizDone);
  main.innerHTML = `
    ${lessonHeaderMarkup(course, module, lesson, index, lessons.length)}
    ${stageBarMarkup()}
    <div class="stage-panels">
      ${learnPanelMarkup(lesson)}
      ${quizPanelMarkup(lesson, quiz, quizDone)}
      ${workspaceSectionMarkup(lesson, languageMeta, draft, language)}
      ${completePanelMarkup(course, lesson, previous, next)}
    </div>
  `;

  markLoaded('#lesson-main');
  wireLesson(lesson, savedDraft);
}

async function hydrateCacheStatus() {
  const mount = document.querySelector('#lesson-cache-status');
  if (!mount || !lessonSummary) return;
  const readingPaths = offlineReadingPaths(lessonSummary.lesson.id);
  const dataPath = `/assets/js/data/lessons/${lessonSummary.lesson.id}.js`;
  const result = await probeCachedPaths([...readingPaths, dataPath]);
  if (!result.supported) {
    mount.textContent = 'Kodingu could not check what is saved. Reconnect and try again.';
    return;
  }
  mount.replaceChildren();
  const readingPath = readingPaths.find((path) => result.cached.includes(path));
  if (readingPath) {
    mount.append('The reading page is saved on this device. ');
    const link = document.createElement('a');
    link.href = readingPath;
    link.textContent = 'Open the saved reading';
    mount.append(link, '. The interactive checks need the lesson data.');
  } else if (result.cached.includes(dataPath)) {
    mount.textContent = 'The lesson data is saved on this device, but it did not load. Try again.';
  } else {
    mount.textContent = 'This lesson is not saved on this device. Reconnect and try again.';
  }
}

function renderLoadFailure() {
  setPageTitle('Lesson could not load');
  const sidebar = document.querySelector('#lesson-sidebar');
  const main = document.querySelector('#lesson-main');
  if (sidebar) sidebar.replaceChildren();
  markLoaded('#lesson-sidebar');
  markLoaded('#lesson-main');
  if (!main) return;
  const courseHref = `/course-${encodeURIComponent(courseSummary?.id || 'html')}`;
  main.innerHTML = `
    <div class="page-head">
      <nav class="breadcrumb" aria-label="Breadcrumb">
        <a href="catalog.html">Learn</a>
        <span class="sep" aria-hidden="true">/</span>
        <span>Unavailable</span>
      </nav>
      <h1>Lesson could not load</h1>
      <p class="lede">The lesson data did not load. Try again or open the course overview.</p>
      <div class="hero-actions">
        <button class="button button-primary" id="retry-lesson" type="button">Try again</button>
        <a class="button button-secondary" href="${courseHref}">Back to the course</a>
      </div>
      <p class="muted lesson-cache-status" id="lesson-cache-status">Checking what is saved on this device…</p>
    </div>
  `;
  document.querySelector('#retry-lesson')?.addEventListener('click', () => window.location.reload());
  void hydrateCacheStatus();
}

function renderNotFound() {
  setPageTitle('Lesson not found');
  const sidebar = document.querySelector('#lesson-sidebar');
  const main = document.querySelector('#lesson-main');
  if (sidebar) sidebar.replaceChildren();
  markLoaded('#lesson-sidebar');
  markLoaded('#lesson-main');
  if (!main) return;
  main.innerHTML = `
    <div class="page-head">
      <nav class="breadcrumb" aria-label="Breadcrumb">
        <a href="catalog.html">Learn</a>
        <span class="sep" aria-hidden="true">/</span>
        <span>Not found</span>
      </nav>
      <h1>Lesson not found</h1>
      <p class="lede">This lesson address does not match a lesson in the catalog.</p>
      <div class="hero-actions">
        <a class="button button-primary" href="catalog.html">Open the catalog</a>
        <a class="button button-secondary" href="/course-html">Open HTML</a>
      </div>
    </div>
  `;
}

initChrome();
if (found) {
  setPageTitle(found.lesson.title);
  setSocialMeta({
    title: found.lesson.title,
    description: found.lesson.objective,
    path: `/lessons/${encodeURIComponent(found.lesson.id)}`
  });
  recordActivity('visit', found.lesson.id);
  rememberLesson(found.course, found.lesson);
  renderSidebar();
  renderMain();
} else if (lessonSummary && loadFailed) {
  renderLoadFailure();
} else {
  renderNotFound();
}
