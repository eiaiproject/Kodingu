import { escapeHtml } from './html.js';

const SHAPES = {
  tree: `
    <div class="diagram-tree" aria-hidden="true">
      <span class="diagram-node">html</span>
      <div class="diagram-row">
        <span class="diagram-node">head</span>
        <span class="diagram-node">body</span>
      </div>
      <div class="diagram-row diagram-leaves">
        <span class="diagram-leaf">title</span>
        <span class="diagram-leaf">h1</span>
      </div>
    </div>`,
  'box-model': `
    <div class="box-diagram" aria-hidden="true">
      <div class="box-margin">
        <span class="box-label">margin</span>
        <div class="box-border">
          <span class="box-label">border 2px</span>
          <div class="box-padding">
            <span class="box-label">padding 20px</span>
            <div class="box-content">content 156px</div>
          </div>
        </div>
      </div>
    </div>`,
  'flex-axes': `
    <div class="axis-diagram" aria-hidden="true">
      <div class="axis-row">
        <b>row</b>
        <span>main axis &rarr;</span>
        <span>cross axis &darr;</span>
      </div>
      <div class="axis-row axis-column">
        <b>column</b>
        <span>main axis &darr;</span>
        <span>cross axis &rarr;</span>
      </div>
    </div>`,
  'event-flow': `
    <ol class="flow-diagram" aria-hidden="true">
      <li>click</li>
      <li>listener</li>
      <li>state</li>
      <li>textContent</li>
    </ol>`
};

export function renderDiagram(block) {
  const shape = SHAPES[block?.name];
  if (!shape) return '';
  const caption = escapeHtml(block.caption || 'Concept diagram');
  const text = escapeHtml(block.text || '');
  return `<figure class="concept-diagram diagram-${escapeHtml(block.name)}">${shape}
      <figcaption>${caption}</figcaption>
      <p class="diagram-text">${text}</p>
    </figure>`;
}
