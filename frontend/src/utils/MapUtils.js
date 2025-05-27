// Utility functions for map generation
export const MapUtils = {
  // Generate a random seed
  generateSeed() {
    return Math.floor(Math.random() * 1000000);
  },

  // Seeded random number generator
  seededRandom(seed) {
    let x = Math.sin(seed) * 10000;
    return x - Math.floor(x);
  },

  // Clamp value between min and max
  clamp(value, min, max) {
    return Math.min(Math.max(value, min), max);
  },

  // Linear interpolation
  lerp(a, b, t) {
    return a + (b - a) * t;
  },

  // Distance between two points
  distance(x1, y1, x2, y2) {
    return Math.sqrt((x2 - x1) ** 2 + (y2 - y1) ** 2);
  },

  // Convert world coordinates to grid coordinates
  worldToGrid(x, y, cellSize = 5) {
    return {
      x: Math.floor(x / cellSize),
      y: Math.floor(y / cellSize)
    };
  },

  // Convert grid coordinates to world coordinates
  gridToWorld(gridX, gridY, cellSize = 5) {
    return {
      x: gridX * cellSize,
      y: gridY * cellSize
    };
  },

  // Generate color from height map
  getTerrainColor(height) {
    if (height < 0.1) return '#1e40af'; // Deep water
    if (height < 0.3) return '#3b82f6'; // Water
    if (height < 0.4) return '#fbbf24'; // Beach
    if (height < 0.6) return '#22c55e'; // Grass
    if (height < 0.8) return '#166534'; // Forest
    if (height < 0.9) return '#78716c'; // Mountain
    return '#f3f4f6'; // Snow
  },

  // Get biome based on temperature and humidity
  getBiome(temperature, humidity) {
    if (temperature < 0.2) {
      return humidity < 0.5 ? 'tundra' : 'taiga';
    } else if (temperature < 0.6) {
      if (humidity < 0.3) return 'grassland';
      if (humidity < 0.7) return 'forest';
      return 'swamp';
    } else {
      if (humidity < 0.2) return 'desert';
      if (humidity < 0.6) return 'savanna';
      return 'jungle';
    }
  },

  // Get biome color
  getBiomeColor(biome) {
    const colors = {
      'tundra': '#e5e7eb',
      'taiga': '#065f46',
      'grassland': '#84cc16',
      'forest': '#166534',
      'swamp': '#4c7c59',
      'desert': '#fbbf24',
      'savanna': '#ca8a04',
      'jungle': '#14532d'
    };
    return colors[biome] || '#22c55e';
  },

  // Flood fill algorithm
  floodFill(grid, startX, startY, targetValue, newValue) {
    if (targetValue === newValue) return;
    
    const width = grid[0].length;
    const height = grid.length;
    const stack = [{x: startX, y: startY}];
    
    while (stack.length > 0) {
      const {x, y} = stack.pop();
      
      if (x < 0 || x >= width || y < 0 || y >= height) continue;
      if (grid[y][x] !== targetValue) continue;
      
      grid[y][x] = newValue;
      
      stack.push({x: x + 1, y: y});
      stack.push({x: x - 1, y: y});
      stack.push({x: x, y: y + 1});
      stack.push({x: x, y: y - 1});
    }
  },

  // A* pathfinding algorithm
  findPath(grid, start, end, walkableValues = [0, 1, 2]) {
    const width = grid[0].length;
    const height = grid.length;
    
    const openSet = [start];
    const closedSet = new Set();
    const gScore = new Map();
    const fScore = new Map();
    const cameFrom = new Map();
    
    const key = (x, y) => `${x},${y}`;
    const heuristic = (a, b) => Math.abs(a.x - b.x) + Math.abs(a.y - b.y);
    
    gScore.set(key(start.x, start.y), 0);
    fScore.set(key(start.x, start.y), heuristic(start, end));
    
    while (openSet.length > 0) {
      // Find node with lowest fScore
      let current = openSet.reduce((a, b) => 
        fScore.get(key(a.x, a.y)) < fScore.get(key(b.x, b.y)) ? a : b
      );
      
      if (current.x === end.x && current.y === end.y) {
        // Reconstruct path
        const path = [current];
        while (cameFrom.has(key(current.x, current.y))) {
          current = cameFrom.get(key(current.x, current.y));
          path.unshift(current);
        }
        return path;
      }
      
      openSet.splice(openSet.indexOf(current), 1);
      closedSet.add(key(current.x, current.y));
      
      // Check neighbors
      const neighbors = [
        {x: current.x + 1, y: current.y},
        {x: current.x - 1, y: current.y},
        {x: current.x, y: current.y + 1},
        {x: current.x, y: current.y - 1}
      ];
      
      for (const neighbor of neighbors) {
        if (neighbor.x < 0 || neighbor.x >= width || 
            neighbor.y < 0 || neighbor.y >= height) continue;
        if (!walkableValues.includes(grid[neighbor.y][neighbor.x])) continue;
        if (closedSet.has(key(neighbor.x, neighbor.y))) continue;
        
        const tentativeGScore = gScore.get(key(current.x, current.y)) + 1;
        
        if (!openSet.some(n => n.x === neighbor.x && n.y === neighbor.y)) {
          openSet.push(neighbor);
        } else if (tentativeGScore >= gScore.get(key(neighbor.x, neighbor.y))) {
          continue;
        }
        
        cameFrom.set(key(neighbor.x, neighbor.y), current);
        gScore.set(key(neighbor.x, neighbor.y), tentativeGScore);
        fScore.set(key(neighbor.x, neighbor.y), 
          tentativeGScore + heuristic(neighbor, end));
      }
    }
    
    return []; // No path found
  }
};