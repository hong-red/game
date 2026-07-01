const MiniGame = {
  canvas: null,
  ctx: null,
  width: 0,
  height: 0,
  tileSize: 16,
  scale: 2,
  running: false,
  fps: 30,
  lastTime: 0,
  
  keys: {},
  touchStartX: 0,
  touchStartY: 0,
  
  listeners: {},
  
  init(canvasId, width, height, tileSize=16) {
    this.cleanup();
    
    this.canvas = document.getElementById(canvasId);
    this.ctx = this.canvas.getContext('2d');
    this.tileSize = tileSize;
    this.width = width * tileSize;
    this.height = height * tileSize;
    this.canvas.width = this.width;
    this.canvas.height = this.height;
    this.setupInput();
  },
  
  cleanup() {
    if(this.listeners.keydown) {
      window.removeEventListener('keydown', this.listeners.keydown);
    }
    if(this.listeners.keyup) {
      window.removeEventListener('keyup', this.listeners.keyup);
    }
    if(this.listeners.touchstart && this.canvas) {
      this.canvas.removeEventListener('touchstart', this.listeners.touchstart);
    }
    if(this.listeners.touchend && this.canvas) {
      this.canvas.removeEventListener('touchend', this.listeners.touchend);
    }
    this.listeners = {};
  },
  
  setupInput() {
    this.listeners.keydown = e => {
      this.keys[e.key.toLowerCase()] = true;
      if(['arrowup', 'arrowdown', 'arrowleft', 'arrowright', 'w', 'a', 's', 'd'].includes(e.key.toLowerCase())) {
        e.preventDefault();
      }
    };
    
    this.listeners.keyup = e => {
      this.keys[e.key.toLowerCase()] = false;
    };
    
    this.listeners.touchstart = e => {
      const touch = e.touches[0];
      this.touchStartX = touch.clientX;
      this.touchStartY = touch.clientY;
    };
    
    this.listeners.touchend = e => {
      const touch = e.changedTouches[0];
      const dx = touch.clientX - this.touchStartX;
      const dy = touch.clientY - this.touchStartY;
      const threshold = 30;
      
      if(Math.abs(dx) > Math.abs(dy)) {
        this.keys[dx > threshold ? 'd' : 'a'] = true;
        setTimeout(() => { this.keys[dx > threshold ? 'd' : 'a'] = false; }, 150);
      } else {
        this.keys[dy > threshold ? 's' : 'w'] = true;
        setTimeout(() => { this.keys[dy > threshold ? 's' : 'w'] = false; }, 150);
      }
    };
    
    window.addEventListener('keydown', this.listeners.keydown);
    window.addEventListener('keyup', this.listeners.keyup);
    
    if(this.canvas) {
      this.canvas.addEventListener('touchstart', this.listeners.touchstart, {passive: false});
      this.canvas.addEventListener('touchend', this.listeners.touchend, {passive: false});
    }
  },
  
  start(update, render) {
    this.running = true;
    this.lastTime = performance.now();
    this.loop(update, render);
  },
  
  stop() {
    this.running = false;
    this.cleanup();
  },
  
  loop(update, render) {
    if(!this.running) return;
    
    const now = performance.now();
    const delta = (now - this.lastTime) / 1000;
    
    if(delta >= 1/this.fps) {
      this.update(delta, update);
      this.render(render);
      this.lastTime = now;
    }
    
    requestAnimationFrame(() => this.loop(update, render));
  },
  
  update(delta, callback) {
    if(callback) callback(delta);
  },
  
  render(callback) {
    this.ctx.fillStyle = '#0a0a0f';
    this.ctx.fillRect(0, 0, this.width, this.height);
    
    if(callback) callback(this.ctx);
  },
  
  drawTile(x, y, color) {
    this.ctx.fillStyle = color;
    this.ctx.fillRect(x * this.tileSize, y * this.tileSize, this.tileSize, this.tileSize);
  },
  
  drawPixelRect(x, y, w, h, color) {
    this.ctx.fillStyle = color;
    this.ctx.fillRect(x * this.tileSize, y * this.tileSize, w * this.tileSize, h * this.tileSize);
  },
  
  drawPixelSprite(x, y, pixels) {
    for(let py = 0; py < pixels.length; py++) {
      for(let px = 0; px < pixels[py].length; px++) {
        if(pixels[py][px]) {
          this.ctx.fillStyle = pixels[py][px];
          this.ctx.fillRect(
            x * this.tileSize + px * (this.tileSize / 4),
            y * this.tileSize + py * (this.tileSize / 4),
            this.tileSize / 4,
            this.tileSize / 4
          );
        }
      }
    }
  },
  
  drawText(x, y, text, color='#00ffff', size=1) {
    this.ctx.font = `${size * this.tileSize}px monospace`;
    this.ctx.fillStyle = color;
    this.ctx.fillText(text, x * this.tileSize, y * this.tileSize);
  },
  
  checkCollision(rect1, rect2) {
    return rect1.x < rect2.x + rect2.w &&
           rect1.x + rect1.w > rect2.x &&
           rect1.y < rect2.y + rect2.h &&
           rect1.y + rect1.h > rect2.y;
  },
  
  isKeyPressed(key) {
    return this.keys[key] || false;
  },
  
  clear() {
    this.ctx.fillStyle = '#0a0a0f';
    this.ctx.fillRect(0, 0, this.width, this.height);
  }
};
