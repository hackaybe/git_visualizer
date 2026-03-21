# GIT_SPACE_VISUALIZER
## CHRONICLE OF A DIGITAL UNIVERSE

### VISUAL_TELEMETRY_LOGS
![WHOLE_SYSTEM_CAPTURE](./public/images/whole_view.png)
![SYSTEM_ORBITAL_FRAME](./public/images/solar_system_view.png)
![PLANETARY_SURFACE_GRID](./public/images/planet_view.png)

### I_SYSTEM_OVERVIEW
Git Space Visualizer is a high-fidelity 3D astronomical engine designed to transform abstract GitHub repository data into a procedurally generated planetary system. By mapping repository metrics to physical celestial properties, the application creates a tangible, navigable representation of a developer's digital legacy.

### II_CORE_ENGINE_MECHANICS
The visualization is governed by a custom-built physics engine that translates Git statistics into orbital dynamics.

#### 1_PLANETARY_SCALING
- **Mass Determination**: Calculated through a combined influence metric incorporating repository stars, forks, and technical tags.
- **Dimensional Constraints**: Planets are clamped between a minimum radius of 0.8 and a maximum of 4.0 units to ensure consistent navigability without overshadowing the central star.
- **Visual Identity**: Surface coloration is procedurally assigned from a curated sci-fi palette, ensuring distinct visual separation between adjacent orbits.

#### 2_ORBITAL_DYNAMICS
- **Sequential Mapping**: Orbits are established in chronological order of repository retrieval, maintaining the user's project history flow.
- **Mass-Relative Spacing**: Gap distances between orbits are calculated based on the absolute difference in mass between neighboring planets. Large disparities in project scale create vast spatial voids, while similar projects cluster into dense asteroid bands.
- **System Footprinting**: Spacing logic accounts for the "System Boundary" (the orbit of the outermost moon), preventing physical intersections between complex planetary systems.

### III_SATELLITE_ARCHITECTURE
Repository collaborators and contributors are manifested as moons orbiting their respective parent planets.

- **Entity Mapping**: The innermost eight repositories perform live API queries to fetch real contributor identities.
- **Lunar Scaling**: Contribution counts determine moon size and orbital velocity, creating a dynamic visual representation of team collaboration.
- **Telemetry Display**: Each satellite carries the specific contribution data of the individual it represents.

### IV_USER_INTERFACE_SPECIFICATIONS
The interface adheres to a strict "Industrial Sci-Fi" aesthetic, prioritizing high-contrast data readouts and technical minimalism.

#### 1_NAVIGATION_CONTROLS
- **Rotational View**: Standard mouse drag for spherical exploration.
- **Spatial Panning**: [SHIFT] + [LEFT_MOUSE_DRAG] enables planar movement through the star system.
- **Precision Zoom**: Scroll-wheel activation with bounds locked to the system's calculated max-radius.
- **Cinematic Entry**: A recursive dive-bomb initialization sequence that spans from deep space (1500 units) to a stable orbit (80 units) upon successful data link.

#### 2_TECHNICAL_READOUTS
- **Live Telemetry**: The details overlay performs real-time, lazy-loaded fetches for 100% accuracy on commit counts and branch data for the selected target.
- **403/404 Handling**: A robust error-state system that renders 3D physical warnings in space when API rate limits or invalid identifiers are detected.

### V_TECHNICAL_STACK
- **Rendering**: Three.js / React Three Fiber
- **Post-Processing**: Bloom / Glitch / Selective Luminance
- **Data Source**: GitHub REST API v3
- **Deployment**: Vite / React 18

### VI_LINK_ESTABLISHMENT
The system supports direct URL parameters for instant visualization:
`?user=[GITHUB_USERNAME]`

---
SYSTEM_STATUS: OPERATIONAL
LOCATION: DEEP_SPACE_SECTOR_7
DATA_LINK: ESTABLISHED
