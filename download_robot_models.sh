#!/bin/bash

# Robot Model Download Helper Script
# This script helps you download free robot models

echo "🤖 Robot Model Download Helper"
echo "=============================="
echo ""

echo "📁 Creating models directory..."
mkdir -p public/models

echo "🌐 Recommended Free Robot Models:"
echo ""
echo "1. Sketchfab (Best Quality):"
echo "   - Go to: https://sketchfab.com/3d-models?features=downloadable&sort_by=-likeCount&q=robot"
echo "   - Filter: Downloadable + Free"
echo "   - Download as GLB format"
echo "   - Save to: public/models/"
echo ""

echo "2. Adobe Mixamo (With Animations):"
echo "   - Go to: https://www.mixamo.com"
echo "   - Search: 'robot' or 'android'"
echo "   - Download with animations"
echo "   - Convert to GLB if needed"
echo ""

echo "3. Quick Test Models:"
echo "   - Simple Robot: https://github.com/KhronosGroup/glTF-Sample-Models/tree/master/2.0/RiggedSimple"
echo "   - Animated Robot: https://github.com/KhronosGroup/glTF-Sample-Models/tree/master/2.0/CesiumMilkTruck"
echo ""

echo "📋 After downloading:"
echo "1. Place .glb/.gltf file in public/models/"
echo "2. Update App.jsx: modelPath=\"/models/your-robot.glb\""
echo "3. Restart development server"
echo ""

echo "🎯 Recommended Models to Search:"
echo "- 'sci-fi robot'"
echo "- 'humanoid robot'"
echo "- 'industrial robot'"
echo "- 'security robot'"
echo "- 'patrol bot'"
echo ""

echo "✅ Ready! Download your model and place it in public/models/"
