import React, { useRef, useEffect, useState } from 'react';
import MapLegend from './MapLegend';

const MapCanvas = ({ mapData, mapType, showGrid, gridSize, zoom, offset }) => {
  const canvasRef = useRef(null);
  const [canvasSize, setCanvasSize] = useState({ width: 800, height: 600 });

  useEffect(() => {
    const updateCanvasSize = () => {
      const container = canvasRef.current?.parentElement;
      if (container) {
        const rect = container.getBoundingClientRect();
        setCanvasSize({
          width: Math.floor(rect.width - 20),
          height: Math.floor(rect.height - 20)
        });
      }
    };

    updateCanvasSize();
    window.addEventListener('resize', updateCanvasSize);
    return () => window.removeEventListener('resize', updateCanvasSize);
  }, []);

  useEffect(() => {
    if (!mapData || !canvasRef.current) return;

    const canvas = canvasRef.current;
    const ctx = canvas.getContext('2d');
    
    // Set canvas size
    canvas.width = canvasSize.width;
    canvas.height = canvasSize.height;

    // Clear canvas
    ctx.fillStyle = '#1f2937';
    ctx.fillRect(0, 0, canvas.width, canvas.height);

    // Calculate rendering parameters
    const renderParams = calculateRenderParams(mapData, mapType, canvas, zoom, offset);

    // Render based on map type
    switch (mapType) {
      case 'dungeon':
        renderDungeon(ctx, mapData, renderParams, showGrid, gridSize);
        break;
      case 'overworld':
        renderOverworld(ctx, mapData, renderParams, showGrid, gridSize);
        break;
      case 'battlemap':
        renderBattleMap(ctx, mapData, renderParams, showGrid, gridSize);
        break;
      case 'city':
        renderCity(ctx, mapData, renderParams, showGrid, gridSize);
        break;
      default:
        renderPlaceholder(ctx, canvas);
    }

  }, [mapData, mapType, canvasSize, showGrid, gridSize, zoom, offset]);

  return (
    <div className="w-full h-full bg-gray-800 rounded-lg overflow-hidden relative">
      <canvas 
        ref={canvasRef}
        className="w-full h-full cursor-move"
        style={{ imageRendering: 'pixelated' }}
      />
      
      {/* Map Legend positioned in top-right corner */}
      <div className="absolute top-4 right-4 z-10">
        <MapLegend mapType={mapType} mapData={mapData} />
      </div>
    </div>
  );
};

// Calculate rendering parameters
const calculateRenderParams = (mapData, mapType, canvas, zoom = 1, offset = { x: 0, y: 0 }) => {
  let cellSize = 4;
  let mapWidth = 50;
  let mapHeight = 50;

  if (mapData) {
    if (mapData.grid) {
      mapHeight = mapData.grid.length;
      mapWidth = mapData.grid[0]?.length || 50;
    } else if (mapData.heightMap) {
      mapHeight = mapData.heightMap.length;
      mapWidth = mapData.heightMap[0]?.length || 50;
    } else if (mapData.width && mapData.height) {
      mapWidth = mapData.width;
      mapHeight = mapData.height;
    }
  }

  // Adjust cell size based on map type and canvas size
  const baseSize = Math.min(
    (canvas.width - 40) / mapWidth,
    (canvas.height - 40) / mapHeight
  );

  switch (mapType) {
    case 'dungeon':
      cellSize = Math.max(2, Math.min(20, baseSize)) * zoom;
      break;
    case 'overworld':
      cellSize = Math.max(1, Math.min(8, baseSize)) * zoom;
      break;
    case 'battlemap':
      cellSize = Math.max(4, Math.min(25, baseSize)) * zoom;
      break;
    case 'city':
      cellSize = Math.max(2, Math.min(12, baseSize)) * zoom;
      break;
  }

  return {
    cellSize: Math.floor(cellSize),
    mapWidth,
    mapHeight,
    offsetX: offset.x,
    offsetY: offset.y,
    centerX: (canvas.width - mapWidth * cellSize) / 2,
    centerY: (canvas.height - mapHeight * cellSize) / 2
  };
};

// Render dungeon map
const renderDungeon = (ctx, mapData, params, showGrid, gridSize) => {
  const { grid } = mapData;
  const { cellSize, mapWidth, mapHeight, centerX, centerY, offsetX, offsetY } = params;

  for (let y = 0; y < mapHeight; y++) {
    for (let x = 0; x < mapWidth; x++) {
      const cellValue = grid[y][x];
      
      const drawX = centerX + x * cellSize + offsetX;
      const drawY = centerY + y * cellSize + offsetY;

      // Get cell color based on value
      let color = getDungeonColor(cellValue);
      
      ctx.fillStyle = color;
      ctx.fillRect(drawX, drawY, cellSize, cellSize);

      // Add details for special cells
      if (cellValue === 3) { // Door
        ctx.fillStyle = '#92400e';
        ctx.fillRect(drawX + cellSize * 0.25, drawY + cellSize * 0.25, cellSize * 0.5, cellSize * 0.5);
      } else if (cellValue === 4 || cellValue === 5) { // Stairs
        ctx.fillStyle = cellValue === 4 ? '#1e40af' : '#dc2626';
        ctx.fillRect(drawX + cellSize * 0.2, drawY + cellSize * 0.2, cellSize * 0.6, cellSize * 0.6);
      }
    }
  }

  // Draw grid if enabled
  if (showGrid && cellSize >= 4) {
    drawGrid(ctx, params, '#4b5563', 0.3);
  }
};

// Render overworld map
const renderOverworld = (ctx, mapData, params, showGrid, gridSize) => {
  const { heightMap, biomeMap, rivers, settlements, roads } = mapData;
  const { cellSize, mapWidth, mapHeight, centerX, centerY, offsetX, offsetY } = params;

  // Render terrain
  for (let y = 0; y < mapHeight; y++) {
    for (let x = 0; x < mapWidth; x++) {
      const height = heightMap[y][x];
      const biome = biomeMap[y][x];
      
      const drawX = centerX + x * cellSize + offsetX;
      const drawY = centerY + y * cellSize + offsetY;

      const color = getOverworldColor(height, biome);
      ctx.fillStyle = color;
      ctx.fillRect(drawX, drawY, cellSize, cellSize);
    }
  }

  // Draw rivers
  if (rivers && cellSize >= 2) {
    ctx.strokeStyle = '#3b82f6';
    ctx.lineWidth = Math.max(1, cellSize / 4);
    
    rivers.forEach(river => {
      if (river.length > 1) {
        ctx.beginPath();
        ctx.moveTo(
          centerX + river[0].x * cellSize + cellSize / 2 + offsetX,
          centerY + river[0].y * cellSize + cellSize / 2 + offsetY
        );
        
        for (let i = 1; i < river.length; i++) {
          ctx.lineTo(
            centerX + river[i].x * cellSize + cellSize / 2 + offsetX,
            centerY + river[i].y * cellSize + cellSize / 2 + offsetY
          );
        }
        ctx.stroke();
      }
    });
  }

  // Draw roads
  if (roads && cellSize >= 2) {
    ctx.strokeStyle = '#8b5cf6';
    ctx.lineWidth = Math.max(1, cellSize / 6);
    
    roads.forEach(road => {
      if (road.length > 1) {
        ctx.beginPath();
        ctx.moveTo(
          centerX + road[0].x * cellSize + cellSize / 2 + offsetX,
          centerY + road[0].y * cellSize + cellSize / 2 + offsetY
        );
        
        for (let i = 1; i < road.length; i++) {
          ctx.lineTo(
            centerX + road[i].x * cellSize + cellSize / 2 + offsetX,
            centerY + road[i].y * cellSize + cellSize / 2 + offsetY
          );
        }
        ctx.stroke();
      }
    });
  }

  // Draw settlements
  if (settlements && cellSize >= 3) {
    settlements.forEach(settlement => {
      const drawX = centerX + settlement.x * cellSize + offsetX;
      const drawY = centerY + settlement.y * cellSize + offsetY;
      
      const size = Math.max(2, cellSize * settlement.size / 2);
      
      ctx.fillStyle = settlement.type === 'city' ? '#fbbf24' : '#f59e0b';
      ctx.fillRect(
        drawX + cellSize / 2 - size / 2,
        drawY + cellSize / 2 - size / 2,
        size,
        size
      );
    });
  }

  // Draw grid if enabled
  if (showGrid && cellSize >= 3) {
    drawGrid(ctx, params, '#6b7280', 0.2);
  }
};

// Render battle map
const renderBattleMap = (ctx, mapData, params, showGrid, gridSize) => {
  const { grid } = mapData;
  const { cellSize, mapWidth, mapHeight, centerX, centerY, offsetX, offsetY } = params;

  for (let y = 0; y < mapHeight; y++) {
    for (let x = 0; x < mapWidth; x++) {
      const cell = grid[y][x];
      
      const drawX = centerX + x * cellSize + offsetX;
      const drawY = centerY + y * cellSize + offsetY;

      // Base terrain color
      const terrainColor = getBattleMapTerrainColor(cell.terrain);
      ctx.fillStyle = terrainColor;
      ctx.fillRect(drawX, drawY, cellSize, cellSize);

      // Elevation shading
      if (cell.elevation !== 0) {
        const elevationAlpha = Math.abs(cell.elevation) * 0.2;
        ctx.fillStyle = cell.elevation > 0 ? 
          `rgba(255, 255, 255, ${elevationAlpha})` : 
          `rgba(0, 0, 0, ${elevationAlpha})`;
        ctx.fillRect(drawX, drawY, cellSize, cellSize);
      }

      // Features
      if (cell.feature && cellSize >= 4) {
        const featureColor = getBattleMapFeatureColor(cell.feature);
        const featureSize = cellSize * 0.6;
        const featureOffset = cellSize * 0.2;
        
        ctx.fillStyle = featureColor;
        ctx.fillRect(
          drawX + featureOffset,
          drawY + featureOffset,
          featureSize,
          featureSize
        );
      }

      // Cover indicators
      if (cell.cover && cellSize >= 6) {
        const coverColor = getCoverColor(cell.cover);
        ctx.strokeStyle = coverColor;
        ctx.lineWidth = 2;
        ctx.strokeRect(drawX + 1, drawY + 1, cellSize - 2, cellSize - 2);
      }

      // Difficult terrain indicator
      if (cell.difficult && cellSize >= 4) {
        ctx.fillStyle = 'rgba(255, 0, 0, 0.3)';
        ctx.fillRect(drawX, drawY, cellSize, cellSize);
      }
    }
  }

  // Always draw grid for battle maps (D&D requirement)
  drawGrid(ctx, params, '#000000', 0.8);
};

// Render city map
const renderCity = (ctx, mapData, params, showGrid, gridSize) => {
  const { grid, districts, streets } = mapData;
  const { cellSize, mapWidth, mapHeight, centerX, centerY, offsetX, offsetY } = params;

  // Render base grid
  for (let y = 0; y < mapHeight; y++) {
    for (let x = 0; x < mapWidth; x++) {
      const cell = grid[y][x];
      
      const drawX = centerX + x * cellSize + offsetX;
      const drawY = centerY + y * cellSize + offsetY;

      const color = getCityColor(cell);
      ctx.fillStyle = color;
      ctx.fillRect(drawX, drawY, cellSize, cellSize);

      // Building details
      if (cell.building && cellSize >= 3) {
        const buildingColor = getBuildingTypeColor(cell.building.type);
        const buildingSize = cellSize * 0.8;
        const buildingOffset = cellSize * 0.1;
        
        ctx.fillStyle = buildingColor;
        ctx.fillRect(
          drawX + buildingOffset,
          drawY + buildingOffset,
          buildingSize,
          buildingSize
        );
      }
    }
  }

  // Draw district boundaries
  if (districts && cellSize >= 2) {
    districts.forEach(district => {
      const centerX_dist = centerX + district.center.x * cellSize + offsetX;
      const centerY_dist = centerY + district.center.y * cellSize + offsetY;
      const radius = district.radius * cellSize;

      ctx.strokeStyle = getDistrictBorderColor(district.type);
      ctx.lineWidth = 2;
      ctx.setLineDash([5, 5]);
      ctx.beginPath();
      ctx.arc(centerX_dist, centerY_dist, radius, 0, Math.PI * 2);
      ctx.stroke();
      ctx.setLineDash([]);
    });
  }

  // Draw grid if enabled
  if (showGrid && cellSize >= 3) {
    drawGrid(ctx, params, '#374151', 0.4);
  }
};

// Helper function to draw grid
const drawGrid = (ctx, params, color, alpha) => {
  const { cellSize, mapWidth, mapHeight, centerX, centerY, offsetX, offsetY } = params;
  
  ctx.strokeStyle = color;
  ctx.globalAlpha = alpha;
  ctx.lineWidth = 1;
  
  // Vertical lines
  for (let x = 0; x <= mapWidth; x++) {
    const drawX = centerX + x * cellSize + offsetX;
    ctx.beginPath();
    ctx.moveTo(drawX, centerY + offsetY);
    ctx.lineTo(drawX, centerY + mapHeight * cellSize + offsetY);
    ctx.stroke();
  }
  
  // Horizontal lines
  for (let y = 0; y <= mapHeight; y++) {
    const drawY = centerY + y * cellSize + offsetY;
    ctx.beginPath();
    ctx.moveTo(centerX + offsetX, drawY);
    ctx.lineTo(centerX + mapWidth * cellSize + offsetX, drawY);
    ctx.stroke();
  }
  
  ctx.globalAlpha = 1;
};

// Color helper functions
const getDungeonColor = (value) => {
  switch (value) {
    case 0: return '#374151'; // Wall
    case 1: return '#f3f4f6'; // Floor
    case 2: return '#e5e7eb'; // Corridor
    case 3: return '#d97706'; // Door
    case 4: return '#1e40af'; // Stairs down
    case 5: return '#dc2626'; // Stairs up
    case 6: return '#6b7280'; // Pillar
    default: return '#374151';
  }
};

const getOverworldColor = (height, biome) => {
  if (height < 0.3) {
    return height < 0.1 ? '#1e3a8a' : '#3b82f6'; // Deep water / Water
  }
  
  const biomeColors = {
    'tundra': '#e5e7eb',
    'taiga': '#065f46',
    'grassland': '#84cc16',
    'forest': '#166534',
    'swamp': '#4c7c59',
    'desert': '#fbbf24',
    'savanna': '#ca8a04',
    'jungle': '#14532d',
    'deep_ocean': '#1e3a8a',
    'ocean': '#3b82f6'
  };
  
  return biomeColors[biome] || '#22c55e';
};

const getBattleMapTerrainColor = (terrain) => {
  const colors = {
    'normal': '#84cc16',
    'difficult': '#65a30d',
    'water': '#3b82f6',
    'sand': '#fbbf24',
    'rock': '#6b7280',
    'stone': '#4b5563',
    'mud': '#92400e',
    'rough': '#a3a3a3'
  };
  return colors[terrain] || '#84cc16';
};

const getBattleMapFeatureColor = (feature) => {
  const colors = {
    'tree': '#166534',
    'boulder': '#6b7280',
    'wall': '#374151',
    'pillar': '#4b5563',
    'water': '#3b82f6',
    'pit': '#1f2937'
  };
  return colors[feature] || '#6b7280';
};

const getCoverColor = (cover) => {
  switch (cover) {
    case 'half': return '#fbbf24';
    case 'three_quarters': return '#f59e0b';
    case 'full': return '#dc2626';
    default: return '#6b7280';
  }
};

const getCityColor = (cell) => {
  if (cell.type === 'wall') return '#374151';
  if (cell.type === 'building') return '#8b5cf6';
  if (cell.type === 'landmark') return '#7c2d12';
  if (cell.street) return '#6b7280';
  return '#84cc16'; // Grass
};

const getBuildingTypeColor = (type) => {
  const colors = {
    'house': '#8b5cf6',
    'shop': '#f59e0b',
    'temple': '#dc2626',
    'mansion': '#7c3aed',
    'workshop': '#ea580c',
    'tavern': '#16a34a'
  };
  return colors[type] || '#6b7280';
};

const getDistrictBorderColor = (district) => {
  const colors = {
    'residential': '#a3e635',
    'commercial': '#fbbf24',
    'noble': '#8b5cf6',
    'temple': '#f87171',
    'military': '#6b7280'
  };
  return colors[district] || '#84cc16';
};

const renderPlaceholder = (ctx, canvas) => {
  ctx.fillStyle = '#374151';
  ctx.fillRect(0, 0, canvas.width, canvas.height);
  
  ctx.fillStyle = '#9ca3af';
  ctx.font = '24px sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText(
    'Generate a map to see it here!',
    canvas.width / 2,
    canvas.height / 2
  );
};

export default MapCanvas;