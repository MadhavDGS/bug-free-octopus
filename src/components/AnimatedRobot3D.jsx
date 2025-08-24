import React, { useRef, useEffect, useState } from 'react'
import { Canvas, useFrame } from '@react-three/fiber'
import { OrbitControls, Text, Float } from '@react-three/drei'
import * as THREE from 'three'

// Enhanced Robot Body Component with better materials and lighting
function RobotBody({ 
  taskType = null,
  isListening = false,
  isProcessing = false,
  taskStatus = 'idle',
  eyeState = 'normal'
}) {
  const groupRef = useRef()
  const headRef = useRef()
  const leftArmRef = useRef()
  const rightArmRef = useRef()
  const eyeLeftRef = useRef()
  const eyeRightRef = useRef()
  const chestPanelRef = useRef()
  const [time, setTime] = useState(0)

  useFrame((state, delta) => {
    setTime(prev => prev + delta)
    
    // Enhanced breathing animation
    const breathingScale = 1 + Math.sin(time * 1.2) * 0.015
    const idleSway = Math.sin(time * 0.8) * 0.05
    
    if (groupRef.current) {
      groupRef.current.scale.y = breathingScale
      groupRef.current.rotation.z = idleSway * 0.1
    }

    // Enhanced head animations
    if (headRef.current) {
      if (isListening) {
        headRef.current.rotation.y = Math.sin(time * 2.5) * 0.3
        headRef.current.rotation.x = Math.sin(time * 1.8) * 0.1
        headRef.current.position.y = 2.7 + Math.sin(time * 3) * 0.08
      } else if (isProcessing) {
        headRef.current.rotation.y = THREE.MathUtils.lerp(headRef.current.rotation.y, 0, 0.1)
        headRef.current.rotation.x = Math.sin(time * 4) * 0.15
        headRef.current.position.y = 2.7 + Math.sin(time * 8) * 0.03
      } else if (taskStatus === 'approved') {
        headRef.current.rotation.x = Math.sin(time * 6) * 0.4
        headRef.current.position.y = 2.7
      } else if (taskStatus === 'rejected') {
        headRef.current.rotation.y = Math.sin(time * 8) * 0.5
        headRef.current.position.y = 2.7
      } else {
        headRef.current.rotation.y = THREE.MathUtils.lerp(headRef.current.rotation.y, 0, 0.05)
        headRef.current.rotation.x = THREE.MathUtils.lerp(headRef.current.rotation.x, 0, 0.05)
        headRef.current.position.y = THREE.MathUtils.lerp(headRef.current.position.y, 2.7, 0.05)
      }
    }

    // Enhanced arm animations
    if (leftArmRef.current && rightArmRef.current) {
      if (isListening) {
        leftArmRef.current.rotation.z = Math.sin(time * 3) * 0.3 + 0.2
        rightArmRef.current.rotation.z = -Math.sin(time * 3) * 0.3 - 0.2
        leftArmRef.current.position.y = 0.8 + Math.sin(time * 4) * 0.05
        rightArmRef.current.position.y = 0.8 + Math.sin(time * 4) * 0.05
      } else if (isProcessing) {
        leftArmRef.current.rotation.z = Math.sin(time * 6) * 0.4 + 0.1
        rightArmRef.current.rotation.z = -Math.sin(time * 6) * 0.4 - 0.1
        leftArmRef.current.rotation.x = Math.sin(time * 8) * 0.2
        rightArmRef.current.rotation.x = -Math.sin(time * 8) * 0.2
      } else if (taskStatus === 'approved') {
        leftArmRef.current.rotation.z = Math.sin(time * 5) * 0.6 + 0.5
        rightArmRef.current.rotation.z = Math.sin(time * 5) * 0.6 - 0.5
      } else if (taskStatus === 'rejected') {
        leftArmRef.current.rotation.z = 0.8
        rightArmRef.current.rotation.z = -0.8
        leftArmRef.current.rotation.x = Math.sin(time * 10) * 0.3
        rightArmRef.current.rotation.x = Math.sin(time * 10) * 0.3
      } else {
        leftArmRef.current.rotation.z = THREE.MathUtils.lerp(leftArmRef.current.rotation.z, 0.1, 0.05)
        rightArmRef.current.rotation.z = THREE.MathUtils.lerp(rightArmRef.current.rotation.z, -0.1, 0.05)
        leftArmRef.current.rotation.x = THREE.MathUtils.lerp(leftArmRef.current.rotation.x, 0, 0.05)
        rightArmRef.current.rotation.x = THREE.MathUtils.lerp(rightArmRef.current.rotation.x, 0, 0.05)
        leftArmRef.current.position.y = THREE.MathUtils.lerp(leftArmRef.current.position.y, 0.8, 0.05)
        rightArmRef.current.position.y = THREE.MathUtils.lerp(rightArmRef.current.position.y, 0.8, 0.05)
      }
    }

    // Enhanced eye animations with more dynamic states
    if (eyeLeftRef.current && eyeRightRef.current) {
      let eyeColor, emissiveIntensity
      
      if (isListening) {
        eyeColor = "#00FF88"
        emissiveIntensity = 0.8 + Math.sin(time * 6) * 0.2
      } else if (isProcessing) {
        eyeColor = "#FF8800"
        emissiveIntensity = 0.6 + Math.sin(time * 12) * 0.3
      } else if (taskStatus === 'approved') {
        eyeColor = "#00FF44"
        emissiveIntensity = 1.0
      } else if (taskStatus === 'rejected') {
        eyeColor = "#FF3300"
        emissiveIntensity = 0.8 + Math.sin(time * 15) * 0.2
      } else if (taskStatus === 'pending') {
        eyeColor = "#FFAA00"
        emissiveIntensity = 0.5 + Math.sin(time * 4) * 0.2
      } else {
        eyeColor = "#00D4FF"
        emissiveIntensity = eyeState === 'blinking' ? 0.1 : 0.4 + Math.sin(time * 2) * 0.1
      }

      eyeLeftRef.current.material.emissive.setHex(eyeColor)
      eyeRightRef.current.material.emissive.setHex(eyeColor)
      eyeLeftRef.current.material.emissiveIntensity = emissiveIntensity
      eyeRightRef.current.material.emissiveIntensity = emissiveIntensity
    }

    // Chest panel animation
    if (chestPanelRef.current) {
      const panelColor = isProcessing ? '#FF8800' : isListening ? '#00FF88' : '#00D4FF'
      chestPanelRef.current.material.emissive.setHex(panelColor)
      chestPanelRef.current.material.emissiveIntensity = (isProcessing || isListening) ? 0.15 + Math.sin(time * 8) * 0.1 : 0.05
    }
  })

  const getStatusMessage = () => {
    if (isListening) return "LISTENING"
    if (isProcessing) return "PROCESSING"
    if (taskStatus === 'approved') return "APPROVED"
    if (taskStatus === 'rejected') return "DENIED"
    if (taskStatus === 'pending') return "PENDING"
    return "READY"
  }

  const getStatusColor = () => {
    if (isListening) return "#00FF88"
    if (isProcessing) return "#FF8800"
    if (taskStatus === 'approved') return "#00FF44"
    if (taskStatus === 'rejected') return "#FF3300"
    if (taskStatus === 'pending') return "#FFAA00"
    return "#00D4FF"
  }

  return (
    <Float speed={1.2} rotationIntensity={0.1} floatIntensity={0.2}>
      <group ref={groupRef}>
        {/* Enhanced Body with better materials */}
        <mesh position={[0, 0, 0]}>
          <boxGeometry args={[1.8, 2.4, 1.0]} />
          <meshStandardMaterial 
            color="#2A2A3E" 
            metalness={0.8} 
            roughness={0.2}
            emissive="#1F1F2A"
            emissiveIntensity={0.2}
          />
        </mesh>
        
        {/* Enhanced Chest Panel */}
        <mesh ref={chestPanelRef} position={[0, 0.4, 0.5]}>
          <boxGeometry args={[1.3, 0.9, 0.15]} />
          <meshStandardMaterial 
            color="#0D1117" 
            metalness={0.9} 
            roughness={0.1}
            emissive="#00D4FF"
            emissiveIntensity={0.05}
          />
        </mesh>
        
        {/* Status LEDs on chest */}
        <mesh position={[-0.3, 0.7, 0.6]}>
          <sphereGeometry args={[0.04]} />
          <meshStandardMaterial color="#00FF88" emissive="#00FF88" emissiveIntensity={0.5} />
        </mesh>
        <mesh position={[0, 0.7, 0.6]}>
          <sphereGeometry args={[0.04]} />
          <meshStandardMaterial color="#FFAA00" emissive="#FFAA00" emissiveIntensity={0.3} />
        </mesh>
        <mesh position={[0.3, 0.7, 0.6]}>
          <sphereGeometry args={[0.04]} />
          <meshStandardMaterial color="#FF3300" emissive="#FF3300" emissiveIntensity={0.2} />
        </mesh>
      
        {/* Enhanced Head */}
        <group ref={headRef} position={[0, 2.7, 0]}>
          <mesh>
            <boxGeometry args={[1.2, 1.0, 1.0]} />
            <meshStandardMaterial 
              color="#1A1A2E" 
              metalness={0.9} 
              roughness={0.1}
              emissive="#0F0F1A"
              emissiveIntensity={0.1}
            />
          </mesh>
          
          {/* Enhanced Eyes with glow */}
          <group>
            <mesh ref={eyeLeftRef} position={[-0.25, 0.1, 0.45]}>
              <sphereGeometry args={[0.12]} />
              <meshStandardMaterial 
                color="#00D4FF" 
                emissive="#00D4FF" 
                emissiveIntensity={0.4}
                transparent={true}
                opacity={0.9}
              />
            </mesh>
            <mesh ref={eyeRightRef} position={[0.25, 0.1, 0.45]}>
              <sphereGeometry args={[0.12]} />
              <meshStandardMaterial 
                color="#00D4FF" 
                emissive="#00D4FF" 
                emissiveIntensity={0.4}
                transparent={true}
                opacity={0.9}
              />
            </mesh>
          </group>
          
          {/* Enhanced Antenna */}
          <mesh position={[0, 0.7, 0]}>
            <cylinderGeometry args={[0.02, 0.02, 0.4]} />
            <meshStandardMaterial 
              color="#4A90E2" 
              metalness={0.8} 
              roughness={0.2}
              emissive="#2A5082"
              emissiveIntensity={0.3}
            />
          </mesh>
          <mesh position={[0, 0.9, 0]}>
            <sphereGeometry args={[0.06]} />
            <meshStandardMaterial 
              color="#FF6B6B" 
              emissive="#FF6B6B" 
              emissiveIntensity={0.6}
            />
          </mesh>
        </group>
      
        {/* Enhanced Arms */}
        <group ref={leftArmRef} position={[-1.2, 0.8, 0]}>
          <mesh>
            <boxGeometry args={[0.25, 1.2, 0.25]} />
            <meshStandardMaterial 
              color="#1A1A2E" 
              metalness={0.7} 
              roughness={0.3}
              emissive="#0F0F1A"
              emissiveIntensity={0.05}
            />
          </mesh>
          <mesh position={[0, -0.7, 0]}>
            <sphereGeometry args={[0.15]} />
            <meshStandardMaterial 
              color="#4A90E2" 
              metalness={0.8} 
              roughness={0.2}
              emissive="#2A5082"
              emissiveIntensity={0.2}
            />
          </mesh>
        </group>
        
        <group ref={rightArmRef} position={[1.2, 0.8, 0]}>
          <mesh>
            <boxGeometry args={[0.25, 1.2, 0.25]} />
            <meshStandardMaterial 
              color="#1A1A2E" 
              metalness={0.7} 
              roughness={0.3}
              emissive="#0F0F1A"
              emissiveIntensity={0.05}
            />
          </mesh>
          <mesh position={[0, -0.7, 0]}>
            <sphereGeometry args={[0.15]} />
            <meshStandardMaterial 
              color="#4A90E2" 
              metalness={0.8} 
              roughness={0.2}
              emissive="#2A5082"
              emissiveIntensity={0.2}
            />
          </mesh>
        </group>
        
        {/* Enhanced Legs */}
        <group position={[-0.4, -1.8, 0]}>
          <mesh>
            <boxGeometry args={[0.3, 1.4, 0.3]} />
            <meshStandardMaterial 
              color="#1A1A2E" 
              metalness={0.7} 
              roughness={0.3}
              emissive="#0F0F1A"
              emissiveIntensity={0.05}
            />
          </mesh>
          <mesh position={[0, -0.8, 0.2]}>
            <boxGeometry args={[0.4, 0.15, 0.6]} />
            <meshStandardMaterial 
              color="#4A90E2" 
              metalness={0.8} 
              roughness={0.2}
              emissive="#2A5082"
              emissiveIntensity={0.1}
            />
          </mesh>
        </group>
        
        <group position={[0.4, -1.8, 0]}>
          <mesh>
            <boxGeometry args={[0.3, 1.4, 0.3]} />
            <meshStandardMaterial 
              color="#1A1A2E" 
              metalness={0.7} 
              roughness={0.3}
              emissive="#0F0F1A"
              emissiveIntensity={0.05}
            />
          </mesh>
          <mesh position={[0, -0.8, 0.2]}>
            <boxGeometry args={[0.4, 0.15, 0.6]} />
            <meshStandardMaterial 
              color="#4A90E2" 
              metalness={0.8} 
              roughness={0.2}
              emissive="#2A5082"
              emissiveIntensity={0.1}
            />
          </mesh>
        </group>

        {/* Ground shadow plane */}
        <mesh receiveShadow position={[0, -2.7, 0]} rotation-x={-Math.PI / 2}>
          <planeGeometry args={[10, 10]} />
          <shadowMaterial opacity={0.2} />
        </mesh>

        {/* Status display text */}
        <Text
          position={[0, 3.8, 0]}
          fontSize={0.3}
          color={getStatusColor()}
          anchorX="center"
          anchorY="middle"
          font="/fonts/monospace.woff"
        >
          {getStatusMessage()}
        </Text>

        {/* Task type display */}
        {taskType && (
          <Text
            position={[0, -3.2, 0]}
            fontSize={0.2}
            color="#FFFFFF"
            anchorX="center"
            anchorY="middle"
          >
            TASK: {taskType.toUpperCase()}
          </Text>
        )}
      </group>
    </Float>
  )
}

// Main Animated Robot Component (no camera required)
export default function AnimatedRobot3D({ 
  isListening = false, 
  isProcessing = false, 
  taskStatus = 'idle',
  currentTask = null
}) {
  const [eyeState, setEyeState] = useState('normal')

  useEffect(() => {
    // Simulate blinking
    const blinkInterval = setInterval(() => {
      if (!isListening && !isProcessing) {
        setEyeState('blinking')
        setTimeout(() => setEyeState('normal'), 200)
      }
    }, 3000 + Math.random() * 2000)

    return () => clearInterval(blinkInterval)
  }, [isListening, isProcessing])

  // Determine task type from current task
  const getTaskType = () => {
    if (!currentTask) return null
    if (currentTask.category === 'movement') return 'movement'
    if (currentTask.category === 'data') return 'data'
    if (currentTask.category === 'security') return 'security'
    if (currentTask.category === 'surveillance') return 'surveillance'
    return currentTask.category
  }

  return (
    <div className="w-full h-full relative bg-transparent">
      {/* 3D Canvas with enhanced lighting */}
      <Canvas
        camera={{ position: [0, 2, 8], fov: 50 }}
        style={{ width: '100%', height: '100%', background: 'transparent' }}
        shadows
        gl={{ alpha: true, antialias: true, clearColor: 'transparent' }}
        onCreated={({ gl, scene }) => {
          gl.shadowMap.enabled = true
          gl.shadowMap.type = THREE.PCFSoftShadowMap
          gl.setClearColor(0x000000, 0) // Transparent background
          scene.background = null // Remove scene background
        }}
      >
        {/* Enhanced lighting setup */}
        <ambientLight intensity={0.6} color="#4A5568" />
        <directionalLight 
          position={[10, 15, 5]} 
          intensity={1.5} 
          color="#ffffff"
          castShadow
          shadow-mapSize-width={2048}
          shadow-mapSize-height={2048}
        />
        <pointLight 
          position={[-10, 10, -5]} 
          intensity={0.5} 
          color="#6366F1"
          distance={20}
        />
        <pointLight 
          position={[10, 5, 10]} 
          intensity={0.3} 
          color="#F59E0B"
          distance={15}
        />
        <spotLight
          position={[0, 10, 5]}
          angle={0.3}
          penumbra={0.2}
          intensity={0.8}
          color="#FFFFFF"
          castShadow
        />

        {/* Atmospheric fog */}
        <fog attach="fog" args={['#0a0a0a', 15, 25]} />

        {/* Robot Body Component - Direct rendering */}
        <RobotBody 
          taskType={getTaskType()}
          isListening={isListening}
          isProcessing={isProcessing}
          taskStatus={taskStatus}
          eyeState={eyeState}
        />

        {/* Orbit Controls for interaction */}
        <OrbitControls 
          enablePan={false}
          enableZoom={true}
          enableRotate={true}
          maxPolarAngle={Math.PI / 1.8}
          minPolarAngle={Math.PI / 4}
          maxDistance={15}
          minDistance={5}
          autoRotate={false}
          autoRotateSpeed={0.5}
        />
      </Canvas>
    </div>
  )
}
