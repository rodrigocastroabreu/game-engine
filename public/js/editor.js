import { getEngine } from './engine.js';
import { GameObject, objectTypes, behaviorTypes } from './objects.js';

class GameEditor {
  constructor() {
    this.engine = null;
    this.selectedObjectId = null;
    this.isDragging = false;
    this.dragOffset = { x: 0, y: 0 };

    this.init();
  }

  init() {
    this.engine = getEngine();
    this.setupEventListeners();
    this.updateUI();
  }

  setupEventListeners() {
    document.getElementById('run-game').addEventListener('click', () => this.runGame());
    document.getElementById('stop-game').addEventListener('click', () => this.stopGame());
    document.getElementById('add-object-btn').addEventListener('click', () => this.showAddObjectModal());
    document.getElementById('menu-add-object').addEventListener('click', () => this.showAddObjectModal());
    document.getElementById('add-event-btn').addEventListener('click', () => this.showAddEventModal());
    document.getElementById('close-modal').addEventListener('click', () => this.closeModal());
    document.getElementById('zoom-in').addEventListener('click', () => this.zoomIn());
    document.getElementById('zoom-out').addEventListener('click', () => this.zoomOut());
    document.getElementById('toggle-grid').addEventListener('click', (e) => this.toggleGrid(e));

    const canvas = document.getElementById('game-canvas');
    canvas.addEventListener('mousedown', (e) => this.onCanvasMouseDown(e));
    canvas.addEventListener('mousemove', (e) => this.onCanvasMouseMove(e));
    canvas.addEventListener('mouseup', () => this.onCanvasMouseUp());
    canvas.addEventListener('mouseleave', () => this.onCanvasMouseUp());

    document.getElementById('modal-overlay').addEventListener('click', (e) => {
      if (e.target.id === 'modal-overlay') {
        this.closeModal();
      }
    });
  }

  runGame() {
    this.engine.start();
    document.getElementById('run-game').disabled = true;
    document.getElementById('stop-game').disabled = false;
    document.getElementById('properties-content').innerHTML = '<div class="no-selection">Game is running...</div>';
  }

  stopGame() {
    this.engine.stop();
    document.getElementById('run-game').disabled = false;
    document.getElementById('stop-game').disabled = true;
    this.engine.render();
    this.updateUI();
  }

  showAddObjectModal() {
    const modal = document.getElementById('modal-overlay');
    const content = document.getElementById('modal-content');
    document.getElementById('modal-title').textContent = 'Add Object';

    const html = `
      <div class="object-types">
        ${objectTypes.map(type => `
          <div class="object-type-card" data-type="${type.type}">
            <div class="object-type-icon">${type.icon}</div>
            <div class="object-type-name">${type.name}</div>
          </div>
        `).join('')}
      </div>
    `;

    content.innerHTML = html;

    content.querySelectorAll('.object-type-card').forEach(card => {
      card.addEventListener('click', () => {
        const type = card.dataset.type;
        this.addObject(type);
        this.closeModal();
      });
    });

    modal.classList.remove('hidden');
  }

  showAddEventModal() {
    const modal = document.getElementById('modal-overlay');
    const content = document.getElementById('modal-content');
    document.getElementById('modal-title').textContent = 'Add Event';

    const objects = this.engine.objectManager.getObjects();

    const html = `
      <div style="display: flex; flex-direction: column; gap: 12px;">
        <div class="property-row">
          <label class="property-label">When</label>
          <select class="property-select" id="event-object-a">
            <option value="">Select object...</option>
            ${objects.map(obj => `<option value="${obj.id}">${obj.name}</option>`).join('')}
          </select>
        </div>
        <div class="property-row">
          <label class="property-label">Action</label>
          <select class="property-select" id="event-action">
            <option value="collide">Collides with</option>
            <option value="destroy">Is destroyed</option>
          </select>
        </div>
        <div class="property-row">
          <label class="property-label">Target</label>
          <select class="property-select" id="event-object-b">
            <option value="">Select object...</option>
            ${objects.map(obj => `<option value="${obj.id}">${obj.name}</option>`).join('')}
          </select>
        </div>
        <div class="property-row">
          <label class="property-label">Then</label>
          <select class="property-select" id="event-result">
            <option value="destroy-target">Destroy target</option>
            <option value="destroy-self">Destroy self</option>
            <option value="add-score">Add score +1</option>
          </select>
        </div>
        <button class="add-btn" style="width: 100%; height: 36px; font-size: 14px;" id="create-event-btn">Create Event</button>
      </div>
    `;

    content.innerHTML = html;

    document.getElementById('create-event-btn').addEventListener('click', () => {
      this.createEvent();
      this.closeModal();
    });

    modal.classList.remove('hidden');
  }

  createEvent() {
    const objectAId = document.getElementById('event-object-a').value;
    const action = document.getElementById('event-action').value;
    const objectBId = document.getElementById('event-object-b').value;
    const result = document.getElementById('event-result').value;

    if (!objectAId || !objectBId) return;

    const objectA = this.engine.objectManager.getObjectById(objectAId);
    const objectB = this.engine.objectManager.getObjectById(objectBId);

    if (!objectA || !objectB) return;

    const event = {
      id: Date.now(),
      objectA: objectAId,
      objectB: objectBId,
      action,
      result
    };

    if (!window.gameEvents) {
      window.gameEvents = [];
    }
    window.gameEvents.push(event);

    this.renderEvents();
  }

  renderEvents() {
    const eventsList = document.getElementById('events-list');
    const events = window.gameEvents || [];

    if (events.length === 0) {
      eventsList.innerHTML = '<div class="no-selection">No events yet. Click + to add one.</div>';
      document.getElementById('event-count').textContent = '0';
      return;
    }

    eventsList.innerHTML = events.map(event => {
      const objA = this.engine.objectManager.getObjectById(event.objectA);
      const objB = this.engine.objectManager.getObjectById(event.objectB);

      if (!objA || !objB) return '';

      return `
        <div class="event-item">
          <div class="event-condition">WHEN ${objA.name} ${event.action} ${objB.name}</div>
          <div class="event-actions">
            <div class="event-action">→ ${this.getResultText(event.result)}</div>
          </div>
        </div>
      `;
    }).join('');

    document.getElementById('event-count').textContent = events.length;
  }

  getResultText(result) {
    const texts = {
      'destroy-target': 'Destroy target',
      'destroy-self': 'Destroy self',
      'add-score': 'Add score +1'
    };
    return texts[result] || result;
  }

  closeModal() {
    document.getElementById('modal-overlay').classList.add('hidden');
  }

  addObject(type) {
    const typeName = objectTypes.find(t => t.type === type)?.name || type;
    const count = this.engine.objectManager.getObjects().filter(o => o.type === type).length;
    const name = `${typeName}${count > 0 ? count + 1 : ''}`;

    const canvas = document.getElementById('game-canvas');
    const x = canvas.width / 2 - 25;
    const y = canvas.height / 2 - 25;

    const object = new GameObject(name, type, x, y);
    this.engine.objectManager.addObject(object);

    this.updateObjectsList();
    this.engine.render();
  }

  updateObjectsList() {
    const objectsList = document.getElementById('objects-list');
    const objects = this.engine.objectManager.getObjects();

    if (objects.length === 0) {
      objectsList.innerHTML = '<div class="no-selection">No objects yet. Click + to add one.</div>';
      document.getElementById('object-count').textContent = '0';
      return;
    }

    objectsList.innerHTML = objects.map(obj => `
      <div class="object-item ${this.selectedObjectId === obj.id ? 'selected' : ''}" data-id="${obj.id}">
        <div style="display: flex; align-items: center;">
          <span class="object-icon" style="background: ${obj.color};">${objectTypes.find(t => t.type === obj.type)?.icon || '📦'}</span>
          <span>${obj.name}</span>
        </div>
        <div class="object-actions">
          <button class="object-btn delete-btn" data-id="${obj.id}">×</button>
        </div>
      </div>
    `).join('');

    document.getElementById('object-count').textContent = objects.length;

    objectsList.querySelectorAll('.object-item').forEach(item => {
      item.addEventListener('click', (e) => {
        if (!e.target.classList.contains('delete-btn')) {
          this.selectObject(item.dataset.id);
        }
      });
    });

    objectsList.querySelectorAll('.delete-btn').forEach(btn => {
      btn.addEventListener('click', (e) => {
        e.stopPropagation();
        this.deleteObject(btn.dataset.id);
      });
    });
  }

  selectObject(objectId) {
    this.selectedObjectId = objectId;
    this.engine.objectManager.selectObject(objectId);
    this.updateObjectsList();
    this.updatePropertiesPanel();
    this.engine.render();
  }

  deleteObject(objectId) {
    this.engine.objectManager.removeObject(objectId);
    this.selectedObjectId = null;
    this.updateUI();
  }

  updatePropertiesPanel() {
    const propertiesContent = document.getElementById('properties-content');
    const object = this.engine.objectManager.selectedObject;

    if (!object) {
      propertiesContent.innerHTML = '<div class="no-selection">Select an object to edit properties</div>';
      return;
    }

    const html = `
      <div class="property-group">
        <div class="property-group-title">Basic</div>
        <div class="property-row">
          <label class="property-label">Name</label>
          <input type="text" class="property-input" id="prop-name" value="${object.name}">
        </div>
      </div>

      <div class="property-group">
        <div class="property-group-title">Transform</div>
        <div class="property-row">
          <label class="property-label">X Position</label>
          <input type="number" class="property-input" id="prop-x" value="${Math.round(object.x)}">
        </div>
        <div class="property-row">
          <label class="property-label">Y Position</label>
          <input type="number" class="property-input" id="prop-y" value="${Math.round(object.y)}">
        </div>
        <div class="property-row">
          <label class="property-label">Width</label>
          <input type="number" class="property-input" id="prop-width" value="${object.width}">
        </div>
        <div class="property-row">
          <label class="property-label">Height</label>
          <input type="number" class="property-input" id="prop-height" value="${object.height}">
        </div>
      </div>

      <div class="property-group">
        <div class="property-group-title">Appearance</div>
        <div class="property-row">
          <label class="property-label">Color</label>
          <input type="color" class="property-input" id="prop-color" value="${object.color}">
        </div>
      </div>

      <div class="property-group">
        <div class="property-group-title">Physics</div>
        <div class="property-row">
          <label class="property-label">Speed</label>
          <input type="number" class="property-input" id="prop-speed" value="${object.speed}">
        </div>
      </div>

      <div class="property-group">
        <div class="property-group-title">Behaviors</div>
        ${behaviorTypes.map(behavior => `
          <div class="property-row">
            <label style="display: flex; align-items: center; gap: 8px; cursor: pointer;">
              <input type="checkbox" id="behavior-${behavior.id}"
                ${object.behaviors.includes(behavior.id) ? 'checked' : ''}>
              <span class="property-label" style="cursor: pointer;">${behavior.name}</span>
            </label>
          </div>
        `).join('')}
      </div>
    `;

    propertiesContent.innerHTML = html;

    document.getElementById('prop-name').addEventListener('input', (e) => {
      this.updateObjectProperty('name', e.target.value);
    });

    ['x', 'y', 'width', 'height', 'speed'].forEach(prop => {
      const input = document.getElementById(`prop-${prop}`);
      if (input) {
        input.addEventListener('input', (e) => {
          this.updateObjectProperty(prop, parseFloat(e.target.value) || 0);
        });
      }
    });

    document.getElementById('prop-color').addEventListener('input', (e) => {
      this.updateObjectProperty('color', e.target.value);
    });

    behaviorTypes.forEach(behavior => {
      const checkbox = document.getElementById(`behavior-${behavior.id}`);
      if (checkbox) {
        checkbox.addEventListener('change', (e) => {
          if (e.target.checked) {
            object.addBehavior(behavior.id);
          } else {
            object.removeBehavior(behavior.id);
          }
          this.engine.render();
        });
      }
    });
  }

  updateObjectProperty(property, value) {
    const object = this.engine.objectManager.selectedObject;
    if (object) {
      object[property] = value;
      this.updateObjectsList();
      this.engine.render();
    }
  }

  onCanvasMouseDown(e) {
    if (this.engine.isRunning) return;

    const rect = e.target.getBoundingClientRect();
    const x = e.clientX - rect.left;
    const y = e.clientY - rect.top;

    const objects = this.engine.objectManager.getObjects();
    const clickedObject = objects.reverse().find(obj => {
      return x >= obj.x && x <= obj.x + obj.width &&
             y >= obj.y && y <= obj.y + obj.height;
    });

    if (clickedObject) {
      this.selectObject(clickedObject.id);
      this.isDragging = true;
      this.dragOffset = {
        x: x - clickedObject.x,
        y: y - clickedObject.y
      };
    } else {
      this.selectedObjectId = null;
      this.engine.objectManager.selectedObject = null;
      this.updateUI();
    }
  }

  onCanvasMouseMove(e) {
    if (!this.isDragging || this.engine.isRunning) return;

    const object = this.engine.objectManager.selectedObject;
    if (!object) return;

    const rect = e.target.getBoundingClientRect();
    const x = e.clientX - rect.left;
    const y = e.clientY - rect.top;

    object.x = x - this.dragOffset.x;
    object.y = y - this.dragOffset.y;

    this.updatePropertiesPanel();
    this.engine.render();
  }

  onCanvasMouseUp() {
    this.isDragging = false;
  }

  zoomIn() {
    const zoomLevel = document.getElementById('zoom-level');
    let current = parseInt(zoomLevel.textContent);
    current = Math.min(current + 25, 200);
    zoomLevel.textContent = current + '%';
    this.engine.setZoom(current / 100);
  }

  zoomOut() {
    const zoomLevel = document.getElementById('zoom-level');
    let current = parseInt(zoomLevel.textContent);
    current = Math.max(current - 25, 50);
    zoomLevel.textContent = current + '%';
    this.engine.setZoom(current / 100);
  }

  toggleGrid(e) {
    e.target.classList.toggle('active');
    this.engine.toggleGrid();
  }

  updateUI() {
    this.updateObjectsList();
    this.updatePropertiesPanel();
    this.renderEvents();
    this.engine.render();
  }
}

document.addEventListener('DOMContentLoaded', () => {
  window.gameEditor = new GameEditor();
});
