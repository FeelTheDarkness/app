import React from 'react';

const MapLegend = ({ mapType, mapData }) => {
  const getLegendItems = () => {
    switch (mapType) {
      case 'dungeon':
        return [
          { color: '#374151', label: 'Wall', symbol: '█' },
          { color: '#f3f4f6', label: 'Room Floor', symbol: '░' },
          { color: '#e5e7eb', label: 'Corridor', symbol: '▒' },
          { color: '#92400e', label: 'Door', symbol: '▢' },
          { color: '#1e40af', label: 'Stairs Down', symbol: '↓' },
          { color: '#dc2626', label: 'Stairs Up', symbol: '↑' },
          { color: '#6b7280', label: 'Pillar', symbol: '●' }
        ];
      
      case 'overworld':
        return [
          { color: '#1e3a8a', label: 'Deep Ocean', symbol: '≋' },
          { color: '#3b82f6', label: 'Water', symbol: '~' },
          { color: '#fbbf24', label: 'Beach/Desert', symbol: '∴' },
          { color: '#84cc16', label: 'Grassland', symbol: '▓' },
          { color: '#166534', label: 'Forest', symbol: '♠' },
          { color: '#065f46', label: 'Taiga', symbol: '▲' },
          { color: '#78716c', label: 'Mountain', symbol: '⛰' },
          { color: '#f3f4f6', label: 'Snow', symbol: '❅' },
          { color: '#8b5cf6', label: 'Roads', symbol: '─' },
          { color: '#fbbf24', label: 'Settlement', symbol: '■' }
        ];
      
      case 'battlemap':
        return [
          { color: '#84cc16', label: 'Normal Terrain', symbol: '░' },
          { color: '#65a30d', label: 'Difficult Terrain', symbol: '▒' },
          { color: '#3b82f6', label: 'Water', symbol: '~' },
          { color: '#6b7280', label: 'Rock/Stone', symbol: '▓' },
          { color: '#166534', label: 'Trees/Forest', symbol: '♠' },
          { color: '#fbbf24', label: 'Half Cover', symbol: '┌' },
          { color: '#f59e0b', label: '3/4 Cover', symbol: '╔' },
          { color: '#dc2626', label: 'Full Cover', symbol: '█' },
          { color: 'rgba(255,255,255,0.3)', label: 'Elevation +', symbol: '↗' },
          { color: 'rgba(0,0,0,0.3)', label: 'Elevation -', symbol: '↘' }
        ];
      
      case 'city':
        return [
          { color: '#84cc16', label: 'Open Ground', symbol: '░' },
          { color: '#6b7280', label: 'Streets', symbol: '═' },
          { color: '#8b5cf6', label: 'Residential', symbol: '▢' },
          { color: '#f59e0b', label: 'Commercial', symbol: '▣' },
          { color: '#dc2626', label: 'Temple/Religious', symbol: '⛪' },
          { color: '#7c3aed', label: 'Noble District', symbol: '♦' },
          { color: '#16a34a', label: 'Tavern/Entertainment', symbol: '🍺' },
          { color: '#374151', label: 'City Walls', symbol: '█' },
          { color: '#7c2d12', label: 'Landmarks', symbol: '★' }
        ];
      
      default:
        return [];
    }
  };

  const getMapTitle = () => {
    switch (mapType) {
      case 'dungeon': return '🏰 Dungeon Legend';
      case 'overworld': return '🗺️ Overworld Legend';
      case 'battlemap': return '⚔️ Battle Map Legend';
      case 'city': return '🏘️ City Legend';
      default: return 'Map Legend';
    }
  };

  const getMapInfo = () => {
    if (!mapData) return null;
    
    const info = [];
    
    if (mapData.seed) {
      info.push(`Seed: ${mapData.seed}`);
    }
    
    if (mapData.grid) {
      const width = mapData.grid[0]?.length || 0;
      const height = mapData.grid?.length || 0;
      info.push(`Size: ${width}×${height}`);
    } else if (mapData.heightMap) {
      const width = mapData.heightMap[0]?.length || 0;
      const height = mapData.heightMap?.length || 0;
      info.push(`Size: ${width}×${height}`);
    }
    
    if (mapData.settlements) {
      info.push(`Settlements: ${mapData.settlements.length}`);
    }
    
    if (mapData.districts) {
      info.push(`Districts: ${mapData.districts.length}`);
    }
    
    if (mapData.rooms) {
      info.push(`Rooms: ${mapData.rooms.length}`);
    }
    
    return info;
  };

  const legendItems = getLegendItems();
  const mapInfo = getMapInfo();

  if (legendItems.length === 0) return null;

  return (
    <div className="map-legend bg-gray-800 border border-gray-600 rounded-lg p-3 max-w-xs">
      <h4 className="text-sm font-semibold text-white mb-3 border-b border-gray-600 pb-2">
        {getMapTitle()}
      </h4>
      
      <div className="space-y-1.5 max-h-64 overflow-y-auto scrollbar-thin scrollbar-thumb-gray-600 scrollbar-track-gray-800">
        {legendItems.map((item, index) => (
          <div key={index} className="flex items-center space-x-2 text-xs">
            <div 
              className="w-4 h-4 rounded border border-gray-500 flex items-center justify-center text-xs font-mono"
              style={{ 
                backgroundColor: item.color.includes('rgba') ? 'transparent' : item.color,
                border: item.color.includes('rgba') ? `2px solid ${item.color}` : '1px solid #6b7280'
              }}
            >
              <span className="text-gray-900 font-bold text-[10px]">
                {item.symbol}
              </span>
            </div>
            <span className="text-gray-300 flex-1">{item.label}</span>
          </div>
        ))}
      </div>
      
      {mapInfo && mapInfo.length > 0 && (
        <div className="mt-3 pt-2 border-t border-gray-600">
          <div className="text-xs text-gray-400 space-y-1">
            {mapInfo.map((info, index) => (
              <div key={index}>{info}</div>
            ))}
          </div>
        </div>
      )}
      
      {mapType === 'battlemap' && (
        <div className="mt-2 pt-2 border-t border-gray-600">
          <div className="text-xs text-gray-400">
            <div className="font-medium text-gray-300 mb-1">Grid Scale:</div>
            <div>Each square = 5 feet</div>
          </div>
        </div>
      )}
    </div>
  );
};

export default MapLegend;