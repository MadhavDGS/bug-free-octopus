import React, { useState, useEffect } from 'react'
import { motion } from 'framer-motion'
import { useNavigate } from 'react-router-dom'
import BlockchainService from '../services/blockchainService'

export default function GovernmentDashboard() {
  const navigate = useNavigate()
  
  // Initialize blockchain service
  const [blockchainService] = useState(() => new BlockchainService())
  const [laws, setLaws] = useState([
    {
      id: 'law_no_facial_recognition',
      title: 'No Unauthorized Facial Recognition',
      description: 'AI systems cannot perform facial recognition without explicit user consent and legal authorization.',
      category: 'Privacy & Data Protection',
      severity: 'HIGH',
      jurisdiction: 'Global',
      hash: '0x1234abcd...facial_...',
      enforcements: 347,
      violations: 12,
      createdDate: '8/20/2024 3:30:00 PM',
      lastUpdated: '8/23/2024 1:15:00 PM',
      isActive: true,
      isSimulated: false
    },
    {
      id: 'law_data_minimization',
      title: 'Data Minimization Principle',
      description: 'AI can only access the minimum amount of personal data necessary for the specific task.',
      category: 'Privacy & Data Protection',
      severity: 'HIGH',
      jurisdiction: 'EU',
      hash: '0x5678efgh...data_mi...',
      enforcements: 892,
      violations: 5,
      createdDate: '8/21/2024 8:00:00 PM',
      lastUpdated: '8/24/2024 9:30:00 AM',
      isActive: true,
      isSimulated: false
    },
    {
      id: 'law_basic_movement',
      title: 'Basic Movement Authorization',
      description: 'AI agents are authorized to perform basic movement and navigation tasks without human approval.',
      category: 'Safety & Security',
      severity: 'LOW',
      jurisdiction: 'Global',
      hash: '0x9abc1234...basic_m...',
      enforcements: 15420,
      violations: 0,
      createdDate: '8/22/2024 2:45:00 PM',
      lastUpdated: '8/24/2024 11:20:00 AM',
      isActive: true,
      isSimulated: false
    },
    {
      id: 'law_audio_consent',
      title: 'Audio Recording Consent',
      description: 'Audio recording requires user consent and must be logged on blockchain for audit trail.',
      category: 'Privacy & Data Protection',
      severity: 'MEDIUM',
      jurisdiction: 'Global',
      hash: '0xaudio123...consent...',
      enforcements: 2156,
      violations: 8,
      createdDate: '8/19/2024 10:15:00 AM',
      lastUpdated: '8/24/2024 2:45:00 PM',
      isActive: true,
      isSimulated: false
    },
    {
      id: 'law_location_privacy',
      title: 'Location Data Privacy',
      description: 'Location tracking must have explicit user permission and data retention limits.',
      category: 'Privacy & Data Protection',
      severity: 'MEDIUM',
      jurisdiction: 'Global',
      hash: '0xlocation...privacy...',
      enforcements: 1834,
      violations: 3,
      createdDate: '8/18/2024 4:20:00 PM',
      lastUpdated: '8/23/2024 7:10:00 PM',
      isActive: true,
      isSimulated: false
    }
  ])
  const [violations, setViolations] = useState([
    {
      violationId: 'V001',
      timestamp: new Date(Date.now() - 3600000),
      taskType: 'Facial Recognition',
      taskDescription: 'Attempted unauthorized facial recognition scan without user consent',
      robotAddress: '0x742d35Cc7d4e1234567890AbCdEf12345678',
      violationHash: '0xviolation123...facial_scan...',
      violatedLawIds: ['law_no_facial_recognition'],
      severity: 'HIGH',
      status: 'BLOCKED'
    },
    {
      violationId: 'V002',
      timestamp: new Date(Date.now() - 7200000),
      taskType: 'Personal Data Collection',
      taskDescription: 'Attempted to collect personal data without proper authorization',
      robotAddress: '0x958b74Ee9d5e2345678901BcDeFg23456789',
      violationHash: '0xviolation456...data_collect...',
      violatedLawIds: ['law_data_minimization'],
      severity: 'HIGH',
      status: 'BLOCKED'
    },
    {
      violationId: 'V003',
      timestamp: new Date(Date.now() - 10800000),
      taskType: 'Audio Recording',
      taskDescription: 'Audio recording without explicit user consent',
      robotAddress: '0x164c85Ff0e6f3456789012CdEfGh34567890',
      violationHash: '0xviolation789...audio_record...',
      violatedLawIds: ['law_audio_consent'],
      severity: 'MEDIUM',
      status: 'BLOCKED'
    }
  ])
  const [isCreatingLaw, setIsCreatingLaw] = useState(false)
  const [newLawForm, setNewLawForm] = useState({
    id: '',
    title: '',
    description: '',
    category: 'Privacy & Data Protection',
    severity: 'MEDIUM',
    jurisdiction: 'Global'
  })

  // Load laws and violations on component mount
  useEffect(() => {
    loadLaws()
    loadViolations()
    
    // Set up periodic refresh for violations
    const interval = setInterval(loadViolations, 10000) // Refresh every 10 seconds
    return () => clearInterval(interval)
  }, [])

  const loadLaws = async () => {
    try {
      const result = await blockchainService.getAllLaws()
      if (result.success) {
        setLaws(result.laws)
      }
    } catch (error) {
      console.error('Failed to load laws:', error)
    }
  }

  const loadViolations = async () => {
    try {
      const result = await blockchainService.getAllViolations()
      if (result.success) {
        setViolations(result.violations)
        
        // Add new violation activities
        result.violations.forEach(violation => {
          const existingActivity = activities.find(a => a.violationId === violation.violationId)
          if (!existingActivity) {
            const newActivity = {
              id: `violation_${violation.violationId}`,
              violationId: violation.violationId,
              timestamp: violation.timestamp,
              type: 'law_violation',
              details: `Violation recorded: ${violation.taskType} by ${violation.robotAddress.substring(0, 10)}... | Hash: ${violation.violationHash.substring(0, 16)}...`,
              status: 'blocked',
              severity: 'critical',
              riskLevel: 'RED'
            }
            setActivities(prev => {
              const exists = prev.find(a => a.violationId === violation.violationId)
              if (!exists) {
                return [newActivity, ...prev]
              }
              return prev
            })
          }
        })
      }
    } catch (error) {
      console.error('Failed to load violations:', error)
    }
  }

  const handleCreateLaw = async () => {
    if (!newLawForm.title || !newLawForm.description) {
      alert('Please fill in all required fields')
      return
    }

    setIsCreatingLaw(true)
    try {
      const lawData = {
        ...newLawForm,
        id: `law_${newLawForm.title.toLowerCase().replace(/\s+/g, '_').replace(/[^a-z0-9_]/g, '')}`
      }

      const result = await blockchainService.createLaw(lawData)
      
      if (result.success) {
        // Add new activity for law creation
        const newActivity = {
          id: Date.now(),
          timestamp: new Date(),
          type: 'law_creation',
          details: `New law created: "${newLawForm.title}" | Hash: ${result.lawHash.substring(0, 16)}...`,
          status: result.isSimulated ? 'simulated' : 'completed',
          severity: 'medium',
          riskLevel: 'GREEN'
        }
        setActivities(prev => [newActivity, ...prev])

        // Reload laws
        await loadLaws()
        
        // Reset form
        setNewLawForm({
          id: '',
          title: '',
          description: '',
          category: 'Privacy & Data Protection',
          severity: 'MEDIUM',
          jurisdiction: 'Global'
        })
        
        alert(`Law created successfully! ${result.isSimulated ? '(Simulated)' : ''}\nHash: ${result.lawHash}`)
      } else {
        alert(`Failed to create law: ${result.error}`)
      }
    } catch (error) {
      console.error('Law creation error:', error)
      alert('Failed to create law: ' + error.message)
    } finally {
      setIsCreatingLaw(false)
    }
  }
  const [activities, setActivities] = useState([
    {
      id: 1,
      timestamp: new Date(Date.now() - 2000),
      type: 'amber_approval',
      details: 'Audio Recording task auto-approved with blockchain logging',
      status: 'approved',
      severity: 'medium',
      riskLevel: 'AMBER'
    },
    {
      id: 2,
      timestamp: new Date(Date.now() - 5000),
      type: 'task_request',
      details: 'Robot #R001 requested facial recognition task',
      status: 'pending',
      severity: 'high',
      riskLevel: 'RED'
    },
    {
      id: 3,
      timestamp: new Date(Date.now() - 8000),
      type: 'amber_approval',
      details: 'Location Tracking task auto-approved with audit trail',
      status: 'approved',
      severity: 'medium',
      riskLevel: 'AMBER'
    },
    {
      id: 4,
      timestamp: new Date(Date.now() - 15000),
      type: 'law_violation',
      details: 'Attempted access to personal data without consent',
      status: 'blocked',
      severity: 'critical',
      riskLevel: 'RED'
    },
    {
      id: 5,
      timestamp: new Date(Date.now() - 30000),
      type: 'compliance_check',
      details: 'Basic movement task approved automatically',
      status: 'approved',
      severity: 'low',
      riskLevel: 'GREEN'
    },
    {
      id: 6,
      timestamp: new Date(Date.now() - 45000),
      type: 'smart_contract',
      details: 'Smart contract deployed successfully to Avalanche Fuji',
      status: 'completed',
      severity: 'low',
      riskLevel: 'GREEN'
    },
    {
      id: 7,
      timestamp: new Date(Date.now() - 60000),
      type: 'blockchain_sync',
      details: 'Blockchain synchronization completed - Block 45,155,902',
      status: 'completed',
      severity: 'low',
      riskLevel: 'GREEN'
    }
  ])

  const [stats, setStats] = useState({
    totalRobots: 12,
    activeRobots: 8,
    blockedTasks: 5,
    approvedTasks: 47,
    pendingReview: 3,
    riskLevel: 'MEDIUM'
  })

  const getSeverityColor = (severity) => {
    switch (severity) {
      case 'critical': return 'text-red-400 bg-red-500/20'
      case 'high': return 'text-orange-400 bg-orange-500/20'
      case 'medium': return 'text-yellow-400 bg-yellow-500/20'
      case 'low': return 'text-green-400 bg-green-500/20'
      default: return 'text-gray-400 bg-gray-500/20'
    }
  }

  const getStatusColor = (status) => {
    switch (status) {
      case 'approved': return 'text-green-400'
      case 'blocked': return 'text-red-400'
      case 'pending': return 'text-yellow-400'
      case 'completed': return 'text-blue-400'
      default: return 'text-gray-400'
    }
  }

  return (
    <div className="government-dashboard bg-gradient-to-br from-black via-gray-900 to-black text-white">
      {/* Enhanced Header with Fixed Navigation */}
      <motion.header 
        initial={{ y: -20, opacity: 0 }}
        animate={{ y: 0, opacity: 1 }}
        className="border-b border-gray-700/50 bg-black/95 backdrop-blur-xl fixed top-0 left-0 right-0 z-50 shadow-2xl shadow-black/50"
      >
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-4">
              <div className="w-10 h-10 bg-gradient-to-r from-red-500 via-purple-500 to-blue-500 rounded-xl flex items-center justify-center font-bold text-white font-mono text-lg shadow-lg">
                G
              </div>
              <div>
                <h1 className="text-xl font-bold text-white font-mono tracking-wider">
                  Government AI Oversight
                </h1>
                <p className="text-sm text-gray-400 font-mono">Real Blockchain Monitoring & Compliance</p>
              </div>
              <div className="flex items-center space-x-2 bg-red-500/20 px-4 py-2 rounded-full border border-red-500/40 shadow-lg">
                <div className="w-2 h-2 bg-red-400 rounded-full animate-pulse"></div>
                <span className="text-red-400 font-mono text-sm font-semibold">LIVE</span>
              </div>
            </div>
            
            <div className="flex items-center space-x-4">
              <motion.button
                whileHover={{ scale: 1.05 }}
                whileTap={{ scale: 0.95 }}
                onClick={() => navigate('/cost-analysis')}
                className="px-6 py-3 bg-gradient-to-r from-green-600 to-emerald-600 hover:from-green-700 hover:to-emerald-700 rounded-xl font-mono text-sm font-bold transition-all duration-300 shadow-lg hover:shadow-xl border border-green-500/50"
              >
                💰 Cost Analysis →
              </motion.button>
              <motion.button
                whileHover={{ scale: 1.05 }}
                whileTap={{ scale: 0.95 }}
                onClick={() => navigate('/enterprise')}
                className="px-6 py-3 bg-gradient-to-r from-purple-600 to-blue-600 hover:from-purple-700 hover:to-blue-700 rounded-xl font-mono text-sm font-bold transition-all duration-300 shadow-lg hover:shadow-xl border border-purple-500/50"
              >
                🏢 Enterprise Gov →
              </motion.button>
              <motion.button
                whileHover={{ scale: 1.05 }}
                whileTap={{ scale: 0.95 }}
                onClick={() => navigate('/dashboard')}
                className="px-6 py-3 bg-gradient-to-r from-blue-600 to-purple-600 hover:from-blue-700 hover:to-purple-700 rounded-xl font-mono text-sm font-bold transition-all duration-300 shadow-lg hover:shadow-xl border border-blue-500/50"
              >
                ← Back to AI Dashboard
              </motion.button>
            </div>
          </div>
        </div>
      </motion.header>

      {/* Scrollable Main Content Container */}
      <div className="pt-20 pb-20 content-container">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8">
          {/* Enhanced Hero Stats Section */}
          <motion.div 
            className="relative bg-gradient-to-br from-gray-900/90 to-gray-800/70 border border-gray-700/60 rounded-3xl p-8 overflow-hidden shadow-2xl"
            initial={{ y: 30, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            transition={{ duration: 0.6 }}
          >
            <div className="absolute inset-0 bg-gradient-to-br from-blue-500/10 via-purple-500/5 to-red-500/10 rounded-3xl"></div>
            <div className="absolute top-0 right-0 w-64 h-64 bg-gradient-to-br from-blue-500/20 to-transparent rounded-full blur-3xl"></div>
            <div className="relative z-10">
              <div className="text-center mb-10">
                <h2 className="text-4xl font-bold text-white font-mono mb-3 tracking-wide">🏛️ Government Monitoring Center</h2>
                <p className="text-gray-300 font-mono text-lg">Real-time blockchain compliance monitoring & enforcement</p>
                <div className="flex items-center justify-center space-x-4 mt-4">
                  <div className="flex items-center space-x-2 bg-green-500/20 px-4 py-2 rounded-full border border-green-500/40">
                    <div className="w-2 h-2 bg-green-400 rounded-full animate-pulse"></div>
                    <span className="text-green-400 font-mono text-sm font-semibold">BLOCKCHAIN ACTIVE</span>
                  </div>
                  <div className="flex items-center space-x-2 bg-blue-500/20 px-4 py-2 rounded-full border border-blue-500/40">
                    <span className="text-blue-400 font-mono text-sm font-semibold">FUJI TESTNET</span>
                  </div>
                </div>
              </div>
              
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
                <motion.div 
                  className="bg-black/50 border border-gray-600/50 rounded-2xl p-6 text-center backdrop-blur-sm hover:border-green-500/50 transition-all duration-300 group"
                  whileHover={{ y: -5, scale: 1.02 }}
                >
                  <div className="text-4xl font-bold text-green-400 font-mono mb-3 group-hover:scale-110 transition-transform">25565</div>
                  <div className="text-gray-200 font-mono text-sm font-semibold mb-1">Total Enforcements</div>
                  <div className="text-gray-400 font-mono text-xs">Across all laws</div>
                </motion.div>
                
                <motion.div 
                  className="bg-black/50 border border-gray-600/50 rounded-2xl p-6 text-center backdrop-blur-sm hover:border-red-500/50 transition-all duration-300 group"
                  whileHover={{ y: -5, scale: 1.02 }}
                >
                  <div className="text-4xl font-bold text-red-400 font-mono mb-3 group-hover:scale-110 transition-transform">42</div>
                  <div className="text-gray-200 font-mono text-sm font-semibold mb-1">Violations Blocked</div>
                  <div className="text-gray-400 font-mono text-xs">Prevented by blockchain</div>
                </motion.div>
                
                <motion.div 
                  className="bg-black/50 border border-gray-600/50 rounded-2xl p-6 text-center backdrop-blur-sm hover:border-blue-500/50 transition-all duration-300 group"
                  whileHover={{ y: -5, scale: 1.02 }}
                >
                  <div className="text-4xl font-bold text-blue-400 font-mono mb-3 group-hover:scale-110 transition-transform">5</div>
                  <div className="text-gray-200 font-mono text-sm font-semibold mb-1">Active Laws</div>
                  <div className="text-gray-400 font-mono text-xs">On Avalanche blockchain</div>
                </motion.div>
                
                <motion.div 
                  className="bg-black/50 border border-gray-600/50 rounded-2xl p-6 text-center backdrop-blur-sm hover:border-purple-500/50 transition-all duration-300 group"
                  whileHover={{ y: -5, scale: 1.02 }}
                >
                  <div className="text-4xl font-bold text-purple-400 font-mono mb-3 group-hover:scale-110 transition-transform">100%</div>
                  <div className="text-gray-200 font-mono text-sm font-semibold mb-1">Compliance Rate</div>
                  <div className="text-gray-400 font-mono text-xs">AI system compliance</div>
                </motion.div>
              </div>
            </div>
          </motion.div>

          {/* Enhanced Technical Stats */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            <motion.div 
              className="bg-gradient-to-br from-gray-900/80 to-gray-800/60 border border-gray-700/60 rounded-xl p-6 hover:border-blue-500/60 transition-all duration-300 backdrop-blur-sm group"
              whileHover={{ y: -3, scale: 1.02 }}
            >
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-gray-300 text-sm font-mono mb-1">Contract Address</p>
                  <p className="text-base font-bold text-blue-400 font-mono">0x7F67...85EB</p>
                  <p className="text-xs text-gray-500 font-mono mt-1">Avalanche Fuji</p>
                </div>
                <div className="w-12 h-12 bg-blue-500/20 rounded-xl flex items-center justify-center text-2xl group-hover:scale-110 transition-transform">
                  🔗
                </div>
              </div>
            </motion.div>

            <motion.div 
              className="bg-gradient-to-br from-gray-900/80 to-gray-800/60 border border-gray-700/60 rounded-xl p-6 hover:border-green-500/60 transition-all duration-300 backdrop-blur-sm group"
              whileHover={{ y: -3, scale: 1.02 }}
            >
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-gray-300 text-sm font-mono mb-1">Gas Used</p>
                  <p className="text-xl font-bold text-green-400 font-mono">1.7M</p>
                  <p className="text-xs text-gray-500 font-mono mt-1">Optimized</p>
                </div>
                <div className="w-12 h-12 bg-green-500/20 rounded-xl flex items-center justify-center text-2xl group-hover:scale-110 transition-transform">
                  ⛽
                </div>
              </div>
            </motion.div>

            <motion.div 
              className="bg-gradient-to-br from-gray-900/80 to-gray-800/60 border border-gray-700/60 rounded-xl p-6 hover:border-purple-500/60 transition-all duration-300 backdrop-blur-sm group"
              whileHover={{ y: -3, scale: 1.02 }}
            >
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-gray-300 text-sm font-mono mb-1">Block Number</p>
                  <p className="text-xl font-bold text-purple-400 font-mono">45,155,902</p>
                  <p className="text-xs text-gray-500 font-mono mt-1">Latest confirmed</p>
                </div>
                <div className="w-12 h-12 bg-purple-500/20 rounded-xl flex items-center justify-center text-2xl group-hover:scale-110 transition-transform">
                  📦
                </div>
              </div>
            </motion.div>

            <motion.div 
              className="bg-gradient-to-br from-gray-900/80 to-gray-800/60 border border-gray-700/60 rounded-xl p-6 hover:border-red-500/60 transition-all duration-300 backdrop-blur-sm group"
              whileHover={{ y: -3, scale: 1.02 }}
            >
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-gray-300 text-sm font-mono mb-1">Network Status</p>
                  <p className="text-xl font-bold text-red-400 font-mono">LIVE</p>
                  <p className="text-xs text-gray-500 font-mono mt-1">Fuji Testnet</p>
                </div>
                <div className="w-12 h-12 bg-red-500/20 rounded-xl flex items-center justify-center text-2xl group-hover:scale-110 transition-transform">
                  🏔️
                </div>
              </div>
            </motion.div>
          </div>

          {/* Enhanced Blockchain Success Banner */}
          <motion.div 
            className="bg-gradient-to-r from-green-900/40 via-emerald-900/30 to-green-900/40 border border-green-500/40 rounded-2xl p-6 mb-8 overflow-hidden relative"
            initial={{ scale: 0.95, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            transition={{ delay: 0.2, duration: 0.6 }}
          >
            <div className="absolute inset-0 bg-gradient-to-r from-green-400/10 to-emerald-400/10"></div>
            <div className="absolute top-0 right-0 w-32 h-32 bg-gradient-to-br from-green-400/20 to-transparent rounded-full blur-2xl"></div>
            <div className="relative flex items-center space-x-6">
              <div className="text-4xl animate-pulse">
                🎉
              </div>
              <div className="flex-1">
                <h3 className="text-2xl font-bold text-green-400 font-mono mb-2">Blockchain Integration LIVE!</h3>
                <p className="text-green-300 font-mono text-lg leading-relaxed">
                  Your AI Ethics Firewall is now connected to real Avalanche blockchain with 5.5 AVAX!
                </p>
                <div className="mt-3 p-3 bg-black/30 rounded-lg border border-green-500/30">
                  <p className="text-sm text-green-300/80 font-mono">
                    📄 Contract: <span className="text-green-400 font-bold">0x7F6754A20Bd2f4401B5f742F5A05eBF3624785EB</span>
                  </p>
                  <p className="text-sm text-green-300/80 font-mono">
                    ⛽ Gas Used: <span className="text-green-400 font-bold">1,747,235</span> | 
                    📦 Block: <span className="text-green-400 font-bold">45,155,902</span>
                  </p>
                </div>
              </div>
              <div className="flex items-center space-x-2 bg-green-500/20 px-4 py-2 rounded-full border border-green-500/40">
                <div className="w-3 h-3 bg-green-400 rounded-full animate-pulse"></div>
                <span className="text-green-400 font-mono text-sm font-bold">ACTIVE</span>
              </div>
            </div>
          </motion.div>

          {/* Enhanced Law Management Section */}
          <motion.div 
            className="bg-gradient-to-br from-gray-900/60 to-gray-800/40 border border-gray-700/60 rounded-2xl p-8 backdrop-blur-sm"
            initial={{ y: 30, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            transition={{ delay: 0.3, duration: 0.6 }}
          >
            {/* Section Header */}
            <div className="flex items-center justify-between mb-8">
              <div>
                <h2 className="text-3xl font-bold text-white font-mono mb-2">⚖️ Blockchain Law Management</h2>
                <p className="text-gray-400 font-mono">Manage AI ethics laws stored on Avalanche blockchain</p>
              </div>
              <div className="flex items-center space-x-4">
                <div className="flex items-center space-x-2 bg-blue-500/20 px-4 py-2 rounded-full border border-blue-500/40">
                  <div className="w-2 h-2 bg-blue-400 rounded-full animate-pulse"></div>
                  <span className="text-blue-400 text-sm font-mono font-bold">BLOCKCHAIN LAWS</span>
                </div>
                <motion.button
                  className="px-6 py-3 bg-gradient-to-r from-purple-600 to-blue-600 hover:from-purple-700 hover:to-blue-700 text-white font-mono font-bold rounded-xl transition-all duration-300 shadow-lg hover:shadow-xl border border-purple-500/50"
                  whileHover={{ scale: 1.05 }}
                  whileTap={{ scale: 0.95 }}
                >
                  ➕ Add New Law
                </motion.button>
              </div>
            </div>

            {/* Create New Law Form - Improved */}
            <motion.div 
              className="mb-8 p-6 bg-black/40 rounded-2xl border border-gray-600/40 backdrop-blur-sm"
              initial={{ y: 20, opacity: 0 }}
              animate={{ y: 0, opacity: 1 }}
              transition={{ delay: 0.4 }}
            >
              <h3 className="text-xl font-mono text-white mb-4 flex items-center space-x-2">
                <span>📝</span>
                <span>Create New Blockchain Law</span>
              </h3>
              
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-6">
                {/* Form Fields */}
                <div className="space-y-4">
                  <div>
                    <label className="block text-sm font-mono text-gray-300 mb-2">Law Title *</label>
                    <input
                      type="text"
                      placeholder="Enter law title..."
                      value={newLawForm.title}
                      onChange={(e) => setNewLawForm(prev => ({ ...prev, title: e.target.value }))}
                      className="w-full bg-gray-800/80 border border-gray-600/50 rounded-xl px-4 py-3 text-white font-mono focus:border-blue-500/50 focus:outline-none transition-colors"
                    />
                  </div>
                  
                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <label className="block text-sm font-mono text-gray-300 mb-2">Category</label>
                      <select
                        value={newLawForm.category}
                        onChange={(e) => setNewLawForm(prev => ({ ...prev, category: e.target.value }))}
                        className="w-full bg-gray-800/80 border border-gray-600/50 rounded-xl px-4 py-3 text-white font-mono focus:border-blue-500/50 focus:outline-none transition-colors"
                      >
                        <option value="Privacy & Data Protection">Privacy & Data Protection</option>
                        <option value="Safety & Security">Safety & Security</option>
                        <option value="Ethics & Compliance">Ethics & Compliance</option>
                        <option value="Operational Guidelines">Operational Guidelines</option>
                      </select>
                    </div>
                    
                    <div>
                      <label className="block text-sm font-mono text-gray-300 mb-2">Severity</label>
                      <select
                        value={newLawForm.severity}
                        onChange={(e) => setNewLawForm(prev => ({ ...prev, severity: e.target.value }))}
                        className="w-full bg-gray-800/80 border border-gray-600/50 rounded-xl px-4 py-3 text-white font-mono focus:border-blue-500/50 focus:outline-none transition-colors"
                      >
                        <option value="LOW">🟢 LOW</option>
                        <option value="MEDIUM">🟡 MEDIUM</option>
                        <option value="HIGH">🟠 HIGH</option>
                        <option value="CRITICAL">🔴 CRITICAL</option>
                      </select>
                    </div>
                  </div>
                  
                  <div>
                    <label className="block text-sm font-mono text-gray-300 mb-2">Jurisdiction</label>
                    <select
                      value={newLawForm.jurisdiction}
                      onChange={(e) => setNewLawForm(prev => ({ ...prev, jurisdiction: e.target.value }))}
                      className="w-full bg-gray-800/80 border border-gray-600/50 rounded-xl px-4 py-3 text-white font-mono focus:border-blue-500/50 focus:outline-none transition-colors"
                    >
                      <option value="Global">🌍 Global</option>
                      <option value="EU">🇪🇺 European Union</option>
                      <option value="US">🇺🇸 United States</option>
                      <option value="Regional">🏛️ Regional</option>
                    </select>
                  </div>
                </div>
                
                {/* Description */}
                <div>
                  <label className="block text-sm font-mono text-gray-300 mb-2">Law Description *</label>
                  <textarea
                    placeholder="Enter detailed law description..."
                    value={newLawForm.description}
                    onChange={(e) => setNewLawForm(prev => ({ ...prev, description: e.target.value }))}
                    className="w-full h-40 bg-gray-800/80 border border-gray-600/50 rounded-xl px-4 py-3 text-white font-mono resize-none focus:border-blue-500/50 focus:outline-none transition-colors"
                  />
                </div>
              </div>
              
              <div className="flex items-center justify-between">
                <div className="text-sm text-gray-400 font-mono">
                  * Required fields
                </div>
                <motion.button
                  onClick={handleCreateLaw}
                  disabled={isCreatingLaw}
                  className="px-8 py-3 bg-gradient-to-r from-blue-600 to-purple-600 hover:from-blue-700 hover:to-purple-700 disabled:from-gray-600 disabled:to-gray-700 text-white font-mono font-bold rounded-xl transition-all duration-300 shadow-lg hover:shadow-xl disabled:opacity-50"
                  whileHover={{ scale: isCreatingLaw ? 1 : 1.05 }}
                  whileTap={{ scale: isCreatingLaw ? 1 : 0.95 }}
                >
                  {isCreatingLaw ? (
                    <span className="flex items-center space-x-2">
                      <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
                      <span>Creating on Blockchain...</span>
                    </span>
                  ) : (
                    '🚀 Create Law on Blockchain'
                  )}
                </motion.button>
              </div>
            </motion.div>
            {/* Enhanced Search and Filter Section */}
            <motion.div 
              className="bg-gray-900/80 border border-gray-700/60 rounded-2xl p-6 mb-8 backdrop-blur-sm"
              initial={{ y: 20, opacity: 0 }}
              animate={{ y: 0, opacity: 1 }}
              transition={{ delay: 0.5 }}
            >
              <div className="grid grid-cols-1 md:grid-cols-5 gap-6 items-end">
                {/* Enhanced Search */}
                <div className="md:col-span-1">
                  <label className="block text-sm font-mono text-gray-300 mb-3">Search</label>
                  <div className="relative">
                    <input
                      type="text"
                      placeholder="Search laws..."
                      className="w-full bg-gray-800/90 border border-gray-600/60 rounded-xl px-4 py-3 text-white font-mono text-sm focus:border-blue-500/60 focus:outline-none transition-all duration-300 pl-10"
                    />
                    <div className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-500 text-lg">
                      🔍
                    </div>
                  </div>
                </div>

                {/* Enhanced Category Filter */}
                <div>
                  <label className="block text-sm font-mono text-gray-300 mb-3">Category</label>
                  <select className="w-full bg-gray-800/90 border border-gray-600/60 rounded-xl px-4 py-3 text-white font-mono text-sm focus:border-blue-500/60 focus:outline-none transition-all duration-300">
                    <option value="">All Categories</option>
                    <option value="privacy">🔒 Privacy & Data Protection</option>
                    <option value="security">🛡️ Safety & Security</option>
                    <option value="surveillance">👁️ Surveillance</option>
                    <option value="network">🌐 Network</option>
                  </select>
                </div>

                {/* Enhanced Severity Filter */}
                <div>
                  <label className="block text-sm font-mono text-gray-300 mb-3">Severity</label>
                  <select className="w-full bg-gray-800/90 border border-gray-600/60 rounded-xl px-4 py-3 text-white font-mono text-sm focus:border-blue-500/60 focus:outline-none transition-all duration-300">
                    <option value="">All Severities</option>
                    <option value="LOW">🟢 LOW</option>
                    <option value="MEDIUM">🟡 MEDIUM</option>
                    <option value="HIGH">🟠 HIGH</option>
                    <option value="CRITICAL">🔴 CRITICAL</option>
                  </select>
                </div>

                {/* Enhanced Status Filter */}
                <div>
                  <label className="block text-sm font-mono text-gray-300 mb-3">Status</label>
                  <div className="flex items-center justify-center h-12 bg-gray-800/90 border border-gray-600/60 rounded-xl px-4">
                    <label className="flex items-center space-x-3 text-sm font-mono text-gray-300 cursor-pointer">
                      <input type="checkbox" className="w-4 h-4 rounded border-gray-600 bg-gray-800 text-blue-500 focus:ring-blue-500 focus:ring-2" defaultChecked />
                      <span>Active only</span>
                    </label>
                  </div>
                </div>

                {/* Enhanced Results Counter */}
                <div>
                  <label className="block text-sm font-mono text-gray-300 mb-3">Results</label>
                  <div className="bg-gradient-to-r from-blue-600/20 to-purple-600/20 border border-blue-500/40 rounded-xl px-4 py-3 text-center">
                    <span className="text-blue-400 font-mono font-bold text-lg">5</span>
                    <div className="text-xs text-gray-400 font-mono">laws found</div>
                  </div>
                </div>
              </div>
            </motion.div>
            
            {/* Enhanced Law Cards Grid with Proper Scrolling */}
            <div className="relative">
              {/* Grid Container */}
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8 auto-rows-max">
                {laws.map((law, index) => (
                  <motion.div
                    key={law.id}
                    className="bg-gradient-to-br from-gray-900/95 to-gray-800/80 border border-gray-600/50 rounded-2xl p-6 hover:border-blue-500/50 hover:shadow-2xl hover:shadow-blue-500/10 transition-all duration-500 group backdrop-blur-sm"
                    initial={{ y: 30, opacity: 0 }}
                    animate={{ y: 0, opacity: 1 }}
                    transition={{ delay: 0.6 + (index * 0.1), duration: 0.5 }}
                    whileHover={{ y: -8, scale: 1.02 }}
                    layout
                  >
                    {/* Enhanced Law Header */}
                    <div className="flex items-start justify-between mb-5">
                      <div className="flex items-center space-x-3">
                        <div className={`w-4 h-4 rounded-full ${law.isActive ? 'bg-green-400 animate-pulse shadow-lg shadow-green-400/50' : 'bg-red-400 shadow-lg shadow-red-400/50'}`}></div>
                        <span className={`text-sm px-4 py-2 rounded-full font-mono font-bold ${
                          law.severity === 'CRITICAL' ? 'bg-red-500/30 text-red-400 border border-red-500/60' :
                          law.severity === 'HIGH' ? 'bg-orange-500/30 text-orange-400 border border-orange-500/60' :
                          law.severity === 'MEDIUM' ? 'bg-yellow-500/30 text-yellow-400 border border-yellow-500/60' :
                          'bg-green-500/30 text-green-400 border border-green-500/60'
                        }`}>
                          {law.severity}
                        </span>
                      </div>
                      {law.isSimulated && (
                        <span className="text-xs px-3 py-1 rounded-lg font-mono bg-purple-500/30 text-purple-400 border border-purple-500/60">
                          SIM
                        </span>
                      )}
                    </div>
                    
                    {/* Enhanced Law Title */}
                    <h4 className="text-white font-mono font-bold text-xl mb-4 leading-tight group-hover:text-blue-300 transition-colors">{law.title}</h4>
                    
                    {/* Enhanced Law Description with Better Truncation */}
                    <p className="text-gray-300 font-mono text-sm mb-5 leading-relaxed line-clamp-3">{law.description}</p>
                    
                    {/* Enhanced Law Stats */}
                    <div className="grid grid-cols-2 gap-4 mb-5">
                      <div className="bg-black/50 rounded-xl p-4 border border-gray-700/40 group-hover:border-green-500/40 transition-colors">
                        <div className="text-green-400 font-mono text-2xl font-bold">{law.enforcements}</div>
                        <div className="text-gray-400 font-mono text-xs">Enforcements</div>
                      </div>
                      <div className="bg-black/50 rounded-xl p-4 border border-gray-700/40 group-hover:border-red-500/40 transition-colors">
                        <div className="text-red-400 font-mono text-2xl font-bold">{law.violations}</div>
                        <div className="text-gray-400 font-mono text-xs">Violations</div>
                      </div>
                    </div>
                    
                    {/* Enhanced Law Details */}
                    <div className="space-y-3 text-sm text-gray-400 font-mono mb-6">
                      <div className="flex items-center justify-between">
                        <span>Category:</span>
                        <span className="text-blue-400 font-semibold">{law.category}</span>
                      </div>
                      <div className="flex items-center justify-between">
                        <span>Jurisdiction:</span>
                        <span className="text-gray-300 font-semibold">{law.jurisdiction}</span>
                      </div>
                      <div className="flex items-center justify-between">
                        <span>Hash:</span>
                        <span className="text-gray-300 font-bold font-mono text-xs">{law.hash.substring(0, 16)}...</span>
                      </div>
                      <div className="flex items-center justify-between">
                        <span>Created:</span>
                        <span className="text-gray-300">{law.createdDate}</span>
                      </div>
                    </div>
                    
                    {/* Enhanced Action Buttons */}
                    <div className="pt-5 border-t border-gray-700/50">
                      <div className="flex items-center space-x-3 mb-4">
                        <motion.button 
                          className="flex-1 px-4 py-3 bg-blue-600/30 hover:bg-blue-600/50 text-blue-400 rounded-xl text-sm font-mono font-bold transition-all border border-blue-600/50 hover:border-blue-500/70"
                          whileHover={{ scale: 1.05 }}
                          whileTap={{ scale: 0.95 }}
                        >
                          ✏️ Edit
                        </motion.button>
                        <motion.button 
                          className="flex-1 px-4 py-3 bg-yellow-600/30 hover:bg-yellow-600/50 text-yellow-400 rounded-xl text-sm font-mono font-bold transition-all border border-yellow-600/50 hover:border-yellow-500/70"
                          whileHover={{ scale: 1.05 }}
                          whileTap={{ scale: 0.95 }}
                        >
                          ⏸️ Deactivate
                        </motion.button>
                        <motion.button 
                          className="flex-1 px-4 py-3 bg-red-600/30 hover:bg-red-600/50 text-red-400 rounded-xl text-sm font-mono font-bold transition-all border border-red-600/50 hover:border-red-500/70"
                          whileHover={{ scale: 1.05 }}
                          whileTap={{ scale: 0.95 }}
                        >
                          🗑️ Delete
                        </motion.button>
                      </div>
                      
                      {/* Enhanced Law Status Footer */}
                      <div className="flex items-center justify-between text-xs text-gray-500 font-mono">
                        <span>Updated: {law.lastUpdated || 'Never'}</span>
                        <div className="flex items-center space-x-2">
                          <span className={`w-2 h-2 rounded-full ${law.isActive ? 'bg-green-400 animate-pulse' : 'bg-red-400'}`}></span>
                          <span className={`font-semibold ${law.isActive ? 'text-green-400' : 'text-red-400'}`}>
                            {law.isActive ? 'Active' : 'Inactive'}
                          </span>
                        </div>
                      </div>
                    </div>
                  </motion.div>
                ))}
              </div>
            </div>
            
            {/* Enhanced Empty State */}
            {laws.length === 0 && (
              <motion.div 
                className="text-center py-24 bg-gradient-to-br from-gray-900/70 to-gray-800/50 border-2 border-dashed border-gray-600/60 rounded-3xl backdrop-blur-sm relative overflow-hidden"
                initial={{ opacity: 0, scale: 0.9 }}
                animate={{ opacity: 1, scale: 1 }}
                transition={{ delay: 0.6, duration: 0.6 }}
              >
                <div className="absolute inset-0 bg-gradient-to-br from-blue-500/5 to-purple-500/5"></div>
                <div className="relative z-10">
                  <div className="text-9xl mb-8 animate-pulse filter drop-shadow-lg">⚖️</div>
                  <h4 className="text-gray-200 font-mono text-2xl font-bold mb-4">No Blockchain Laws Found</h4>
                  <p className="text-gray-400 font-mono text-lg mb-8 max-w-lg mx-auto leading-relaxed">
                    Create your first AI ethics law to establish governance rules on the Avalanche blockchain and start monitoring compliance
                  </p>
                  <motion.button
                    className="px-10 py-4 bg-gradient-to-r from-blue-600 to-purple-600 hover:from-blue-700 hover:to-purple-700 text-white font-mono font-bold rounded-2xl transition-all duration-300 shadow-2xl hover:shadow-blue-500/25"
                    whileHover={{ scale: 1.05, y: -2 }}
                    whileTap={{ scale: 0.95 }}
                  >
                    <span className="flex items-center space-x-3">
                      <span>🚀</span>
                      <span>Create First Law</span>
                    </span>
                  </motion.button>
                </div>
              </motion.div>
            )}
          </motion.div>

          {/* Enhanced Violation Records Section */}
          <motion.div 
            className="bg-gradient-to-br from-red-900/30 to-gray-900/60 border border-red-700/60 rounded-2xl p-8 backdrop-blur-sm"
            initial={{ y: 30, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            transition={{ delay: 0.7, duration: 0.6 }}
          >
            <div className="flex items-center justify-between mb-8">
              <div>
                <h2 className="text-2xl font-bold text-red-400 font-mono mb-2">🚨 Blockchain Violation Records</h2>
                <p className="text-gray-400 font-mono">Real-time monitoring of AI ethics violations</p>
              </div>
              <div className="flex items-center space-x-4">
                <div className="flex items-center space-x-2 bg-red-500/20 px-4 py-2 rounded-full border border-red-500/40">
                  <div className="w-3 h-3 bg-red-400 rounded-full animate-pulse"></div>
                  <span className="text-red-400 text-sm font-mono font-bold">VIOLATIONS: 3</span>
                </div>
              </div>
            </div>

            {violations.length === 0 ? (
              <motion.div 
                className="text-center py-16 bg-gradient-to-br from-green-900/20 to-gray-900/30 border border-green-500/30 rounded-2xl"
                initial={{ scale: 0.95, opacity: 0 }}
                animate={{ scale: 1, opacity: 1 }}
                transition={{ delay: 0.8 }}
              >
                <div className="text-8xl mb-6">🛡️</div>
                <h4 className="text-green-400 font-mono text-xl font-bold mb-3">No Law Violations Recorded</h4>
                <p className="text-gray-400 font-mono text-lg mb-2">All AI agents are operating within legal parameters</p>
                <p className="text-gray-500 font-mono text-sm">Blockchain enforcement is working perfectly</p>
              </motion.div>
            ) : (
              <div className="space-y-4 scrollable-section pr-2">
                {violations.map((violation, index) => (
                  <motion.div
                    key={violation.violationId}
                    className="p-6 bg-red-900/30 border border-red-500/40 rounded-2xl backdrop-blur-sm hover:border-red-400/60 transition-all duration-300"
                    initial={{ x: -30, opacity: 0 }}
                    animate={{ x: 0, opacity: 1 }}
                    transition={{ delay: 0.8 + (index * 0.1) }}
                  >
                    <div className="flex items-start justify-between mb-4">
                      <div className="flex items-center space-x-4">
                        <div className="w-4 h-4 bg-red-400 rounded-full animate-pulse shadow-lg shadow-red-400/50"></div>
                        <h4 className="text-red-400 font-mono font-bold text-lg">Violation #{violation.violationId}</h4>
                        <span className="text-sm px-3 py-1 rounded-full font-mono bg-red-500/30 text-red-400 border border-red-500/60">
                          BLOCKED
                        </span>
                      </div>
                      <span className="text-sm text-gray-400 font-mono">
                        {violation.timestamp?.toLocaleString() || new Date().toLocaleString()}
                      </span>
                    </div>
                    
                    <div className="space-y-4">
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-sm">
                        <div className="bg-black/30 rounded-lg p-3 border border-gray-700/40">
                          <span className="text-gray-400 font-mono block mb-1">Task Type:</span>
                          <span className="text-white font-mono font-bold">{violation.taskType}</span>
                        </div>
                        <div className="bg-black/30 rounded-lg p-3 border border-gray-700/40">
                          <span className="text-gray-400 font-mono block mb-1">Robot Address:</span>
                          <span className="text-blue-400 font-mono font-bold">{violation.robotAddress?.substring(0, 20)}...</span>
                        </div>
                      </div>
                      
                      <div className="bg-black/30 rounded-lg p-3 border border-gray-700/40">
                        <span className="text-gray-400 font-mono block mb-2">Description:</span>
                        <p className="text-gray-300 font-mono text-sm leading-relaxed">{violation.taskDescription}</p>
                      </div>
                      
                      <div className="flex items-center justify-between text-sm text-gray-400 font-mono">
                        <div className="flex items-center space-x-6">
                          <span>Hash: <span className="text-purple-400 font-bold">{violation.violationHash?.substring(0, 24)}...</span></span>
                          <span>Laws Violated: <span className="text-orange-400 font-bold">{violation.violatedLawIds?.length || 0}</span></span>
                        </div>
                        <span className="text-red-400 font-bold bg-red-500/20 px-3 py-1 rounded-full border border-red-500/40">
                          PERMANENTLY BLOCKED
                        </span>
                      </div>
                      
                      {violation.violatedLawIds && violation.violatedLawIds.length > 0 && (
                        <div className="mt-4">
                          <p className="text-sm text-gray-400 font-mono mb-3">Violated Laws:</p>
                          <div className="flex flex-wrap gap-2">
                            {violation.violatedLawIds.map((lawId, idx) => (
                              <span 
                                key={idx}
                                className="text-sm px-3 py-1 rounded-lg font-mono bg-orange-500/30 text-orange-400 border border-orange-500/60"
                              >
                                {lawId}
                              </span>
                            ))}
                          </div>
                        </div>
                      )}
                    </div>
                  </motion.div>
                ))}
              </div>
            )}
          </motion.div>

          {/* Enhanced Activity Feed */}
          <motion.div 
            className="bg-gradient-to-br from-gray-900/60 to-gray-800/40 border border-gray-700/60 rounded-2xl p-8 backdrop-blur-sm"
            initial={{ y: 30, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            transition={{ delay: 0.8, duration: 0.6 }}
          >
            <div className="flex items-center justify-between mb-8">
              <div>
                <h2 className="text-2xl font-bold text-white font-mono mb-2">📊 Real-Time Blockchain Activity</h2>
                <p className="text-gray-400 font-mono">Live monitoring of all AI governance events</p>
              </div>
              <div className="flex items-center space-x-4">
                <div className="flex items-center space-x-2 bg-green-500/20 px-4 py-2 rounded-full border border-green-500/40">
                  <div className="w-3 h-3 bg-green-400 rounded-full animate-pulse"></div>
                  <span className="text-green-400 text-sm font-mono font-bold">LIVE</span>
                </div>
              </div>
            </div>

            <div className="space-y-4 scrollable-section pr-2" style={{ maxHeight: '32rem' }}>
              {activities.map((activity, index) => (
                <motion.div
                  key={activity.id}
                  className="flex items-start space-x-6 p-6 bg-black/40 rounded-2xl border border-gray-600/40 hover:border-gray-500/60 transition-all duration-300 backdrop-blur-sm group"
                  initial={{ x: -30, opacity: 0 }}
                  animate={{ x: 0, opacity: 1 }}
                  transition={{ delay: 0.9 + (index * 0.05) }}
                >
                  {/* Activity Icon */}
                  <div className="flex-shrink-0">
                    <div className={`w-4 h-4 rounded-full ${getSeverityColor(activity.severity)} group-hover:scale-110 transition-transform`}></div>
                  </div>
                  
                  {/* Activity Content */}
                  <div className="flex-grow min-w-0">
                    <div className="flex items-start justify-between mb-3">
                      <p className="text-white font-mono text-sm leading-relaxed pr-4">{activity.details}</p>
                      <div className="flex items-center space-x-3 flex-shrink-0">
                        <span className={`text-xs font-mono px-3 py-1 rounded-full font-bold ${getSeverityColor(activity.severity)}`}>
                          {activity.severity.toUpperCase()}
                        </span>
                        <span className={`px-3 py-1 rounded-full text-xs font-mono font-bold ${
                          activity.riskLevel === 'RED' ? 'bg-red-500/30 text-red-400 border border-red-500/60' :
                          activity.riskLevel === 'AMBER' ? 'bg-yellow-500/30 text-yellow-400 border border-yellow-500/60' :
                          activity.riskLevel === 'YELLOW' ? 'bg-yellow-500/30 text-yellow-400 border border-yellow-500/60' :
                          'bg-green-500/30 text-green-400 border border-green-500/60'
                        }`}>
                          {activity.riskLevel}
                        </span>
                      </div>
                    </div>
                    
                    <div className="flex items-center justify-between">
                      <div className="flex items-center space-x-6 text-sm text-gray-400 font-mono">
                        <span className="flex items-center space-x-2">
                          <span>🕒</span>
                          <span>{activity.timestamp.toLocaleTimeString()}</span>
                        </span>
                        <span className={`${getStatusColor(activity.status)} font-semibold`}>
                          {activity.status.toUpperCase()}
                        </span>
                      </div>
                      
                      {/* Activity Type Badge */}
                      <div className="text-xs text-gray-500 font-mono bg-gray-800/50 px-3 py-1 rounded-lg">
                        {activity.type.replace(/_/g, ' ').toUpperCase()}
                      </div>
                    </div>
                  </div>
                </motion.div>
              ))}
            </div>
          </motion.div>
        </div>
      </div>
    </div>
  )
}
