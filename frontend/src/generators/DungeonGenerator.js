import { BSPDungeon } from '../utils/BSP.js';
import { MapUtils } from '../utils/MapUtils.js';

export class DungeonGenerator {
  constructor(options = {}) {
    this.width = options.width || 50;
    this.height = options.height || 50;
    this.maxDepth = options.maxDepth || 4;
    this.minRoomSize = options.minRoomSize || 6;
    this.seed = options.seed || MapUtils.generateSeed();
    this.roomDensity = options.roomDensity || 0.7;
  }

  generate() {
    // Set up seeded random
    Math.seedrandom = (seed) => {
      Math.random = () => MapUtils.seededRandom(seed++);
    };
    Math.seedrandom(this.seed);

    const bsp = new BSPDungeon(this.width, this.height, this.maxDepth, this.minRoomSize);
    const grid = bsp.generate();
    
    // Add doors
    this.addDoors(grid);
    
    // Add features
    this.addFeatures(grid);

    return {
      grid,
      rooms: bsp.root.getRooms(),
      seed: this.seed,
      type: 'dungeon'
    };
  }

  addDoors(grid) {
    const height = grid.length;
    const width = grid[0].length;

    for (let y = 1; y < height - 1; y++) {
      for (let x = 1; x < width - 1; x++) {
        // Check if this is a wall between a room and corridor
        if (grid[y][x] === 0) {
          const neighbors = [
            grid[y-1][x], grid[y+1][x], // vertical neighbors
            grid[y][x-1], grid[y][x+1]  // horizontal neighbors
          ];

          // Check for room-corridor adjacency
          const hasRoom = neighbors.includes(1);
          const hasCorridor = neighbors.includes(2);

          if (hasRoom && hasCorridor && Math.random() < 0.3) {
            grid[y][x] = 3; // Door
          }
        }
      }
    }
  }

  addFeatures(grid) {
    const rooms = this.getRooms(grid);
    
    rooms.forEach((room, index) => {
      if (Math.random() < 0.1) {
        // Add stairs (entrance/exit)
        const centerX = Math.floor(room.x + room.width / 2);
        const centerY = Math.floor(room.y + room.height / 2);
        grid[centerY][centerX] = index === 0 ? 4 : 5; // 4 = stairs down, 5 = stairs up
      }
      
      // Add occasional pillars in large rooms
      if (room.width > 8 && room.height > 8 && Math.random() < 0.3) {
        const pillarX = room.x + 2 + Math.floor(Math.random() * (room.width - 4));
        const pillarY = room.y + 2 + Math.floor(Math.random() * (room.height - 4));
        grid[pillarY][pillarX] = 6; // Pillar
      }
    });
  }

  getRooms(grid) {
    const rooms = [];
    const height = grid.length;
    const width = grid[0].length;
    const visited = Array(height).fill().map(() => Array(width).fill(false));

    for (let y = 0; y < height; y++) {
      for (let x = 0; x < width; x++) {
        if (grid[y][x] === 1 && !visited[y][x]) {
          const room = this.floodFillRoom(grid, visited, x, y);
          if (room.width > 2 && room.height > 2) {
            rooms.push(room);
          }
        }
      }
    }

    return rooms;
  }

  floodFillRoom(grid, visited, startX, startY) {
    const height = grid.length;
    const width = grid[0].length;
    const stack = [{x: startX, y: startY}];
    let minX = startX, maxX = startX;
    let minY = startY, maxY = startY;

    while (stack.length > 0) {
      const {x, y} = stack.pop();
      
      if (x < 0 || x >= width || y < 0 || y >= height) continue;
      if (visited[y][x] || grid[y][x] !== 1) continue;
      
      visited[y][x] = true;
      minX = Math.min(minX, x);
      maxX = Math.max(maxX, x);
      minY = Math.min(minY, y);
      maxY = Math.max(maxY, y);
      
      stack.push({x: x + 1, y: y});
      stack.push({x: x - 1, y: y});
      stack.push({x: x, y: y + 1});
      stack.push({x: x, y: y - 1});
    }

    return {
      x: minX,
      y: minY,
      width: maxX - minX + 1,
      height: maxY - minY + 1
    };
  }

  // Get tile type for rendering
  getTileType(value) {
    switch (value) {
      case 0: return 'wall';
      case 1: return 'floor';
      case 2: return 'corridor';
      case 3: return 'door';
      case 4: return 'stairs_down';
      case 5: return 'stairs_up';
      case 6: return 'pillar';
      default: return 'wall';
    }
  }

  // Get color for tile
  getTileColor(value) {
    switch (value) {
      case 0: return '#374151'; // Dark gray wall
      case 1: return '#f3f4f6'; // Light floor
      case 2: return '#e5e7eb'; // Corridor
      case 3: return '#92400e'; // Brown door
      case 4: return '#1e40af'; // Blue stairs down
      case 5: return '#dc2626'; // Red stairs up
      case 6: return '#6b7280'; // Gray pillar
      default: return '#374151';
    }
  }
}