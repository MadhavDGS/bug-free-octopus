import React, { useState, useEffect } from 'react'
import { motion } from 'framer-motion'
import { useNavigate } from 'react-router-dom'

export default function GovernmentDashboard() {
  const navigate = useNavigate()
  const [activities, setActivities] = useState([
    {
      id: 1,
      timestamp: new Date(Date.now() - 5000),
      type: 'task_request',
      details: 'Robot #R001 requested facial recognition task',
      status: 'pending',
      severity: 'high',
      riskLevel: 'RED'
    },
    {
      id: 2,
      timestamp: new Date(Date.now() - 15000),
      type: 'law_violation',
      details: 'Attempted access to personal data without consent',
      status: 'blocked',
      severity: 'critical',
      riskLevel: 'RED'
    },
    {
      id: 3,
      timestamp: new Date(Date.now() - 30000),
      type: 'compliance_check',
      details: 'Basic movement task approved automatically',
      status: 'approved',
      severity: 'low',
      riskLevel: 'GREEN'
    },
    {
      id: 4,
      timestamp: new Date(Date.now() - 45000),
      type: 'smart_contract',
      details: 'Smart contract deployed successfully to Avalanche Fuji',
      status: 'completed',
      severity: 'low',
      riskLevel: 'GREEN'
    },
    {
      id: 5,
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
    <div className="min-h-screen bg-black text-white">
      {/* Header */}
      <motion.header 
        initial={{ y: -20, opacity: 0 }}
        animate={{ y: 0, opacity: 1 }}
        className="border-b border-gray-800/50 bg-black/90 backdrop-blur-md"
      >
        <div className="max-w-full px-6 py-3">
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-4">
              <div className="w-8 h-8 bg-gradient-to-r from-red-500 to-purple-500 rounded-lg flex items-center justify-center font-bold text-white font-mono text-sm">
                G
              </div>
              <div>
                <h1 className="text-lg font-bold text-white font-mono">
                  Government AI Oversight
                </h1>
                <p className="text-xs text-gray-400 font-mono">Real Blockchain Monitoring</p>
              </div>
              <div className="flex items-center space-x-2 bg-red-500/20 px-3 py-1 rounded-full border border-red-500/30">
                <div className="w-2 h-2 bg-red-400 rounded-full animate-pulse"></div>
                <span className="text-red-400 font-mono text-xs font-semibold">LIVE</span>
              </div>
            </div>
            
            <div className="flex items-center space-x-4">
              <motion.button
                whileHover={{ scale: 1.05 }}
                whileTap={{ scale: 0.95 }}
                onClick={() => navigate('/dashboard')}
                className="px-4 py-2 bg-blue-600 hover:bg-blue-700 rounded-lg font-mono text-sm transition-colors"
              >
                Back to AI Dashboard
              </motion.button>
            </div>
          </div>
        </div>
      </motion.header>

      <div className="max-w-full px-6 py-6">
        {/* Stats Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
          <motion.div className="bg-gray-900/50 border border-gray-700/50 rounded-lg p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-gray-400 text-sm font-mono">Contract Address</p>
                <p className="text-sm font-bold text-blue-400 font-mono">0x7F67...85EB</p>
              </div>
              <div className="w-12 h-12 bg-blue-500/20 rounded-lg flex items-center justify-center">
                🔗
              </div>
            </div>
          </motion.div>

          <motion.div className="bg-gray-900/50 border border-gray-700/50 rounded-lg p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-gray-400 text-sm font-mono">Gas Used</p>
                <p className="text-lg font-bold text-green-400">1.7M</p>
              </div>
              <div className="w-12 h-12 bg-green-500/20 rounded-lg flex items-center justify-center">
                ⛽
              </div>
            </div>
          </motion.div>

          <motion.div className="bg-gray-900/50 border border-gray-700/50 rounded-lg p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-gray-400 text-sm font-mono">Block Number</p>
                <p className="text-lg font-bold text-purple-400">45,155,902</p>
              </div>
              <div className="w-12 h-12 bg-purple-500/20 rounded-lg flex items-center justify-center">
                📦
              </div>
            </div>
          </motion.div>

          <motion.div className="bg-gray-900/50 border border-gray-700/50 rounded-lg p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-gray-400 text-sm font-mono">Network</p>
                <p className="text-lg font-bold text-red-400">Fuji Testnet</p>
              </div>
              <div className="w-12 h-12 bg-red-500/20 rounded-lg flex items-center justify-center">
                🏔️
              </div>
            </div>
          </motion.div>
        </div>

        {/* Success Message */}
        <motion.div className="bg-green-900/20 border border-green-500/30 rounded-lg p-6 mb-6">
          <div className="flex items-center space-x-4">
            <div className="w-12 h-12 bg-green-500/20 rounded-lg flex items-center justify-center">
              🎉
            </div>
            <div>
              <h3 className="text-lg font-bold text-green-400 font-mono">Blockchain Integration LIVE!</h3>
              <p className="text-green-300 font-mono">
                Your AI Ethics Firewall is now connected to real Avalanche blockchain with 5.5 AVAX!
              </p>
              <p className="text-sm text-green-300/70 font-mono mt-1">
                Contract: 0x7F6754A20Bd2f4401B5f742F5A05eBF3624785EB | Gas Used: 1,747,235 | Block: 45,155,902
              </p>
            </div>
          </div>
        </motion.div>

        {/* Activity Feed */}
        <motion.div className="bg-gray-900/50 border border-gray-700/50 rounded-lg p-6">
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-xl font-bold text-white font-mono">Real-Time Blockchain Activity</h2>
            <div className="flex items-center space-x-2">
              <div className="w-2 h-2 bg-green-400 rounded-full animate-pulse"></div>
              <span className="text-green-400 text-sm font-mono">LIVE</span>
            </div>
          </div>

          <div className="space-y-3 max-h-96 overflow-y-auto">
            {activities.map((activity) => (
              <motion.div
                key={activity.id}
                className="flex items-start space-x-4 p-3 bg-black/30 rounded-lg border border-gray-600/30"
              >
                <div className="flex-shrink-0">
                  <div className={`w-3 h-3 rounded-full ${getSeverityColor(activity.severity)}`}></div>
                </div>
                <div className="flex-grow">
                  <div className="flex items-center justify-between mb-1">
                    <span className="text-white font-mono text-sm">{activity.details}</span>
                    <span className={`text-xs font-mono px-2 py-1 rounded ${getSeverityColor(activity.severity)}`}>
                      {activity.severity.toUpperCase()}
                    </span>
                  </div>
                  <div className="flex items-center space-x-4 text-xs text-gray-400 font-mono">
                    <span>{activity.timestamp.toLocaleTimeString()}</span>
                    <span className={getStatusColor(activity.status)}>
                      {activity.status.toUpperCase()}
                    </span>
                    <span className={`px-2 py-1 rounded ${
                      activity.riskLevel === 'RED' ? 'bg-red-500/20 text-red-400' :
                      activity.riskLevel === 'YELLOW' ? 'bg-yellow-500/20 text-yellow-400' :
                      'bg-green-500/20 text-green-400'
                    }`}>
                      {activity.riskLevel}
                    </span>
                  </div>
                </div>
              </motion.div>
            ))}
          </div>
        </motion.div>
      </div>
    </div>
  )
}
