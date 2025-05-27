import { PerlinNoise } from '../utils/PerlinNoise.js';
import { MapUtils } from '../utils/MapUtils.js';

export class BattleMapGenerator {
  constructor(options = {}) {
    this.width = options.width || 40;
    this.height = options.height || 30;
    this.cellSize = options.cellSize || 5; // 5ft squares for D&D
    this.seed = options.seed || MapUtils.generateSeed();
    this.terrainDensity = options.terrainDensity || 0.3;
    this.featureDensity = options.featureDensity || 0.2;
    this.theme = options.theme || 'forest'; // forest, desert, mountain, swamp, dungeon
  }

  generate() {
    const noise = new PerlinNoise(this.seed);
    const grid = this.initializeGrid();
    
    // Generate base terrain
    this.generateBaseTerrain(grid, noise);
    
    // Add theme-specific features
    this.addThemeFeatures(grid, noise);
    
    // Add tactical features
    this.addTacticalFeatures(grid);
    
    // Add cover and obstacles
    this.addCoverFeatures(grid);

    return {
      grid,
      width: this.width,
      height: this.height,
      cellSize: this.cellSize,
      theme: this.theme,
      seed: this.seed,
      type: 'battlemap'
    };
  }

  initializeGrid() {
    return Array(this.height).fill().map(() => 
      Array(this.width).fill().map(() => ({
        terrain: 'normal',
        feature: null,
        elevation: 0,
        cover: null,
        difficult: false
      }))
    );
  }

  generateBaseTerrain(grid, noise) {
    for (let y = 0; y < this.height; y++) {
      for (let x = 0; x < this.width; x++) {
        const elevation = noise.octaveNoise(x, y, 3, 0.5, 0.1);
        const terrainNoise = noise.octaveNoise(x + 1000, y + 1000, 2, 0.4, 0.2);
        
        grid[y][x].elevation = Math.floor(elevation * 5); // -2 to +2 elevation
        
        // Set base terrain based on theme and noise
        if (terrainNoise > 0.3) {
          grid[y][x].terrain = this.getRandomTerrain();
        }
      }
    }
  }

  getRandomTerrain() {
    const terrains = this.getThemeTerrains();
    return terrains[Math.floor(Math.random() * terrains.length)];
  }

  getThemeTerrains() {
    switch (this.theme) {
      case 'forest':
        return ['normal', 'difficult', 'water', 'tree'];
      case 'desert':
        return ['normal', 'sand', 'rock', 'difficult'];
      case 'mountain':
        return ['normal', 'rock', 'difficult', 'cliff'];
      case 'swamp':
        return ['normal', 'water', 'difficult', 'mud'];
      case 'dungeon':
        return ['normal', 'stone', 'rough', 'pillar'];
      default:
        return ['normal', 'difficult', 'rough'];
    }
  }

  addThemeFeatures(grid, noise) {
    for (let y = 0; y < this.height; y++) {
      for (let x = 0; x < this.width; x++) {
        const featureNoise = noise.octaveNoise(x + 2000, y + 2000, 2, 0.6, 0.15);
        
        if (featureNoise > 0.4 && Math.random() < this.featureDensity) {
          grid[y][x].feature = this.getThemeFeature();
        }
      }
    }
  }

  getThemeFeature() {
    const features = {
      forest: ['tree', 'boulder', 'stream', 'bush', 'log'],
      desert: ['cactus', 'rock_formation', 'oasis', 'dune', 'bones'],
      mountain: ['boulder', 'cliff', 'crevice', 'cave_entrance', 'scree'],
      swamp: ['tree', 'pond', 'mist', 'fallen_log', 'quicksand'],
      dungeon: ['pillar', 'statue', 'altar', 'pit', 'brazier']
    };
    
    const themeFeatures = features[this.theme] || features.forest;
    return themeFeatures[Math.floor(Math.random() * themeFeatures.length)];
  }

  addTacticalFeatures(grid) {
    // Add chokepoints
    this.addChokepoints(grid);
    
    // Add flanking opportunities
    this.addFlankingPaths(grid);
    
    // Add elevation changes
    this.addElevationFeatures(grid);
    
    // Add line of sight blockers
    this.addLOSBlockers(grid);
  }

  addChokepoints(grid) {
    const numChokepoints = Math.floor(Math.random() * 3) + 1;
    
    for (let i = 0; i < numChokepoints; i++) {
      const isVertical = Math.random() > 0.5;
      
      if (isVertical) {
        const x = Math.floor(Math.random() * (this.width - 4)) + 2;
        const startY = Math.floor(Math.random() * (this.height - 10)) + 2;
        const height = Math.floor(Math.random() * 6) + 4;
        
        for (let y = startY; y < startY + height && y < this.height; y++) {
          if (Math.random() > 0.3) { // Leave some gaps
            grid[y][x].feature = 'wall';
            grid[y][x].cover = 'full';
          }
        }
      } else {
        const y = Math.floor(Math.random() * (this.height - 4)) + 2;
        const startX = Math.floor(Math.random() * (this.width - 10)) + 2;
        const width = Math.floor(Math.random() * 6) + 4;
        
        for (let x = startX; x < startX + width && x < this.width; x++) {
          if (Math.random() > 0.3) {
            grid[y][x].feature = 'wall';
            grid[y][x].cover = 'full';
          }
        }
      }
    }
  }

  addFlankingPaths(grid) {
    // Add paths around the edges that provide flanking opportunities
    const edges = ['top', 'bottom', 'left', 'right'];
    const numPaths = Math.floor(Math.random() * 2) + 1;
    
    for (let i = 0; i < numPaths; i++) {
      const edge = edges[Math.floor(Math.random() * edges.length)];
      this.createFlankingPath(grid, edge);
    }
  }

  createFlankingPath(grid, edge) {
    const pathWidth = 2;
    const pathLength = Math.floor(Math.random() * 8) + 6;
    
    switch (edge) {
      case 'top':
        const startX = Math.floor(Math.random() * (this.width - pathLength));
        for (let x = startX; x < startX + pathLength; x++) {
          for (let y = 0; y < pathWidth; y++) {
            if (y < this.height) {
              grid[y][x].terrain = 'normal';
              grid[y][x].feature = null;
            }
          }
        }
        break;
      // Similar for other edges...
    }
  }

  addElevationFeatures(grid) {
    const numPlatforms = Math.floor(Math.random() * 3) + 1;
    
    for (let i = 0; i < numPlatforms; i++) {
      const centerX = Math.floor(Math.random() * this.width);
      const centerY = Math.floor(Math.random() * this.height);
      const radius = Math.floor(Math.random() * 4) + 2;
      const elevation = Math.floor(Math.random() * 3) + 1;
      
      for (let dy = -radius; dy <= radius; dy++) {
        for (let dx = -radius; dx <= radius; dx++) {
          const x = centerX + dx;
          const y = centerY + dy;
          
          if (x >= 0 && x < this.width && y >= 0 && y < this.height) {
            const distance = Math.sqrt(dx * dx + dy * dy);
            if (distance <= radius) {
              grid[y][x].elevation += elevation;
            }
          }
        }
      }
    }
  }

  addLOSBlockers(grid) {
    const numBlockers = Math.floor(Math.random() * 8) + 4;
    
    for (let i = 0; i < numBlockers; i++) {
      const x = Math.floor(Math.random() * this.width);
      const y = Math.floor(Math.random() * this.height);
      
      if (!grid[y][x].feature) {
        grid[y][x].feature = this.getLOSBlocker();
        grid[y][x].cover = Math.random() > 0.5 ? 'half' : 'three_quarters';
      }
    }
  }

  getLOSBlocker() {
    const blockers = {
      forest: ['tree', 'boulder', 'thicket'],
      desert: ['rock_formation', 'cactus', 'dune'],
      mountain: ['boulder', 'cliff', 'rock_pillar'],
      swamp: ['tree', 'mound', 'thick_mist'],
      dungeon: ['pillar', 'statue', 'wall']
    };
    
    const themeBlockers = blockers[this.theme] || blockers.forest;
    return themeBlockers[Math.floor(Math.random() * themeBlockers.length)];
  }

  addCoverFeatures(grid) {
    for (let y = 0; y < this.height; y++) {
      for (let x = 0; x < this.width; x++) {
        const cell = grid[y][x];
        
        // Assign cover based on features
        if (cell.feature && !cell.cover) {
          cell.cover = this.getCoverForFeature(cell.feature);
        }
        
        // Mark difficult terrain
        if (['difficult', 'mud', 'sand', 'rough'].includes(cell.terrain)) {
          cell.difficult = true;
        }
      }
    }
  }

  getCoverForFeature(feature) {
    const coverMap = {
      tree: 'three_quarters',
      boulder: 'half',
      wall: 'full',
      pillar: 'half',
      statue: 'half',
      rock_formation: 'three_quarters',
      thicket: 'half',
      cactus: 'half',
      cliff: 'full'
    };
    
    return coverMap[feature] || null;
  }

  // Get color for rendering
  getCellColor(cell) {
    // Base terrain color
    let color = this.getTerrainColor(cell.terrain);
    
    // Modify based on elevation
    if (cell.elevation > 0) {
      color = this.darkenColor(color, cell.elevation * 0.1);
    } else if (cell.elevation < 0) {
      color = this.lightenColor(color, Math.abs(cell.elevation) * 0.1);
    }
    
    return color;
  }

  getTerrainColor(terrain) {
    const colors = {
      normal: '#84cc16',     // Green grass
      difficult: '#65a30d',  // Dark green
      water: '#3b82f6',      // Blue
      sand: '#fbbf24',       // Yellow
      rock: '#6b7280',       // Gray
      stone: '#4b5563',      // Dark gray
      mud: '#92400e',        // Brown
      rough: '#a3a3a3',      // Light gray
      tree: '#166534',       // Dark green
      cliff: '#374151'       // Very dark gray
    };
    
    return colors[terrain] || colors.normal;
  }

  getFeatureColor(feature) {
    const colors = {
      tree: '#166534',
      boulder: '#6b7280',
      wall: '#374151',
      pillar: '#4b5563',
      statue: '#6b7280',
      altar: '#7c2d12',
      water: '#3b82f6',
      pit: '#1f2937'
    };
    
    return colors[feature] || '#6b7280';
  }

  darkenColor(color, factor) {
    const hex = color.replace('#', '');
    const r = Math.max(0, parseInt(hex.substr(0, 2), 16) * (1 - factor));
    const g = Math.max(0, parseInt(hex.substr(2, 2), 16) * (1 - factor));
    const b = Math.max(0, parseInt(hex.substr(4, 2), 16) * (1 - factor));
    
    return `#${Math.floor(r).toString(16).padStart(2, '0')}${Math.floor(g).toString(16).padStart(2, '0')}${Math.floor(b).toString(16).padStart(2, '0')}`;
  }

  lightenColor(color, factor) {
    const hex = color.replace('#', '');
    const r = Math.min(255, parseInt(hex.substr(0, 2), 16) + (255 * factor));
    const g = Math.min(255, parseInt(hex.substr(2, 2), 16) + (255 * factor));
    const b = Math.min(255, parseInt(hex.substr(4, 2), 16) + (255 * factor));
    
    return `#${Math.floor(r).toString(16).padStart(2, '0')}${Math.floor(g).toString(16).padStart(2, '0')}${Math.floor(b).toString(16).padStart(2, '0')}`;
  }
}