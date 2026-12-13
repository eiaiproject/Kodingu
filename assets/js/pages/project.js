import { getProject, projects } from '../data/data-projects.js';
import {
  buildProjectPreview,
  completeProject,
  escapeHtml,
  formatRelativeDate,
  getProgress,
  getProjectChecks,
  invalidateProjectReview,
  icon,
  initChrome,
  progressBar,
  renderMissingPage,
  setPageTitle,
  setSocialMeta,
  toggleProjectRequirement,
  toast,
  outlineToggleMarkup,
  wireOutlineToggle,
  wireSidebar
} from '../core/app.js';
import { mountWorkspace, workspaceMarkup } from '../editor/workspace.js';

const project = getProject(new URLSearchParams(window.location.search).get('project'));
const main = document.querySelector('#project-main');
const sidebar = document.querySelector('#project-sidebar');

function readDraft() {
  if (!project) return null;
  try {
    return localStorage.getItem(`kodingu.projectDraft.${project.id}`);
  } catch (error) {
    return null;
  }
}

function nextProject() {
  const index = projects.findIndex((item) => item.id === project.id);
  return index >= 0 ? projects[index + 1] || null : null;
}

function renderSidebar() {
  if (!sidebar || !project) return;
  const progress = getProgress();
  const completed = projects.filter((item) => progress.completedProjects[item.id]).length;

  sidebar.innerHTML = `
    <p class="sidebar-course">Projects</p>
    <p class="sidebar-module">Build something whole</p>
    <div class="sidebar-progress">
      <div class="sidebar-progress-label"><span>${completed} of ${projects.length}</span><span>${Math.round((completed / projects.length) * 100)}%</span></div>
      ${progressBar(Math.round((completed / projects.length) * 100), 'Projects complete')}
    </div>
    <button class="sidebar-toggle" id="sidebar-toggle" type="button" aria-expanded="false" aria-controls="sidebar-lessons">
      <span>Project index</span>
      <span class="sidebar-toggle-meta">${projects.length} projects ${icon('ChevronDown', { size: 16 })}</span>
    </button>
    <nav class="sidebar-lessons" id="sidebar-lessons" aria-label="Projects" data-open="false">
      <ul class="sidebar-list">
        ${projects
          .map(
            (item, index) => `
              <li>
                <a href="project.html?project=${encodeURIComponent(item.id)}"${item.id === project.id ? ' aria-current="page"' : ''}>
                  <span class="sidebar-num">${String(index + 1).padStart(2, '0')}</span>
                  <span>${escapeHtml(item.title)}</span>
                  ${progress.completedProjects[item.id] ? `<span class="sidebar-check">${icon('CircleCheck', { size: 15, label: 'Complete' })}</span>` : ''}
                </a>
              </li>
            `
          )
          .join('')}
      </ul>
    </nav>
  `;

  wireSidebar(sidebar);
}

function renderNotFound() {
  renderMissingPage({
    mount: main,
    sidebar,
    title: 'Project not found',
    message: 'This project address does not match a project in the library.',
    actionHref: 'projects.html',
    actionLabel: 'Open the project library',
    parentHref: 'projects.html',
    parentLabel: 'Projects'
  });
}

function completedPanelMarkup(progress) {
  const entry = progress.completedProjects[project.id];
  const next = nextProject();
  return `
    <section class="finish-panel is-complete" id="finish-panel" aria-labelledby="finish-heading">
      <h2 class="finish-title" id="finish-heading">${icon('CircleCheck', { size: 20 })} Project complete</h2>
      <p class="muted">Finished ${escapeHtml(formatRelativeDate(entry?.at))}. You earned ${project.xp} XP. This is a historical achievement; your current draft may have changed. Download and test the current file before sharing it.</p>
      <p><a href="/guides/your-own-website">From Kodingu to your own website</a></p>
      <div class="finish-actions">
        ${next ? `<a class="button button-primary" href="project.html?project=${encodeURIComponent(next.id)}">Next project: ${escapeHtml(next.title)}</a>` : '<a class="button button-primary" href="projects.html">All projects</a>'}
        <a class="button button-secondary" href="projects.html">Project library</a>
        <a class="button button-secondary" href="progress.html">See progress</a>
      </div>
    </section>
  `;
}

function unfinishedPanelMarkup(checks) {
  const ready = checks.size === project.requirements.length;
  const hint = ready ? 'Ready when you are.' : 'Check every requirement before finishing.';
  return `
      <section class="finish-panel" id="finish-panel" aria-labelledby="finish-heading">
        <h2 class="finish-title" id="finish-heading">Finish this project</h2>
        <div class="finish-status">
          <span id="finish-checks" role="status" aria-atomic="true">${checks.size} of ${project.requirements.length} checked</span>
          <span>Manual self-check</span>
        </div>
        <div class="finish-actions">
          <button class="button button-primary" id="finish-project" type="button" aria-describedby="finish-hint"${ready ? '' : ' disabled'}>
            Finish project · +${project.xp} XP
          </button>
          <span class="finish-hint" id="finish-hint">${hint}</span>
        </div>
      </section>
    `;
}

function projectHeaderMarkup(project, completed) {
  return `
    <header class="lesson-head">
      <nav class="breadcrumb" aria-label="Breadcrumb">
        <a href="catalog.html">Learn</a>
        <span class="sep" aria-hidden="true">/</span>
        <a href="projects.html">Projects</a>
        <span class="sep" aria-hidden="true">/</span>
        <span>${escapeHtml(project.title)}</span>
      </nav>
      <div class="lesson-head-row">
        <h1>${escapeHtml(project.title)}</h1>
        ${outlineToggleMarkup('project-sidebar')}
      </div>
      <div class="lesson-meta-row">
        <span>${icon('Layers', { size: 16 })} ${escapeHtml(project.language)}</span>
        <span>${icon('Clock', { size: 16 })} ${project.minutes} min</span>
        <span>${icon('Gauge', { size: 16 })} ${project.xp} XP</span>
        <span>${icon('CircleCheck', { size: 16 })} ${project.requirements.length} self-checks</span>
        ${completed ? `<span>${icon('CircleCheck', { size: 16 })} Complete</span>` : ''}
      </div>
      <div class="goal">
        <span class="goal-label">Project</span>
        <p>${escapeHtml(project.summary)}</p>
      </div>
    </header>
  `;
}

function projectBriefMarkup(project, related) {
  return `
    <section class="theory" aria-labelledby="brief-heading">
      <h2 id="brief-heading">What you will build</h2>
      <p>${escapeHtml(project.description)}</p>

      <h3>What you will practice</h3>
      <ul>
        ${project.outcomes.map((outcome) => `<li>${escapeHtml(outcome)}</li>`).join('')}
      </ul>

      <h3>Build steps</h3>
      <ol class="project-steps">
        ${project.steps
          .map(
            (step) => `
              <li>
                <span class="project-step-title">${escapeHtml(step.title)}</span>
                <span>${escapeHtml(step.body)}</span>
              </li>
            `
          )
          .join('')}
      </ol>

      <p class="project-related">Recommended preparation (optional): ${related}</p>
      <details><summary>Progressive hints</summary>${project.hints.map((hint, index) => `<details><summary>Hint ${index + 1}</summary><p>${escapeHtml(hint)}</p></details>`).join('')}</details>
      <details><summary>Reference implementation (optional)</summary><p>${escapeHtml(project.solutionRationale)}</p><p>Read this after attempting your own build. This example never replaces your draft.</p><div class="code-block"><pre><code>${escapeHtml(project.referenceSolution)}</code></pre></div></details>
      <details><summary>Independent practice and portfolio</summary><p>${escapeHtml(project.transfer)}</p><p>Build the variation in a separate local copy without the reference implementation. Explain your decisions, test a normal case and a boundary case, and record what remains to improve. The project self-check is for the original task, not an independent grade of the variation. Publication is optional.</p><p><a href="/guides/your-own-website">Separate your HTML, CSS and JavaScript</a></p></details>
    </section>
  `;
}

function projectWorkspaceMarkup(project, draft) {
  return `
    <section class="exercise" aria-labelledby="workspace-heading">
      <div class="exercise-head">
        <h2 id="workspace-heading">Workspace</h2>
        <span class="exercise-kicker">Single file</span>
      </div>
      <p class="challenge-prompt">If you started with an older draft, keep your work and check that the head contains <code>&lt;meta name=&quot;viewport&quot; content=&quot;width=device-width, initial-scale=1&quot;&gt;</code>. Edit one complete HTML file. To try buttons and other interactions, choose Download and open the saved HTML file in your browser. The in-page preview is a snapshot. The downloaded file runs its scripts outside Kodingu’s sandbox.</p>

      ${workspaceMarkup({
        file: 'project.html',
        editorLabel: 'Your project HTML',
        editorId: 'project-editor',
        frameId: 'project-frame',
        errorId: 'project-error',
        runId: 'run-project',
        resetId: 'reset-project',
        value: draft,
        tests: [],
        task: { prompt: project.summary, requirements: project.requirements },
        showChecks: false,
        showCheck: false,
        allowResetRecovery: false,
        frameTitle: 'Snapshot preview of your project',
        previewNote: 'Snapshot of the page after any script runs. Download the file to test real interactions in your browser.',
        downloadMarkup: `<button class="button button-secondary" id="download-project" type="button">${icon('Save', { size: 15 })} Download</button>`,
        actionNote: 'Ctrl+Enter runs the snapshot again.'
      })}
    </section>
  `;
}

function projectChecklistMarkup(project, checks, completed) {
  return `
    <section class="exercise" aria-labelledby="checklist-heading">
      <div class="exercise-head">
        <h2 id="checklist-heading">Self-check</h2>
        <span class="exercise-kicker">Manual</span>
      </div>
      <p class="challenge-prompt">${completed ? 'This locked checklist records a historical completion, not verification of your current source or of newly added criteria. Test the current downloaded file before sharing.' : 'Test each requirement in your current downloaded page (or a locally saved copy), then check it here. Changes to code or a reload require a new review. These are manual attestations, not automated grades.'}</p>
      <fieldset class="checklist"${completed ? ' disabled' : ''}>
        <legend class="sr-only">Project requirements</legend>
        ${project.requirements
          .map(
            (requirement, index) => `
              <label class="checklist-item">
                <input type="checkbox" data-check="${index}"${checks.has(requirement) ? ' checked' : ''}${completed ? ' disabled' : ''}>
                <span>${escapeHtml(requirement)}<br><small>${escapeHtml(project.rubric.find((item) => item.requirement === requirement).test)} Expected: ${escapeHtml(project.rubric.find((item) => item.requirement === requirement).expected)}</small></span>
              </label>
            `
          )
          .join('')}
      </fieldset>
    </section>
  `;
}

function projectNavMarkup(next) {
  const nextMarkup = next
    ? `<a class="lesson-nav-next" href="project.html?project=${encodeURIComponent(next.id)}"><span class="lesson-nav-label">Next project</span><span>${escapeHtml(next.title)}</span></a>`
    : '<a class="lesson-nav-next" href="projects.html"><span class="lesson-nav-label">Library</span><span>All projects</span></a>';
  return `
    <nav class="lesson-nav" aria-label="Project navigation">
      <a href="projects.html"><span class="lesson-nav-label">Library</span><span>All projects</span></a>
      ${nextMarkup}
    </nav>
  `;
}

function renderMain() {
  if (!main || !project) return;
  const progress = getProgress();
  const completed = Boolean(progress.completedProjects[project.id]);
  const checks = new Set(getProjectChecks(project));
  const savedDraft = readDraft();
  const draft = savedDraft ?? project.starter;
  const next = nextProject();
  const practice = { 'project-recipe': ['extra-html-01'], 'project-reading': ['extra-css-02'], 'project-counter': ['extra-js-02'], 'project-studio': ['extra-css-01', 'extra-js-01'] }[project.id] || [];
  const related = project.related
    .map(
      (item) => `<a href="lesson.html?course=${encodeURIComponent(item.course)}&amp;lesson=${encodeURIComponent(item.lesson)}">${escapeHtml(item.label)}</a>`
    )
    .join(' ') + practice.map((id) => ` <a href="challenge.html?challenge=${encodeURIComponent(id)}">${escapeHtml({ 'extra-html-01': 'Session card', 'extra-css-02': 'Responsive quote', 'extra-js-02': 'Word count', 'extra-css-01': 'Ticket stub', 'extra-js-01': 'Tab switcher' }[id])}</a>`).join('');
  const finishMarkup = completed ? completedPanelMarkup(progress) : unfinishedPanelMarkup(checks);

  main.innerHTML = `
    ${projectHeaderMarkup(project, completed)}
    ${projectBriefMarkup(project, related)}
    ${projectWorkspaceMarkup(project, draft)}
    ${projectChecklistMarkup(project, checks, completed)}
    ${finishMarkup}
    ${projectNavMarkup(next)}
  `;

  wireOutlineToggle();
  wireWorkspace(savedDraft);
}

function wireWorkspace(savedDraft) {
  const editor = document.querySelector('#project-editor');
  const checklist = document.querySelector('.checklist');
  const finishButton = document.querySelector('#finish-project');
  const finishChecks = document.querySelector('#finish-checks');
  const finishHint = document.querySelector('#finish-hint');

  const updateChecklistState = () => {
    const saved = getProjectChecks(project, editor?.value);
    const checked = new Set(saved);
    checklist?.querySelectorAll('input[data-check]').forEach((input) => {
      input.checked = checked.has(project.requirements[Number(input.dataset.check)]);
    });
    const ready = saved.length === project.requirements.length;
    const count = `${saved.length} of ${project.requirements.length} checked`;
    if (finishChecks && finishChecks.textContent !== count) finishChecks.textContent = count;
    if (finishButton) {
      if (!ready && document.activeElement === finishButton) {
        const heading = document.querySelector('#finish-heading');
        heading?.setAttribute('tabindex', '-1');
        heading?.focus({ preventScroll: true });
      }
      finishButton.disabled = !ready;
    }
    const hint = ready ? 'Ready when you are.' : 'Test and review the current file before finishing.';
    if (finishHint && finishHint.textContent !== hint) finishHint.textContent = hint;
  };

  const workspace = mountWorkspace({
    editor,
    frame: document.querySelector('#project-frame'),
    errorMount: document.querySelector('#project-error'),
    runButton: document.querySelector('#run-project'),
    resetButton: document.querySelector('#reset-project'),
    language: 'html',
    tests: [],
    starter: project.starter,
    draftKey: `kodingu.projectDraft.${project.id}`,
    build: buildProjectPreview,
    onBuild: (result) => {
      const errorMount = document.querySelector('#project-error');
      if (!errorMount) return;
      errorMount.hidden = !result.error;
      errorMount.textContent = result.error ? `Script error: ${result.error.message}` : '';
    },
    resetMessage: 'Project code reset to the starter.',
    resetDetails: () => !getProgress().completedProjects[project.id] && getProjectChecks(project, editor?.value).length
      ? 'This also clears your self-checks, and project reset cannot be undone.' : 'Project reset cannot be undone.',
    onReset: () => {
      if (getProgress().completedProjects[project.id]) return;
      document.querySelectorAll('.checklist input').forEach((input) => {
        input.checked = false;
        toggleProjectRequirement(project, project.requirements[Number(input.dataset.check)], false, editor?.value);
      });
      updateChecklistState();
    }
  });

  editor?.addEventListener('input', () => {
    invalidateProjectReview(project);
    updateChecklistState();
  });

  window.addEventListener('storage', (event) => {
    if (event.key === null || event.key === 'kodingu.progress.v1') updateChecklistState();
  });

  // Restored project scripts are never executed until the learner asks for it.
  if (savedDraft === null) {
    void workspace.runPreview();
  }
  updateChecklistState();

  document.querySelector('#download-project')?.addEventListener('click', () => {
    if (!editor) return;
    try {
      const blob = new Blob([editor.value], { type: 'text/html' });
      const url = URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.href = url;
      link.download = `${project.id}.html`;
      document.body.append(link);
      link.click();
      link.remove();
      window.setTimeout(() => URL.revokeObjectURL(url), 1000);
      toast('Project downloaded.');
    } catch (error) {
      // Some browsers block downloads started without a direct file handle.
      console.warn('Kodingu: project download failed.', error);
      toast('The download could not start. Copy the file from the editor instead.');
    }
  });

  checklist?.addEventListener('change', (event) => {
    const input = event.target.closest('input[data-check]');
    if (!input) return;
    const index = Number(input.dataset.check);
    toggleProjectRequirement(project, project.requirements[index], input.checked, editor?.value);
    updateChecklistState();
  });

  finishButton?.addEventListener('click', () => {
    workspace.saveDraft();
    const source = editor?.value;
    if (getProjectChecks(project, source).length !== project.requirements.length) {
      updateChecklistState();
      toast('Test and review the current file before finishing.');
      return;
    }
    const result = completeProject(project, source);
    if (!result.completed) {
      toast(result.reason || 'This project is already complete.');
      return;
    }
    toast(`Project complete. +${result.xpEarned} XP.`);
    renderSidebar();
    if (checklist) checklist.disabled = true;
    const panel = main.querySelector('#finish-panel');
    if (panel) panel.outerHTML = completedPanelMarkup(result.progress);
    const heading = main.querySelector('#finish-heading');
    heading?.setAttribute('tabindex', '-1');
    heading?.focus();
  });
}

initChrome();
if (project) {
  setPageTitle(project.title);
  setSocialMeta({
    title: project.title,
    description: project.summary,
    path: `/project?project=${encodeURIComponent(project.id)}`
  });
  renderSidebar();
  renderMain();
} else {
  renderNotFound();
}
