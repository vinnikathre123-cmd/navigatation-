/**
 * Overwriting main.js with a clean version of the code.
 */
await write_to_file({
  TargetFile: "c:/Users/ASUS/OneDrive/Desktop/navigatation/main.js",
  Overwrite: true,
  IsArtifact: false,
  Description: "Overwriting main.js with clean code to fix template literal errors.",
  CodeContent: `import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import { CSS2DRenderer, CSS2DObject } from 'three/addons/renderers/CSS2DRenderer.js';

// ==========================================
// 1. GRAPH DEFINITION
// ==========================================
const graphNodes = [
    { id: 'f1_rec', name: 'Reception', floor: 1, x: -15, y: 0, z: 0, type: 'room', color: 0x6366f1 },
    { id: 'f1_c1', name: 'Lobby Corridor', floor: 1, x: 0, y: 0, z: 0, type: 'corridor', color: 0x475569 },
    { id: 'f1_off1', name: 'Office 101', floor: 1, x: 0, y: 0, z: 15, type: 'room', color: 0x818cf8 },
    { id: 'f1_lab', name: 'Innovation Lab', floor: 1, x: 15, y: 0, z: 0, type: 'room', color: 0x4f46e5 },
    { id: 'f1_stairs', name: 'Stairs (L1)', floor: 1, x: 0, y: 0, z: -15, type: 'stairs', color: 0xfacc15 },
    { id: 'f2_stairs', name: 'Stairs (L2)', floor: 2, x: 0, y: 12, z: -15, type: 'stairs', color: 0xfacc15 },
    { id: 'f2_c1', name: 'Gallery Hallway', floor: 2, x: 0, y: 12, z: 0, type: 'corridor', color: 0x475569 },
    { id: 'f2_meet', name: 'Meeting Room', floor: 2, x: -15, y: 12, z: 0, type: 'room', color: 0xa855f7 },
    { id: 'f2_ceo', name: 'CEO Office', floor: 2, x: 15, y: 12, z: 0, type: 'room', color: 0xd946ef },
    { id: 'f2_break', name: 'Breakroom', floor: 2, x: 0, y: 12, z: 15, type: 'room', color: 0xec4899 }
];

const graphEdges = [
    { from: 'f1_rec', to: 'f1_c1', direction: 'straight' },
    { from: 'f1_c1', to: 'f1_off1', direction: 'right' },
    { from: 'f1_c1', to: 'f1_lab', direction: 'straight' },
    { from: 'f1_c1', to: 'f1_stairs', direction: 'left' },
    { from: 'f2_stairs', to: 'f2_c1', direction: 'straight' },
    { from: 'f2_c1', to: 'f2_meet', direction: 'left' },
    { from: 'f2_c1', to: 'f2_ceo', direction: 'right' },
    { from: 'f2_c1', to: 'f2_break', direction: 'straight' },
    { from: 'f1_stairs', to: 'f2_stairs', direction: 'upstairs' }
];

// ==========================================
// 2. A* PATHFINDING ALGORITHM
// ==========================================
function getDistance(n1, n2) {
    return Math.sqrt(Math.pow(n1.x - n2.x, 2) + Math.pow(n1.y - n2.y, 2) + Math.pow(n1.z - n2.z, 2));
}

function findPath(startId, endId) {
    const startNode = graphNodes.find(n => n.id === startId);
    const endNode = graphNodes.find(n => n.id === endId);
    let openSet = [startId];
    let cameFrom = {};
    let gScore = {};
    let fScore = {};
    graphNodes.forEach(node => { gScore[node.id] = Infinity; fScore[node.id] = Infinity; });
    gScore[startId] = 0;
    fScore[startId] = getDistance(startNode, endNode);

    while (openSet.length > 0) {
        openSet.sort((a, b) => fScore[a] - fScore[b]);
        let currentId = openSet.shift();
        if (currentId === endId) return reconstructPath(cameFrom, currentId);
        const neighbors = getNeighbors(currentId);
        for (let neighborId of neighbors) {
            const neighborNode = graphNodes.find(n => n.id === neighborId);
            let tentativeGScore = gScore[currentId] + getDistance(graphNodes.find(n => n.id === currentId), neighborNode);
            if (tentativeGScore < gScore[neighborId]) {
                cameFrom[neighborId] = currentId;
                gScore[neighborId] = tentativeGScore;
                fScore[neighborId] = gScore[neighborId] + getDistance(neighborNode, endNode);
                if (!openSet.includes(neighborId)) openSet.push(neighborId);
            }
        }
    }
    return null;
}

function getNeighbors(nodeId) {
    let neighbors = [];
    graphEdges.forEach(edge => {
        if (edge.from === nodeId) neighbors.push(edge.to);
        if (edge.to === nodeId) neighbors.push(edge.from);
    });
    return neighbors;
}

function reconstructPath(cameFrom, current) {
    let totalPath = [current];
    while (current in cameFrom) { current = cameFrom[current]; totalPath.unshift(current); }
    return totalPath;
}

// ==========================================
// 3. THREE.JS SCENE SETUP
// ==========================================
let scene, camera, renderer, labelRenderer, controls;
let floorGroups = { 1: new THREE.Group(), 2: new THREE.Group() };
let pathLine = null;
let pathMarkers = [];
let raycaster = new THREE.Raycaster();
let mouse = new THREE.Vector2();
let isNavigating = false;
let currentPath = [];
let gpsMarker = null;
let speechSynth = window.speechSynthesis;

function init() {
    scene = new THREE.Scene();
    scene.background = new THREE.Color(0x0f172a);
    scene.fog = new THREE.Fog(0x0f172a, 50, 150);

    camera = new THREE.PerspectiveCamera(75, window.innerWidth / window.innerHeight, 0.1, 1000);
    camera.position.set(40, 40, 40);

    renderer = new THREE.WebGLRenderer({ antialias: true });
    renderer.setSize(window.innerWidth, window.innerHeight);
    renderer.setPixelRatio(window.devicePixelRatio);
    document.getElementById('container').appendChild(renderer.domElement);

    labelRenderer = new CSS2DRenderer();
    labelRenderer.setSize(window.innerWidth, window.innerHeight);
    labelRenderer.domElement.style.position = 'absolute';
    labelRenderer.domElement.style.top = '0px';
    labelRenderer.domElement.style.pointerEvents = 'none';
    document.getElementById('container').appendChild(labelRenderer.domElement);

    controls = new OrbitControls(camera, renderer.domElement);
    controls.enableDamping = true;

    scene.add(new THREE.AmbientLight(0xffffff, 0.6));
    const dirLight = new THREE.DirectionalLight(0xffffff, 0.8);
    dirLight.position.set(10, 20, 10);
    scene.add(dirLight);

    createBuilding();
    scene.add(floorGroups[1]);
    scene.add(floorGroups[2]);

    populateDropdowns();
    createGPSMarker();

    window.addEventListener('resize', onWindowResize);
    window.addEventListener('mousedown', onMouseDown);
    window.addEventListener('mousemove', onMouseMove);
    animate();
}

function createBuilding() {
    const floorGeo = new THREE.PlaneGeometry(60, 60);
    const floorMat = new THREE.MeshPhongMaterial({ color: 0x1e293b, transparent: true, opacity: 0.3 });
    [0, 12].forEach((y, i) => {
        const floor = new THREE.Mesh(floorGeo, floorMat);
        floor.rotation.x = -Math.PI / 2;
        floor.position.y = y - 0.1;
        floorGroups[i+1].add(floor);
        const grid = new THREE.GridHelper(60, 30, 0x475569, 0x334155);
        grid.position.y = y;
        floorGroups[i+1].add(grid);
    });

    graphNodes.forEach(node => {
        if (node.type === 'room' || node.type === 'stairs' || node.type === 'reception') {
            const geo = node.type === 'stairs' ? new THREE.BoxGeometry(4, 12, 4) : new THREE.BoxGeometry(10, 6, 10);
            const mat = new THREE.MeshPhongMaterial({ color: node.color, transparent: true, opacity: 0.4 });
            const mesh = new THREE.Mesh(geo, mat);
            mesh.userData = { nodeId: node.id };
            mesh.position.set(node.x, node.type === 'stairs' ? node.y + (node.floor === 1 ? 6 : -6) : node.y + 3, node.z);
            if (node.type !== 'stairs') floorGroups[node.floor].add(mesh);
            else if (node.floor === 1) scene.add(mesh);
        }
        const div = document.createElement('div');
        div.className = 'label';
        div.textContent = node.name;
        const label = new CSS2DObject(div);
        label.position.set(node.x, node.y + 8, node.z);
        floorGroups[node.floor].add(label);
    });
}

function createGPSMarker() {
    const geo = new THREE.SphereGeometry(0.6, 32, 32);
    const mat = new THREE.MeshPhongMaterial({ color: 0x3b82f6, emissive: 0x3b82f6, emissiveIntensity: 2, transparent: true, opacity: 0.9 });
    gpsMarker = new THREE.Mesh(geo, mat);
    gpsMarker.visible = false;
    const ringGeo = new THREE.RingGeometry(0.8, 1.0, 32);
    const ringMat = new THREE.MeshBasicMaterial({ color: 0x3b82f6, side: THREE.DoubleSide, transparent: true, opacity: 0.5 });
    const ring = new THREE.Mesh(ringGeo, ringMat);
    ring.rotation.x = Math.PI / 2;
    gpsMarker.add(ring);
    scene.add(gpsMarker);
}

function speak(text) {
    if (!document.getElementById('voiceToggle').checked) return;
    speechSynth.cancel();
    speechSynth.speak(new SpeechSynthesisUtterance(text));
}

function populateDropdowns() {
    const startSelect = document.getElementById('startNode');
    const endSelect = document.getElementById('endNode');
    graphNodes.forEach(node => {
        if (node.type === 'room' || node.type === 'reception') {
            const opt1 = document.createElement('option'); opt1.value = node.id; opt1.textContent = node.name;
            startSelect.add(opt1); endSelect.add(opt1.cloneNode(true));
        }
    });
    endSelect.selectedIndex = endSelect.length - 1;
}

window.toggleFloor = (floor) => {
    floorGroups[floor].visible = !floorGroups[floor].visible;
    document.getElementById(\`toggle-f\${floor}\`).classList.toggle('active');
};

document.getElementById('findPathBtn').onclick = () => {
    const path = findPath(document.getElementById('startNode').value, document.getElementById('endNode').value);
    if (path) {
        currentPath = path; visualizePath(path); generateDirections(path);
        document.getElementById('startNavBtn').style.display = 'block';
    }
};

document.getElementById('startNavBtn').onclick = () => { if (currentPath.length > 0) startFirstPersonNav(currentPath); };

function onMouseMove(event) { mouse.x = (event.clientX / window.innerWidth) * 2 - 1; mouse.y = -(event.clientY / window.innerHeight) * 2 + 1; }

function onMouseDown(event) {
    if (event.target.tagName !== 'CANVAS') return;
    raycaster.setFromCamera(mouse, camera);
    const intersects = raycaster.intersectObjects(scene.children, true);
    if (intersects.length > 0) {
        const nodeId = intersects[0].object.userData.nodeId;
        if (nodeId) {
            if (event.button === 0) document.getElementById('endNode').value = nodeId;
            else if (event.button === 2) document.getElementById('startNode').value = nodeId;
            document.getElementById('findPathBtn').click();
        }
    }
}

async function startFirstPersonNav(path) {
    if (isNavigating) return;
    isNavigating = true;
    document.getElementById('startNavBtn').textContent = "Navigating...";
    document.getElementById('startNavBtn').disabled = true;
    gpsMarker.visible = true;
    speak(\`Starting navigation to \${graphNodes.find(n => n.id === path[path.length - 1]).name}.\`);

    for (let i = 0; i < path.length; i++) {
        const node = graphNodes.find(n => n.id === path[i]);
        gpsMarker.position.set(node.x, node.y + 0.5, node.z);
        if (i < path.length - 1) {
            const edge = graphEdges.find(e => (e.from === path[i] && e.to === path[i+1]) || (e.from === path[i+1] && e.to === path[i]));
            let voiceText = edge.direction === 'upstairs' ? "Head to the stairs and go to the second floor." :
                            edge.direction === 'downstairs' ? "Go down the stairs to the ground floor." :
                            \`\${edge.direction === 'straight' ? "Continue straight" : "Turn " + edge.direction} toward \${graphNodes.find(n => n.id === path[i+1]).name}.\`;
            speak(voiceText);
        } else speak("You have arrived at your destination.");
        await animateCameraTo(new THREE.Vector3(node.x, node.y + 4, node.z), 2000);
        if (i < path.length - 1) {
            const next = graphNodes.find(n => n.id === path[i+1]);
            focusCamera(new THREE.Vector3(next.x, next.y + 4, next.z), 1000);
        }
    }
    isNavigating = false;
    document.getElementById('startNavBtn').textContent = "Start Navigation";
    document.getElementById('startNavBtn').disabled = false;
}

function animateCameraTo(position, duration) {
    return new Promise(resolve => {
        const startPos = camera.position.clone();
        const startTime = performance.now();
        function update() {
            const t = Math.min((performance.now() - startTime) / duration, 1);
            camera.position.lerpVectors(startPos, position, t * (2 - t));
            if (t < 1) requestAnimationFrame(update); else resolve();
        }
        update();
    });
}

function visualizePath(nodeIds) {
    if (pathLine) scene.remove(pathLine);
    pathMarkers.forEach(m => scene.remove(m));
    pathMarkers = [];
    const points = nodeIds.map(id => { const n = graphNodes.find(node => node.id === id); return new THREE.Vector3(n.x, n.y + 0.5, n.z); });
    const tubeGeo = new THREE.TubeGeometry(new THREE.CatmullRomCurve3(points), 100, 0.4, 8, false);
    pathLine = new THREE.Mesh(tubeGeo, new THREE.MeshPhongMaterial({ color: 0x00f2ff, emissive: 0x00f2ff, emissiveIntensity: 0.8, transparent: true, opacity: 0.9 }));
    scene.add(pathLine);
    [points[0], points[points.length-1]].forEach((p, i) => {
        const m = new THREE.Mesh(new THREE.SphereGeometry(1.2), new THREE.MeshPhongMaterial({ color: i === 0 ? 0x10b981 : 0xef4444, emissive: i === 0 ? 0x10b981 : 0xef4444 }));
        m.position.copy(p); scene.add(m); pathMarkers.push(m);
    });
    focusCamera(points[Math.floor(points.length / 2)]);
}

function focusCamera(target, duration = 1200) {
    const startTarget = controls.target.clone();
    const startTime = performance.now();
    function update() {
        const t = Math.min((performance.now() - startTime) / duration, 1);
        controls.target.lerpVectors(startTarget, target, t * (2 - t));
        controls.update();
        if (t < 1) requestAnimationFrame(update);
    }
    update();
}

function generateDirections(nodeIds) {
    const container = document.getElementById('directions');
    const label = document.getElementById('dir-label');
    if (label) label.style.display = 'block';
    container.innerHTML = ''; container.style.display = 'block';
    for (let i = 0; i < nodeIds.length - 1; i++) {
        const edge = graphEdges.find(e => (e.from === nodeIds[i] && e.to === nodeIds[i+1]) || (e.from === nodeIds[i+1] && e.to === nodeIds[i]));
        const step = document.createElement('div'); step.className = 'direction-step';
        step.textContent = edge.direction === 'upstairs' ? "Move to stairs and head to 2nd Floor" : \`\${edge.direction === 'straight' ? "Continue straight" : "Turn " + edge.direction} toward \${graphNodes.find(n => n.id === nodeIds[i+1]).name}\`;
        container.appendChild(step);
    }
}

function onWindowResize() { camera.aspect = window.innerWidth / window.innerHeight; camera.updateProjectionMatrix(); renderer.setSize(window.innerWidth, window.innerHeight); labelRenderer.setSize(window.innerWidth, window.innerHeight); }

function animate() {
    requestAnimationFrame(animate);
    controls.update();
    if (pathLine) pathLine.material.opacity = 0.6 + Math.sin(Date.now() * 0.004) * 0.3;
    renderer.render(scene, camera);
    labelRenderer.render(scene, camera);
}

init();`
});
append.liste