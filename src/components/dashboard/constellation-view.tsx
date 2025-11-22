"use client"

import { useEffect, useRef, useState } from "react"
import * as THREE from "three"
import { OrbitControls } from "three/examples/jsm/controls/OrbitControls.js"

interface Applicant {
    id: string
    name: string
    status: string
    fraudScore: number
}

interface ConstellationViewProps {
    applicants: Applicant[]
}

export function ConstellationView({ applicants }: ConstellationViewProps) {
    const containerRef = useRef<HTMLDivElement>(null)
    const [selectedApplicant, setSelectedApplicant] = useState<Applicant | null>(null)

    useEffect(() => {
        if (!containerRef.current || applicants.length === 0) return

        // Scene setup
        const scene = new THREE.Scene()
        scene.background = new THREE.Color(0x0f172a)

        const camera = new THREE.PerspectiveCamera(
            75,
            containerRef.current.clientWidth / containerRef.current.clientHeight,
            0.1,
            1000
        )
        camera.position.z = 15

        const renderer = new THREE.WebGLRenderer({ antialias: true })
        renderer.setSize(containerRef.current.clientWidth, containerRef.current.clientHeight)
        containerRef.current.appendChild(renderer.domElement)

        const controls = new OrbitControls(camera, renderer.domElement)
        controls.enableDamping = true
        controls.dampingFactor = 0.05

        // Create star field background
        const starGeometry = new THREE.BufferGeometry()
        const starVertices = []
        for (let i = 0; i < 1000; i++) {
            const x = (Math.random() - 0.5) * 100
            const y = (Math.random() - 0.5) * 100
            const z = (Math.random() - 0.5) * 100
            starVertices.push(x, y, z)
        }
        starGeometry.setAttribute('position', new THREE.Float32BufferAttribute(starVertices, 3))
        const starMaterial = new THREE.PointsMaterial({ color: 0x888888, size: 0.1 })
        const stars = new THREE.Points(starGeometry, starMaterial)
        scene.add(stars)

        // Create applicant nodes
        const nodes: THREE.Mesh[] = []
        const nodeMap = new Map<THREE.Mesh, Applicant>()

        applicants.forEach((applicant, index) => {
            // Position in sphere
            const phi = Math.acos(-1 + (2 * index) / applicants.length)
            const theta = Math.sqrt(applicants.length * Math.PI) * phi

            const x = 10 * Math.cos(theta) * Math.sin(phi)
            const y = 10 * Math.sin(theta) * Math.sin(phi)
            const z = 10 * Math.cos(phi)

            // Color based on fraud score
            let color = 0x2dd4bf // teal (safe)
            if (applicant.fraudScore > 60) color = 0xef4444 // red (high risk)
            else if (applicant.fraudScore > 30) color = 0xfbbf24 // yellow (medium risk)

            const geometry = new THREE.SphereGeometry(0.3, 32, 32)
            const material = new THREE.MeshStandardMaterial({
                color,
                emissive: color,
                emissiveIntensity: 0.5
            })
            const sphere = new THREE.Mesh(geometry, material)
            sphere.position.set(x, y, z)

            scene.add(sphere)
            nodes.push(sphere)
            nodeMap.set(sphere, applicant)

            // Add glow
            const glowGeometry = new THREE.SphereGeometry(0.35, 32, 32)
            const glowMaterial = new THREE.MeshBasicMaterial({
                color,
                transparent: true,
                opacity: 0.3,
            })
            const glow = new THREE.Mesh(glowGeometry, glowMaterial)
            sphere.add(glow)
        })

        // Create connections
        const lineMaterial = new THREE.LineBasicMaterial({
            color: 0x4B5563,
            opacity: 0.2,
            transparent: true
        })

        for (let i = 0; i < nodes.length; i++) {
            for (let j = i + 1; j < Math.min(i + 3, nodes.length); j++) {
                const points = []
                points.push(nodes[i].position)
                points.push(nodes[j].position)
                const lineGeometry = new THREE.BufferGeometry().setFromPoints(points)
                const line = new THREE.Line(lineGeometry, lineMaterial)
                scene.add(line)
            }
        }

        // Lighting
        const ambientLight = new THREE.AmbientLight(0xffffff, 0.5)
        scene.add(ambientLight)

        const pointLight = new THREE.PointLight(0xffffff, 1)
        pointLight.position.set(10, 10, 10)
        scene.add(pointLight)

        // Mouse interaction
        const raycaster = new THREE.Raycaster()
        const mouse = new THREE.Vector2()

        const onMouseMove = (event: MouseEvent) => {
            const rect = containerRef.current!.getBoundingClientRect()
            mouse.x = ((event.clientX - rect.left) / rect.width) * 2 - 1
            mouse.y = -((event.clientY - rect.top) / rect.height) * 2 + 1

            raycaster.setFromCamera(mouse, camera)
            const intersects = raycaster.intersectObjects(nodes)

            nodes.forEach(node => {
                ; (node.material as THREE.MeshStandardMaterial).emissiveIntensity = 0.5
            })

            if (intersects.length > 0) {
                const node = intersects[0].object as THREE.Mesh
                    ; (node.material as THREE.MeshStandardMaterial).emissiveIntensity = 1
                setSelectedApplicant(nodeMap.get(node) || null)
                document.body.style.cursor = 'pointer'
            } else {
                setSelectedApplicant(null)
                document.body.style.cursor = 'default'
            }
        }

        containerRef.current.addEventListener('mousemove', onMouseMove)

        // Animation
        const animate = () => {
            requestAnimationFrame(animate)
            controls.update()
            stars.rotation.y += 0.0002

            nodes.forEach((node, i) => {
                node.rotation.y += 0.01
            })

            renderer.render(scene, camera)
        }
        animate()

        // Handle resize
        const handleResize = () => {
            if (!containerRef.current) return
            camera.aspect = containerRef.current.clientWidth / containerRef.current.clientHeight
            camera.updateProjectionMatrix()
            renderer.setSize(containerRef.current.clientWidth, containerRef.current.clientHeight)
        }
        window.addEventListener('resize', handleResize)

        return () => {
            window.removeEventListener('resize', handleResize)
            containerRef.current?.removeEventListener('mousemove', onMouseMove)
            renderer.dispose()
        }
    }, [applicants])

    return (
        <div className="relative w-full h-full">
            <div ref={containerRef} className="w-full h-full" />

            {selectedApplicant && (
                <div className="absolute top-4 left-4 bg-slate-900/90 backdrop-blur-md border border-slate-700 rounded-lg p-4 min-w-[200px]">
                    <h3 className="font-bold text-white mb-2">{selectedApplicant.name}</h3>
                    <div className="space-y-1 text-sm">
                        <p className="text-slate-300">Status: {selectedApplicant.status}</p>
                        <p className={`font-medium ${selectedApplicant.fraudScore > 60 ? 'text-red-400' :
                                selectedApplicant.fraudScore > 30 ? 'text-yellow-400' :
                                    'text-green-400'
                            }`}>
                            Fraud Score: {selectedApplicant.fraudScore.toFixed(1)}%
                        </p>
                    </div>
                </div>
            )}

            <div className="absolute bottom-4 left-4 bg-slate-900/90 backdrop-blur-md border border-slate-700 rounded-lg p-3">
                <div className="flex items-center gap-4 text-xs">
                    <div className="flex items-center gap-2">
                        <div className="w-3 h-3 rounded-full bg-teal-400"></div>
                        <span className="text-slate-300">Safe (&lt;30%)</span>
                    </div>
                    <div className="flex items-center gap-2">
                        <div className="w-3 h-3 rounded-full bg-yellow-400"></div>
                        <span className="text-slate-300">Medium (30-60%)</span>
                    </div>
                    <div className="flex items-center gap-2">
                        <div className="w-3 h-3 rounded-full bg-red-400"></div>
                        <span className="text-slate-300">High (&gt;60%)</span>
                    </div>
                </div>
            </div>
        </div>
    )
}
