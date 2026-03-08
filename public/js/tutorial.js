export class TutorialManager {
  constructor() {
    this.currentStep = 0;
    this.steps = [
      {
        title: 'Welcome to Game Engine!',
        content: 'This is a visual game development tool inspired by Construct 3. Let me show you around!',
        highlight: null
      },
      {
        title: 'Add Your First Object',
        content: 'Click the "Add Object" button in the menu bar to add a game object to your scene.',
        highlight: '#menu-add-object'
      },
      {
        title: 'Canvas Area',
        content: 'This is where your game comes to life! You can drag objects around and see them in action.',
        highlight: '#game-canvas'
      },
      {
        title: 'Properties Panel',
        content: 'Select an object to edit its properties like position, size, color, and behaviors.',
        highlight: '.properties-panel'
      },
      {
        title: 'Events & Logic',
        content: 'Create game logic by adding events. For example: "When player collides with coin, destroy coin".',
        highlight: '.events-panel'
      },
      {
        title: 'Run Your Game',
        content: 'When you\'re ready, click "Run Game" to test your creation!',
        highlight: '#run-game'
      }
    ];

    this.overlay = document.getElementById('tutorial-overlay');
    this.content = document.getElementById('tutorial-content');
    this.stepIndicator = document.getElementById('tutorial-step');

    this.setupEventListeners();
  }

  setupEventListeners() {
    document.getElementById('tutorial-next').addEventListener('click', () => this.next());
    document.getElementById('tutorial-prev').addEventListener('click', () => this.prev());
    document.getElementById('tutorial-skip').addEventListener('click', () => this.skip());
  }

  start() {
    this.currentStep = 0;
    this.show();
  }

  show() {
    const step = this.steps[this.currentStep];
    if (!step) return;

    this.content.innerHTML = `
      <h3 style="margin-bottom: 12px; font-size: 18px;">${step.title}</h3>
      <p style="color: var(--text-secondary);">${step.content}</p>
    `;

    this.stepIndicator.textContent = `${this.currentStep + 1} / ${this.steps.length}`;

    this.clearHighlights();
    if (step.highlight) {
      this.highlightElement(step.highlight);
    }

    this.overlay.classList.remove('hidden');

    document.getElementById('tutorial-prev').disabled = this.currentStep === 0;
    document.getElementById('tutorial-next').textContent =
      this.currentStep === this.steps.length - 1 ? 'Finish' : 'Next';
  }

  highlightElement(selector) {
    const element = document.querySelector(selector);
    if (element) {
      element.style.position = 'relative';
      element.style.zIndex = '3000';
      element.style.boxShadow = '0 0 0 4px #007acc, 0 0 20px rgba(0, 122, 204, 0.5)';
      element.dataset.highlighted = 'true';
    }
  }

  clearHighlights() {
    document.querySelectorAll('[data-highlighted="true"]').forEach(el => {
      el.style.boxShadow = '';
      el.style.zIndex = '';
      delete el.dataset.highlighted;
    });
  }

  next() {
    if (this.currentStep < this.steps.length - 1) {
      this.currentStep++;
      this.show();
    } else {
      this.finish();
    }
  }

  prev() {
    if (this.currentStep > 0) {
      this.currentStep--;
      this.show();
    }
  }

  skip() {
    this.finish();
  }

  finish() {
    this.clearHighlights();
    this.overlay.classList.add('hidden');
    this.currentStep = 0;
  }
}

let tutorialInstance = null;

export function initTutorial() {
  if (!tutorialInstance) {
    tutorialInstance = new TutorialManager();
    window.tutorialManager = tutorialInstance;
  }
  return tutorialInstance;
}

export function startTutorial() {
  const tutorial = initTutorial();
  tutorial.start();
}

document.addEventListener('DOMContentLoaded', () => {
  initTutorial();

  document.getElementById('menu-help').addEventListener('click', () => {
    startTutorial();
  });
});
