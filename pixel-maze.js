const PixelMaze = {
  engine: null,
  map: [],
  width: 0,
  height: 0,
  player: { x: 1, y: 1, dir: 0 },
  exit: { x: 0, y: 0 },
  items: [],
  collectedItems: [],
  onComplete: null,
  onItemCollect: null,
  timeLimit: 0,
  timeLeft: 0,
  startTime: 0,
  
  colors: {
    wall: '#1a1a2e',
    floor: '#0f0f1a',
    player: '#00ffff',
    exit: '#ff00ff',
    item: '#ffff00',
    visited: '#16213e'
  },
  
  playerSprite: [
    ['', '', '#00ffff', '#00ffff', '', ''],
    ['', '#00ffff', '#00ffff', '#00ffff', '#00ffff', ''],
    ['#00ffff', '#00ffff', '#00ffff', '#00ffff', '#00ffff', '#00ffff'],
    ['', '#00ffff', '#00ffff', '#00ffff', '#00ffff', ''],
    ['', '', '#00ffff', '#00ffff', '', '']
  ],
  
  init(canvasId, mapData, options={}) {
    this.map = mapData;
    this.height = mapData.length;
    this.width = mapData[0].length;
    this.engine = Object.create(MiniGame);
    this.engine.init(canvasId, this.width, this.height, 16);
    
    this.player = { x: 1, y: 1 };
    this.items = [];
    this.collectedItems = [];
    this.timeLimit = options.timeLimit || 0;
    this.onComplete = options.onComplete || null;
    this.onItemCollect = options.onItemCollect || null;
    
    this.findExit();
    this.findItems();
  },
  
  findExit() {
    for(let y = 0; y < this.height; y++) {
      for(let x = 0; x < this.width; x++) {
        if(this.map[y][x] === 2) {
          this.exit = { x, y };
          return;
        }
      }
    }
  },
  
  findItems() {
    this.items = [];
    for(let y = 0; y < this.height; y++) {
      for(let x = 0; x < this.width; x++) {
        if(this.map[y][x] === 3) {
          this.items.push({ x, y, collected: false });
        }
      }
    }
  },
  
  start() {
    this.startTime = Date.now();
    this.timeLeft = this.timeLimit;
    this.engine.start(this.update.bind(this), this.render.bind(this));
  },
  
  stop() {
    this.engine.stop();
  },
  
  update(delta) {
    const speed = 3;
    let dx = 0, dy = 0;
    
    if(this.engine.isKeyPressed('w') || this.engine.isKeyPressed('arrowup')) dy = -1;
    if(this.engine.isKeyPressed('s') || this.engine.isKeyPressed('arrowdown')) dy = 1;
    if(this.engine.isKeyPressed('a') || this.engine.isKeyPressed('arrowleft')) dx = -1;
    if(this.engine.isKeyPressed('d') || this.engine.isKeyPressed('arrowright')) dx = 1;
    
    if(dx !== 0 || dy !== 0) {
      const newX = this.player.x + dx * speed * delta;
      const newY = this.player.y + dy * speed * delta;
      
      if(!this.isWall(Math.floor(newX), Math.floor(this.player.y))) {
        this.player.x = newX;
      }
      if(!this.isWall(Math.floor(this.player.x), Math.floor(newY))) {
        this.player.y = newY;
      }
    }
    
    this.checkItems();
    this.checkExit();
    
    if(this.timeLimit > 0) {
      this.timeLeft = Math.max(0, this.timeLimit - ((Date.now() - this.startTime) / 1000));
      if(this.timeLeft <= 0) {
        this.stop();
        if(this.onComplete) this.onComplete(false, this.collectedItems);
      }
    }
  },
  
  isWall(x, y) {
    if(x < 0 || x >= this.width || y < 0 || y >= this.height) return true;
    return this.map[Math.floor(y)][Math.floor(x)] === 1;
  },
  
  checkItems() {
    for(let item of this.items) {
      if(!item.collected && this.distance(this.player, item) < 0.5) {
        item.collected = true;
        this.collectedItems.push(item);
        if(this.onItemCollect) this.onItemCollect(item);
      }
    }
  },
  
  checkExit() {
    if(this.distance(this.player, this.exit) < 0.5) {
      this.stop();
      if(this.onComplete) this.onComplete(true, this.collectedItems);
    }
  },
  
  distance(p1, p2) {
    return Math.sqrt((p1.x - p2.x) ** 2 + (p1.y - p2.y) ** 2);
  },
  
  render(ctx) {
    for(let y = 0; y < this.height; y++) {
      for(let x = 0; x < this.width; x++) {
        const tile = this.map[y][x];
        if(tile === 1) {
          this.engine.drawTile(x, y, this.colors.wall);
          this.drawWallDetail(x, y);
        } else {
          this.engine.drawTile(x, y, this.colors.floor);
        }
      }
    }
    
    for(let item of this.items) {
      if(!item.collected) {
        this.drawItem(item.x, item.y);
      }
    }
    
    this.drawExit(this.exit.x, this.exit.y);
    this.drawPlayer(this.player.x, this.player.y);
    
    if(this.timeLimit > 0) {
      this.engine.drawText(1, this.height - 1, `TIME: ${Math.ceil(this.timeLeft)}`, '#ff0000', 1);
    }
    
    this.engine.drawText(1, 1, `ITEMS: ${this.collectedItems.length}/${this.items.length}`, '#ffff00', 1);
  },
  
  drawWallDetail(x, y) {
    const ctx = this.engine.ctx;
    const ts = this.engine.tileSize;
    
    ctx.strokeStyle = '#2a2a4e';
    ctx.lineWidth = 1;
    ctx.strokeRect(x * ts + 2, y * ts + 2, ts - 4, ts - 4);
    
    if(Math.random() > 0.7) {
      ctx.fillStyle = '#151530';
      ctx.fillRect(x * ts + 4, y * ts + 4, ts - 8, ts - 8);
    }
  },
  
  drawPlayer(x, y) {
    const ts = this.engine.tileSize;
    const ctx = this.engine.ctx;
    
    ctx.fillStyle = this.colors.player;
    ctx.shadowColor = this.colors.player;
    ctx.shadowBlur = 10;
    
    ctx.beginPath();
    ctx.arc(x * ts + ts/2, y * ts + ts/2, ts/2 - 2, 0, Math.PI * 2);
    ctx.fill();
    
    ctx.fillStyle = '#ffffff';
    ctx.beginPath();
    ctx.arc(x * ts + ts/2 - 3, y * ts + ts/2 - 2, 2, 0, Math.PI * 2);
    ctx.arc(x * ts + ts/2 + 3, y * ts + ts/2 - 2, 2, 0, Math.PI * 2);
    ctx.fill();
    
    ctx.shadowBlur = 0;
  },
  
  drawExit(x, y) {
    const ts = this.engine.tileSize;
    const ctx = this.engine.ctx;
    
    const gradient = ctx.createRadialGradient(
      x * ts + ts/2, y * ts + ts/2, 0,
      x * ts + ts/2, y * ts + ts/2, ts
    );
    gradient.addColorStop(0, '#ff00ff');
    gradient.addColorStop(0.5, '#aa00aa');
    gradient.addColorStop(1, 'transparent');
    
    ctx.fillStyle = gradient;
    ctx.fillRect(x * ts, y * ts, ts, ts);
    
    ctx.fillStyle = '#ff00ff';
    ctx.font = `${ts}px monospace`;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText('★', x * ts + ts/2, y * ts + ts/2);
  },
  
  drawItem(x, y) {
    const ts = this.engine.tileSize;
    const ctx = this.engine.ctx;
    const time = Date.now() / 500;
    
    ctx.fillStyle = this.colors.item;
    ctx.shadowColor = this.colors.item;
    ctx.shadowBlur = 8;
    
    ctx.beginPath();
    ctx.arc(x * ts + ts/2, y * ts + ts/2 + Math.sin(time) * 2, ts/4, 0, Math.PI * 2);
    ctx.fill();
    
    ctx.shadowBlur = 0;
  }
};
