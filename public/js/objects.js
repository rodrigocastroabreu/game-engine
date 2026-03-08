export class GameObject {
  constructor(name, type, x = 0, y = 0) {
    this.id = Date.now() + Math.random();
    this.name = name;
    this.type = type;
    this.x = x;
    this.y = y;
    this.width = 50;
    this.height = 50;
    this.velocityX = 0;
    this.velocityY = 0;
    this.color = this.getDefaultColor(type);
    this.behaviors = [];
    this.visible = true;
    this.solid = false;
    this.speed = 200;
    this.sprite = null;
  }

  getDefaultColor(type) {
    const colors = {
      player: '#4ec9b0',
      enemy: '#f48771',
      coin: '#ffd700',
      platform: '#808080',
      background: '#87ceeb',
      sprite: '#007acc'
    };
    return colors[type] || '#cccccc';
  }

  update(deltaTime, canvas) {
    if (this.behaviors.includes('movement')) {
      this.handleMovement();
    }

    if (this.behaviors.includes('gravity')) {
      this.velocityY += 500 * deltaTime;
    }

    if (this.behaviors.includes('platform')) {
      if (this.y + this.height > canvas.height) {
        this.y = canvas.height - this.height;
        this.velocityY = 0;
      }
    }

    this.x += this.velocityX * deltaTime;
    this.y += this.velocityY * deltaTime;

    if (this.x < 0) this.x = 0;
    if (this.x + this.width > canvas.width) this.x = canvas.width - this.width;
    if (this.y < 0) this.y = 0;
    if (this.y + this.height > canvas.height) this.y = canvas.height - this.height;
  }

  handleMovement() {
    const keys = window.gameKeys || {};

    this.velocityX = 0;

    if (keys['ArrowLeft'] || keys['a']) {
      this.velocityX = -this.speed;
    }
    if (keys['ArrowRight'] || keys['d']) {
      this.velocityX = this.speed;
    }
    if ((keys['ArrowUp'] || keys['w']) && this.behaviors.includes('platform')) {
      if (Math.abs(this.velocityY) < 10) {
        this.velocityY = -400;
      }
    }
  }

  render(ctx) {
    if (!this.visible) return;

    ctx.fillStyle = this.color;
    ctx.fillRect(this.x, this.y, this.width, this.height);

    ctx.strokeStyle = '#000000';
    ctx.lineWidth = 2;
    ctx.strokeRect(this.x, this.y, this.width, this.height);

    if (this.type === 'player') {
      ctx.fillStyle = '#000000';
      ctx.fillRect(this.x + 12, this.y + 15, 8, 8);
      ctx.fillRect(this.x + 30, this.y + 15, 8, 8);
      ctx.fillRect(this.x + 15, this.y + 35, 20, 3);
    }
  }

  checkCollision(other) {
    return (
      this.x < other.x + other.width &&
      this.x + this.width > other.x &&
      this.y < other.y + other.height &&
      this.y + this.height > other.y
    );
  }

  addBehavior(behavior) {
    if (!this.behaviors.includes(behavior)) {
      this.behaviors.push(behavior);
    }
  }

  removeBehavior(behavior) {
    const index = this.behaviors.indexOf(behavior);
    if (index > -1) {
      this.behaviors.splice(index, 1);
    }
  }
}

export class GameObjectManager {
  constructor() {
    this.objects = [];
    this.selectedObject = null;
  }

  addObject(object) {
    this.objects.push(object);
    return object;
  }

  removeObject(objectId) {
    const index = this.objects.findIndex(obj => obj.id === objectId);
    if (index > -1) {
      if (this.selectedObject?.id === objectId) {
        this.selectedObject = null;
      }
      this.objects.splice(index, 1);
    }
  }

  getObjectById(id) {
    return this.objects.find(obj => obj.id === id);
  }

  selectObject(objectId) {
    this.selectedObject = this.getObjectById(objectId);
    return this.selectedObject;
  }

  updateObject(objectId, properties) {
    const object = this.getObjectById(objectId);
    if (object) {
      Object.assign(object, properties);
    }
  }

  getObjects() {
    return this.objects;
  }

  clear() {
    this.objects = [];
    this.selectedObject = null;
  }
}

export const objectTypes = [
  { type: 'player', name: 'Player', icon: '🎮' },
  { type: 'enemy', name: 'Enemy', icon: '👾' },
  { type: 'coin', name: 'Coin', icon: '🪙' },
  { type: 'platform', name: 'Platform', icon: '⬛' },
  { type: 'background', name: 'Background', icon: '🌄' },
  { type: 'sprite', name: 'Sprite', icon: '🎨' }
];

export const behaviorTypes = [
  { id: 'movement', name: 'Movement', description: 'Arrow keys or WASD movement' },
  { id: 'gravity', name: 'Gravity', description: 'Falls down with gravity' },
  { id: 'platform', name: 'Platform', description: 'Can stand on platforms and jump' },
  { id: 'collision', name: 'Collision', description: 'Detects collisions with other objects' }
];
