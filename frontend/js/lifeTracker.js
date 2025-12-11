class LifeTracker {
  constructor() {
    this.categories = [];
    this.canvas = document.getElementById('flowerCanvas');
    this.ctx = this.canvas ? this.canvas.getContext('2d') : null;
    this.init();
  }

  init() {
    this.loadCategories();
    this.setupEventListeners();
    this.drawFlower();
  }

  async loadCategories() {
    try {
      const token = localStorage.getItem('token');
      const response = await fetch('/api/life-tracker', {
        headers: { Authorization: `Bearer ${token}` }
      });

      if (response.ok) {
        const data = await response.json();
        this.categories = data.categories || this.getDefaultCategories();
      } else {
        this.categories = this.getDefaultCategories();
      }

      this.updateUI();
    } catch (error) {
      console.error('Error loading categories:', error);
      this.categories = this.getDefaultCategories();
      this.updateUI();
    }
  }

  getDefaultCategories() {
    return [
      { name: 'семья', progress: 0, color: '#FF6B6B' },
      { name: 'здоровье', progress: 0, color: '#4ECDC4' },
      { name: 'питание', progress: 0, color: '#45B7D1' },
      { name: 'финансы', progress: 0, color: '#96CEB4' },
      { name: 'творчество', progress: 0, color: '#FFEAA7' },
      { name: 'развитие', progress: 0, color: '#DDA0DD' },
      { name: 'цели', progress: 0, color: '#98D8C8' },
      { name: 'отношения', progress: 0, color: '#F7DC6F' }
    ];
  }

  drawFlower() {
    if (!this.ctx || !this.canvas) return;
    const ctx = this.ctx;
    const centerX = this.canvas.width / 2;
    const centerY = this.canvas.height / 2;
    const radius = Math.min(centerX, centerY) - 20;

    ctx.clearRect(0, 0, this.canvas.width, this.canvas.height);

    const segmentCount = this.categories.length;
    const segmentAngle = (2 * Math.PI) / segmentCount;

    this.categories.forEach((category, index) => {
      const angle = index * segmentAngle;
      const progressRadius = (category.progress / 100) * radius;

      ctx.save();
      ctx.translate(centerX, centerY);
      ctx.rotate(angle);

      ctx.beginPath();
      ctx.moveTo(0, 0);
      ctx.arc(0, 0, radius, 0, segmentAngle);
      ctx.closePath();
      ctx.fillStyle = category.color + '20';
      ctx.fill();

      ctx.beginPath();
      ctx.moveTo(0, 0);
      ctx.arc(0, 0, progressRadius, 0, segmentAngle);
      ctx.closePath();
      ctx.fillStyle = category.color;
      ctx.fill();

      ctx.fillStyle = '#ffffff';
      ctx.font = '12px Segoe UI';
      ctx.textAlign = 'center';
      ctx.fillText(
        category.name,
        radius * 0.7 * Math.cos(segmentAngle / 2),
        radius * 0.7 * Math.sin(segmentAngle / 2)
      );

      ctx.fillText(
        category.progress + '%',
        progressRadius * 0.5 * Math.cos(segmentAngle / 2),
        progressRadius * 0.5 * Math.sin(segmentAngle / 2)
      );

      ctx.restore();
    });

    ctx.beginPath();
    ctx.arc(centerX, centerY, 10, 0, 2 * Math.PI);
    ctx.fillStyle = '#FFD700';
    ctx.fill();
  }

  updateUI() {
    const categoriesList = document.getElementById('categoriesList');
    const categorySelect = document.getElementById('categorySelect');

    if (!categoriesList || !categorySelect) return;

    categoriesList.innerHTML = '';
    categorySelect.innerHTML = '';

    this.categories.forEach((category, index) => {
      const categoryItem = document.createElement('div');
      categoryItem.className = 'category-item';
      categoryItem.innerHTML = `
        <span>${category.name}</span>
        <span>${category.progress}%</span>
        <button onclick="lifeTracker.removeCategory(${index})">×</button>
      `;
      categoriesList.appendChild(categoryItem);

      const option = document.createElement('option');
      option.value = index;
      option.textContent = category.name;
      categorySelect.appendChild(option);
    });

    this.drawFlower();
  }

  async updateProgress() {
    const select = document.getElementById('categorySelect');
    const slider = document.getElementById('progressSlider');
    if (!select || !slider) return;

    const index = parseInt(select.value);

    if (index >= 0 && this.categories[index]) {
      this.categories[index].progress = parseInt(slider.value);

      try {
        const token = localStorage.getItem('token');
        const response = await fetch('/api/life-tracker', {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            Authorization: `Bearer ${token}`
          },
          body: JSON.stringify({ categories: this.categories })
        });

        if (!response.ok) {
          throw new Error('Failed to save progress');
        }
      } catch (error) {
        console.error('Error saving progress:', error);
      }

      this.updateUI();
    }
  }

  addCategory() {
    const name = prompt('Введите название новой категории:');
    if (name && !this.categories.find((c) => c.name === name)) {
      this.categories.push({
        name,
        progress: 0,
        color: this.getRandomColor()
      });
      this.updateUI();
    }
  }

  removeCategory(index) {
    this.categories.splice(index, 1);
    this.updateUI();
  }

  getRandomColor() {
    const colors = [
      '#FF6B6B',
      '#4ECDC4',
      '#45B7D1',
      '#96CEB4',
      '#FFEAA7',
      '#DDA0DD',
      '#98D8C8',
      '#F7DC6F'
    ];
    return colors[Math.floor(Math.random() * colors.length)];
  }

  setupEventListeners() {
    const slider = document.getElementById('progressSlider');
    const value = document.getElementById('progressValue');

    if (slider && value) {
      slider.addEventListener('input', () => {
        value.textContent = `${slider.value}%`;
      });
    }
  }
}

let lifeTracker;
document.addEventListener('DOMContentLoaded', () => {
  lifeTracker = new LifeTracker();
});
