// Instructions for adding Mixamo model to our app:

// 1. Download from Mixamo:
//    - Select a robot character
//    - Choose "T-pose" 
//    - Format: FBX Binary
//    - Download

// 2. Convert FBX to GLB using:
//    - https://products.aspose.app/3d/conversion/fbx-to-glb
//    - Or use Blender (free)

// 3. Place in public/models/ folder

// 4. Update Robot3DScene.jsx:
import { useGLTF } from '@react-three/drei'

function MixamoRobot({ status, ...props }) {
  const { scene } = useGLTF('/models/robot.glb')
  
  return <primitive object={scene} {...props} />
}

// 5. Replace our current Robot3D component with MixamoRobot

// But for hackathon: KEEP CURRENT ROBOT - it's perfect!
