import { PerlinNoise } from '../utils/PerlinNoise.js';
import { MapUtils } from '../utils/MapUtils.js';

export class CityGenerator {
  constructor(options = {}) {
    this.width = options.width || 100;
    this.height = options.height || 100;
    this.seed = options.seed || MapUtils.generateSeed();
    this.citySize = options.citySize || 'medium'; // small, medium, large, metropolis
    this.style = options.style || 'medieval'; // medieval, renaissance, modern, fantasy
    this.districts = options.districts || true;
    this.walls = options.walls || true;
  }

  generate() {
    const noise = new PerlinNoise(this.seed);
    
    // Initialize grid
    const grid = this.initializeGrid();
    
    // Generate city layout
    const layout = this.generateCityLayout(noise);
    
    // Generate districts
    const districts = this.generateDistricts(layout);
    
    // Generate street network
    const streets = this.generateStreets(layout, districts);
    
    // Generate buildings
    const buildings = this.generateBuildings(grid, streets, districts);
    
    // Add city features
    this.addCityFeatures(grid, districts);
    
    // Add walls if enabled
    if (this.walls) {
      this.addCityWalls(grid, layout);
    }

    return {
      grid,
      layout,
      districts,
      streets,
      buildings,
      width: this.width,
      height: this.height,
      seed: this.seed,
      type: 'city'
    };
  }

  initializeGrid() {
    return Array(this.height).fill().map(() => 
      Array(this.width).fill().map(() => ({
        type: 'empty',
        building: null,
        district: null,
        street: false,
        feature: null
      }))
    );
  }

  generateCityLayout(noise) {
    const centerX = Math.floor(this.width / 2);
    const centerY = Math.floor(this.height / 2);
    
    // Determine city shape and size based on citySize
    const sizes = {
      small: { radius: 15, population: 500 },
      medium: { radius: 25, population: 2000 },
      large: { radius: 35, population: 8000 },
      metropolis: { radius: 45, population: 25000 }
    };
    
    const cityData = sizes[this.citySize];
    
    // Generate organic city boundary
    const boundary = [];
    const angleStep = Math.PI * 2 / 64;
    
    for (let angle = 0; angle < Math.PI * 2; angle += angleStep) {
      const noiseValue = noise.octaveNoise(
        Math.cos(angle) * 10, 
        Math.sin(angle) * 10, 
        3, 0.4, 0.1
      );
      
      const radius = cityData.radius + noiseValue * 8;
      const x = centerX + Math.cos(angle) * radius;
      const y = centerY + Math.sin(angle) * radius;
      
      boundary.push({ x, y });
    }

    return {
      center: { x: centerX, y: centerY },
      boundary,
      radius: cityData.radius,
      population: cityData.population
    };
  }

  generateDistricts(layout) {
    const districts = [];
    const center = layout.center;
    
    // Core districts based on city style
    const districtTypes = this.getDistrictTypes();
    
    // Generate district centers using Poisson disk sampling
    const districtCenters = this.generateDistrictCenters(layout, districtTypes.length);
    
    districtTypes.forEach((type, index) => {
      if (index < districtCenters.length) {
        districts.push({
          type,
          center: districtCenters[index],
          radius: this.getDistrictRadius(type),
          buildings: [],
          features: this.getDistrictFeatures(type)
        });
      }
    });

    return districts;
  }

  getDistrictTypes() {
    const baseDistricts = ['residential', 'commercial', 'crafts'];
    
    switch (this.citySize) {
      case 'small':
        return baseDistricts.slice(0, 2);
      case 'medium':
        return [...baseDistricts, 'noble', 'temple'];
      case 'large':
        return [...baseDistricts, 'noble', 'temple', 'military', 'entertainment'];
      case 'metropolis':
        return [...baseDistricts, 'noble', 'temple', 'military', 'entertainment', 'foreign', 'industrial'];
      default:
        return baseDistricts;
    }
  }

  generateDistrictCenters(layout, count) {
    const centers = [];
    const attempts = count * 10;
    const minDistance = layout.radius / 3;
    
    for (let i = 0; i < attempts && centers.length < count; i++) {
      const angle = Math.random() * Math.PI * 2;
      const distance = Math.random() * layout.radius * 0.7;
      
      const x = layout.center.x + Math.cos(angle) * distance;
      const y = layout.center.y + Math.sin(angle) * distance;
      
      // Check if point is inside city boundary
      if (this.isPointInCity({ x, y }, layout)) {
        // Check distance from other centers
        let validPlacement = true;
        for (const center of centers) {
          if (MapUtils.distance(x, y, center.x, center.y) < minDistance) {
            validPlacement = false;
            break;
          }
        }
        
        if (validPlacement) {
          centers.push({ x: Math.floor(x), y: Math.floor(y) });
        }
      }
    }
    
    return centers;
  }

  getDistrictRadius(type) {
    const radii = {
      residential: 12,
      commercial: 8,
      crafts: 10,
      noble: 15,
      temple: 6,
      military: 10,
      entertainment: 8,
      foreign: 8,
      industrial: 12
    };
    
    return radii[type] || 10;
  }

  getDistrictFeatures(type) {
    const features = {
      residential: ['houses', 'small_gardens', 'wells'],
      commercial: ['market_square', 'shops', 'warehouses', 'guild_halls'],
      crafts: ['workshops', 'forges', 'mills', 'storerooms'],
      noble: ['mansions', 'courtyards', 'private_gardens', 'fountains'],
      temple: ['temple', 'shrine', 'cemetery', 'monastery'],
      military: ['barracks', 'armory', 'training_grounds', 'watchtowers'],
      entertainment: ['taverns', 'theaters', 'fighting_pits', 'gambling_dens'],
      foreign: ['embassy', 'exotic_markets', 'foreign_quarter'],
      industrial: ['large_workshops', 'storage', 'loading_docks']
    };
    
    return features[type] || ['buildings'];
  }

  generateStreets(layout, districts) {
    const streets = [];
    
    // Main roads from center to city edge
    const majorRoads = this.generateMajorRoads(layout, districts);
    streets.push(...majorRoads);
    
    // Ring roads
    const ringRoads = this.generateRingRoads(layout);
    streets.push(...ringRoads);
    
    // District streets
    districts.forEach(district => {
      const districtStreets = this.generateDistrictStreets(district, layout);
      streets.push(...districtStreets);
    });
    
    return streets;
  }

  generateMajorRoads(layout, districts) {
    const roads = [];
    const center = layout.center;
    
    // Create roads to major districts
    districts.forEach(district => {
      if (['commercial', 'temple', 'noble'].includes(district.type)) {
        const road = this.createStraightRoad(center, district.center);
        roads.push(...road);
      }
    });
    
    // Add cross roads
    const directions = [
      { x: 1, y: 0 }, { x: -1, y: 0 }, 
      { x: 0, y: 1 }, { x: 0, y: -1 }
    ];
    
    directions.forEach(dir => {
      const road = this.createDirectionalRoad(center, dir, layout.radius * 0.8);
      roads.push(...road);
    });
    
    return roads;
  }

  generateRingRoads(layout) {
    const roads = [];
    const ringRadii = [layout.radius * 0.3, layout.radius * 0.6];
    
    ringRadii.forEach(radius => {
      const ringRoad = this.createRingRoad(layout.center, radius);
      roads.push(...ringRoad);
    });
    
    return roads;
  }

  createStraightRoad(start, end) {
    const road = [];
    const dx = end.x - start.x;
    const dy = end.y - start.y;
    const distance = Math.sqrt(dx * dx + dy * dy);
    const steps = Math.floor(distance);
    
    for (let i = 0; i <= steps; i++) {
      const t = i / steps;
      const x = Math.floor(start.x + dx * t);
      const y = Math.floor(start.y + dy * t);
      
      if (x >= 0 && x < this.width && y >= 0 && y < this.height) {
        road.push({ x, y });
      }
    }
    
    return road;
  }

  createDirectionalRoad(start, direction, length) {
    const road = [];
    
    for (let i = 0; i < length; i++) {
      const x = Math.floor(start.x + direction.x * i);
      const y = Math.floor(start.y + direction.y * i);
      
      if (x >= 0 && x < this.width && y >= 0 && y < this.height) {
        road.push({ x, y });
      }
    }
    
    return road;
  }

  createRingRoad(center, radius) {
    const road = [];
    const circumference = Math.PI * 2 * radius;
    const steps = Math.floor(circumference / 2);
    
    for (let i = 0; i < steps; i++) {
      const angle = (i / steps) * Math.PI * 2;
      const x = Math.floor(center.x + Math.cos(angle) * radius);
      const y = Math.floor(center.y + Math.sin(angle) * radius);
      
      if (x >= 0 && x < this.width && y >= 0 && y < this.height) {
        road.push({ x, y });
      }
    }
    
    return road;
  }

  generateDistrictStreets(district, layout) {
    const streets = [];
    // Generate local street network within district
    // Implementation would create grid or organic street patterns
    
    return streets;
  }

  generateBuildings(grid, streets, districts) {
    const buildings = [];
    
    // Mark streets on grid
    streets.forEach(street => {
      if (Array.isArray(street)) {
        street.forEach(point => {
          if (point.x >= 0 && point.x < this.width && 
              point.y >= 0 && point.y < this.height) {
            grid[point.y][point.x].street = true;
          }
        });
      }
    });
    
    // Generate buildings in each district
    districts.forEach(district => {
      const districtBuildings = this.generateDistrictBuildings(grid, district);
      buildings.push(...districtBuildings);
      
      // Assign district to grid cells
      this.assignDistrictToGrid(grid, district);
    });
    
    return buildings;
  }

  generateDistrictBuildings(grid, district) {
    const buildings = [];
    const buildingTypes = this.getBuildingTypesForDistrict(district.type);
    
    // Place buildings around district center
    for (let dy = -district.radius; dy <= district.radius; dy++) {
      for (let dx = -district.radius; dx <= district.radius; dx++) {
        const x = district.center.x + dx;
        const y = district.center.y + dy;
        
        if (x >= 0 && x < this.width && y >= 0 && y < this.height) {
          const distance = Math.sqrt(dx * dx + dy * dy);
          
          if (distance <= district.radius && !grid[y][x].street) {
            if (Math.random() < this.getBuildingDensity(district.type)) {
              const buildingType = buildingTypes[Math.floor(Math.random() * buildingTypes.length)];
              const building = {
                x, y,
                type: buildingType,
                district: district.type,
                size: this.getBuildingSize(buildingType)
              };
              
              buildings.push(building);
              grid[y][x].building = building;
              grid[y][x].type = 'building';
            }
          }
        }
      }
    }
    
    return buildings;
  }

  getBuildingTypesForDistrict(districtType) {
    const types = {
      residential: ['house', 'apartment', 'cottage'],
      commercial: ['shop', 'market_stall', 'warehouse', 'guild_hall'],
      crafts: ['workshop', 'forge', 'mill', 'bakery'],
      noble: ['mansion', 'estate', 'garden'],
      temple: ['temple', 'shrine', 'monastery'],
      military: ['barracks', 'armory', 'watchtower'],
      entertainment: ['tavern', 'theater', 'inn'],
      foreign: ['embassy', 'foreign_shop'],
      industrial: ['factory', 'storage', 'dock']
    };
    
    return types[districtType] || ['building'];
  }

  getBuildingDensity(districtType) {
    const densities = {
      residential: 0.6,
      commercial: 0.8,
      crafts: 0.5,
      noble: 0.3,
      temple: 0.4,
      military: 0.5,
      entertainment: 0.7,
      foreign: 0.6,
      industrial: 0.4
    };
    
    return densities[districtType] || 0.5;
  }

  getBuildingSize(buildingType) {
    const sizes = {
      house: 1,
      cottage: 1,
      apartment: 2,
      shop: 1,
      warehouse: 3,
      workshop: 2,
      mansion: 4,
      temple: 3,
      barracks: 3,
      tavern: 2
    };
    
    return sizes[buildingType] || 1;
  }

  assignDistrictToGrid(grid, district) {
    for (let dy = -district.radius; dy <= district.radius; dy++) {
      for (let dx = -district.radius; dx <= district.radius; dx++) {
        const x = district.center.x + dx;
        const y = district.center.y + dy;
        
        if (x >= 0 && x < this.width && y >= 0 && y < this.height) {
          const distance = Math.sqrt(dx * dx + dy * dy);
          if (distance <= district.radius) {
            grid[y][x].district = district.type;
          }
        }
      }
    }
  }

  addCityFeatures(grid, districts) {
    // Add major landmarks
    districts.forEach(district => {
      if (district.type === 'temple') {
        this.addLandmark(grid, district.center, 'grand_temple');
      } else if (district.type === 'noble') {
        this.addLandmark(grid, district.center, 'palace');
      } else if (district.type === 'commercial') {
        this.addLandmark(grid, district.center, 'market_square');
      }
    });
  }

  addLandmark(grid, center, type) {
    const size = type === 'palace' ? 3 : 2;
    
    for (let dy = -size; dy <= size; dy++) {
      for (let dx = -size; dx <= size; dx++) {
        const x = center.x + dx;
        const y = center.y + dy;
        
        if (x >= 0 && x < this.width && y >= 0 && y < this.height) {
          grid[y][x].feature = type;
          grid[y][x].type = 'landmark';
        }
      }
    }
  }

  addCityWalls(grid, layout) {
    const wallPoints = this.generateWallPoints(layout);
    
    wallPoints.forEach(point => {
      if (point.x >= 0 && point.x < this.width && 
          point.y >= 0 && point.y < this.height) {
        grid[point.y][point.x].type = 'wall';
        grid[point.y][point.x].feature = 'city_wall';
      }
    });
  }

  generateWallPoints(layout) {
    const points = [];
    const wallRadius = layout.radius + 5;
    
    layout.boundary.forEach((point, index) => {
      const nextPoint = layout.boundary[(index + 1) % layout.boundary.length];
      const wallSegment = this.createStraightRoad(point, nextPoint);
      points.push(...wallSegment);
    });
    
    return points;
  }

  isPointInCity(point, layout) {
    // Simple distance check for now
    const distance = MapUtils.distance(
      point.x, point.y, 
      layout.center.x, layout.center.y
    );
    return distance <= layout.radius;
  }

  // Get color for rendering
  getCellColor(cell) {
    if (cell.type === 'wall') return '#374151';
    if (cell.type === 'building') return this.getBuildingColor(cell.building);
    if (cell.type === 'landmark') return '#7c2d12';
    if (cell.street) return '#6b7280';
    if (cell.district) return this.getDistrictColor(cell.district);
    
    return '#84cc16'; // Default grass
  }

  getBuildingColor(building) {
    const colors = {
      house: '#8b5cf6',
      shop: '#f59e0b',
      temple: '#dc2626',
      mansion: '#7c3aed',
      workshop: '#ea580c',
      tavern: '#16a34a'
    };
    
    return colors[building?.type] || '#6b7280';
  }

  getDistrictColor(district) {
    const colors = {
      residential: '#a3e635',
      commercial: '#fbbf24',
      noble: '#8b5cf6',
      temple: '#f87171',
      military: '#6b7280',
      crafts: '#ea580c'
    };
    
    return colors[district] || '#84cc16';
  }
}