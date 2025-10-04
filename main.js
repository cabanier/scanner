// Initialize WebXR polyfill
//const polyfill = new WebXRPolyfill();

class WebXRBoxExample {
    constructor() {
        this.scene = null;
        this.camera = null;
        this.renderer = null;
        this.box = null;
        this.vrButton = null;
        
        this.init();
        this.animate();
    }
    
    init() {
        // Create container
        const container = document.getElementById('container');
        
        // Create scene
        this.scene = new THREE.Scene();
        this.scene.background = new THREE.Color(0x222222);
        
        // Create camera
        this.camera = new THREE.PerspectiveCamera(75, window.innerWidth / window.innerHeight, 0.1, 1000);
        this.camera.position.set(0, 0, 5);
        
        // Create renderer with WebXR support
        this.renderer = new THREE.WebGLRenderer({ antialias: true });
        this.renderer.setSize(window.innerWidth, window.innerHeight);
        this.renderer.setPixelRatio(window.devicePixelRatio);
        this.renderer.xr.enabled = true;
        container.appendChild(this.renderer.domElement);
        
        // Add lighting
        this.addLighting();
        
        // Add the box
        this.addBox();
        
        // Setup WebXR
        this.setupWebXR();
        
        // Handle window resize
        window.addEventListener('resize', () => this.onWindowResize());
    }
    
    addLighting() {
        // Add ambient light
        const ambientLight = new THREE.AmbientLight(0x404040, 0.6);
        this.scene.add(ambientLight);
        
        // Add directional light
        const directionalLight = new THREE.DirectionalLight(0xffffff, 0.8);
        directionalLight.position.set(1, 1, 1);
        this.scene.add(directionalLight);
        
        // Add point light for more dynamic lighting
        const pointLight = new THREE.PointLight(0xff6600, 1, 100);
        pointLight.position.set(5, 5, 5);
        this.scene.add(pointLight);
    }
    
    addBox() {
        // Create box geometry
        const geometry = new THREE.BoxGeometry(2, 2, 2);
        
        // Create material with some visual interest
        const material = new THREE.MeshPhongMaterial({
            color: 0x00ff88,
            shininess: 100,
            transparent: true,
            opacity: 0.9
        });
        
        // Create mesh
        this.box = new THREE.Mesh(geometry, material);
        this.box.position.set(0, 0, 0);
        this.scene.add(this.box);
        
        // Add wireframe for extra visual appeal
        const wireframeGeometry = new THREE.EdgesGeometry(geometry);
        const wireframeMaterial = new THREE.LineBasicMaterial({ color: 0xffffff, linewidth: 2 });
        const wireframe = new THREE.LineSegments(wireframeGeometry, wireframeMaterial);
        this.box.add(wireframe);
    }
    
    setupWebXR() {
        this.vrButton = document.getElementById('vrButton');
        
        // Check if WebXR is supported
        if ('xr' in navigator) {
            navigator.xr.isSessionSupported('immersive-vr').then((supported) => {
                if (supported) {
                    this.vrButton.addEventListener('click', () => this.toggleVR());
                    this.vrButton.textContent = 'Enter VR';
                    this.vrButton.disabled = false;
                } else {
                    this.vrButton.textContent = 'VR Not Supported';
                    this.vrButton.disabled = true;
                }
            }).catch(() => {
                this.vrButton.textContent = 'WebXR Error';
                this.vrButton.disabled = true;
            });
        } else {
            this.vrButton.textContent = 'WebXR Not Available';
            this.vrButton.disabled = true;
        }
        
        // Handle session events
        this.renderer.xr.addEventListener('sessionstart', () => {
            this.vrButton.textContent = 'Exit VR';
        });
        
        this.renderer.xr.addEventListener('sessionend', () => {
            this.vrButton.textContent = 'Enter VR';
        });
    }
    
    async toggleVR() {
        if (this.renderer.xr.isPresenting) {
            // Exit VR
            await this.renderer.xr.getSession().end();
        } else {
            // Enter VR
            try {
                const session = await navigator.xr.requestSession('immersive-vr', {
                    requiredFeatures: ['local-floor']
                });
                await this.renderer.xr.setSession(session);
            } catch (error) {
                console.error('Failed to start VR session:', error);
                alert('Failed to start VR session. Make sure you have a WebXR-compatible device and browser.');
            }
        }
    }
    
    onWindowResize() {
        this.camera.aspect = window.innerWidth / window.innerHeight;
        this.camera.updateProjectionMatrix();
        this.renderer.setSize(window.innerWidth, window.innerHeight);
    }
    
    animate() {
        // Use WebXR-compatible animation loop
        this.renderer.setAnimationLoop(() => this.render());
    }
    
    render() {
        // Rotate the box for visual interest
        if (this.box) {
            this.box.rotation.x += 0.01;
            this.box.rotation.y += 0.01;
        }
        
        // Render the scene
        this.renderer.render(this.scene, this.camera);
    }
}

// Initialize the application when the page loads
window.addEventListener('load', () => {
    new WebXRBoxExample();
});