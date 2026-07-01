const AdventureMap = {
  engine: null,
  map: [],
  width: 0,
  height: 0,
  player: { x: 0, y: 0 },
  rooms: [],
  npcs: [],
  items: [],
  events: [],
  currentRoom: null,
  visitedRooms: [],
  onRoomEnter: null,
  onItemCollect: null,
  onNpcInteract: null,
  
  colors: {
    wall: '#2d1b4e',
    floor: '#1a0a2e',
    player: '#00ff88',
    room: '#2a1a4a',
    item: '#ffff00',
    npc: '#ff66aa',
    door: '#4a3a6a'
  },
  
  init(canvasId, mapData, options={}) {
    this.map = mapData;
    this.height = mapData.length;
    this.width = mapData[0].length;
    this.engine = Object.create(MiniGame);
    this.engine.init(canvasId, this.width, this.height, 16);
    
    this.player = { x: 0, y: 0 };
    this.rooms = [];
    this.npcs = [];
    this.items = [];
    this.events = [];
    this.visitedRooms = [];
    this.onRoomEnter = options.onRoomEnter || null;
    this.onItemCollect = options.onItemCollect || null;
    this.onNpcInteract = options.onNpcInteract || null;
    
    this.parseMap();
  },
  
  parseMap() {
    let roomId = 0;
    for(let y = 0; y < this.height; y++) {
      for(let x = 0; x < this.width; x++) {
        const tile = this.map[y][x];
        if(tile === 0) continue;
        
        if(tile === 2) {
          this.player = { x, y };
        } else if(tile === 3) {
          this.items.push({ x, y, id: `item_${x}_${y}`, collected: false });
        } else if(tile === 4) {
          this.npcs.push({ x, y, id: `npc_${x}_${y}`, name: '???', interacted: false });
        } else if(tile >= 10) {
          const roomNum = tile - 10;
          if(!this.rooms.find(r => r.id === roomNum)) {
            this.rooms.push({ id: roomNum, name: '', tiles: [] });
          }
          this.rooms.find(r => r.id === roomNum).tiles.push({ x, y });
        }
      }
    }
    
    this.currentRoom = this.findRoomAt(this.player.x, this.player.y);
    if(this.currentRoom) this.visitedRooms.push(this.currentRoom.id);
  },
  
  findRoomAt(x, y) {
    return this.rooms.find(r => r.tiles.some(t => t.x === x && t.y === y));
  },
  
  start() {
    this.engine.start(this.update.bind(this), this.render.bind(this));
  },
  
  stop() {
    this.engine.stop();
  },
  
  update(delta) {
    const speed = 5;
    let dx = 0, dy = 0;
    
    if(this.engine.isKeyPressed('w') || this.engine.isKeyPressed('arrowup')) dy = -1;
    if(this.engine.isKeyPressed('s') || this.engine.isKeyPressed('arrowdown')) dy = 1;
    if(this.engine.isKeyPressed('a') || this.engine.isKeyPressed('arrowleft')) dx = -1;
    if(this.engine.isKeyPressed('d') || this.engine.isKeyPressed('arrowright')) dx = 1;
    
    if(dx !== 0 || dy !== 0) {
      const moveAmount = speed * delta;
      const targetX = this.player.x + dx * moveAmount;
      const targetY = this.player.y + dy * moveAmount;
      const currentTileX = Math.floor(this.player.x);
      const currentTileY = Math.floor(this.player.y);
      const nextTileX = currentTileX + dx;
      const nextTileY = currentTileY + dy;
      
      if(this.isWalkable(nextTileX, nextTileY)) {
        this.player.x = targetX;
        this.player.y = targetY;
        
        const newTileX = Math.round(this.player.x);
        const newTileY = Math.round(this.player.y);
        
        const newRoom = this.findRoomAt(newTileX, newTileY);
        if(newRoom && newRoom.id !== this.currentRoom?.id) {
          this.currentRoom = newRoom;
          if(!this.visitedRooms.includes(newRoom.id)) {
            this.visitedRooms.push(newRoom.id);
          }
          if(this.onRoomEnter) this.onRoomEnter(newRoom);
        }
        
        this.checkItems();
      }
    }
    
    if(this.engine.isKeyPressed('e')) {
      this.checkNpc();
    }
  },
  
  isWalkable(x, y) {
    if(x < 0 || x >= this.width || y < 0 || y >= this.height) return false;
    const tile = this.map[y][x];
    return tile !== 1 && tile !== 5;
  },
  
  checkItems() {
    const tileX = Math.round(this.player.x);
    const tileY = Math.round(this.player.y);
    for(let item of this.items) {
      if(!item.collected && item.x === tileX && item.y === tileY) {
        item.collected = true;
        if(this.onItemCollect) this.onItemCollect(item);
      }
    }
  },
  
  checkNpc() {
    const tileX = Math.round(this.player.x);
    const tileY = Math.round(this.player.y);
    for(let npc of this.npcs) {
      if(npc.x === tileX && npc.y === tileY) {
        if(this.onNpcInteract) this.onNpcInteract(npc);
        break;
      }
    }
  },
  
  render(ctx) {
    for(let y = 0; y < this.height; y++) {
      for(let x = 0; x < this.width; x++) {
        const tile = this.map[y][x];
        this.drawTile(x, y, tile);
      }
    }
    
    for(let item of this.items) {
      if(!item.collected) {
        this.drawItem(item.x, item.y);
      }
    }
    
    for(let npc of this.npcs) {
      this.drawNpc(npc.x, npc.y);
    }
    
    this.drawPlayer(this.player.x, this.player.y);
    
    if(this.currentRoom) {
      this.engine.drawText(1, this.height - 1, `ROOM: ${this.currentRoom.name || 'Unknown'}`, '#00ff88', 1);
    }
    
    this.engine.drawText(1, 1, 'Press E to interact', '#666666', 1);
  },
  
  drawTile(x, y, tile) {
    let color = this.colors.floor;
    
    if(tile === 1) {
      color = this.colors.wall;
    } else if(tile === 5) {
      color = this.colors.door;
    } else if(tile >= 10) {
      color = this.colors.room;
    }
    
    this.engine.drawTile(x, y, color);
    
    if(tile === 1) {
      this.drawWallPattern(x, y);
    } else if(tile === 5) {
      this.drawDoor(x, y);
    }
  },
  
  drawWallPattern(x, y) {
    const ctx = this.engine.ctx;
    const ts = this.engine.tileSize;
    
    ctx.strokeStyle = '#4a2a6a';
    ctx.lineWidth = 1;
    
    if(x % 2 === 0 && y % 2 === 0) {
      ctx.strokeRect(x * ts + 2, y * ts + 2, ts - 4, ts - 4);
    }
    
    if(Math.random() > 0.8) {
      ctx.fillStyle = '#3a2a5a';
      ctx.fillRect(x * ts + 4, y * ts + 4, 4, 4);
    }
  },
  
  drawDoor(x, y) {
    const ctx = this.engine.ctx;
    const ts = this.engine.tileSize;
    
    ctx.fillStyle = '#5a4a7a';
    ctx.fillRect(x * ts + 3, y * ts + 2, ts - 6, ts - 4);
    
    ctx.fillStyle = '#3a2a5a';
    ctx.beginPath();
    ctx.arc(x * ts + ts/2, y * ts + ts/2, 3, 0, Math.PI * 2);
    ctx.fill();
  },
  
  drawPlayer(x, y) {
    const ts = this.engine.tileSize;
    const ctx = this.engine.ctx;
    
    ctx.fillStyle = this.colors.player;
    ctx.shadowColor = this.colors.player;
    ctx.shadowBlur = 10;
    
    ctx.fillRect(x * ts + 4, y * ts + 4, ts - 8, ts - 8);
    
    ctx.fillStyle = '#ffffff';
    ctx.fillRect(x * ts + 6, y * ts + 6, 2, 2);
    ctx.fillRect(x * ts + ts - 8, y * ts + 6, 2, 2);
    
    ctx.shadowBlur = 0;
  },
  
  drawItem(x, y) {
    const ts = this.engine.tileSize;
    const ctx = this.engine.ctx;
    const time = Date.now() / 300;
    
    ctx.fillStyle = this.colors.item;
    ctx.shadowColor = this.colors.item;
    ctx.shadowBlur = 6;
    
    ctx.beginPath();
    ctx.moveTo(x * ts + ts/2, y * ts + ts/4 + Math.sin(time) * 2);
    ctx.lineTo(x * ts + ts * 0.8, y * ts + ts * 0.7);
    ctx.lineTo(x * ts + ts * 0.2, y * ts + ts * 0.7);
    ctx.closePath();
    ctx.fill();
    
    ctx.shadowBlur = 0;
  },
  
  drawNpc(x, y) {
    const ts = this.engine.tileSize;
    const ctx = this.engine.ctx;
    const time = Date.now() / 500;
    
    ctx.fillStyle = this.colors.npc;
    ctx.shadowColor = this.colors.npc;
    ctx.shadowBlur = 8;
    
    ctx.beginPath();
    ctx.arc(x * ts + ts/2, y * ts + ts/2 + Math.sin(time) * 1, ts/3, 0, Math.PI * 2);
    ctx.fill();
    
    ctx.fillStyle = '#ffffff';
    ctx.beginPath();
    ctx.arc(x * ts + ts/2 - 3, y * ts + ts/2 - 2, 2, 0, Math.PI * 2);
    ctx.arc(x * ts + ts/2 + 3, y * ts + ts/2 - 2, 2, 0, Math.PI * 2);
    ctx.fill();
    
    ctx.fillStyle = '#ff3366';
    ctx.beginPath();
    ctx.arc(x * ts + ts/2, y * ts + ts/2 + 2, 1.5, 0, Math.PI * 2);
    ctx.fill();
    
    ctx.shadowBlur = 0;
  },
  
  setRoomName(roomId, name) {
    const room = this.rooms.find(r => r.id === roomId);
    if(room) room.name = name;
  },
  
  setNpcName(npcId, name) {
    const npc = this.npcs.find(n => n.id === npcId);
    if(npc) npc.name = name;
  }
};
