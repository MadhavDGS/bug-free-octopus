import React, { useRef, useEffect, useState, Suspense } from 'react'
import { Canvas, useFrame } from '@react-three/fiber'
import { 
  OrbitControls, 
  useGLTF, 
  Environment, 
  Float,
  Text
} from '@react-three/drei'

// Simplified working robot model with scale support
function WorkingRobot3D({ status, riskLevel, taskType, scale = 1.8, ...props }) {
  const robotRef = useRef()
  const [hovered, setHovered] = useState(false)
  const [modelError, setModelError] = useState(false)
  
  // Try to load the main robot model (GLTF) with error handling
  let scene = null
  try {
    const gltf = useGLTF('/models/robot/scene.gltf')
    scene = gltf.scene
  } catch (error) {
    console.log('GLTF model not found, using fallback robot')
    setModelError(true)
  }
  
  // Clone the scene to avoid conflicts or create fallback
  const clonedRobot = scene ? scene.clone() : null
  
  // Animation system based on status
  useFrame((state) => {
    if (robotRef.current) {
      const time = state.clock.elapsedTime
      
      // Different animations based on status
      switch (status) {
        case 'working':
          robotRef.current.position.y = -0.3 + Math.sin(time * 2.5) * 0.2
          robotRef.current.rotation.y = time * 0.6
          break
        case 'pending':
          robotRef.current.position.y = -0.3 + Math.sin(time * 1.5) * 0.15
          robotRef.current.rotation.y = Math.sin(time * 1.2) * 0.3
          break
        case 'approved':
          robotRef.current.position.y = -0.3 + Math.sin(time * 1.8) * 0.1
          robotRef.current.rotation.y = time * 0.4
          break
        case 'rejected':
          robotRef.current.position.y = -0.5 + Math.sin(time * 0.8) * 0.05
          robotRef.current.rotation.z = Math.sin(time * 2) * 0.1
          break
        default:
          robotRef.current.position.y = -0.3 + Math.sin(time * 1.0) * 0.1
          robotRef.current.rotation.y = time * 0.2
      }

      // Hover effect with dynamic scale
      const targetScale = hovered ? scale * 1.1 : scale
      robotRef.current.scale.lerp({ x: targetScale, y: targetScale, z: targetScale }, 0.1)
    }
  })

  // Material effects based on risk level
  useEffect(() => {
    if (clonedRobot) {
      clonedRobot.traverse((child) => {
        if (child.isMesh && child.material) {
          const material = child.material.clone()
          
          switch (riskLevel) {
            case 'GREEN':
              material.color.setHex(0x22c55e)
              material.emissive.setHex(0x003311)
              material.emissiveIntensity = 0.3
              break
            case 'AMBER':
              material.color.setHex(0xf59e0b)
              material.emissive.setHex(0x331a00)
              material.emissiveIntensity = 0.25
              break
            case 'RED':
              material.color.setHex(0xef4444)
              material.emissive.setHex(0x330000)
              material.emissiveIntensity = 0.4
              break
            default:
              material.color.setHex(0x3b82f6)
              material.emissive.setHex(0x001133)
              material.emissiveIntensity = 0.2
          }
          
          material.metalness = 0.7
          material.roughness = 0.3
          child.material = material
        }
      })
    }
  }, [riskLevel, clonedRobot])

  return (
    <Float speed={1.2} rotationIntensity={0.2} floatIntensity={0.4}>
      {clonedRobot ? (
        <primitive 
          ref={robotRef}
          object={clonedRobot} 
          scale={[scale, scale, scale]} 
          position={[0, -0.3, 0]}
          onPointerOver={() => setHovered(true)}
          onPointerOut={() => setHovered(false)}
          {...props} 
        />
      ) : (
        // Fallback basic robot if GLTF fails
        <group ref={robotRef} scale={[scale, scale, scale]} position={[0, -0.3, 0]}>
          {/* Basic robot body */}
          <mesh position={[0, 0, 0]}>
            <boxGeometry args={[1, 1.5, 0.8]} />
            <meshStandardMaterial 
              color={riskLevel === 'GREEN' ? '#22c55e' : riskLevel === 'RED' ? '#ef4444' : '#f59e0b'} 
              metalness={0.7}
              roughness={0.3}
            />
          </mesh>
          {/* Head */}
          <mesh position={[0, 1.2, 0]}>
            <sphereGeometry args={[0.4, 16, 16]} />
            <meshStandardMaterial 
              color="#3b82f6"
              metalness={0.8}
              roughness={0.2}
              emissive="#001133"
              emissiveIntensity={0.3}
            />
          </mesh>
          {/* Eyes */}
          <mesh position={[-0.15, 1.3, 0.3]}>
            <sphereGeometry args={[0.05, 8, 8]} />
            <meshStandardMaterial color="#00ff00" emissive="#00ff00" emissiveIntensity={0.8} />
          </mesh>
          <mesh position={[0.15, 1.3, 0.3]}>
            <sphereGeometry args={[0.05, 8, 8]} />
            <meshStandardMaterial color="#00ff00" emissive="#00ff00" emissiveIntensity={0.8} />
          </mesh>
          {/* Arms */}
          <mesh position={[-0.8, 0.3, 0]}>
            <boxGeometry args={[0.3, 1, 0.3]} />
            <meshStandardMaterial color="#1e293b" metalness={0.6} roughness={0.4} />
          </mesh>
          <mesh position={[0.8, 0.3, 0]}>
            <boxGeometry args={[0.3, 1, 0.3]} />
            <meshStandardMaterial color="#1e293b" metalness={0.6} roughness={0.4} />
          </mesh>
          {/* Legs */}
          <mesh position={[-0.3, -1.2, 0]}>
            <boxGeometry args={[0.4, 1.2, 0.4]} />
            <meshStandardMaterial color="#1e293b" metalness={0.6} roughness={0.4} />
          </mesh>
          <mesh position={[0.3, -1.2, 0]}>
            <boxGeometry args={[0.4, 1.2, 0.4]} />
            <meshStandardMaterial color="#1e293b" metalness={0.6} roughness={0.4} />
          </mesh>
        </group>
      )}
    </Float>
  )
}

// Status indicator with fullscreen support
function StatusIndicator({ status, riskLevel, taskType, fullscreen = false }) {
  const textRef = useRef()
  
  useFrame((state) => {
    if (textRef.current) {
      textRef.current.position.y = (fullscreen ? 3.5 : 2.2) + Math.sin(state.clock.elapsedTime * 2) * 0.1
    }
  })

  const getStatusColor = () => {
    switch (riskLevel) {
      case 'GREEN': return '#22c55e'
      case 'AMBER': return '#f59e0b'  
      case 'RED': return '#ef4444'
      default: return '#3b82f6'
    }
  }

  const getStatusEmoji = () => {
    switch (status) {
      case 'working': return '⚙️'
      case 'approved': return '✅'
      case 'rejected': return '❌'
      case 'pending': return '⏳'
      default: return '🤖'
    }
  }

  const fontSize = fullscreen ? 0.4 : 0.25
  const subFontSize = fullscreen ? 0.18 : 0.12

  return (
    <Float speed={2} rotationIntensity={0.5} floatIntensity={1}>
      <Text
        ref={textRef}
        position={[0, fullscreen ? 3.5 : 2.2, 0]}
        fontSize={fontSize}
        color={getStatusColor()}
        anchorX="center"
        anchorY="middle"
      >
        {getStatusEmoji()} {status.toUpperCase()}
      </Text>
      
      {taskType && (
        <Text
          position={[0, fullscreen ? 3.0 : 1.8, 0]}
          fontSize={subFontSize}
          color="#ffffff"
          anchorX="center"
          anchorY="middle"
          opacity={0.8}
        >
          {taskType.replace(/_/g, ' ')}
        </Text>
      )}
    </Float>
  )
}

// Full-Screen Robot 3D Scene - Like second image example
function SimpleRobot3D({ status = 'idle', taskType, riskLevel = 'GREEN', fullscreen = false }) {
  const containerClass = fullscreen 
    ? "w-full h-screen bg-gradient-to-b from-slate-900/80 to-black rounded-none border-0" 
    : "w-full h-96 bg-gradient-to-b from-slate-900/50 to-black/80 rounded-3xl border border-white/10"

  return (
    <div className={`${containerClass} overflow-hidden relative`} style={{ background: 'transparent' }}>
      <Canvas 
        camera={{ position: fullscreen ? [5, 4, 5] : [4, 3, 4], fov: 50 }}
        gl={{ 
          antialias: true, 
          alpha: true,
          preserveDrawingBuffer: true,
          powerPreference: "high-performance"
        }}
        style={{
          background: 'none',
          backgroundColor: 'transparent',
          position: 'absolute',
          top: 0,
          left: 0,
          width: '100%',
          height: '100%'
        }}
        onCreated={({ gl, scene, camera }) => {
          try {
            gl.setClearColor(0x000000, 0)
            gl.setPixelRatio(Math.min(window.devicePixelRatio, 2))
            scene.background = null
            
            // Ensure canvas doesn't interfere with layout
            gl.domElement.style.outline = 'none'
            gl.domElement.style.border = 'none'
            gl.domElement.style.background = 'transparent'
          } catch (err) {
            console.warn('Canvas setup warning:', err)
          }
        }}
        fallback={
          <div className="w-full h-full flex items-center justify-center bg-transparent">
            <div className="text-center">
              <div className="w-16 h-16 bg-blue-500 rounded-lg mx-auto mb-4 animate-pulse"></div>
              <p className="text-white text-sm">Loading Robot...</p>
            </div>
          </div>
        }
      >
        <Suspense fallback={
          <group>
            <mesh position={[0, 0, 0]}>
              <boxGeometry args={[1.5, 2, 1]} />
              <meshBasicMaterial color="#3b82f6" transparent opacity={0.8} />
            </mesh>
            <mesh position={[0, 1.2, 0]}>
              <sphereGeometry args={[0.5]} />
              <meshBasicMaterial color="#60a5fa" transparent opacity={0.8} />
            </mesh>
          </group>
        }>
          {/* Enhanced lighting for full-screen */}
          <ambientLight intensity={fullscreen ? 0.8 : 0.6} />
          <directionalLight 
            position={[8, 8, 8]} 
            intensity={fullscreen ? 1.2 : 0.8} 
            castShadow
            shadow-mapSize={fullscreen ? [4096, 4096] : [2048, 2048]}
          />
          <pointLight position={[-5, 5, 5]} intensity={0.6} color="#3b82f6" />
          <pointLight position={[5, 5, -5]} intensity={0.4} color="#8b5cf6" />
          
          {/* Working Robot Component */}
          <WorkingRobot3D 
            status={status} 
            riskLevel={riskLevel}
            taskType={taskType}
            scale={fullscreen ? 2.5 : 1.8}
          />
          
          {/* Status Display */}
          <StatusIndicator 
            status={status} 
            riskLevel={riskLevel}
            taskType={taskType}
            fullscreen={fullscreen}
          />
          
          {/* Enhanced ground for full-screen */}
          <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, fullscreen ? -2.5 : -1.5, 0]} receiveShadow>
            <circleGeometry args={[fullscreen ? 6 : 3, 64]} />
            <meshStandardMaterial 
              color="#1e293b" 
              transparent 
              opacity={fullscreen ? 0.6 : 0.4}
              roughness={0.8}
              metalness={0.1}
            />
          </mesh>
          
          {/* Additional scene elements for full-screen */}
          {fullscreen && (
            <>
              {/* Particle effects */}
              <pointLight position={[0, 3, 0]} intensity={0.3} color="#00ff00" />
              <pointLight position={[-3, 2, 3]} intensity={0.2} color="#ff00ff" />
              <pointLight position={[3, 2, -3]} intensity={0.2} color="#00ffff" />
            </>
          )}
          
          {/* Camera controls */}
          <OrbitControls 
            enablePan={false} 
            enableZoom={true} 
            enableRotate={true}
            maxDistance={fullscreen ? 12 : 8}
            minDistance={fullscreen ? 3 : 2}
            target={[0, 0, 0]}
            autoRotate={status === 'idle'}
            autoRotateSpeed={fullscreen ? 0.3 : 0.5}
          />
        </Suspense>
      </Canvas>
      
      {/* Enhanced status overlay for full-screen */}
      <div className={`absolute top-6 left-6 bg-black/60 backdrop-blur-md text-white rounded-2xl border border-white/20 ${
        fullscreen ? 'px-8 py-6' : 'px-4 py-3'
      }`}>
        <div className={`flex items-center space-x-3 ${fullscreen ? 'mb-4' : 'mb-2'}`}>
          <div className={`rounded-full ${fullscreen ? 'w-4 h-4' : 'w-3 h-3'} ${
            status === 'pending' ? 'bg-amber-400 animate-pulse' :
            status === 'approved' ? 'bg-green-400' :
            status === 'rejected' ? 'bg-red-400' :
            status === 'working' ? 'bg-blue-400 animate-pulse' :
            'bg-gray-400'
          }`}></div>
          <span className={`font-semibold ${fullscreen ? 'text-lg' : 'text-sm'}`}>
            {status.toUpperCase()}
          </span>
        </div>
        {taskType && (
          <div className={`text-gray-300 ${fullscreen ? 'text-base mb-2' : 'text-xs mb-1'}`}>
            Task: {taskType.replace(/_/g, ' ')}
          </div>
        )}
        <div className={`text-blue-300 ${fullscreen ? 'text-sm' : 'text-xs'}`}>
          🤖 3D Robot Active
        </div>
        {fullscreen && (
          <div className="text-xs text-gray-400 mt-2">
            Full-Screen Mode • Enhanced Graphics
          </div>
        )}
      </div>
      
      {/* Risk level indicator */}
      {riskLevel && (
        <div className={`absolute top-6 right-6`}>
          <div className={`rounded-xl text-xs font-bold border ${fullscreen ? 'px-6 py-3' : 'px-3 py-1'} ${
            riskLevel === 'GREEN' ? 'bg-green-500/20 text-green-300 border-green-500/40' :
            riskLevel === 'AMBER' ? 'bg-amber-500/20 text-amber-300 border-amber-500/40' :
            'bg-red-500/20 text-red-300 border-red-500/40'
          }`}>
            {riskLevel} RISK
          </div>
        </div>
      )}
      
      {/* Controls hint */}
      <div className={`absolute bottom-6 right-6 text-xs text-gray-400 bg-black/30 backdrop-blur-sm rounded-lg ${
        fullscreen ? 'px-4 py-2' : 'px-3 py-1'
      }`}>
        Drag to rotate • Scroll to zoom
      </div>
      
      {/* Full-screen mode indicator */}
      {fullscreen && (
        <div className="absolute bottom-6 left-6 flex items-center space-x-4">
          <div className="bg-purple-500/20 text-purple-300 border border-purple-500/40 px-4 py-2 rounded-lg text-sm font-bold">
            🖥️ Full-Screen Mode
          </div>
          <div className="bg-green-500/20 text-green-300 border border-green-500/40 px-4 py-2 rounded-lg text-sm">
            📊 Real-time Monitoring
          </div>
        </div>
      )}
    </div>
  )
}

export default SimpleRobot3D
