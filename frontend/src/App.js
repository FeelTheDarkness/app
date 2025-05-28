import React, { useState, useEffect } from "react";
import "./App.css";
import MapCanvas from "./components/MapCanvas";
import GeneratorControls from "./components/GeneratorControls";

// Import generators
import { DungeonGenerator } from "./generators/DungeonGenerator";
import { OverworldGenerator } from "./generators/OverworldGenerator";
import { BattleMapGenerator } from "./generators/BattleMapGenerator";
import { CityGenerator } from "./generators/CityGenerator";

function App() {
  const [currentMapType, setCurrentMapType] = useState('dungeon');
  const [mapData, setMapData] = useState(null);
  const [generating, setGenerating] = useState(false);
  const [showGrid, setShowGrid] = useState(true);
  const [gridSize, setGridSize] = useState(5);
  const [zoom, setZoom] = useState(1);
  const [offset, setOffset] = useState({ x: 0, y: 0 });

  // Controls for each generator type
  const [controls, setControls] = useState({
    // Dungeon controls
    width: 50,
    height: 50,
    maxDepth: 4,
    minRoomSize: 6,
    
    // Overworld controls
    size: 'medium',
    seaLevel: 0.3,
    octaves: 4,
    scale: 0.05,
    
    // Battle map controls
    theme: 'forest',
    battleSize: 'medium',
    terrainDensity: 0.3,
    featureDensity: 0.2,
    
    // City controls
    citySize: 'medium',
    style: 'medieval',
    walls: true,
    districts: true,
    
    // Common
    seed: null
  });

  const mapTypes = [
    { id: 'dungeon', name: 'Dungeon', icon: '🏰', description: 'Generate dungeons with rooms and corridors' },
    { id: 'overworld', name: 'Overworld', icon: '🗺️', description: 'Create vast terrains with biomes and settlements' },
    { id: 'battlemap', name: 'Battle Map', icon: '⚔️', description: 'Tactical combat maps with terrain features' },
    { id: 'city', name: 'City', icon: '🏘️', description: 'Generate cities with districts and streets' }
  ];

  const handleControlChange = (key, value) => {
    setControls(prev => ({
      ...prev,
      [key]: value
    }));
  };

  const generateMap = async () => {
    setGenerating(true);
    
    try {
      // Add small delay to show loading state
      await new Promise(resolve => setTimeout(resolve, 100));
      
      let generator;
      let generatorOptions = { ...controls };
      
      // Remove seed if not set
      if (!generatorOptions.seed) {
        delete generatorOptions.seed;
      }
      
      switch (currentMapType) {
        case 'dungeon':
          generator = new DungeonGenerator(generatorOptions);
          break;
        case 'overworld':
          generator = new OverworldGenerator(generatorOptions);
          break;
        case 'battlemap':
          generator = new BattleMapGenerator(generatorOptions);
          break;
        case 'city':
          generator = new CityGenerator(generatorOptions);
          break;
        default:
          throw new Error('Unknown map type');
      }
      
      const result = generator.generate();
      setMapData(result);
      
      // Reset view
      setZoom(1);
      setOffset({ x: 0, y: 0 });
      
    } catch (error) {
      console.error('Error generating map:', error);
      alert('Error generating map. Please try again.');
    } finally {
      setGenerating(false);
    }
  };

  const exportMap = () => {
    if (!mapData) return;
    
    const exportData = {
      ...mapData,
      exportDate: new Date().toISOString(),
      controls: { ...controls },
      mapType: currentMapType
    };
    
    const dataStr = JSON.stringify(exportData, null, 2);
    const dataBlob = new Blob([dataStr], { type: 'application/json' });
    
    const url = URL.createObjectURL(dataBlob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `${currentMapType}-map-${mapData.seed}.json`;
    link.click();
    
    URL.revokeObjectURL(url);
  };

  const handleMapTypeChange = (newType) => {
    setCurrentMapType(newType);
    setMapData(null); // Clear current map when switching types
  };

  // Generate initial map
  useEffect(() => {
    generateMap();
  }, []); // Only run once on component mount

  return (
    <div className="min-h-screen w-full bg-gray-900 text-white">
      {/* Header */}
      <header className="bg-gray-800 border-b border-gray-700 px-6 py-4">
        <div className="max-w-7xl mx-auto">
          <h1 className="text-3xl font-bold text-white mb-2">
            🎲 DND Map Generator
          </h1>
          <p className="text-gray-300">
            Create stunning maps for your D&D campaigns
          </p>
        </div>
      </header>

      {/* Map Type Tabs */}
      <div className="bg-gray-800 border-b border-gray-700">
        <div className="max-w-7xl mx-auto px-6">
          <div className="flex space-x-1 py-4">
            {mapTypes.map(type => (
              <button
                key={type.id}
                onClick={() => handleMapTypeChange(type.id)}
                className={`px-4 py-2 rounded-lg font-medium transition-colors duration-200 ${
                  currentMapType === type.id
                    ? 'bg-blue-600 text-white'
                    : 'bg-gray-700 text-gray-300 hover:bg-gray-600'
                }`}
              >
                <span className="text-lg mr-2">{type.icon}</span>
                {type.name}
              </button>
            ))}
          </div>
          
          {/* Active map type description */}
          <div className="pb-4">
            <p className="text-gray-400 text-sm">
              {mapTypes.find(t => t.id === currentMapType)?.description}
            </p>
          </div>
        </div>
      </div>

      {/* Main Content */}
      <div className="max-w-7xl mx-auto px-6 py-6">
        <div className="grid grid-cols-1 lg:grid-cols-4 gap-6 h-[calc(100vh-200px)]">
          
          {/* Controls Panel */}
          <div className="lg:col-span-1 space-y-4">
            <GeneratorControls
              mapType={currentMapType}
              controls={controls}
              onControlChange={handleControlChange}
              onGenerate={generateMap}
              onExport={exportMap}
              generating={generating}
              mapData={mapData}
            />

            {/* View Controls */}
            <div className="bg-gray-800 rounded-lg p-4">
              <h4 className="text-md font-medium text-white mb-3">View Controls</h4>
              
              <div className="space-y-3">
                <div className="flex items-center">
                  <input
                    type="checkbox"
                    id="showGrid"
                    checked={showGrid}
                    onChange={(e) => setShowGrid(e.target.checked)}
                    className="mr-2 w-4 h-4 text-blue-600 bg-gray-700 border-gray-600 rounded"
                  />
                  <label htmlFor="showGrid" className="text-sm text-gray-300">
                    Show Grid
                  </label>
                </div>
                
                <div>
                  <label className="block text-sm font-medium text-gray-300 mb-1">
                    Zoom: {zoom.toFixed(1)}x
                  </label>
                  <input
                    type="range"
                    min="0.5"
                    max="3"
                    step="0.1"
                    value={zoom}
                    onChange={(e) => setZoom(parseFloat(e.target.value))}
                    className="w-full h-2 bg-gray-700 rounded-lg appearance-none cursor-pointer"
                  />
                </div>
                
                <button
                  onClick={() => {
                    setZoom(1);
                    setOffset({ x: 0, y: 0 });
                  }}
                  className="w-full bg-gray-700 hover:bg-gray-600 text-white text-sm py-2 px-3 rounded transition-colors duration-200"
                >
                  Reset View
                </button>
              </div>
            </div>
          </div>

          {/* Map Display */}
          <div className="lg:col-span-3">
            <div className="bg-gray-800 rounded-lg p-4 h-full">
              <div className="flex items-center justify-between mb-4">
                <h3 className="text-lg font-semibold text-white capitalize">
                  {currentMapType} Map
                </h3>
                
                {generating && (
                  <div className="flex items-center text-blue-400">
                    <div className="animate-spin w-4 h-4 border-2 border-blue-400 border-t-transparent rounded-full mr-2"></div>
                    Generating...
                  </div>
                )}
              </div>
              
              <div className="h-[calc(100%-60px)] w-full">
                <MapCanvas
                  mapData={mapData}
                  mapType={currentMapType}
                  showGrid={showGrid}
                  gridSize={gridSize}
                  zoom={zoom}
                  offset={offset}
                />
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

export default App;
