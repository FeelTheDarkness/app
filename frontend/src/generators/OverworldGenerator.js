import { PerlinNoise } from '../utils/PerlinNoise.js';
import { MapUtils } from '../utils/MapUtils.js';

export class OverworldGenerator {
  constructor(options = {}) {
    this.width = options.width || 200;
    this.height = options.height || 200;
    this.seed = options.seed || MapUtils.generateSeed();
    this.scale = options.scale || 0.05;
    this.octaves = options.octaves || 4;
    this.persistence = options.persistence || 0.5;
    this.lacunarity = options.lacunarity || 2.0;
    this.seaLevel = options.seaLevel || 0.3;
    this.biomeVariation = options.biomeVariation || 0.7;
  }

  generate() {
    const noise = new PerlinNoise(this.seed);
    const tempNoise = new PerlinNoise(this.seed + 1000);
    const humidityNoise = new PerlinNoise(this.seed + 2000);
    
    const heightMap = this.generateHeightMap(noise);
    const temperatureMap = this.generateTemperatureMap(tempNoise, heightMap);
    const humidityMap = this.generateHumidityMap(humidityNoise, heightMap);
    const biomeMap = this.generateBiomeMap(temperatureMap, humidityMap, heightMap);
    
    // Generate features
    const rivers = this.generateRivers(heightMap);
    const settlements = this.generateSettlements(heightMap, biomeMap);
    const roads = this.generateRoads(settlements, heightMap);

    return {
      heightMap,
      temperatureMap,
      humidityMap,
      biomeMap,
      rivers,
      settlements,
      roads,
      seed: this.seed,
      type: 'overworld'
    };
  }

  generateHeightMap(noise) {
    const heightMap = Array(this.height).fill().map(() => Array(this.width).fill(0));
    
    for (let y = 0; y < this.height; y++) {
      for (let x = 0; x < this.width; x++) {
        let height = noise.octaveNoise(
          x, y, 
          this.octaves, 
          this.persistence, 
          this.scale
        );
        
        // Add island effect (optional)
        const centerX = this.width / 2;
        const centerY = this.height / 2;
        const maxDist = Math.sqrt(centerX * centerX + centerY * centerY);
        const dist = Math.sqrt((x - centerX) ** 2 + (y - centerY) ** 2);
        const falloff = 1 - Math.pow(dist / maxDist, 2);
        
        height = height * falloff * 0.8 + height * 0.2;
        heightMap[y][x] = MapUtils.clamp((height + 1) / 2, 0, 1);
      }
    }
    
    return heightMap;
  }

  generateTemperatureMap(tempNoise, heightMap) {
    const temperatureMap = Array(this.height).fill().map(() => Array(this.width).fill(0));
    
    for (let y = 0; y < this.height; y++) {
      for (let x = 0; x < this.width; x++) {
        // Base temperature from latitude
        let temp = 1 - (y / this.height);
        
        // Add noise variation
        temp += tempNoise.octaveNoise(x, y, 3, 0.3, 0.02) * 0.3;
        
        // Altitude affects temperature (higher = colder)
        temp -= heightMap[y][x] * 0.4;
        
        temperatureMap[y][x] = MapUtils.clamp(temp, 0, 1);
      }
    }
    
    return temperatureMap;
  }

  generateHumidityMap(humidityNoise, heightMap) {
    const humidityMap = Array(this.height).fill().map(() => Array(this.width).fill(0));
    
    for (let y = 0; y < this.height; y++) {
      for (let x = 0; x < this.width; x++) {
        let humidity = humidityNoise.octaveNoise(x, y, 4, 0.4, 0.03);
        
        // Water increases humidity
        if (heightMap[y][x] < this.seaLevel) {
          humidity += 0.4;
        }
        
        humidityMap[y][x] = MapUtils.clamp((humidity + 1) / 2, 0, 1);
      }
    }
    
    return humidityMap;
  }

  generateBiomeMap(temperatureMap, humidityMap, heightMap) {
    const biomeMap = Array(this.height).fill().map(() => Array(this.width).fill('ocean'));
    
    for (let y = 0; y < this.height; y++) {
      for (let x = 0; x < this.width; x++) {
        if (heightMap[y][x] < this.seaLevel) {
          biomeMap[y][x] = heightMap[y][x] < 0.1 ? 'deep_ocean' : 'ocean';
        } else {
          const temp = temperatureMap[y][x];
          const humidity = humidityMap[y][x];
          biomeMap[y][x] = MapUtils.getBiome(temp, humidity);
        }
      }
    }
    
    return biomeMap;
  }

  generateRivers(heightMap) {
    const rivers = [];
    const numRivers = Math.floor(this.width * this.height / 10000);
    
    for (let i = 0; i < numRivers; i++) {
      const startX = Math.floor(Math.random() * this.width);
      const startY = Math.floor(Math.random() * this.height);
      
      if (heightMap[startY][startX] > 0.6) { // Start from high elevation
        const river = this.traceRiver(heightMap, startX, startY);
        if (river.length > 10) {
          rivers.push(river);
        }
      }
    }
    
    return rivers;
  }

  traceRiver(heightMap, startX, startY) {
    const river = [{x: startX, y: startY}];
    let currentX = startX;
    let currentY = startY;
    let currentHeight = heightMap[startY][startX];
    
    for (let step = 0; step < 100; step++) {
      let bestX = currentX;
      let bestY = currentY;
      let bestHeight = currentHeight;
      
      // Check neighbors for lowest point
      for (let dy = -1; dy <= 1; dy++) {
        for (let dx = -1; dx <= 1; dx++) {
          if (dx === 0 && dy === 0) continue;
          
          const nx = currentX + dx;
          const ny = currentY + dy;
          
          if (nx >= 0 && nx < this.width && ny >= 0 && ny < this.height) {
            if (heightMap[ny][nx] < bestHeight) {
              bestX = nx;
              bestY = ny;
              bestHeight = heightMap[ny][nx];
            }
          }
        }
      }
      
      // Stop if we can't go lower or reach water
      if (bestHeight >= currentHeight || bestHeight < this.seaLevel) {
        break;
      }
      
      currentX = bestX;
      currentY = bestY;
      currentHeight = bestHeight;
      river.push({x: currentX, y: currentY});
    }
    
    return river;
  }

  generateSettlements(heightMap, biomeMap) {
    const settlements = [];
    const numSettlements = Math.floor(this.width * this.height / 5000);
    
    for (let i = 0; i < numSettlements; i++) {
      let attempts = 0;
      while (attempts < 50) {
        const x = Math.floor(Math.random() * this.width);
        const y = Math.floor(Math.random() * this.height);
        
        if (this.isGoodSettlementLocation(x, y, heightMap, biomeMap, settlements)) {
          const size = this.getSettlementSize();
          settlements.push({
            x, y, size,
            type: size > 3 ? 'city' : size > 1 ? 'town' : 'village'
          });
          break;
        }
        attempts++;
      }
    }
    
    return settlements;
  }

  isGoodSettlementLocation(x, y, heightMap, biomeMap, existingSettlements) {
    // Check elevation
    if (heightMap[y][x] < this.seaLevel + 0.1 || heightMap[y][x] > 0.8) {
      return false;
    }
    
    // Check biome
    const biome = biomeMap[y][x];
    if (['deep_ocean', 'ocean'].includes(biome)) {
      return false;
    }
    
    // Check distance from other settlements
    const minDistance = 20;
    for (const settlement of existingSettlements) {
      if (MapUtils.distance(x, y, settlement.x, settlement.y) < minDistance) {
        return false;
      }
    }
    
    return true;
  }

  getSettlementSize() {
    const rand = Math.random();
    if (rand < 0.1) return 4; // Large city
    if (rand < 0.3) return 3; // City
    if (rand < 0.6) return 2; // Town
    return 1; // Village
  }

  generateRoads(settlements, heightMap) {
    const roads = [];
    
    // Connect each settlement to its nearest neighbors
    settlements.forEach((settlement, i) => {
      const distances = settlements
        .map((other, j) => ({
          settlement: other,
          distance: MapUtils.distance(settlement.x, settlement.y, other.x, other.y),
          index: j
        }))
        .filter(item => item.index !== i)
        .sort((a, b) => a.distance - b.distance);
      
      // Connect to 1-3 nearest settlements
      const connectionsCount = Math.min(3, Math.max(1, settlement.size));
      for (let j = 0; j < connectionsCount && j < distances.length; j++) {
        const target = distances[j].settlement;
        const road = MapUtils.findPath(
          heightMap.map(row => row.map(h => h > this.seaLevel ? 1 : 0)),
          settlement,
          target,
          [1]
        );
        
        if (road.length > 0) {
          roads.push(road);
        }
      }
    });
    
    return roads;
  }

  // Get color for rendering
  getTerrainColor(height, biome) {
    if (height < this.seaLevel) {
      return height < 0.1 ? '#1e3a8a' : '#3b82f6'; // Deep water / Water
    }
    
    return MapUtils.getBiomeColor(biome);
  }
}