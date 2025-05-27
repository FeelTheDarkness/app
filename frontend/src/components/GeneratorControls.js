import React from 'react';

const GeneratorControls = ({ 
  mapType, 
  onGenerate, 
  onExport, 
  generating,
  mapData,
  controls,
  onControlChange
}) => {
  
  const renderDungeonControls = () => (
    <div className="space-y-4">
      <div className="grid grid-cols-2 gap-4">
        <div>
          <label className="block text-sm font-medium text-gray-300 mb-1">
            Width
          </label>
          <input
            type="range"
            min="20"
            max="100"
            value={controls.width || 50}
            onChange={(e) => onControlChange('width', parseInt(e.target.value))}
            className="w-full h-2 bg-gray-700 rounded-lg appearance-none cursor-pointer"
          />
          <span className="text-xs text-gray-400">{controls.width || 50}</span>
        </div>
        
        <div>
          <label className="block text-sm font-medium text-gray-300 mb-1">
            Height
          </label>
          <input
            type="range"
            min="20"
            max="100"
            value={controls.height || 50}
            onChange={(e) => onControlChange('height', parseInt(e.target.value))}
            className="w-full h-2 bg-gray-700 rounded-lg appearance-none cursor-pointer"
          />
          <span className="text-xs text-gray-400">{controls.height || 50}</span>
        </div>
        
        <div>
          <label className="block text-sm font-medium text-gray-300 mb-1">
            Room Size
          </label>
          <input
            type="range"
            min="4"
            max="12"
            value={controls.minRoomSize || 6}
            onChange={(e) => onControlChange('minRoomSize', parseInt(e.target.value))}
            className="w-full h-2 bg-gray-700 rounded-lg appearance-none cursor-pointer"
          />
          <span className="text-xs text-gray-400">{controls.minRoomSize || 6}</span>
        </div>
        
        <div>
          <label className="block text-sm font-medium text-gray-300 mb-1">
            Complexity
          </label>
          <input
            type="range"
            min="2"
            max="6"
            value={controls.maxDepth || 4}
            onChange={(e) => onControlChange('maxDepth', parseInt(e.target.value))}
            className="w-full h-2 bg-gray-700 rounded-lg appearance-none cursor-pointer"
          />
          <span className="text-xs text-gray-400">{controls.maxDepth || 4}</span>
        </div>
      </div>
    </div>
  );

  const renderOverworldControls = () => (
    <div className="space-y-4">
      <div className="grid grid-cols-2 gap-4">
        <div>
          <label className="block text-sm font-medium text-gray-300 mb-1">
            Map Size
          </label>
          <select
            value={controls.size || 'medium'}
            onChange={(e) => {
              const size = e.target.value;
              const dimensions = {
                small: { width: 100, height: 100 },
                medium: { width: 200, height: 200 },
                large: { width: 300, height: 300 },
                huge: { width: 500, height: 500 }
              };
              onControlChange('size', size);
              onControlChange('width', dimensions[size].width);
              onControlChange('height', dimensions[size].height);
            }}
            className="w-full bg-gray-700 border border-gray-600 text-white rounded-lg px-3 py-2"
          >
            <option value="small">Small (100x100)</option>
            <option value="medium">Medium (200x200)</option>
            <option value="large">Large (300x300)</option>
            <option value="huge">Huge (500x500)</option>
          </select>
        </div>
        
        <div>
          <label className="block text-sm font-medium text-gray-300 mb-1">
            Sea Level
          </label>
          <input
            type="range"
            min="0.1"
            max="0.5"
            step="0.05"
            value={controls.seaLevel || 0.3}
            onChange={(e) => onControlChange('seaLevel', parseFloat(e.target.value))}
            className="w-full h-2 bg-gray-700 rounded-lg appearance-none cursor-pointer"
          />
          <span className="text-xs text-gray-400">{((controls.seaLevel || 0.3) * 100).toFixed(0)}%</span>
        </div>
        
        <div>
          <label className="block text-sm font-medium text-gray-300 mb-1">
            Detail Level
          </label>
          <input
            type="range"
            min="2"
            max="6"
            value={controls.octaves || 4}
            onChange={(e) => onControlChange('octaves', parseInt(e.target.value))}
            className="w-full h-2 bg-gray-700 rounded-lg appearance-none cursor-pointer"
          />
          <span className="text-xs text-gray-400">{controls.octaves || 4}</span>
        </div>
        
        <div>
          <label className="block text-sm font-medium text-gray-300 mb-1">
            Scale
          </label>
          <input
            type="range"
            min="0.01"
            max="0.1"
            step="0.01"
            value={controls.scale || 0.05}
            onChange={(e) => onControlChange('scale', parseFloat(e.target.value))}
            className="w-full h-2 bg-gray-700 rounded-lg appearance-none cursor-pointer"
          />
          <span className="text-xs text-gray-400">{(controls.scale || 0.05).toFixed(2)}</span>
        </div>
      </div>
    </div>
  );

  const renderBattleMapControls = () => (
    <div className="space-y-4">
      <div className="grid grid-cols-2 gap-4">
        <div>
          <label className="block text-sm font-medium text-gray-300 mb-1">
            Theme
          </label>
          <select
            value={controls.theme || 'forest'}
            onChange={(e) => onControlChange('theme', e.target.value)}
            className="w-full bg-gray-700 border border-gray-600 text-white rounded-lg px-3 py-2"
          >
            <option value="forest">Forest</option>
            <option value="desert">Desert</option>
            <option value="mountain">Mountain</option>
            <option value="swamp">Swamp</option>
            <option value="dungeon">Dungeon</option>
          </select>
        </div>
        
        <div>
          <label className="block text-sm font-medium text-gray-300 mb-1">
            Size
          </label>
          <select
            value={controls.battleSize || 'medium'}
            onChange={(e) => {
              const size = e.target.value;
              const dimensions = {
                small: { width: 20, height: 15 },
                medium: { width: 40, height: 30 },
                large: { width: 60, height: 45 }
              };
              onControlChange('battleSize', size);
              onControlChange('width', dimensions[size].width);
              onControlChange('height', dimensions[size].height);
            }}
            className="w-full bg-gray-700 border border-gray-600 text-white rounded-lg px-3 py-2"
          >
            <option value="small">Small (20x15)</option>
            <option value="medium">Medium (40x30)</option>
            <option value="large">Large (60x45)</option>
          </select>
        </div>
        
        <div>
          <label className="block text-sm font-medium text-gray-300 mb-1">
            Terrain Density
          </label>
          <input
            type="range"
            min="0.1"
            max="0.6"
            step="0.1"
            value={controls.terrainDensity || 0.3}
            onChange={(e) => onControlChange('terrainDensity', parseFloat(e.target.value))}
            className="w-full h-2 bg-gray-700 rounded-lg appearance-none cursor-pointer"
          />
          <span className="text-xs text-gray-400">{((controls.terrainDensity || 0.3) * 100).toFixed(0)}%</span>
        </div>
        
        <div>
          <label className="block text-sm font-medium text-gray-300 mb-1">
            Features
          </label>
          <input
            type="range"
            min="0.1"
            max="0.5"
            step="0.1"
            value={controls.featureDensity || 0.2}
            onChange={(e) => onControlChange('featureDensity', parseFloat(e.target.value))}
            className="w-full h-2 bg-gray-700 rounded-lg appearance-none cursor-pointer"
          />
          <span className="text-xs text-gray-400">{((controls.featureDensity || 0.2) * 100).toFixed(0)}%</span>
        </div>
      </div>
    </div>
  );

  const renderCityControls = () => (
    <div className="space-y-4">
      <div className="grid grid-cols-2 gap-4">
        <div>
          <label className="block text-sm font-medium text-gray-300 mb-1">
            City Size
          </label>
          <select
            value={controls.citySize || 'medium'}
            onChange={(e) => onControlChange('citySize', e.target.value)}
            className="w-full bg-gray-700 border border-gray-600 text-white rounded-lg px-3 py-2"
          >
            <option value="small">Small Village</option>
            <option value="medium">Medium Town</option>
            <option value="large">Large City</option>
            <option value="metropolis">Metropolis</option>
          </select>
        </div>
        
        <div>
          <label className="block text-sm font-medium text-gray-300 mb-1">
            Style
          </label>
          <select
            value={controls.style || 'medieval'}
            onChange={(e) => onControlChange('style', e.target.value)}
            className="w-full bg-gray-700 border border-gray-600 text-white rounded-lg px-3 py-2"
          >
            <option value="medieval">Medieval</option>
            <option value="renaissance">Renaissance</option>
            <option value="fantasy">Fantasy</option>
            <option value="modern">Modern</option>
          </select>
        </div>
        
        <div className="col-span-2">
          <div className="flex items-center space-x-4">
            <label className="flex items-center">
              <input
                type="checkbox"
                checked={controls.walls !== false}
                onChange={(e) => onControlChange('walls', e.target.checked)}
                className="mr-2 w-4 h-4 text-blue-600 bg-gray-700 border-gray-600 rounded"
              />
              <span className="text-sm text-gray-300">City Walls</span>
            </label>
            
            <label className="flex items-center">
              <input
                type="checkbox"
                checked={controls.districts !== false}
                onChange={(e) => onControlChange('districts', e.target.checked)}
                className="mr-2 w-4 h-4 text-blue-600 bg-gray-700 border-gray-600 rounded"
              />
              <span className="text-sm text-gray-300">Districts</span>
            </label>
          </div>
        </div>
      </div>
    </div>
  );

  const renderMapTypeControls = () => {
    switch (mapType) {
      case 'dungeon':
        return renderDungeonControls();
      case 'overworld':
        return renderOverworldControls();
      case 'battlemap':
        return renderBattleMapControls();
      case 'city':
        return renderCityControls();
      default:
        return null;
    }
  };

  return (
    <div className="bg-gray-800 rounded-lg p-6 space-y-6">
      <div className="flex items-center justify-between">
        <h3 className="text-lg font-semibold text-white capitalize">
          {mapType} Generator
        </h3>
        
        {mapData && (
          <div className="text-sm text-gray-400">
            Seed: {mapData.seed}
          </div>
        )}
      </div>

      {renderMapTypeControls()}

      <div className="space-y-3">
        <div>
          <label className="block text-sm font-medium text-gray-300 mb-1">
            Custom Seed (optional)
          </label>
          <input
            type="number"
            value={controls.seed || ''}
            onChange={(e) => onControlChange('seed', e.target.value ? parseInt(e.target.value) : null)}
            placeholder="Leave empty for random"
            className="w-full bg-gray-700 border border-gray-600 text-white rounded-lg px-3 py-2"
          />
        </div>

        <div className="flex space-x-3">
          <button
            onClick={onGenerate}
            disabled={generating}
            className="flex-1 bg-blue-600 hover:bg-blue-700 disabled:bg-blue-800 disabled:cursor-not-allowed text-white font-medium py-2 px-4 rounded-lg transition-colors duration-200"
          >
            {generating ? 'Generating...' : 'Generate Map'}
          </button>
          
          {mapData && (
            <button
              onClick={onExport}
              className="bg-green-600 hover:bg-green-700 text-white font-medium py-2 px-4 rounded-lg transition-colors duration-200"
            >
              Export
            </button>
          )}
        </div>
      </div>

      {mapData && (
        <div className="border-t border-gray-700 pt-4">
          <h4 className="text-md font-medium text-white mb-2">Map Info</h4>
          <div className="grid grid-cols-2 gap-2 text-sm text-gray-300">
            <div>Type: <span className="text-blue-400 capitalize">{mapData.type}</span></div>
            <div>Seed: <span className="text-green-400">{mapData.seed}</span></div>
            {mapData.grid && (
              <>
                <div>Size: <span className="text-yellow-400">{mapData.grid[0]?.length || 0}x{mapData.grid?.length || 0}</span></div>
              </>
            )}
            {mapData.heightMap && (
              <>
                <div>Size: <span className="text-yellow-400">{mapData.heightMap[0]?.length || 0}x{mapData.heightMap?.length || 0}</span></div>
              </>
            )}
            {mapData.settlements && (
              <div>Settlements: <span className="text-purple-400">{mapData.settlements.length}</span></div>
            )}
            {mapData.districts && (
              <div>Districts: <span className="text-purple-400">{mapData.districts.length}</span></div>
            )}
          </div>
        </div>
      )}
    </div>
  );
};

export default GeneratorControls;