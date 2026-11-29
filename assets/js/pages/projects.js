import { courses } from '../data/course-index.js';
import { projects } from '../data/data-projects.js';
import {
  escapeHtml,
  getProgress,
  hasDraft,
  getProjectChecks,
  icon,
  initChrome,
  pluralize,
  progressBar,
  setPageTitle
} from '../core/app.js';

function projectState(project, progress) {
  const complete = Boolean(progress.completedProjects[project.id]);
  const checks = getProjectChecks(project).length;
  return {
    complete,
    checks,
    started: checks > 0 || hasDraft(`kodingu.projectDraft.${project.id}`),
    percent: complete ? 100 : Math.round((Math.min(checks, project.requirements.length) / project.requirements.length) * 100)
  };
}

function projectStatusMarkup(state) {
  if (state.complete) return '<span class="status status-complete">Complete</span>';
  if (state.started) return '<span class="status status-progress">In progress</span>';
  return '<span class="status">Not started</span>';
}

function projectActionLabel(state) {
  if (state.complete) return 'Review project';
  if (state.started) return 'Continue project';
  return 'Start project';
}

function relatedMarkup(project) {
  const courseIds = [...new Set(project.related.map((item) => item.course))];
  const courseLinks = courseIds
    .map((id) => {
      const course = courses.find((item) => item.id === id);
      return course ? `<a href="/course-${encodeURIComponent(course.id)}">${escapeHtml(course.title)}</a>` : '';
    })
    .filter(Boolean);
  const lessonLinks = project.related
    .slice(0, 2)
    .map(
      (item) =>
        `<a href="lesson.html?course=${encodeURIComponent(item.course)}&amp;lesson=${encodeURIComponent(item.lesson)}">${escapeHtml(item.label)}</a>`
    );
  return `
    <p class="project-related">
      <span>Related course: ${courseLinks.join(', ')}</span>
      <span>Lessons: ${lessonLinks.join(', ')}</span>
    </p>
  `;
}

function previewMarkup(project) {
  return `
    <div class="project-preview" data-project-preview="text">
      <p class="project-preview-kicker">Outcome preview · text</p>
      <p class="project-preview-title">${escapeHtml(project.outcomes[0])}</p>
      <p class="project-preview-note">One outcome from the brief. The finished page is yours.</p>
    </div>
  `;
}

function renderProjects() {
  const mount = document.querySelector('#project-list');
  if (!mount) return;

  const progress = getProgress();
  mount.innerHTML = projects
    .map((project, index) => {
      const state = projectState(project, progress);
      const status = projectStatusMarkup(state);
      const action = projectActionLabel(state);
      const checked = Math.min(state.checks, project.requirements.length);
      const href = `project.html?project=${encodeURIComponent(project.id)}`;

      return `
        <article class="project-row" data-project-id="${escapeHtml(project.id)}">
          <span class="project-index">${String(index + 1).padStart(2, '0')}</span>
          <div class="project-body">
            ${previewMarkup(project)}
            <div class="project-content">
              <div class="project-title-row">
                <h2><a class="project-title" href="${href}">${escapeHtml(project.title)}</a></h2>
                <span class="project-language">${escapeHtml(project.language)}</span>
              </div>
              <p>${escapeHtml(project.summary)}</p>
              <ul class="project-skills" aria-label="${escapeHtml(project.title)} skills">
                ${project.outcomes.map((outcome) => `<li>${escapeHtml(outcome)}</li>`).join('')}
              </ul>
              <div class="project-meta">
                <span>${icon('Clock', { size: 15 })} ${project.minutes} min</span>
                <span>${icon('Gauge', { size: 15 })} ${project.xp} XP</span>
                <span>${icon('CircleCheck', { size: 15 })} ${pluralize(project.requirements.length, 'self-check')}</span>
              </div>
              ${relatedMarkup(project)}
            </div>
          </div>
          <div class="project-side">
            ${status}
            ${state.started && !state.complete
              ? `<div class="project-side-progress">
                   <span>${checked} of ${project.requirements.length} checked</span>
                   ${progressBar(state.percent, `${project.title} self-check progress`)}
                 </div>`
              : ''}
            <a class="button button-secondary button-small" href="${href}">${action}</a>
          </div>
        </article>
      `;
    })
    .join('');
}

setPageTitle('Projects');
initChrome();
renderProjects();
