export class GameEventManager {
  constructor() {
    this.events = [];
    this.score = 0;
  }

  addEvent(event) {
    this.events.push(event);
  }

  removeEvent(eventId) {
    const index = this.events.findIndex(e => e.id === eventId);
    if (index > -1) {
      this.events.splice(index, 1);
    }
  }

  triggerCollisionEvents(objA, objB) {
    const events = window.gameEvents || [];

    events.forEach(event => {
      if (event.action === 'collide') {
        const match = (event.objectA === objA.id && event.objectB === objB.id) ||
                      (event.objectA === objB.id && event.objectB === objA.id);

        if (match) {
          this.executeEventResult(event, objA, objB);
        }
      }
    });
  }

  executeEventResult(event, objA, objB) {
    const engine = window.gameEngine;
    if (!engine) return;

    const targetObj = event.objectB === objB.id ? objB : objA;
    const selfObj = event.objectA === objA.id ? objA : objB;

    switch (event.result) {
      case 'destroy-target':
        engine.objectManager.removeObject(targetObj.id);
        break;

      case 'destroy-self':
        engine.objectManager.removeObject(selfObj.id);
        break;

      case 'add-score':
        this.score++;
        console.log('Score:', this.score);
        break;
    }
  }

  reset() {
    this.score = 0;
  }

  getScore() {
    return this.score;
  }
}

window.gameEventManager = new GameEventManager();
