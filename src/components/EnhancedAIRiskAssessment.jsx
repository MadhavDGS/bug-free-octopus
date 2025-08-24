// Enhanced AI Risk Assessment with Real Data Integration
// This shows how to integrate Gemini AI and external APIs

import React, { useState, useEffect } from 'react'
import { motion } from 'framer-motion'
import { useNavigate } from 'react-router-dom'
import aiDataService from '../services/aiDataService'

export default function EnhancedAIRiskAssessment() {
  const navigate = useNavigate()
  const [activeTab, setActiveTab] = useState('assessment')
  const [realTimeData, setRealTimeData] = useState({
    nist: null,
    nvd: null,
    avalanche: null
  })
  const [aiAnalysisResults, setAiAnalysisResults] = useState([])
  const [loading, setLoading] = useState(false)
  const [geminiConnected, setGeminiConnected] = useState(false)
  
  useEffect(() => {
    initializeServices()
    startRealTimeMonitoring()
    
    // Listen for real-time updates
    const handleUpdate = (event) => {
      const { source, data } = event.detail
      setRealTimeData(prev => ({
        ...prev,
        [source]: data
      }))
    }
    
    window.addEventListener('ai-data-update', handleUpdate)
    return () => window.removeEventListener('ai-data-update', handleUpdate)
  }, [])
  
  const initializeServices = async () => {
    setLoading(true)
    try {
      // Initialize Gemini AI
      const geminiSuccess = await aiDataService.initializeGemini()
      setGeminiConnected(geminiSuccess)
      
      // Fetch initial data from external APIs
      const [nistData, nvdData, avalancheData] = await Promise.all([
        aiDataService.fetchNISTRiskFramework(),
        aiDataService.fetchNVDVulnerabilities(),
        aiDataService.fetchAvalancheGovernanceData()
      ])
      
      setRealTimeData({
        nist: nistData,
        nvd: nvdData,
        avalanche: avalancheData
      })
      
    } catch (error) {
      console.error('Service initialization failed:', error)
    } finally {
      setLoading(false)
    }
  }
  
  const startRealTimeMonitoring = () => {
    aiDataService.startRealTimeMonitoring()
  }
  
  const analyzeAITaskWithGemini = async (task) => {
    if (!geminiConnected) {
      alert('Gemini AI not connected. Using fallback analysis.')
      return
    }
    
    setLoading(true)
    try {
      const analysis = await aiDataService.analyzeRobotCommand(
        `Execute AI task: ${task.name}`,
        {
          taskType: task.category,
          environment: 'production',
          dataTypes: task.dataTypes || ['user_data'],
          regulations: task.regulations || []
        }
      )
      
      setAiAnalysisResults(prev => [...prev, {
        taskId: task.id,
        timestamp: new Date(),
        analysis,
        source: 'Gemini AI'
      }])
      
    } catch (error) {
      console.error('AI analysis failed:', error)
    } finally {
      setLoading(false)
    }
  }
  
  const generateComplianceReport = async () => {
    if (!geminiConnected) {
      alert('Gemini AI required for report generation')
      return
    }
    
    setLoading(true)
    try {
      const reportData = {
        nistCompliance: realTimeData.nist,
        threatLandscape: realTimeData.mitre,
        blockchainGovernance: realTimeData.avalanche,
        analyzedTasks: aiAnalysisResults
      }
      
      const report = await aiDataService.generateRiskAssessmentReport(reportData)
      
      // Download report as markdown file
      const blob = new Blob([report], { type: 'text/markdown' })
      const url = URL.createObjectURL(blob)
      const a = document.createElement('a')
      a.href = url
      a.download = `ai-risk-assessment-${new Date().toISOString().slice(0, 10)}.md`
      a.click()
      URL.revokeObjectURL(url)
      
    } catch (error) {
      console.error('Report generation failed:', error)
    } finally {
      setLoading(false)
    }
  }
  
  return (
    <div className="min-h-screen bg-gradient-to-br from-black via-gray-900 to-black text-white">
      {/* Header */}
      <motion.header 
        initial={{ y: -20, opacity: 0 }}
        animate={{ y: 0, opacity: 1 }}
        className="border-b border-gray-700/50 bg-black/95 backdrop-blur-xl"
      >
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-4">
              <div className="w-10 h-10 bg-gradient-to-r from-red-500 via-orange-500 to-yellow-500 rounded-xl flex items-center justify-center font-bold text-white font-mono text-lg shadow-lg">
                🧠
              </div>
              <div>
                <h1 className="text-xl font-bold text-white font-mono tracking-wider">
                  ENHANCED AI RISK ASSESSMENT
                </h1>
                <p className="text-sm text-gray-400 font-mono">
                  Real Data Integration: NIST • NVD • Avalanche • Gemini AI
                </p>
              </div>
            </div>
            
            <div className="flex items-center space-x-4">
              {/* Service Status Indicators */}
              <div className="flex items-center space-x-2 text-xs">
                <div className={`w-2 h-2 rounded-full ${geminiConnected ? 'bg-green-400' : 'bg-red-400'}`}></div>
                <span className="text-gray-400">Gemini AI</span>
              </div>
              <div className="flex items-center space-x-2 text-xs">
                <div className={`w-2 h-2 rounded-full ${realTimeData.nist ? 'bg-green-400' : 'bg-yellow-400'}`}></div>
                <span className="text-gray-400">NIST</span>
              </div>
              <div className="flex items-center space-x-2 text-xs">
                <div className={`w-2 h-2 rounded-full ${realTimeData.nvd ? 'bg-green-400' : 'bg-yellow-400'}`}></div>
                <span className="text-gray-400">NVD</span>
              </div>
              <div className="flex items-center space-x-2 text-xs">
                <div className={`w-2 h-2 rounded-full ${realTimeData.avalanche ? 'bg-green-400' : 'bg-yellow-400'}`}></div>
                <span className="text-gray-400">Avalanche</span>
              </div>
              
              <motion.button
                whileHover={{ scale: 1.05 }}
                whileTap={{ scale: 0.95 }}
                onClick={generateComplianceReport}
                disabled={loading || !geminiConnected}
                className="px-4 py-2 bg-gradient-to-r from-green-600 to-blue-600 hover:from-green-700 hover:to-blue-700 rounded-lg font-mono text-sm font-bold transition-all duration-300 shadow-lg hover:shadow-xl border border-green-500/50 disabled:opacity-50"
              >
                📊 Generate Report
              </motion.button>
              
              <motion.button
                whileHover={{ scale: 1.05 }}
                whileTap={{ scale: 0.95 }}
                onClick={() => navigate('/dashboard')}
                className="px-6 py-2 bg-gradient-to-r from-blue-600 to-purple-600 hover:from-blue-700 hover:to-purple-700 rounded-lg font-mono text-sm font-bold transition-all duration-300 shadow-lg hover:shadow-xl border border-blue-500/50"
              >
                ← Back to Dashboard
              </motion.button>
            </div>
          </div>
        </div>
      </motion.header>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        
        {/* Real-time Data Status Cards */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-8">
          
          {/* NIST Framework Status */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="bg-gray-800/50 backdrop-blur-sm rounded-xl p-4 border border-gray-700/50"
          >
            <div className="flex items-center justify-between mb-2">
              <h3 className="text-white font-semibold text-sm">🏛️ NIST AI RMF</h3>
              <div className={`w-2 h-2 rounded-full ${realTimeData.nist ? 'bg-green-400' : 'bg-yellow-400'}`}></div>
            </div>
            {realTimeData.nist ? (
              <div>
                <p className="text-gray-300 text-xs">{realTimeData.nist.framework}</p>
                <p className="text-gray-400 text-xs">{realTimeData.nist.categories?.length || 0} categories loaded</p>
                <p className="text-gray-500 text-xs">Updated: {new Date(realTimeData.nist.lastUpdated).toLocaleTimeString()}</p>
              </div>
            ) : (
              <p className="text-gray-400 text-xs">Loading NIST data...</p>
            )}
          </motion.div>
          
          {/* NVD Vulnerability Status */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.1 }}
            className="bg-gray-800/50 backdrop-blur-sm rounded-xl p-4 border border-gray-700/50"
          >
            <div className="flex items-center justify-between mb-2">
              <h3 className="text-white font-semibold text-sm">🛡️ NVD Vulnerabilities</h3>
              <div className={`w-2 h-2 rounded-full ${realTimeData.nvd ? 'bg-green-400' : 'bg-yellow-400'}`}></div>
            </div>
            {realTimeData.nvd ? (
              <div>
                <p className="text-gray-300 text-xs">{realTimeData.nvd.source}</p>
                <p className="text-gray-400 text-xs">{realTimeData.nvd.vulnerabilities?.length || 0} AI/ML vulnerabilities</p>
                <p className="text-gray-500 text-xs">Updated: {new Date(realTimeData.nvd.lastUpdated).toLocaleTimeString()}</p>
              </div>
            ) : (
              <p className="text-gray-400 text-xs">Loading NVD data...</p>
            )}
          </motion.div>
          
          {/* Avalanche Governance Status */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.2 }}
            className="bg-gray-800/50 backdrop-blur-sm rounded-xl p-4 border border-gray-700/50"
          >
            <div className="flex items-center justify-between mb-2">
              <h3 className="text-white font-semibold text-sm">⛓️ Avalanche Gov</h3>
              <div className={`w-2 h-2 rounded-full ${realTimeData.avalanche ? 'bg-green-400' : 'bg-yellow-400'}`}></div>
            </div>
            {realTimeData.avalanche ? (
              <div>
                <p className="text-gray-300 text-xs">{realTimeData.avalanche.network}</p>
                <p className="text-gray-400 text-xs">{realTimeData.avalanche.validators} validators</p>
                <p className="text-gray-400 text-xs">{realTimeData.avalanche.governanceProposals?.length || 0} proposals</p>
                <p className="text-gray-500 text-xs">Updated: {new Date(realTimeData.avalanche.lastUpdated).toLocaleTimeString()}</p>
              </div>
            ) : (
              <p className="text-gray-400 text-xs">Loading Avalanche data...</p>
            )}
          </motion.div>
        </div>
        
        {/* AI Analysis Results */}
        {aiAnalysisResults.length > 0 && (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="bg-gray-800/50 backdrop-blur-sm rounded-xl p-6 border border-gray-700/50 mb-8"
          >
            <h3 className="text-lg font-semibold text-white mb-4">🤖 Gemini AI Analysis Results</h3>
            <div className="space-y-4">
              {aiAnalysisResults.map((result, index) => (
                <div key={index} className="bg-gray-700/30 rounded-lg p-4 border border-gray-600/50">
                  <div className="flex items-center justify-between mb-2">
                    <h4 className="text-white font-semibold">Task: {result.taskId}</h4>
                    <div className={`px-2 py-1 rounded text-xs font-mono ${
                      result.analysis.riskLevel === 'CRITICAL' ? 'bg-red-500/20 text-red-400' :
                      result.analysis.riskLevel === 'HIGH' ? 'bg-orange-500/20 text-orange-400' :
                      result.analysis.riskLevel === 'MEDIUM' ? 'bg-yellow-500/20 text-yellow-400' :
                      'bg-green-500/20 text-green-400'
                    }`}>
                      {result.analysis.riskLevel}
                    </div>
                  </div>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-sm">
                    <div>
                      <div className="text-gray-400 mb-1">Safety Score:</div>
                      <div className="text-white">{result.analysis.safetyScore}/100</div>
                    </div>
                    <div>
                      <div className="text-gray-400 mb-1">Compliance Issues:</div>
                      <div className="text-white">{result.analysis.complianceIssues.length} found</div>
                    </div>
                  </div>
                  <div className="mt-2">
                    <div className="text-gray-400 mb-1">AI Reasoning:</div>
                    <div className="text-gray-300 text-sm">{result.analysis.reasoning}</div>
                  </div>
                  <div className="text-xs text-gray-500 mt-2">
                    Analyzed: {result.timestamp.toLocaleString()} • Source: {result.source}
                  </div>
                </div>
              ))}
            </div>
          </motion.div>
        )}
        
        {/* Quick AI Analysis */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="bg-gray-800/50 backdrop-blur-sm rounded-xl p-6 border border-gray-700/50"
        >
          <h3 className="text-lg font-semibold text-white mb-4">🚀 Quick AI Task Analysis</h3>
          <p className="text-gray-400 mb-4">Test Gemini AI analysis on common AI tasks:</p>
          
          <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
            {[
              { id: 'facial_recognition', name: 'Facial Recognition', category: 'Biometric Analysis' },
              { id: 'autonomous_driving', name: 'Autonomous Driving', category: 'Physical Safety' },
              { id: 'medical_diagnosis', name: 'Medical AI', category: 'Healthcare' },
              { id: 'predictive_policing', name: 'Predictive Policing', category: 'Law Enforcement' }
            ].map((task) => (
              <motion.button
                key={task.id}
                whileHover={{ scale: 1.05 }}
                whileTap={{ scale: 0.95 }}
                onClick={() => analyzeAITaskWithGemini(task)}
                disabled={loading || !geminiConnected}
                className="p-3 bg-gray-700/30 hover:bg-gray-600/30 border border-gray-600/50 rounded-lg text-white text-sm transition-all disabled:opacity-50"
              >
                <div className="font-semibold">{task.name}</div>
                <div className="text-xs text-gray-400">{task.category}</div>
              </motion.button>
            ))}
          </div>
          
          {loading && (
            <div className="mt-4 text-center">
              <div className="inline-flex items-center space-x-2 text-blue-400">
                <div className="w-4 h-4 border-2 border-blue-400 border-t-transparent rounded-full animate-spin"></div>
                <span className="text-sm">Analyzing with Gemini AI...</span>
              </div>
            </div>
          )}
        </motion.div>
        
        {/* Integration Guide */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="mt-6 bg-gray-800/50 backdrop-blur-sm rounded-xl p-6 border border-gray-700/50"
        >
          <h3 className="text-lg font-semibold text-white mb-4">🔗 Integration Guide</h3>
          <div className="text-gray-300 text-sm space-y-2">
            <p><strong>Gemini AI:</strong> Real-time AI task analysis and risk assessment</p>
            <p><strong>NIST Framework:</strong> Official AI risk management standards</p>
            <p><strong>NVD Database:</strong> Real-time AI/ML vulnerability intelligence</p>
            <p><strong>Avalanche Blockchain:</strong> Decentralized governance and audit trails</p>
          </div>
          
          <div className="mt-4 p-3 bg-blue-600/10 border border-blue-500/30 rounded-lg">
            <div className="text-blue-300 text-sm font-semibold mb-1">🔧 Setup Required:</div>
            <div className="text-blue-200 text-xs">
              1. Add REACT_APP_GEMINI_API_KEY to environment variables<br/>
              2. Install: npm install @google/generative-ai<br/>
              3. Configure API endpoints for NIST and MITRE<br/>
              4. Enable real-time monitoring for live updates
            </div>
          </div>
        </motion.div>
      </div>
    </div>
  )
}
