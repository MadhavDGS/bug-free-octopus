import React, { useRef, useEffect, useState, Suspense } from 'react'
import { Canvas, useFrame } from '@react-three/fiber'
import { 
  OrbitControls, 
  useGLTF, 
  Environment, 
  Float,
  Text
} from '@react-three/drei'

// Reliable Robot 3D Component - The most stable version
function ReliableRobotBody({ status, riskLevel, taskType, scale = 1.8, ...props }) {
  const robotRef = useRef()
  const [hovered, setHovered] = useState(false)
  
  // Try to load the main robot model (GLTF) with error handling
  let scene = null
  try {
    const gltf = useGLTF('/models/robot/scene.gltf')
    scene = gltf.scene
  } catch (error) {
    console.log('GLTF model not found, using reliable fallback robot')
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
        // Reliable fallback robot if GLTF fails
        <group ref={robotRef} scale={[scale, scale, scale]} position={[0, -0.3, 0]}>
          {/* Main Body */}
          <mesh position={[0, 0, 0]}>
            <boxGeometry args={[1, 1.5, 0.8]} />
            <meshStandardMaterial 
              color={riskLevel === 'GREEN' ? '#22c55e' : riskLevel === 'RED' ? '#ef4444' : riskLevel === 'AMBER' ? '#f59e0b' : '#3b82f6'} 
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
            <meshStandardMaterial 
              color={status === 'approved' ? '#00ff00' : status === 'rejected' ? '#ff0000' : status === 'pending' ? '#ffff00' : '#00ff00'} 
              emissive={status === 'approved' ? '#00ff00' : status === 'rejected' ? '#ff0000' : status === 'pending' ? '#ffff00' : '#00ff00'} 
              emissiveIntensity={0.8} 
            />
          </mesh>
          <mesh position={[0.15, 1.3, 0.3]}>
            <sphereGeometry args={[0.05, 8, 8]} />
            <meshStandardMaterial 
              color={status === 'approved' ? '#00ff00' : status === 'rejected' ? '#ff0000' : status === 'pending' ? '#ffff00' : '#00ff00'} 
              emissive={status === 'approved' ? '#00ff00' : status === 'rejected' ? '#ff0000' : status === 'pending' ? '#ffff00' : '#00ff00'} 
              emissiveIntensity={0.8} 
            />
          </mesh>
          
          {/* Chest Status Indicator */}
          <mesh position={[0, 0.2, 0.45]}>
            <boxGeometry args={[0.3, 0.15, 0.05]} />
            <meshStandardMaterial 
              color={riskLevel === 'GREEN' ? '#22c55e' : riskLevel === 'RED' ? '#ef4444' : riskLevel === 'AMBER' ? '#f59e0b' : '#3b82f6'}
              emissive={riskLevel === 'GREEN' ? '#22c55e' : riskLevel === 'RED' ? '#ef4444' : riskLevel === 'AMBER' ? '#f59e0b' : '#3b82f6'}
              emissiveIntensity={0.5}
            />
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
          
          {/* Hands */}
          <mesh position={[-0.8, -0.3, 0]}>
            <sphereGeometry args={[0.2, 8, 8]} />
            <meshStandardMaterial color="#374151" metalness={0.8} roughness={0.2} />
          </mesh>
          <mesh position={[0.8, -0.3, 0]}>
            <sphereGeometry args={[0.2, 8, 8]} />
            <meshStandardMaterial color="#374151" metalness={0.8} roughness={0.2} />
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
          
          {/* Feet */}
          <mesh position={[-0.3, -1.9, 0.2]}>
            <boxGeometry args={[0.5, 0.2, 0.7]} />
            <meshStandardMaterial color="#111827" metalness={0.9} roughness={0.1} />
          </mesh>
          <mesh position={[0.3, -1.9, 0.2]}>
            <boxGeometry args={[0.5, 0.2, 0.7]} />
            <meshStandardMaterial color="#111827" metalness={0.9} roughness={0.1} />
          </mesh>
        </group>
      )}
    </Float>
  )
}

// Status indicator with reliability
function ReliableStatusIndicator({ status, riskLevel, taskType }) {
  const textRef = useRef()
  
  useFrame((state) => {
    if (textRef.current) {
      textRef.current.position.y = 2.2 + Math.sin(state.clock.elapsedTime * 2) * 0.1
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

  return (
    <Float speed={2} rotationIntensity={0.5} floatIntensity={1}>
      <Text
        ref={textRef}
        position={[0, 2.2, 0]}
        fontSize={0.25}
        color={getStatusColor()}
        anchorX="center"
        anchorY="middle"
      >
        {getStatusEmoji()} {status.toUpperCase()}
      </Text>
      
      {taskType && (
        <Text
          position={[0, 1.8, 0]}
          fontSize={0.12}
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

// Main Reliable Robot 3D Component
function ReliableRobot3D({ status = 'idle', taskType, riskLevel = 'GREEN' }) {
  return (
    <div className="w-full h-96 bg-gradient-to-b from-gray-100 to-gray-200 rounded-3xl border border-gray-400/30 overflow-hidden relative shadow-lg">
      <Canvas 
        camera={{ position: [4, 3, 4], fov: 50 }}
        gl={{ 
          antialias: true, 
          alpha: true,
          preserveDrawingBuffer: true
        }}
        style={{
          background: 'transparent',
          backgroundColor: 'transparent'
        }}
        onCreated={({ gl, scene }) => {
          try {
            gl.setClearColor(0x000000, 0)
            scene.background = null
          } catch (err) {
            console.error('Canvas setup error:', err)
          }
        }}
        onError={(error) => {
          console.error('Canvas error:', error)
        }}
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
          {/* Lighting Setup */}
          <ambientLight intensity={0.6} />
          <directionalLight 
            position={[8, 8, 8]} 
            intensity={0.8} 
            castShadow
            shadow-mapSize={[2048, 2048]}
          />
          <pointLight position={[-5, 5, 5]} intensity={0.6} color="#3b82f6" />
          <pointLight position={[5, 5, -5]} intensity={0.4} color="#8b5cf6" />
          
          {/* Reliable Robot Component */}
          <ReliableRobotBody 
            status={status} 
            riskLevel={riskLevel}
            taskType={taskType}
            scale={1.8}
          />
          
          {/* Status Display */}
          <ReliableStatusIndicator 
            status={status} 
            riskLevel={riskLevel}
            taskType={taskType}
          />
          
          {/* Ground */}
          <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -1.5, 0]} receiveShadow>
            <circleGeometry args={[3, 64]} />
            <meshStandardMaterial 
              color="#1e293b" 
              transparent 
              opacity={0.4}
              roughness={0.8}
              metalness={0.1}
            />
          </mesh>
          
          {/* Camera controls */}
          <OrbitControls 
            enablePan={false} 
            enableZoom={true} 
            enableRotate={true}
            maxDistance={8}
            minDistance={2}
            target={[0, 0, 0]}
            autoRotate={status === 'idle'}
            autoRotateSpeed={0.5}
          />
        </Suspense>
      </Canvas>
      
      {/* Status overlay */}
            <div className="absolute top-6 left-6 bg-white/90 backdrop-blur-md text-gray-800 rounded-2xl border border-gray-400/50 px-4 py-3 shadow-lg">
        <div className="flex items-center space-x-2">
          <div className={`w-3 h-3 rounded-full ${
            status === 'pending' ? 'bg-amber-400 animate-pulse' :
            status === 'approved' ? 'bg-green-400' :
            status === 'rejected' ? 'bg-red-400' :
            status === 'working' ? 'bg-blue-400 animate-pulse' :
            'bg-gray-400'
          }`}></div>
          <span className="text-sm font-mono font-semibold">{status.toUpperCase()}</span>
        </div>
      </div>
      
      {/* Risk level indicator */}
      {riskLevel && (
        <div className="absolute top-6 right-6">
          <div className={`rounded-xl text-xs font-bold border px-3 py-1 ${
            riskLevel === 'GREEN' ? 'bg-green-500/80 text-white border-green-600' :
            riskLevel === 'AMBER' ? 'bg-amber-500/80 text-white border-amber-600' :
            'bg-red-500/80 text-white border-red-600'
          }`}>
            {riskLevel} RISK
          </div>
        </div>
      )}
      
      {/* Controls hint */}
      <div className="absolute bottom-6 right-6 text-xs text-gray-700 bg-white/80 backdrop-blur-sm rounded-lg px-3 py-1 border border-gray-300 shadow-sm">
        Drag to rotate • Scroll to zoom
      </div>
    </div>
  )
}

export default ReliableRobot3D
