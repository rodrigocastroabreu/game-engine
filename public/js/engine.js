import { GameObjectManager } from './objects.js';

export class GameEngine {
  constructor(canvas) {
    this.canvas = canvas;
    this.ctx = canvas.getContext('2d');
    this.objectManager = new GameObjectManager();
    this.isRunning = false;
    this.lastTime = 0;
    this.animationId = null;
    this.showGrid = true;
    this.zoom = 1;
    this.gridSize = 20;

    window.gameKeys = {};

    this.setupInputHandlers();
  }

  setupInputHandlers() {
    window.addEventListener('keydown', (e) => {
      if (this.isRunning) {
        window.gameKeys[e.key] = true;
      }
    });

    window.addEventListener('keyup', (e) => {
      if (this.isRunning) {
        window.gameKeys[e.key] = false;
      }
    });
  }

  start() {
    this.isRunning = true;
    this.lastTime = performance.now();
    this.gameLoop();
  }

  stop() {
    this.isRunning = false;
    if (this.animationId) {
      cancelAnimationFrame(this.animationId);
    }
    window.gameKeys = {};
  }

  gameLoop(currentTime = 0) {
    if (!this.isRunning) return;

    const deltaTime = (currentTime - this.lastTime) / 1000;
    this.lastTime = currentTime;

    this.update(deltaTime);
    this.render();

    this.animationId = requestAnimationFrame((time) => this.gameLoop(time));
  }

  update(deltaTime) {
    const objects = this.objectManager.getObjects();

    objects.forEach(obj => {
      obj.update(deltaTime, this.canvas);
    });

    this.checkCollisions();
  }

  checkCollisions() {
    const objects = this.objectManager.getObjects();

    for (let i = 0; i < objects.length; i++) {
      for (let j = i + 1; j < objects.length; j++) {
        const objA = objects[i];
        const objB = objects[j];

        if (objA.checkCollision(objB)) {
          this.handleCollision(objA, objB);
        }
      }
    }
  }

  handleCollision(objA, objB) {
    if (window.gameEventManager) {
      window.gameEventManager.triggerCollisionEvents(objA, objB);
    }
  }

  render() {
    this.ctx.clearRect(0, 0, this.canvas.width, this.canvas.height);

    this.ctx.fillStyle = '#ffffff';
    this.ctx.fillRect(0, 0, this.canvas.width, this.canvas.height);

    if (this.showGrid && !this.isRunning) {
      this.renderGrid();
    }

    const objects = this.objectManager.getObjects();
    objects.forEach(obj => {
      obj.render(this.ctx);
    });

    if (!this.isRunning && this.objectManager.selectedObject) {
      this.renderSelection(this.objectManager.selectedObject);
    }
  }

  renderGrid() {
    this.ctx.strokeStyle = '#e0e0e0';
    this.ctx.lineWidth = 1;

    for (let x = 0; x < this.canvas.width; x += this.gridSize) {
      this.ctx.beginPath();
      this.ctx.moveTo(x, 0);
      this.ctx.lineTo(x, this.canvas.height);
      this.ctx.stroke();
    }

    for (let y = 0; y < this.canvas.height; y += this.gridSize) {
      this.ctx.beginPath();
      this.ctx.moveTo(0, y);
      this.ctx.lineTo(this.canvas.width, y);
      this.ctx.stroke();
    }
  }

  renderSelection(obj) {
    this.ctx.strokeStyle = '#007acc';
    this.ctx.lineWidth = 3;
    this.ctx.setLineDash([5, 5]);
    this.ctx.strokeRect(obj.x - 2, obj.y - 2, obj.width + 4, obj.height + 4);
    this.ctx.setLineDash([]);

    const handles = [
      { x: obj.x - 4, y: obj.y - 4 },
      { x: obj.x + obj.width - 4, y: obj.y - 4 },
      { x: obj.x - 4, y: obj.y + obj.height - 4 },
      { x: obj.x + obj.width - 4, y: obj.y + obj.height - 4 }
    ];

    this.ctx.fillStyle = '#007acc';
    handles.forEach(handle => {
      this.ctx.fillRect(handle.x, handle.y, 8, 8);
    });
  }

  setZoom(level) {
    this.zoom = level;
    this.render();
  }

  toggleGrid() {
    this.showGrid = !this.showGrid;
    this.render();
  }

  clear() {
    this.objectManager.clear();
    this.render();
  }
}

let gameEngineInstance = null;

export function initEngine() {
  const canvas = document.getElementById('game-canvas');
  if (canvas && !gameEngineInstance) {
    gameEngineInstance = new GameEngine(canvas);
    window.gameEngine = gameEngineInstance;
    gameEngineInstance.render();
  }
  return gameEngineInstance;
}

export function getEngine() {
  return gameEngineInstance || initEngine();
}
