"use client"

import { useEffect, useRef } from "react"
import * as THREE from "three"
import { Button } from "@/components/ui/button"
import Link from "next/link"

export function AuroraHero() {
    const mountRef = useRef<HTMLDivElement>(null)

    useEffect(() => {
        if (!mountRef.current) return

        // Scene setup
        const scene = new THREE.Scene()
        const camera = new THREE.PerspectiveCamera(
            75,
            window.innerWidth / window.innerHeight,
            0.1,
            1000
        )
        const renderer = new THREE.WebGLRenderer({ alpha: true, antialias: true })

        renderer.setSize(window.innerWidth, window.innerHeight)
        renderer.setPixelRatio(window.devicePixelRatio)
        mountRef.current.appendChild(renderer.domElement)

        // Create aurora-like geometry
        const geometry = new THREE.SphereGeometry(3, 64, 64)
        const material = new THREE.ShaderMaterial({
            uniforms: {
                time: { value: 0 },
            },
            vertexShader: `
        varying vec2 vUv;
        varying vec3 vPosition;
        uniform float time;
        
        void main() {
          vUv = uv;
          vPosition = position;
          
          vec3 pos = position;
          pos.x += sin(position.y * 2.0 + time) * 0.1;
          pos.z += cos(position.x * 2.0 + time) * 0.1;
          
          gl_Position = projectionMatrix * modelViewMatrix * vec4(pos, 1.0);
        }
      `,
            fragmentShader: `
        varying vec2 vUv;
        varying vec3 vPosition;
        uniform float time;
        
        void main() {
          vec3 color1 = vec3(0.18, 0.83, 0.75); // teal
          vec3 color2 = vec3(0.66, 0.55, 0.98); // violet
          vec3 color3 = vec3(0.75, 0.52, 0.99); // purple
          
          float noise = sin(vPosition.x * 3.0 + time) * cos(vPosition.y * 3.0 + time) * 0.5 + 0.5;
          vec3 color = mix(color1, color2, noise);
          color = mix(color, color3, sin(time * 0.5) * 0.5 + 0.5);
          
          float alpha = 0.3 + noise * 0.3;
          gl_FragColor = vec4(color, alpha);
        }
      `,
            transparent: true,
            side: THREE.DoubleSide,
        })

        const aurora = new THREE.Mesh(geometry, material)
        scene.add(aurora)

        camera.position.z = 6

        // Animation
        let animationFrameId: number
        const animate = () => {
            animationFrameId = requestAnimationFrame(animate)

            material.uniforms.time.value += 0.01
            aurora.rotation.y += 0.002
            aurora.rotation.x += 0.001

            renderer.render(scene, camera)
        }
        animate()

        // Handle resize
        const handleResize = () => {
            camera.aspect = window.innerWidth / window.innerHeight
            camera.updateProjectionMatrix()
            renderer.setSize(window.innerWidth, window.innerHeight)
        }
        window.addEventListener("resize", handleResize)

        // Cleanup
        return () => {
            window.removeEventListener("resize", handleResize)
            cancelAnimationFrame(animationFrameId)
            mountRef.current?.removeChild(renderer.domElement)
            geometry.dispose()
            material.dispose()
            renderer.dispose()
        }
    }, [])

    return (
        <section className="relative h-screen flex items-center justify-center overflow-hidden">
            <div ref={mountRef} className="absolute inset-0 z-0" />

            <div className="relative z-10 max-w-4xl mx-auto px-4 text-center">
                <h1 className="text-6xl md:text-8xl font-bold mb-6 bg-gradient-to-r from-aurora-teal via-aurora-violet to-aurora-purple bg-clip-text text-transparent animate-aurora-flow bg-[length:200%_auto]">
                    Secure Hiring,
                    <br />
                    AI-Powered
                </h1>
                <p className="text-xl md:text-2xl text-slate-300 mb-8 max-w-2xl mx-auto">
                    Detect AI-generated resumes, fake identities, proxy interviews, and deepfakes in real-time.
                    The new dawn of fraud-free hiring is here.
                </p>
                <div className="flex gap-4 justify-center">
                    <Link href="/auth/register">
                        <Button size="lg" className="bg-gradient-to-r from-aurora-teal to-aurora-violet hover:opacity-90 text-black font-bold text-lg px-8">
                            Start Free Trial
                        </Button>
                    </Link>
                    <Link href="#features">
                        <Button size="lg" variant="outline" className="border-aurora-teal text-aurora-teal hover:bg-aurora-teal hover:text-black text-lg px-8">
                            Learn More
                        </Button>
                    </Link>
                </div>
            </div>
        </section>
    )
}
