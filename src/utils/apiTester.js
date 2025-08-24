// API Testing Console
// Test your Gemini AI and NVD API keys

import aiDataService from '../services/aiDataService'

// Test function for Gemini AI
export async function testGeminiAPI() {
  console.log('🧠 Testing Gemini AI API...')
  
  try {
    const success = await aiDataService.initializeGemini()
    if (success) {
      console.log('✅ Gemini AI initialized successfully!')
      
      // Test command analysis
      const testAnalysis = await aiDataService.analyzeRobotCommand(
        'robot.move_to_position(x=10, y=20, z=5)',
        { robotType: 'industrial', environment: 'factory' }
      )
      
      console.log('📊 Test Analysis Result:', testAnalysis)
      return true
    } else {
      console.log('❌ Gemini AI initialization failed')
      return false
    }
  } catch (error) {
    console.error('❌ Gemini AI Error:', error)
    return false
  }
}

// Test function for NVD API
export async function testNVDAPI() {
  console.log('🛡️ Testing NVD API...')
  
  try {
    const vulnerabilities = await aiDataService.fetchNVDVulnerabilities('artificial intelligence')
    console.log('✅ NVD Vulnerabilities fetched:', vulnerabilities)
    
    const aiVulns = await aiDataService.fetchAISpecificVulnerabilities()
    console.log('✅ AI-specific vulnerabilities:', aiVulns)
    
    return true
  } catch (error) {
    console.error('❌ NVD API Error:', error)
    return false
  }
}

// Test function for NIST API
export async function testNISTAPI() {
  console.log('🏛️ Testing NIST API...')
  
  try {
    const nistData = await aiDataService.fetchNISTRiskFramework()
    console.log('✅ NIST Framework data:', nistData)
    return true
  } catch (error) {
    console.error('❌ NIST API Error:', error)
    return false
  }
}

// Test function for Avalanche API
export async function testAvalancheAPI() {
  console.log('⛓️ Testing Avalanche API...')
  
  try {
    const avalancheData = await aiDataService.fetchAvalancheGovernanceData()
    console.log('✅ Avalanche governance data:', avalancheData)
    return true
  } catch (error) {
    console.error('❌ Avalanche API Error:', error)
    return false
  }
}

// Run all API tests
export async function runAllAPITests() {
  console.log('🚀 Starting comprehensive API tests...')
  console.log('API Keys configured:')
  console.log('- Gemini API Key:', aiDataService.geminiApiKey ? '✅ Set' : '❌ Missing')
  console.log('- NVD API Key:', aiDataService.nvdApiKey ? '✅ Set' : '❌ Missing')
  
  const results = {
    gemini: await testGeminiAPI(),
    nvd: await testNVDAPI(),
    nist: await testNISTAPI(),
    avalanche: await testAvalancheAPI()
  }
  
  console.log('📊 API Test Summary:')
  console.log('- Gemini AI:', results.gemini ? '✅ Working' : '❌ Failed')
  console.log('- NVD Database:', results.nvd ? '✅ Working' : '❌ Failed')
  console.log('- NIST Framework:', results.nist ? '✅ Working' : '❌ Failed')
  console.log('- Avalanche Network:', results.avalanche ? '✅ Working' : '❌ Failed')
  
  return results
}

// Export for use in components
export default {
  testGeminiAPI,
  testNVDAPI,
  testNISTAPI,
  testAvalancheAPI,
  runAllAPITests
}

// Usage Instructions:
/*
Add to any component to test APIs:

import apiTester from '../utils/apiTester'

// Test all APIs
apiTester.runAllAPITests()

// Test individual APIs
apiTester.testGeminiAPI()
apiTester.testNVDAPI()

// In browser console:
window.testAPIs = () => import('./utils/apiTester').then(m => m.runAllAPITests())
*/
