# 🎲 DND Map Generator

A comprehensive, web-based map generation tool for Dungeons & Dragons campaigns. Create professional-quality maps for dungeons, overworld exploration, tactical combat, and urban adventures with advanced procedural generation algorithms.

![DND Map Generator](https://img.shields.io/badge/D&D-Map%20Generator-brightgreen)
![React](https://img.shields.io/badge/React-19.0.0-blue)
![License](https://img.shields.io/badge/License-MIT-yellow)

## ✨ Features

### 🎯 Four Complete Map Generators

1. **🏰 Dungeon Generator**
   - BSP (Binary Space Partitioning) algorithm for realistic layouts
   - Rooms, corridors, doors, stairs, and pillars
   - Customizable complexity and room sizes
   - Perfect for underground adventures

2. **🗺️ Overworld Generator**
   - Multi-layered Perlin noise terrain generation
   - Realistic biomes: forests, deserts, mountains, tundra, and more
   - Rivers, settlements, and connecting road networks
   - Scalable from regional to continental maps

3. **⚔️ Battle Map Generator**
   - Tactical grid-based maps (5ft squares for D&D)
   - Five themes: Forest, Desert, Mountain, Swamp, Dungeon
   - Elevation changes, cover mechanics, and terrain features
   - Perfect for combat encounters

4. **🏘️ City Generator**
   - District-based urban planning
   - Street networks and building placement
   - City walls, landmarks, and neighborhoods
   - Scalable from villages to metropolises

### 🚀 Advanced Features

- **Real-time Generation**: Instant map creation with live preview
- **Seed System**: Reproducible maps using custom or random seeds
- **Interactive Legends**: Dynamic color-coded legends for each map type
- **Export Functionality**: Download maps as JSON files with full data
- **Zoom & Pan Controls**: Interactive map viewing with grid overlays
- **Responsive Design**: Works seamlessly on desktop and mobile
- **Professional UI**: Dark theme with intuitive tabbed interface

## 🛠️ Technologies Used

- **Frontend**: React 19.0.0 with modern hooks
- **Rendering**: HTML5 Canvas with optimized algorithms
- **Styling**: Tailwind CSS with custom dark theme
- **Algorithms**: BSP, Perlin Noise, A* Pathfinding, Cellular Automata
- **Architecture**: Modular generator classes with unified rendering

## 🚀 Quick Start

### Prerequisites

- Node.js (version 16 or higher)
- npm or yarn package manager

### Installation

1. **Clone the repository**
   ```bash
   git clone https://github.com/your-username/dnd-map-generator.git
   cd dnd-map-generator
   ```

2. **Navigate to frontend directory**
   ```bash
   cd frontend
   ```

3. **Install dependencies**
   ```bash
   npm install
   # or
   yarn install
   ```

4. **Start the development server**
   ```bash
   npm start
   # or
   yarn start
   ```

5. **Open in browser**
   - The app will open at `http://localhost:3000`
   - Start generating maps immediately!

## 📖 Usage Guide

### Basic Workflow

1. **Select Map Type**: Choose from Dungeon, Overworld, Battle Map, or City using the tabs
2. **Customize Settings**: Adjust parameters in the left control panel
3. **Generate Map**: Click "Generate Map" to create a new layout
4. **View & Interact**: Use zoom, pan, and grid controls to explore
5. **Export**: Download your maps as JSON files for later use

### Map Type Specific Controls

#### 🏰 Dungeon Maps
- **Size**: Width and height (20-100 cells)
- **Room Size**: Minimum room dimensions (4-12 cells)
- **Complexity**: Recursive depth for room subdivision (2-6)
- **Features**: Automatic doors, stairs, and pillars

#### 🗺️ Overworld Maps
- **Map Size**: Small (100×100) to Huge (500×500)
- **Sea Level**: Controls land/water ratio (10-50%)
- **Detail Level**: Terrain complexity (2-6 octaves)
- **Scale**: Zoom level of terrain features (0.01-0.1)

#### ⚔️ Battle Maps
- **Theme**: Forest, Desert, Mountain, Swamp, or Dungeon
- **Size**: Small (20×15) to Large (60×45) with 5ft grid
- **Terrain Density**: Amount of varied terrain (10-60%)
- **Features**: Cover, elevation, and tactical elements (10-50%)

#### 🏘️ City Maps
- **City Size**: Village to Metropolis
- **Style**: Medieval, Renaissance, Fantasy, or Modern
- **Features**: Toggle city walls and districts
- **Layout**: Organic street networks and district planning

### Keyboard Shortcuts

- **Tab**: Switch between map types
- **Space**: Generate new map
- **G**: Toggle grid overlay
- **R**: Reset view (zoom and position)
- **E**: Export current map

## 🏗️ Project Structure

```
dnd-map-generator/
├── frontend/
│   ├── public/                    # Static assets
│   ├── src/
│   │   ├── components/           # React components
│   │   │   ├── MapCanvas.js      # Canvas rendering system
│   │   │   ├── GeneratorControls.js # Control panels
│   │   │   └── MapLegend.js      # Dynamic legends
│   │   ├── generators/           # Map generation algorithms
│   │   │   ├── DungeonGenerator.js    # BSP dungeon generation
│   │   │   ├── OverworldGenerator.js  # Terrain generation
│   │   │   ├── BattleMapGenerator.js  # Tactical maps
│   │   │   └── CityGenerator.js       # Urban planning
│   │   ├── utils/                # Utility functions
│   │   │   ├── PerlinNoise.js    # Noise algorithms
│   │   │   ├── BSP.js            # Space partitioning
│   │   │   └── MapUtils.js       # Helper functions
│   │   ├── App.js                # Main application
│   │   ├── App.css               # Styling
│   │   └── index.js              # Entry point
│   ├── package.json              # Dependencies
│   └── tailwind.config.js        # Tailwind configuration
└── README.md                     # This file
```

## 🎨 Map Examples

### Dungeon Layout
```
████████████████████████
█      █         █     █
█  ▢   █    ↓    █  ●  █
█      █         █     █
████▢██████▢██████▢████
█         █           █
█    ●    ▢     ↑     █
█         █           █
████████████████████████
```

### Battle Map Features
- **█** Full Cover (Walls, Large Rocks)
- **┌** Half Cover (Low Walls, Bushes)
- **╔** Three-Quarters Cover (Trees, Pillars)
- **~** Water/Difficult Terrain
- **↗** Higher Elevation
- **↘** Lower Elevation

## 🔧 Customization

### Adding New Map Types

1. Create a new generator class in `src/generators/`
2. Implement the `generate()` method
3. Add rendering logic to `MapCanvas.js`
4. Update controls in `GeneratorControls.js`
5. Add legend entries in `MapLegend.js`

### Modifying Algorithms

- **Dungeon Generation**: Edit `BSP.js` for room splitting logic
- **Terrain Generation**: Modify `PerlinNoise.js` for landscape variety
- **Pathfinding**: Update `MapUtils.js` for road/corridor algorithms
- **City Planning**: Customize `CityGenerator.js` for urban layouts

## 🎯 Use Cases

### For Dungeon Masters
- **Quick Encounter Maps**: Generate battle maps on-the-fly
- **Campaign Planning**: Create overworld maps for exploration
- **Urban Adventures**: Design cities with realistic districts
- **Dungeon Delving**: Build multi-level underground complexes

### For Players
- **Character Backstories**: Generate hometown maps
- **Exploration**: Create regional maps for adventures
- **Base Building**: Design settlements and strongholds
- **Battle Planning**: Tactical map analysis

### For Content Creators
- **Stream Assets**: Professional maps for online games
- **Publishing**: High-quality maps for adventures
- **Art Reference**: Inspiration for hand-drawn maps
- **Game Development**: Procedural content generation

## 🔄 Export Formats

Maps are exported as JSON files containing:

```json
{
  "type": "dungeon",
  "seed": 123456,
  "grid": [...],
  "rooms": [...],
  "metadata": {
    "width": 50,
    "height": 50,
    "generated": "2024-01-01T00:00:00Z"
  },
  "settings": {
    "maxDepth": 4,
    "minRoomSize": 6
  }
}
```

## 🤝 Contributing

We welcome contributions! Here's how to get started:

1. **Fork the repository**
2. **Create a feature branch**
   ```bash
   git checkout -b feature/amazing-feature
   ```
3. **Make your changes**
4. **Add tests** for new functionality
5. **Commit your changes**
   ```bash
   git commit -m 'Add amazing feature'
   ```
6. **Push to the branch**
   ```bash
   git push origin feature/amazing-feature
   ```
7. **Open a Pull Request**

### Development Guidelines

- Follow React best practices and hooks patterns
- Write clear, commented code
- Test map generation algorithms thoroughly
- Maintain responsive design principles
- Update documentation for new features

## 🐛 Bug Reports

Found a bug? Please open an issue with:

- **Map Type**: Which generator has the issue
- **Settings**: Control values used
- **Seed**: Random seed if reproducible
- **Browser**: Browser and version
- **Screenshot**: Visual of the problem
- **Steps**: How to reproduce the issue

## 🎯 Roadmap

### Upcoming Features
- [ ] **PNG Export**: Render maps as image files
- [ ] **Preset Library**: Save and share favorite settings
- [ ] **Advanced Themes**: More visual styles and themes
- [ ] **Collaborative Editing**: Share maps with other users
- [ ] **VTT Integration**: Direct export to Roll20, Foundry VTT
- [ ] **3D Visualization**: Height-mapped terrain rendering
- [ ] **Animated Generation**: Watch maps build in real-time

### Algorithm Improvements
- [ ] **Better Road Networks**: Improved pathfinding algorithms
- [ ] **Realistic Rivers**: Water flow simulation
- [ ] **Climate Zones**: Temperature and precipitation modeling
- [ ] **Cultural Regions**: Themed settlements and architecture
- [ ] **Dungeon Themes**: Styled dungeons (crypt, mine, castle)

## 📄 License

This project is licensed under the MIT License - see the [LICENSE](LICENSE) file for details.

## 🙏 Acknowledgments

- **D&D Community**: For inspiration and feedback
- **Procedural Generation Research**: Academic papers on BSP and Perlin noise
- **Open Source Libraries**: React, Tailwind CSS, and Canvas APIs
- **Game Development**: Techniques from Rogue, Dwarf Fortress, and Minecraft
- **Map Making Tools**: Inspiration from Dungeon Painter Studio and Wonderdraft

## 📞 Support

- **Documentation**: Check this README and inline code comments
- **Issues**: Open a GitHub issue for bugs and feature requests
- **Community**: Join our Discord server for discussions
- **Email**: contact@dndmapgenerator.com

---

**Happy Map Making!** 🗺️⚔️🏰

*Generate infinite worlds for your D&D adventures.*
