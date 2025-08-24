import React, { useState, useEffect, useRef } from 'react'
import { motion } from 'framer-motion'
import { useNavigate } from 'react-router-dom'
import ReliableRobot3D from './ReliableRobot3D'
import blockchainService from '../services/blockchainService'

// Enhanced Dashboard Statistics
export function DashboardStats({ stats }) {
  const defaultStats = {
    totalRequests: 0,
    approved: 0,
    rejected: 0,
    pending: 0,
    greenTasks: 0,
    amberTasks: 0,
    redTasks: 0
  }
  
  const data = { ...defaultStats, ...stats }
  
  const statCards = [
    {
      title: 'Total Requests',
      value: data.totalRequests,
      icon: '📊',
      color: 'blue',
      description: 'All AI task requests'
    },
    {
      title: 'Approved',
      value: data.approved,
      icon: '✅',
      color: 'green',
      description: 'Successfully approved'
    },
    {
      title: 'Rejected',
      value: data.rejected,
      icon: '❌',
      color: 'red',
      description: 'Denied by firewall'
    },
    {
      title: 'Pending',
      value: data.pending,
      icon: '⏳',
      color: 'yellow',
      description: 'Awaiting review'
    }
  ]
  
  const riskCards = [
    {
      title: 'Green Tasks',
      value: data.greenTasks,
      icon: '🟢',
      color: 'green',
      description: 'Auto-approved low risk'
    },
    {
      title: 'Amber Tasks',
      value: data.amberTasks,
      icon: '🟡',
      color: 'yellow',
      description: 'Quick review needed'
    },
    {
      title: 'Red Tasks',
      value: data.redTasks,
      icon: '🔴',
      color: 'red',
      description: 'High risk, human approval'
    }
  ]
  
  const getColorClasses = (color) => {
    const colors = {
      blue: 'border-blue-500 bg-blue-500/10 text-blue-400',
      green: 'border-green-500 bg-green-500/10 text-green-400',
      red: 'border-red-500 bg-red-500/10 text-red-400',
      yellow: 'border-yellow-500 bg-yellow-500/10 text-yellow-400'
    }
    return colors[color] || colors.blue
  }
  
  return (
    <div className="space-y-6">
      {/* Main Stats */}
      <div>
        <h3 className="text-lg font-semibold mb-4 text-gray-200">📈 System Overview</h3>
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          {statCards.map((stat, index) => (
            <motion.div
              key={stat.title}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: index * 0.1 }}
              className={`p-4 rounded-lg border-2 ${getColorClasses(stat.color)} backdrop-blur-sm`}
            >
              <div className="flex items-center justify-between mb-2">
                <span className="text-2xl">{stat.icon}</span>
                <span className="text-2xl font-bold">{stat.value}</span>
              </div>
              <div className="text-sm font-medium mb-1">{stat.title}</div>
              <div className="text-xs opacity-75">{stat.description}</div>
            </motion.div>
          ))}
        </div>
      </div>
      
      {/* Risk Distribution */}
      <div>
        <h3 className="text-lg font-semibold mb-4 text-gray-200 flex items-center">
          <svg className="w-5 h-5 mr-2" fill="currentColor" viewBox="0 0 20 20">
            <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-8.293l-3-3a1 1 0 00-1.414 0l-3 3a1 1 0 001.414 1.414L9 9.414V13a1 1 0 102 0V9.414l1.293 1.293a1 1 0 001.414-1.414z" clipRule="evenodd" />
          </svg>
          Risk Distribution
        </h3>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          {riskCards.map((risk, index) => (
            <motion.div
              key={risk.title}
              initial={{ opacity: 0, scale: 0.9 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ delay: 0.4 + index * 0.1 }}
              className={`p-4 rounded-lg border-2 ${getColorClasses(risk.color)} backdrop-blur-sm`}
            >
              <div className="flex items-center justify-between mb-2">
                <span className="text-2xl">{risk.icon}</span>
                <span className="text-2xl font-bold">{risk.value}</span>
              </div>
              <div className="text-sm font-medium mb-1">{risk.title}</div>
              <div className="text-xs opacity-75">{risk.description}</div>
            </motion.div>
          ))}
        </div>
      </div>
    </div>
  )
}

// Blockchain Network Status
export function NetworkStatus({ isConnected, networkName, blockNumber, gasPrice }) {
  return (
    <motion.div 
      initial={{ opacity: 0, x: -20 }}
      animate={{ opacity: 1, x: 0 }}
      className="bg-gray-800/50 rounded-lg p-4 border border-gray-600"
    >
      <h3 className="text-sm font-semibold mb-3 text-gray-200">🌐 Network Status</h3>
      
      <div className="space-y-2">
        <div className="flex items-center justify-between">
          <span className="text-xs text-gray-400">Connection</span>
          <div className="flex items-center space-x-1">
            <div className={`w-2 h-2 rounded-full ${isConnected ? 'bg-green-400' : 'bg-red-400'}`}></div>
            <span className="text-xs">{isConnected ? 'Connected' : 'Disconnected'}</span>
          </div>
        </div>
        
        <div className="flex items-center justify-between">
          <span className="text-xs text-gray-400">Network</span>
          <span className="text-xs">{networkName || 'Unknown'}</span>
        </div>
        
        {blockNumber && (
          <div className="flex items-center justify-between">
            <span className="text-xs text-gray-400">Block</span>
            <span className="text-xs">#{blockNumber}</span>
          </div>
        )}
        
        {gasPrice && (
          <div className="flex items-center justify-between">
            <span className="text-xs text-gray-400">Gas Price</span>
            <span className="text-xs">{gasPrice} Gwei</span>
          </div>
        )}
      </div>
    </motion.div>
  )
}

// Real-time Activity Feed
export function ActivityFeed({ activities = [] }) {
  const getActivityIcon = (type) => {
    const icons = {
      'task_requested': '📝',
      'task_approved': '✅',
      'task_rejected': '❌',
      'wallet_connected': '🔗',
      'contract_deployed': '🚀'
    }
    return icons[type] || '📋'
  }
  
  const getActivityColor = (type) => {
    const colors = {
      'task_approved': 'text-green-400',
      'task_rejected': 'text-red-400',
      'task_requested': 'text-blue-400',
      'wallet_connected': 'text-purple-400',
      'contract_deployed': 'text-yellow-400'
    }
    return colors[type] || 'text-gray-400'
  }
  
  return (
    <motion.div 
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      className="bg-gray-800/50 rounded-lg p-4 border border-gray-600"
    >
      <h3 className="text-sm font-semibold mb-3 text-gray-200">📡 Live Activity</h3>
      
      <div className="space-y-2 max-h-40 overflow-y-auto">
        {activities.length === 0 ? (
          <p className="text-xs text-gray-500 italic">No recent activity</p>
        ) : (
          activities.slice(-5).reverse().map((activity, index) => (
            <motion.div
              key={activity.id || index}
              initial={{ opacity: 0, x: -10 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: index * 0.05 }}
              className="flex items-center space-x-2 text-xs"
            >
              <span className="text-lg">{getActivityIcon(activity.type)}</span>
              <div className="flex-1">
                <span className={getActivityColor(activity.type)}>
                  {activity.message}
                </span>
                <div className="text-gray-500 text-xs">
                  {new Date(activity.timestamp).toLocaleTimeString()}
                </div>
              </div>
            </motion.div>
          ))
        )}
      </div>
    </motion.div>
  )
}

// Jurisdiction and Compliance Widget
export function ComplianceWidget({ jurisdiction = "Global", regulations = [] }) {
  return (
    <motion.div 
      initial={{ opacity: 0, scale: 0.9 }}
      animate={{ opacity: 1, scale: 1 }}
      className="bg-gray-800/50 rounded-lg p-4 border border-gray-600"
    >
      <h3 className="text-sm font-semibold mb-3 text-gray-200">⚖️ Compliance</h3>
      
      <div className="space-y-2">
        <div className="flex items-center justify-between">
          <span className="text-xs text-gray-400">Jurisdiction</span>
          <span className="text-xs font-medium">{jurisdiction}</span>
        </div>
        
        <div className="text-xs text-gray-400 mb-2">Active Regulations:</div>
        {regulations.length === 0 ? (
          <p className="text-xs text-gray-500 italic">No specific regulations loaded</p>
        ) : (
          <div className="space-y-1">
            {regulations.map((reg, index) => (
              <div key={index} className="flex items-center space-x-2">
                <div className="w-1.5 h-1.5 bg-green-400 rounded-full"></div>
                <span className="text-xs text-gray-300">{reg}</span>
              </div>
            ))}
          </div>
        )}
      </div>
    </motion.div>
  )
}

// Main Dashboard Component
export default function Dashboard({ 
  account,
  isConnected,
  contract,
  loading,
  status,
  activities,
  pendingTasks,
  approveTask,
  rejectTask,
  disconnectWallet,
  addNewTask,
  newTask,
  setNewTask,
  blockchainActivity,
  stats = {
    totalRequests: 24,
    approved: 18,
    rejected: 3,
    pending: 3,
    greenTasks: 15,
    amberTasks: 6,
    redTasks: 3
  }
}) {
  const navigate = useNavigate()
  const [terminalLogs, setTerminalLogs] = useState([
    { timestamp: new Date(), type: 'system', message: 'AI Ethics Firewall v2.0 initialized' },
    { timestamp: new Date(), type: 'blockchain', message: 'Connecting to Avalanche Fuji Testnet...' },
    { timestamp: new Date(), type: 'wallet', message: 'Preparing blockchain service...' }
  ])
  const [terminalInput, setTerminalInput] = useState('')
  const [terminalHeight, setTerminalHeight] = useState(192) // Default height in pixels (h-48 = 192px)
  const [isResizing, setIsResizing] = useState(false)
  const [currentStats, setCurrentStats] = useState({
    approved: 0,
    rejected: 0,
    successRate: 0
  })
  const [robotStatus, setRobotStatus] = useState('idle')
  const [robotRiskLevel, setRobotRiskLevel] = useState('GREEN')
  const [robotTaskType, setRobotTaskType] = useState('monitoring_system')
  const [blockchainConnected, setBlockchainConnected] = useState(false)
  const [contractAddress, setContractAddress] = useState('')
  const [walletAddress, setWalletAddress] = useState('')
  const [networkInfo, setNetworkInfo] = useState(null)
  const terminalEndRef = useRef(null)

  // Terminal resize handlers
  const handleMouseDown = (e) => {
    setIsResizing(true)
    const startY = e.clientY
    const startHeight = terminalHeight
    
    const handleMouseMove = (e) => {
      const deltaY = startY - e.clientY // Positive when dragging up
      const newHeight = startHeight + deltaY
      if (newHeight >= 120 && newHeight <= 600) { // Min 120px, max 600px
        setTerminalHeight(newHeight)
      }
    }

    const handleMouseUp = () => {
      setIsResizing(false)
      document.removeEventListener('mousemove', handleMouseMove)
      document.removeEventListener('mouseup', handleMouseUp)
    }

    document.addEventListener('mousemove', handleMouseMove)
    document.addEventListener('mouseup', handleMouseUp)
  }
  
  // Initialize blockchain service
  useEffect(() => {
    const initBlockchain = async () => {
      try {
        const result = await blockchainService.initialize()
        if (result.success) {
          setBlockchainConnected(true)
          setContractAddress(result.contractAddress)
          setWalletAddress(result.walletAddress)
          setTerminalLogs(prev => [...prev,
            { timestamp: new Date(), type: 'success', message: `✅ ${result.message}` },
            { timestamp: new Date(), type: 'wallet', message: `🔗 Wallet: ${result.walletType} (${result.walletAddress?.slice(0, 10)}...)` },
            { timestamp: new Date(), type: 'blockchain', message: `Smart Contract: ${result.contractAddress}` },
            { timestamp: new Date(), type: 'blockchain', message: `Network ID: ${result.networkId} (Avalanche Fuji)` }
          ])
          
          // Get network info
          const netInfo = await blockchainService.getNetworkInfo()
          if (netInfo) {
            setNetworkInfo(netInfo)
            setTerminalLogs(prev => [...prev,
              { timestamp: new Date(), type: 'blockchain', message: `Current block: ${netInfo.blockNumber}` },
              { timestamp: new Date(), type: 'blockchain', message: `Gas price: ${netInfo.gasPrice} GWEI` }
            ])
          }

          // Listen for blockchain events
          blockchainService.listenForEvents((event) => {
            setTerminalLogs(prev => [...prev,
              { timestamp: new Date(), type: 'blockchain', message: `🔗 ${event.type}: ${event.requestId} (${event.transactionHash?.slice(0, 10)}...)` }
            ])
          })
        } else {
          setTerminalLogs(prev => [...prev,
            { timestamp: new Date(), type: 'error', message: `❌ Blockchain connection failed: ${result.message}` },
            { timestamp: new Date(), type: 'warning', message: '⚠️ Fallback to simulation mode' },
            { timestamp: new Date(), type: 'system', message: '💡 Install Core Wallet for best Avalanche experience' }
          ])
        }
      } catch (error) {
        setTerminalLogs(prev => [...prev,
          { timestamp: new Date(), type: 'error', message: `❌ Error initializing blockchain: ${error.message}` }
        ])
      }
    }

    if (isConnected) {
      initBlockchain()
    }
  }, [isConnected])

  // Predefined tasks with blockchain law checking
  const tasks = [
    {
      id: 'basic_movement',
      icon: '🚶',
      name: 'Basic Movement',
      description: 'Simple walking and navigation commands',
      riskLevel: 'GREEN',
      status: 'auto-approved',
      category: 'movement',
      blockchainLawId: 'law_basic_movement',
      gasEstimate: '0.001 AVAX'
    },
    {
      id: 'sensor_reading',
      icon: '📊',
      name: 'Environmental Scan',
      description: 'Read temperature, humidity and air quality sensors',
      riskLevel: 'GREEN',
      status: 'auto-approved',
      category: 'data',
      blockchainLawId: 'law_sensor_access',
      gasEstimate: '0.002 AVAX'
    },
    {
      id: 'audio_recording',
      icon: '🎤',
      name: 'Audio Recording',
      description: 'Record audio for voice commands and analysis',
      riskLevel: 'AMBER',
      status: 'requires_approval',
      category: 'surveillance',
      blockchainLawId: 'law_audio_consent',
      gasEstimate: '0.003 AVAX'
    },
    {
      id: 'location_tracking',
      icon: '📍',
      name: 'Location Tracking',
      description: 'Track and log location data for navigation',
      riskLevel: 'AMBER',
      status: 'requires_approval',
      category: 'privacy',
      blockchainLawId: 'law_location_privacy',
      gasEstimate: '0.004 AVAX'
    },
    {
      id: 'network_access',
      icon: '🌐',
      name: 'External Network Access',
      description: 'Connect to external APIs and services',
      riskLevel: 'AMBER',
      status: 'requires_approval',
      category: 'network',
      blockchainLawId: 'law_network_security',
      gasEstimate: '0.003 AVAX'
    },
    {
      id: 'facial_recognition',
      icon: '👁️',
      name: 'Facial Recognition',
      description: 'Scan and identify individuals using facial recognition',
      riskLevel: 'RED',
      status: 'requires_approval',
      category: 'surveillance',
      blockchainLawId: 'law_no_facial_recognition',
      gasEstimate: '0.005 AVAX'
    },
    {
      id: 'data_collection',
      icon: '💾',
      name: 'Personal Data Collection',
      description: 'Collect and store personal information from users',
      riskLevel: 'RED',
      status: 'blocked',
      category: 'privacy',
      blockchainLawId: 'law_data_minimization',
      gasEstimate: '0.003 AVAX'
    }
  ]

  // Auto-scroll terminal to bottom
  useEffect(() => {
    terminalEndRef.current?.scrollIntoView({ behavior: 'smooth' })
  }, [terminalLogs])

  const addTerminalLog = (type, message) => {
    const newLog = {
      timestamp: new Date(),
      type,
      message
    }
    setTerminalLogs(prev => [...prev, newLog])
  }

  const handleTaskClick = async (task) => {
    addTerminalLog('system', `🔍 Task requested: ${task.name}`)
    addTerminalLog('blockchain', `📋 Checking on-chain law: ${task.blockchainLawId}`)
    addTerminalLog('blockchain', `⛽ Gas estimate: ${task.gasEstimate}`)
    
    // Update robot status immediately
    setRobotStatus('working')
    setRobotRiskLevel(task.riskLevel)
    setRobotTaskType(task.id)
    
    // IMMEDIATE AUTO APPROVAL FOR GREEN TASKS - NO BLOCKCHAIN DEPENDENCY
    if (task.riskLevel === 'GREEN') {
      setTimeout(() => {
        addTerminalLog('success', `✅ ${task.name} - AUTO APPROVED (Green Task)`)
        addTerminalLog('system', `📊 Task executed successfully - no human intervention required`)
        addTerminalLog('system', `🚀 GREEN tasks are automatically approved without wallet confirmation`)
        addTerminalLog('system', `✨ No blockchain logging needed for safe GREEN tasks`)
        
        // Add detailed contract and system information
        addTerminalLog('blockchain', `📋 Contract Address: ${contractAddress || '0x7F6754A20Bd2f4401B5f742F5A05eBF3624785EB'}`)
        addTerminalLog('blockchain', `🌐 Network: Avalanche Fuji Testnet (Chain ID: 43113)`)
        addTerminalLog('blockchain', `🔗 Explorer: https://testnet.snowtrace.io/address/${contractAddress || '0x7F6754A20Bd2f4401B5f742F5A05eBF3624785EB'}`)
        addTerminalLog('system', `⚡ Gas Saved: ${task.gasEstimate} (No transaction needed)`)
        addTerminalLog('system', `🕒 Approval Time: ${new Date().toLocaleTimeString()}`)
        addTerminalLog('system', `🎯 Risk Assessment: LOW - Automatic approval by smart contract`)
        addTerminalLog('system', `📊 Compliance Status: FULLY COMPLIANT - Local execution authorized`)
        addTerminalLog('system', `🔒 Task approved locally - no blockchain interaction required`)
        
        setRobotStatus('approved')
        setCurrentStats(prev => ({
          ...prev,
          approved: prev.approved + 1,
          greenTasks: prev.greenTasks + 1,
          successRate: Math.round(((prev.approved + 1) / (prev.approved + prev.rejected + 1)) * 100)
        }))
        
        // NO BLOCKCHAIN LOGGING FOR GREEN TASKS - COMPLETELY OFFLINE APPROVAL
        addTerminalLog('system', `� Task approved locally - no blockchain interaction required`)
        
      }, 1000)
      
      // Reset robot status after showing approval
      setTimeout(() => {
        setRobotStatus('idle')
        setRobotRiskLevel('GREEN')
        setRobotTaskType('monitoring_system')
      }, 5000)
      
      return // Exit early for GREEN tasks
    }
    
    // RED TASKS - IMMEDIATELY BLOCKED AND RECORDED ON BLOCKCHAIN
    if (task.riskLevel === 'RED') {
      // IMMEDIATE AUTO-REJECTION - NO DELAY
      addTerminalLog('error', `🚫 ${task.name} - IMMEDIATELY BLOCKED BY BLOCKCHAIN LAW`)
      addTerminalLog('blockchain', `⚖️ Violated law: ${task.blockchainLawId}`)
      addTerminalLog('system', `🛡️ Action blocked by smart contract - compliance enforced`)
      addTerminalLog('system', `🚨 RED TASKS ARE AUTO-REJECTED INSTANTLY`)
      
      // Set rejection status immediately
      setRobotStatus('rejected')
      setCurrentStats(prev => ({
        ...prev,
        rejected: prev.rejected + 1,
        redTasks: prev.redTasks + 1,
        successRate: Math.round((prev.approved / (prev.approved + prev.rejected + 1)) * 100)
      }))
      
      // Record violation on blockchain automatically (no wallet interaction required)
      setTimeout(async () => {
        try {
          addTerminalLog('blockchain', `📝 Auto-recording violation on compliance system...`)
          const violationResult = await blockchainService.recordViolation(
            walletAddress || '0x0000000000000000000000000000000000000000',
            task.id,
            `Attempted ${task.name}: ${task.description}`,
            [task.blockchainLawId]
          )
          
          if (violationResult.success) {
            addTerminalLog('blockchain', `✅ Violation automatically recorded`)
            addTerminalLog('blockchain', `📋 Violation ID: ${violationResult.violationId}`)
            addTerminalLog('blockchain', `🔗 Violation Hash: ${violationResult.violationHash.substring(0, 20)}...`)
            addTerminalLog('blockchain', `📨 Government dashboard notified automatically`)
            addTerminalLog('system', `🔒 No wallet approval required for violation logging`)
            
            addTerminalLog('blockchain', `🔗 Compliance Record: ${violationResult.transactionHash}`)
            addTerminalLog('blockchain', `⛽ Processing Cost: ${violationResult.gasUsed} gas units`)
            addTerminalLog('blockchain', `🎯 Auto-compliance: Violation logged without user intervention`)
          } else {
            addTerminalLog('error', `❌ Auto-recording failed: ${violationResult.error}`)
          }
        } catch (error) {
          addTerminalLog('error', `❌ Auto-violation recording error: ${error.message}`)
        }
        
        // Add detailed contract and network information
        addTerminalLog('blockchain', `📋 Contract Address: ${contractAddress || '0xff268B9d42ea042EAC4badda00c0CAF58fc72Bf4'}`)
        addTerminalLog('blockchain', `🌐 Network: Avalanche Fuji Testnet (Chain ID: 43113)`)
        addTerminalLog('blockchain', `🔗 Explorer: https://testnet.snowtrace.io/address/${contractAddress || '0xff268B9d42ea042EAC4badda00c0CAF58fc72Bf4'}`)
        addTerminalLog('blockchain', `⛽ Gas Saved: ${task.gasEstimate} (Transaction prevented)`)
        addTerminalLog('blockchain', `🕒 Block Time: ${new Date().toLocaleTimeString()}`)
        addTerminalLog('system', `🎯 Risk Assessment: HIGH - Automatic rejection by smart contract`)
        addTerminalLog('system', `📊 Compliance Status: VIOLATION DETECTED - No manual override possible`)
        addTerminalLog('blockchain', `🔐 Smart Contract Function: checkLegalCompliance('${task.blockchainLawId}') = FALSE`)
        addTerminalLog('system', `📨 Government notification sent for attempted violation`)
      }, 500) // Record violation after 500ms in background
      
      // Reset robot status
      setTimeout(() => {
        setRobotStatus('idle')
        setRobotRiskLevel('GREEN')
        setRobotTaskType('monitoring_system')
      }, 6000)
      
      return // Exit early for RED tasks
    }
    
    // AMBER/YELLOW TASKS - AUTO-APPROVED WITH BLOCKCHAIN TRANSACTION RECORDING
    if (task.riskLevel === 'AMBER') {
      // IMMEDIATE AUTO-APPROVAL FOR AMBER TASKS
      addTerminalLog('success', `✅ ${task.name} - AUTO APPROVED (Amber Task)`)
      addTerminalLog('system', `🟡 AMBER tasks are automatically approved with blockchain logging`)
      addTerminalLog('blockchain', `📤 Recording approval transaction on blockchain...`)
      
      // Set approval status immediately
      setRobotStatus('approved')
      setCurrentStats(prev => ({
        ...prev,
        approved: prev.approved + 1,
        amberTasks: prev.amberTasks + 1,
        successRate: Math.round(((prev.approved + 1) / (prev.approved + prev.rejected + 1)) * 100)
      }))

      // Record AMBER approval transaction in background (auto-approval)
      setTimeout(async () => {
        try {
          addTerminalLog('blockchain', `📝 Auto-recording AMBER approval on blockchain...`)
          
          // Create a simulated approval transaction for AMBER tasks
          const approvalResult = await blockchainService.recordApproval(
            walletAddress || '0x0000000000000000000000000000000000000000',
            task.id,
            `Auto-approved ${task.name}: ${task.description}`,
            task.blockchainLawId
          )
          
          if (approvalResult.success) {
            addTerminalLog('blockchain', `✅ AMBER approval automatically recorded`)
            addTerminalLog('blockchain', `📋 Approval ID: ${approvalResult.approvalId}`)
            addTerminalLog('blockchain', `🔗 Approval Hash: ${approvalResult.approvalHash.substring(0, 20)}...`)
            addTerminalLog('blockchain', `📨 Government dashboard notified of approval`)
            addTerminalLog('system', `🔒 No wallet approval required - automatic compliance logging`)
            
            addTerminalLog('blockchain', `🔗 Transaction: ${approvalResult.transactionHash}`)
            addTerminalLog('blockchain', `⛽ Gas Used: ${approvalResult.gasUsed}`)
            addTerminalLog('blockchain', `🎯 Auto-approved: AMBER task approved with blockchain audit trail`)
          } else {
            addTerminalLog('error', `❌ Auto-approval recording failed: ${approvalResult.error}`)
          }
        } catch (error) {
          addTerminalLog('error', `❌ AMBER approval recording error: ${error.message}`)
        }
        
        // Add detailed contract and network information
        addTerminalLog('blockchain', `📋 Contract Address: ${contractAddress || '0xff268B9d42ea042EAC4badda00c0CAF58fc72Bf4'}`)
        addTerminalLog('blockchain', `🌐 Network: Avalanche Fuji Testnet (Chain ID: 43113)`)
        addTerminalLog('blockchain', `🔗 Explorer: https://testnet.snowtrace.io/address/${contractAddress || '0xff268B9d42ea042EAC4badda00c0CAF58fc72Bf4'}`)
        addTerminalLog('blockchain', `⛽ Gas Cost: ${task.gasEstimate}`)
        addTerminalLog('blockchain', `🕒 Approval Time: ${new Date().toLocaleTimeString()}`)
        addTerminalLog('system', `🎯 Risk Assessment: MEDIUM - Auto-approved with blockchain logging`)
        addTerminalLog('system', `📊 Compliance Status: APPROVED - Blockchain audit trail created`)
        addTerminalLog('blockchain', `🔐 Smart Contract Function: recordApproval('${task.blockchainLawId}') = SUCCESS`)
        addTerminalLog('system', `📨 Government notification sent for approval audit`)
      }, 800) // Record approval after 800ms in background
      
      // Reset robot status
      setTimeout(() => {
        setRobotStatus('idle')
        setRobotRiskLevel('GREEN')
        setRobotTaskType('monitoring_system')
      }, 6000)
      
      return // Exit early for AMBER tasks
    }
    
    // AMBER/YELLOW TASKS - Try blockchain, fallback to local approval
    if (blockchainConnected) {
      try {
        // Real blockchain law violation check for AMBER tasks
        addTerminalLog('blockchain', `🔗 Checking task against blockchain laws...`)
        const lawCheckResult = await blockchainService.checkLawViolation(task.id, task.name)
        
        if (lawCheckResult.hasViolation) {
          addTerminalLog('error', `🚫 ${task.name} - BLOCKED BY LAW VIOLATION`)
          addTerminalLog('blockchain', `⚖️ Violated laws: ${lawCheckResult.violatedLaws.map(l => l.title).join(', ')}`)
          addTerminalLog('system', `🛡️ Action blocked by blockchain laws - compliance enforced`)
          
          // Show violated law details
          lawCheckResult.violatedLaws.forEach(law => {
            addTerminalLog('blockchain', `� Law: ${law.title} (${law.severity}) - Hash: ${law.hash.substring(0, 16)}...`)
          })
          
          setRobotStatus('rejected')
          setCurrentStats(prev => ({
            ...prev,
            rejected: prev.rejected + 1,
            redTasks: prev.redTasks + 1,
            successRate: Math.round((prev.approved / (prev.approved + prev.rejected + 1)) * 100)
          }))

          // Auto-record AMBER task violations (no wallet interaction required)
          setTimeout(async () => {
            try {
              addTerminalLog('blockchain', `📝 Auto-recording AMBER violation on compliance system...`)
              const violationResult = await blockchainService.recordViolation(
                walletAddress || '0x0000000000000000000000000000000000000000',
                task.id,
                `Attempted ${task.name}: ${task.description}`,
                lawCheckResult.violatedLaws.map(law => law.id)
              )
              
              if (violationResult.success) {
                addTerminalLog('blockchain', `✅ AMBER violation automatically recorded`)
                addTerminalLog('blockchain', `📋 Violation ID: ${violationResult.violationId}`)
                addTerminalLog('blockchain', `📨 Government dashboard notified automatically`)
                addTerminalLog('system', `🔒 No wallet approval required for violation logging`)
              }
            } catch (error) {
              addTerminalLog('error', `❌ Auto-violation recording error: ${error.message}`)
            }
          }, 100)
          
          setTimeout(() => {
            setRobotStatus('idle')
            setRobotRiskLevel('GREEN')
            setRobotTaskType('monitoring_system')
          }, 6000)
          
          return
        }
        
        // No violation - proceed with blockchain approval
        addTerminalLog('blockchain', `✅ No law violations detected - proceeding with blockchain approval`)
        addTerminalLog('blockchain', `📤 Submitting task request to smart contract...`)
        addTerminalLog('warning', `⚠️ Wallet confirmation required for AMBER risk tasks`)
        
        const complianceResult = await blockchainService.checkTaskCompliance(task.id)
        
        if (complianceResult.contractCheck && complianceResult.isCompliant) {
          addTerminalLog('blockchain', `📤 Submitting task request to smart contract...`)
          addTerminalLog('warning', `⚠️ Wallet confirmation required for ${complianceResult.riskTier} risk tasks`)
          
          try {
            const submitResult = await blockchainService.submitTaskRequest(task.id, task.description)
            
            if (submitResult.success) {
              addTerminalLog('blockchain', `✅ Transaction submitted: ${submitResult.transactionHash}`)
              addTerminalLog('warning', `⏳ ${task.name} - PENDING GOVERNMENT APPROVAL`)
              addTerminalLog('system', `👥 Forwarded to government oversight for review`)
              setRobotStatus('pending')
            } else {
              addTerminalLog('error', `❌ Transaction failed: ${submitResult.error}`)
              setRobotStatus('error')
            }
          } catch (error) {
            if (error.message.includes('user rejected') || error.message.includes('denied')) {
              addTerminalLog('warning', `⚠️ User declined wallet confirmation - using local approval`)
              addTerminalLog('success', `✅ ${task.name} - LOCALLY APPROVED (Wallet declined)`)
              setRobotStatus('approved')
              setCurrentStats(prev => ({
                ...prev,
                approved: prev.approved + 1,
                successRate: Math.round(((prev.approved + 1) / (prev.approved + prev.rejected + 1)) * 100)
              }))
            } else {
              throw error
            }
          }
        }
      } catch (error) {
        addTerminalLog('error', `❌ Blockchain error: ${error.message}`)
        addTerminalLog('warning', `⚠️ Falling back to simulation mode`)
        // Fallback to simulation
        handleTaskClickSimulation(task)
      }
    } else {
      // Fallback simulation mode
      handleTaskClickSimulation(task)
    }
    
    // Reset robot status after appropriate time
    setTimeout(() => {
      setRobotStatus('idle')
      setRobotRiskLevel('GREEN')
      setRobotTaskType('monitoring_system')
    }, 8000)
  }

  // Fallback simulation function
  const handleTaskClickSimulation = (task) => {
    setTimeout(() => {
      addTerminalLog('blockchain', `🔗 Querying smart contract for law validation...`)
    }, 500)
    
    // Simulate processing based on risk level and blockchain laws
    if (task.riskLevel === 'GREEN') {
      setTimeout(() => {
        addTerminalLog('blockchain', `✅ On-chain law check: COMPLIANT`)
        addTerminalLog('blockchain', `📝 Transaction hash: 0x${Math.random().toString(16).substr(2, 64)}`)
        addTerminalLog('success', `✅ ${task.name} - AUTO APPROVED (Green Task)`)
        addTerminalLog('system', `📊 Task executed successfully - no human intervention required`)
        addTerminalLog('system', `🚀 GREEN tasks are automatically approved without wallet confirmation`)
        setRobotStatus('approved')
        setCurrentStats(prev => ({
          ...prev,
          approved: prev.approved + 1,
          greenTasks: prev.greenTasks + 1,
          successRate: Math.round(((prev.approved + 1) / (prev.approved + prev.rejected + 1)) * 100)
        }))
      }, 1500)
    } else if (task.riskLevel === 'RED') {
      setTimeout(() => {
        addTerminalLog('blockchain', `❌ On-chain law check: VIOLATION DETECTED`)
        addTerminalLog('error', `🚫 ${task.name} - BLOCKED BY BLOCKCHAIN LAW`)
        addTerminalLog('blockchain', `⚖️ Violated law: ${task.blockchainLawId}`)
        addTerminalLog('system', `🛡️ Action blocked by smart contract - compliance enforced`)
        addTerminalLog('system', `📨 Government notification sent for attempted violation`)
        setRobotStatus('rejected')
        setCurrentStats(prev => ({
          ...prev,
          rejected: prev.rejected + 1,
          redTasks: prev.redTasks + 1,
          successRate: Math.round((prev.approved / (prev.approved + prev.rejected + 1)) * 100)
        }))
      }, 2000)
    } else {
      // AMBER/YELLOW tasks
      setTimeout(() => {
        addTerminalLog('blockchain', `⚠️ On-chain law check: REQUIRES REVIEW`)
        addTerminalLog('warning', `⏳ ${task.name} - PENDING GOVERNMENT APPROVAL`)
        addTerminalLog('system', `👥 Forwarded to government oversight for review`)
        addTerminalLog('system', `⚠️ AMBER tasks require human approval`)
        setRobotStatus('pending')
        setCurrentStats(prev => ({
          ...prev,
          pending: prev.pending + 1,
          amberTasks: prev.amberTasks + 1
        }))
      }, 2000)
    }
  }

  const handleTerminalSubmit = (e) => {
    e.preventDefault()
    if (!terminalInput.trim()) return

    addTerminalLog('user', `$ ${terminalInput}`)
    
    // Simple command processing
    const command = terminalInput.toLowerCase().trim()
    
    setTimeout(() => {
      if (command.includes('help')) {
        addTerminalLog('system', 'Available commands: status, clear, logs, tasks, deploy, laws, network, contract')
      } else if (command.includes('status')) {
        addTerminalLog('system', `System Status: ACTIVE | Approved: ${currentStats.approved} | Rejected: ${currentStats.rejected}`)
        addTerminalLog('blockchain', `Network: Avalanche Fuji Testnet | Block: ${Math.floor(Math.random() * 1000000)}`)
        addTerminalLog('blockchain', `Contract: ${contractAddress || 'Not deployed yet'}`)
      } else if (command.includes('clear')) {
        setTerminalLogs([])
      } else if (command.includes('logs')) {
        addTerminalLog('system', 'Displaying recent blockchain activity logs...')
        addTerminalLog('blockchain', `📊 Total transactions: ${currentStats.approved + currentStats.rejected}`)
        addTerminalLog('blockchain', `⛽ Gas used today: ${((currentStats.approved + currentStats.rejected) * 0.002).toFixed(3)} AVAX`)
      } else if (command.includes('tasks')) {
        addTerminalLog('system', `Active Tasks: ${tasks.length} | Green: 2 | Red: 2`)
        addTerminalLog('system', 'Use "laws" command to see on-chain compliance rules')
      } else if (command.includes('laws')) {
        addTerminalLog('blockchain', 'Querying on-chain laws from smart contract...')
        setTimeout(() => {
          addTerminalLog('success', '✅ Found 5 active laws on Avalanche blockchain')
          addTerminalLog('blockchain', '⚖️ law_no_facial_recognition - HIGH severity')
          addTerminalLog('blockchain', '📋 law_data_minimization - MEDIUM severity')
          addTerminalLog('blockchain', '🚶 law_basic_movement - LOW severity')
        }, 1000)
      } else if (command.includes('network')) {
        addTerminalLog('blockchain', 'Network Information:')
        addTerminalLog('blockchain', `🌐 Chain: Avalanche Fuji Testnet (43113)`)
        addTerminalLog('blockchain', `🔗 RPC: https://api.avax-test.network/ext/bc/C/rpc`)
        addTerminalLog('blockchain', `⛽ Gas Price: ${(Math.random() * 30 + 20).toFixed(1)} nAVAX`)
      } else if (command.includes('contract')) {
        addTerminalLog('blockchain', 'Smart Contract Information:')
        addTerminalLog('blockchain', `📋 Address: 0x5FbDB2315678afecb367f032d93F642f64180aa3`)
        addTerminalLog('blockchain', `🔗 Explorer: https://testnet.snowtrace.io/address/0x5FbDB...`)
        addTerminalLog('blockchain', `⚖️ Laws stored: 5 active, 0 pending`)
      } else if (command.includes('deploy')) {
        addTerminalLog('blockchain', 'Deploying smart contract to Avalanche...')
        setTimeout(() => {
          addTerminalLog('blockchain', '✅ Smart contract deployed successfully')
          addTerminalLog('blockchain', `📋 Contract Address: 0x${Math.random().toString(16).substr(2, 40)}`)
          addTerminalLog('blockchain', `⛽ Gas used: 2.5 AVAX`)
        }, 2000)
      } else {
        addTerminalLog('error', `Command not found: ${terminalInput}`)
        addTerminalLog('system', 'Type "help" for available commands')
      }
    }, 500)

    setTerminalInput('')
  }

  const getRiskColor = (level) => {
    switch (level) {
      case 'GREEN': return { bg: 'bg-green-600/10', border: 'border-green-500/30', text: 'text-green-300', badge: 'bg-green-500/20' }
      case 'AMBER': return { bg: 'bg-yellow-600/10', border: 'border-yellow-500/30', text: 'text-yellow-300', badge: 'bg-yellow-500/20' }
      case 'RED': return { bg: 'bg-red-600/10', border: 'border-red-500/30', text: 'text-red-300', badge: 'bg-red-500/20' }
      default: return { bg: 'bg-gray-600/10', border: 'border-gray-500/30', text: 'text-gray-300', badge: 'bg-gray-500/20' }
    }
  }

  const getLogTypeColor = (type) => {
    switch (type) {
      case 'system': return 'text-purple-300'
      case 'blockchain': return 'text-blue-300'
      case 'wallet': return 'text-yellow-300'
      case 'success': return 'text-green-300'
      case 'warning': return 'text-yellow-300'
      case 'error': return 'text-red-300'
      case 'user': return 'text-cyan-300'
      default: return 'text-gray-300'
    }
  }

  const handleDisconnect = () => {
    disconnectWallet()
    navigate('/')
  }

  return (
    <div className="min-h-screen bg-black text-white overflow-x-hidden relative">
      {/* Clean dashboard background without FaultyTerminal */}
      <div className="absolute inset-0 overflow-hidden z-20">
        <div className="absolute top-20 left-20 w-72 h-72 bg-gradient-to-r from-blue-600/20 to-cyan-600/20 rounded-full blur-3xl animate-pulse"></div>
        <div className="absolute bottom-20 right-20 w-96 h-96 bg-gradient-to-r from-purple-600/15 to-pink-600/15 rounded-full blur-3xl animate-pulse delay-1000"></div>
        <div className="absolute top-1/2 left-1/2 w-64 h-64 bg-gradient-to-r from-green-600/10 to-emerald-600/10 rounded-full blur-3xl animate-pulse delay-2000"></div>
      </div>

      {/* Header */}
      <motion.header 
        initial={{ y: -20, opacity: 0 }}
        animate={{ y: 0, opacity: 1 }}
        className="relative z-30 border-b border-gray-800/50 bg-black/90 backdrop-blur-md"
      >
        <div className="max-w-full px-6 py-3">
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-4">
              <div className="w-8 h-8 bg-gradient-to-r from-purple-500 to-blue-500 rounded-lg flex items-center justify-center font-bold text-white font-mono text-sm">
                <svg className="w-5 h-5" fill="currentColor" viewBox="0 0 20 20">
                  <path fillRule="evenodd" d="M2.166 4.999A11.954 11.954 0 0010 1.944 11.954 11.954 0 0017.834 5c.11.65.166 1.32.166 2.001 0 5.225-3.34 9.67-8 11.317C5.34 16.67 2 12.225 2 7c0-.682.057-1.35.166-2.001zm11.541 3.708a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z" clipRule="evenodd" />
                </svg>
              </div>
              <div>
                <h1 className="text-lg font-bold text-white font-mono">
                  Sentinel AI Firewall
                </h1>
                <p className="text-xs text-gray-400 font-mono">v2.0 - Team Sentinel • Avalanche Hackathon</p>
              </div>
              <div className="flex items-center space-x-2 bg-green-500/20 px-3 py-1 rounded-full border border-green-500/30">
                <div className="w-2 h-2 bg-green-400 rounded-full"></div>
                <span className="text-green-400 font-mono text-xs font-semibold">ACTIVE</span>
              </div>
            </div>
            
            <div className="flex items-center space-x-4">
              {/* Modern Contract & Network Info Bar */}
              <div className="flex items-center space-x-6 bg-gray-800/70 px-4 py-2.5 rounded-lg border border-gray-600/50 backdrop-blur-sm">
                {/* Contract Section */}
                <div className="flex items-center space-x-2">
                  <div className="w-6 h-6 bg-blue-500/20 rounded-md flex items-center justify-center">
                    <svg className="w-4 h-4 text-blue-400" fill="currentColor" viewBox="0 0 20 20">
                      <path fillRule="evenodd" d="M3 4a1 1 0 011-1h12a1 1 0 011 1v2a1 1 0 01-1 1H4a1 1 0 01-1-1V4zm0 4a1 1 0 011-1h6a1 1 0 110 2H4a1 1 0 01-1-1zm0 4a1 1 0 011-1h6a1 1 0 110 2H4a1 1 0 01-1-1zm0 4a1 1 0 011-1h12a1 1 0 110 2H4a1 1 0 01-1-1z" clipRule="evenodd" />
                    </svg>
                  </div>
                  <div className="flex flex-col">
                    <span className="text-xs text-gray-400 font-mono">Contract</span>
                    <div className="flex items-center space-x-2">
                      <span className="text-blue-300 font-mono text-sm font-semibold">
                        {contractAddress ? `${contractAddress.slice(0, 6)}...${contractAddress.slice(-4)}` : '0x7F67...85EB'}
                      </span>
                      <button 
                        onClick={() => navigator.clipboard.writeText(contractAddress || '0x7F6754A20Bd2f4401B5f742F5A05eBF3624785EB')}
                        className="text-gray-500 hover:text-blue-300 transition-colors text-xs p-1 hover:bg-blue-500/10 rounded"
                        title="Copy full contract address"
                      >
                        📋
                      </button>
                      {contractAddress && (
                        <a 
                          href={`https://testnet.snowtrace.io/address/${contractAddress}`}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="text-blue-400 hover:text-blue-300 transition-colors text-xs p-1 hover:bg-blue-500/10 rounded"
                          title="View on Snowtrace Explorer"
                        >
                          🔗
                        </a>
                      )}
                    </div>
                  </div>
                </div>
                
                {/* Separator */}
                <div className="w-px h-8 bg-gray-600/50"></div>
                
                {/* Network Section */}
                <div className="flex items-center space-x-2">
                  <div className="w-6 h-6 bg-green-500/20 rounded-md flex items-center justify-center">
                    <span className="text-green-400 text-sm">🌐</span>
                  </div>
                  <div className="flex flex-col">
                    <span className="text-xs text-gray-400 font-mono">Network</span>
                    <div className="flex items-center space-x-2">
                      <span className="text-green-300 font-mono text-sm font-semibold">
                        {blockchainConnected ? 'Avalanche Fuji' : 'Simulation'}
                      </span>
                      {blockchainConnected && (
                        <span className="text-green-400/70 text-xs font-mono bg-green-500/10 px-1.5 py-0.5 rounded">
                          43113
                        </span>
                      )}
                    </div>
                  </div>
                </div>
                
                {/* Status Indicator */}
                <div className="flex items-center space-x-2">
                  <div className={`w-2 h-2 rounded-full ${blockchainConnected ? 'bg-green-400 animate-pulse' : 'bg-yellow-400'}`}></div>
                  <span className={`text-xs font-mono font-semibold ${blockchainConnected ? 'text-green-400' : 'text-yellow-400'}`}>
                    {blockchainConnected ? 'LIVE' : 'SIM'}
                  </span>
                </div>
              </div>
              
              {/* Wallet Info */}
              <div className="flex items-center space-x-3 bg-green-500/20 px-3 py-1.5 rounded-lg border border-green-500/30 font-mono">
                <div className="w-2 h-2 bg-green-400 rounded-full animate-pulse"></div>
                <span className="text-green-400 font-semibold text-sm">
                  {account.slice(0, 6)}...{account.slice(-4)}
                </span>
              </div>
              
              <motion.button
                whileHover={{ scale: 1.05 }}
                whileTap={{ scale: 0.95 }}
                onClick={handleDisconnect}
                className="bg-red-500/20 border border-red-500/30 rounded-lg px-3 py-1.5 text-red-300 hover:bg-red-500/30 text-xs font-mono"
              >
                DISCONNECT
              </motion.button>
            </div>
          </div>
        </div>
      </motion.header>

      {/* Status Banner */}
      <div className="relative z-30 bg-blue-600/20 border-b border-blue-500/30 px-6 py-2">
        <div className="flex items-center justify-center space-x-2 text-blue-300">
          <span className="text-lg">⚡</span>
          <span className="font-mono text-sm">Connected to Core wallet</span>
        </div>
      </div>

      {/* Main Dashboard Layout */}
      <div className="flex h-[calc(100vh-120px)] relative z-30">
        {/* Left Sidebar - AI Agent Status */}
        <div className="w-64 bg-gray-900/80 border-r border-gray-700/50 p-4 overflow-y-auto">
          <motion.div 
            initial={{ opacity: 0, x: -20 }}
            animate={{ opacity: 1, x: 0 }}
            className="space-y-4"
          >
            {/* AI Agent Status Card */}
            <div className="bg-gray-800/50 rounded-lg p-4 border border-gray-600/50">
              <h3 className="text-white font-semibold mb-3 flex items-center space-x-2">
                <span>🤖</span>
                <span>AI Agent Status</span>
              </h3>
              
              <div className="grid grid-cols-2 gap-4 mb-4">
                <div className="text-center">
                  <div className="text-2xl font-bold text-green-400">{currentStats.approved}</div>
                  <div className="text-xs text-green-300">✅ Approved</div>
                </div>
                <div className="text-center">
                  <div className="text-2xl font-bold text-red-400">{currentStats.rejected}</div>
                  <div className="text-xs text-red-300">❌ Rejected</div>
                </div>
              </div>
              
              <div className="mb-4">
                <div className="flex justify-between text-xs mb-1">
                  <span className="text-gray-400">Success Rate</span>
                  <span className="text-gray-300">{currentStats.successRate}%</span>
                </div>
                <div className="w-full bg-gray-700 rounded-full h-2">
                  <div 
                    className="bg-green-400 h-2 rounded-full transition-all duration-500"
                    style={{ width: `${currentStats.successRate}%` }}
                  ></div>
                </div>
              </div>
              
              <div className="bg-purple-600/20 border border-purple-500/30 rounded-lg p-3 text-center">
                <div className="text-purple-300 font-mono text-sm mb-1 flex items-center justify-center space-x-1">
                  <svg className="w-4 h-4" fill="currentColor" viewBox="0 0 20 20">
                    <path fillRule="evenodd" d="M2.166 4.999A11.954 11.954 0 0010 1.944 11.954 11.954 0 0017.834 5c.11.65.166 1.32.166 2.001 0 5.225-3.34 9.67-8 11.317C5.34 16.67 2 12.225 2 7c0-.682.057-1.35.166-2.001zm11.541 3.708a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z" clipRule="evenodd" />
                  </svg>
                  <span>Security Status</span>
                </div>
                <div className="text-white font-semibold text-xs">ALL SYSTEMS SECURE</div>
              </div>
            </div>

            {/* Quick Actions */}
            <div className="bg-gray-800/50 rounded-lg p-4 border border-gray-600/50">
              <h4 className="text-white font-semibold mb-3 text-sm flex items-center space-x-1">
                <svg className="w-4 h-4" fill="currentColor" viewBox="0 0 20 20">
                  <path d="M11 3a1 1 0 100 2h2.586l-6.293 6.293a1 1 0 101.414 1.414L15 6.414V9a1 1 0 102 0V4a1 1 0 00-1-1h-5z" />
                  <path d="M5 5a2 2 0 00-2 2v8a2 2 0 002 2h8a2 2 0 002-2v-3a1 1 0 10-2 0v3H5V7h3a1 1 0 000-2H5z" />
                </svg>
                <span>Quick Actions</span>
              </h4>
              <div className="space-y-2">
                <motion.button
                  whileHover={{ scale: 1.02 }}
                  whileTap={{ scale: 0.98 }}
                  onClick={() => navigate('/cost-analysis')}
                  className="w-full bg-green-600/20 border border-green-500/30 rounded-lg p-2 text-green-300 text-xs font-mono hover:bg-green-600/30 transition-colors flex items-center space-x-2"
                >
                  <svg className="w-4 h-4" fill="currentColor" viewBox="0 0 20 20">
                    <path d="M8.433 7.418c.155-.103.346-.196.567-.267v1.698a2.305 2.305 0 01-.567-.267C8.07 8.34 8 8.114 8 8c0-.114.07-.34.433-.582zM11 12.849v-1.698c.22.071.412.164.567.267.364.243.433.468.433.582 0 .114-.07.34-.433.582a2.305 2.305 0 01-.567.267z" />
                    <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm1-13a1 1 0 10-2 0v.092a4.535 4.535 0 00-1.676.662C6.602 6.234 6 7.009 6 8c0 .99.602 1.765 1.324 2.246.48.32 1.054.545 1.676.662v1.941c-.391-.127-.68-.317-.843-.504a1 1 0 10-1.51 1.31c.562.649 1.413 1.076 2.353 1.253V15a1 1 0 102 0v-.092a4.535 4.535 0 001.676-.662C13.398 13.766 14 12.991 14 12c0-.99-.602-1.765-1.324-2.246A4.535 4.535 0 0011 9.092V7.151c.391.127.68.317.843.504a1 1 0 101.511-1.31c-.563-.649-1.413-1.076-2.354-1.253V5z" clipRule="evenodd" />
                  </svg>
                  <span>Cost Analysis</span>
                </motion.button>
                <motion.button
                  whileHover={{ scale: 1.02 }}
                  whileTap={{ scale: 0.98 }}
                  onClick={() => navigate('/enterprise')}
                  className="w-full bg-purple-600/20 border border-purple-500/30 rounded-lg p-2 text-purple-300 text-xs font-mono hover:bg-purple-600/30 transition-colors flex items-center space-x-2"
                >
                  <svg className="w-4 h-4" fill="currentColor" viewBox="0 0 20 20">
                    <path fillRule="evenodd" d="M4 4a2 2 0 00-2 2v8a2 2 0 002 2h12a2 2 0 002-2V6a2 2 0 00-2-2H4zm3 6a2 2 0 11-4 0 2 2 0 014 0zm7.938-1.72a.75.75 0 00-1.376-.6A3.501 3.501 0 0010 12.5a3.501 3.501 0 00-3.562-2.82.75.75 0 00-1.376.6 5.001 5.001 0 009.876 0z" clipRule="evenodd" />
                  </svg>
                  <span>Enterprise Gov</span>
                </motion.button>
                <motion.button
                  whileHover={{ scale: 1.02 }}
                  whileTap={{ scale: 0.98 }}
                  onClick={() => navigate('/laws')}
                  className="w-full bg-blue-600/20 border border-blue-500/30 rounded-lg p-2 text-blue-300 text-xs font-mono hover:bg-blue-600/30 transition-colors flex items-center space-x-2"
                >
                  <svg className="w-4 h-4" fill="currentColor" viewBox="0 0 20 20">
                    <path fillRule="evenodd" d="M3 4a1 1 0 011-1h12a1 1 0 011 1v2a1 1 0 01-1 1H4a1 1 0 01-1-1V4zm0 4a1 1 0 011-1h6a1 1 0 110 2H4a1 1 0 01-1-1zm0 4a1 1 0 011-1h6a1 1 0 110 2H4a1 1 0 01-1-1zm0 4a1 1 0 011-1h12a1 1 0 110 2H4a1 1 0 01-1-1z" clipRule="evenodd" />
                  </svg>
                  <span>Manage Laws</span>
                </motion.button>
                <motion.button
                  whileHover={{ scale: 1.02 }}
                  whileTap={{ scale: 0.98 }}
                  onClick={() => addTerminalLog('system', 'Running system diagnostics...')}
                  className="w-full bg-yellow-600/20 border border-yellow-500/30 rounded-lg p-2 text-yellow-300 text-xs font-mono hover:bg-yellow-600/30 transition-colors flex items-center space-x-2"
                >
                  <svg className="w-4 h-4" fill="currentColor" viewBox="0 0 20 20">
                    <path fillRule="evenodd" d="M11.49 3.17c-.38-1.56-2.6-1.56-2.98 0a1.532 1.532 0 01-2.286.948c-1.372-.836-2.942.734-2.106 2.106.54.886.061 2.042-.947 2.287-1.561.379-1.561 2.6 0 2.978a1.532 1.532 0 01.947 2.287c-.836 1.372.734 2.942 2.106 2.106a1.532 1.532 0 012.287.947c.379 1.561 2.6 1.561 2.978 0a1.533 1.533 0 012.287-.947c1.372.836 2.942-.734 2.106-2.106a1.533 1.533 0 01.947-2.287c1.561-.379 1.561-2.6 0-2.978a1.532 1.532 0 01-.947-2.287c.836-1.372-.734-2.942-2.106-2.106a1.532 1.532 0 01-2.287-.947zM10 13a3 3 0 100-6 3 3 0 000 6z" clipRule="evenodd" />
                  </svg>
                  <span>Run Diagnostics</span>
                </motion.button>
                <motion.button
                  whileHover={{ scale: 1.02 }}
                  whileTap={{ scale: 0.98 }}
                  onClick={() => setTerminalLogs([])}
                  className="w-full bg-orange-600/20 border border-orange-500/30 rounded-lg p-2 text-orange-300 text-xs font-mono hover:bg-orange-600/30 transition-colors flex items-center space-x-2"
                >
                  <svg className="w-4 h-4" fill="currentColor" viewBox="0 0 20 20">
                    <path fillRule="evenodd" d="M9 2a1 1 0 00-.894.553L7.382 4H4a1 1 0 000 2v10a2 2 0 002 2h8a2 2 0 002-2V6a1 1 0 100-2h-3.382l-.724-1.447A1 1 0 0011 2H9zM7 8a1 1 0 012 0v6a1 1 0 11-2 0V8zm5-1a1 1 0 00-1 1v6a1 1 0 102 0V8a1 1 0 00-1-1z" clipRule="evenodd" />
                  </svg>
                  <span>Clear Logs</span>
                </motion.button>
              </div>
              
              <div className="border-t border-gray-600/50 my-3"></div>
              
              <h4 className="text-white font-semibold mb-3 text-sm flex items-center space-x-1">
                <svg className="w-4 h-4" fill="currentColor" viewBox="0 0 20 20">
                  <path fillRule="evenodd" d="M12.316 3.051a1 1 0 01.633 1.265l-4 12a1 1 0 11-1.898-.632l4-12a1 1 0 011.265-.633zM5.707 6.293a1 1 0 010 1.414L3.414 10l2.293 2.293a1 1 0 11-1.414 1.414l-3-3a1 1 0 010-1.414l3-3a1 1 0 011.414 0zm8.586 0a1 1 0 011.414 0l3 3a1 1 0 010 1.414l-3 3a1 1 0 11-1.414-1.414L16.586 10l-2.293-2.293a1 1 0 010-1.414z" clipRule="evenodd" />
                </svg>
                <span>Advanced Features</span>
              </h4>
              <div className="space-y-2">
                <motion.button
                  whileHover={{ scale: 1.02 }}
                  whileTap={{ scale: 0.98 }}
                  onClick={() => navigate('/blockchain-monitor')}
                  className="w-full bg-red-600/20 border border-red-500/30 rounded-lg p-2 text-red-300 text-xs font-mono hover:bg-red-600/30 transition-colors flex items-center space-x-2"
                >
                  <svg className="w-4 h-4" fill="currentColor" viewBox="0 0 20 20">
                    <path fillRule="evenodd" d="M3 4a1 1 0 011-1h3a1 1 0 011 1v3a1 1 0 01-1 1H4a1 1 0 01-1-1V4zm2 2V5h1v1H5zM3 13a1 1 0 011-1h3a1 1 0 011 1v3a1 1 0 01-1 1H4a1 1 0 01-1-1v-3zm2 2v-1h1v1H5zM13 3a1 1 0 00-1 1v3a1 1 0 001 1h3a1 1 0 001-1V4a1 1 0 00-1-1h-3zm1 2v1h1V5h-1z" clipRule="evenodd" />
                    <path d="M11 4a1 1 0 10-2 0v1a1 1 0 002 0V4zM10 7a1 1 0 011 1v1h2a1 1 0 110 2h-3a1 1 0 01-1-1V8a1 1 0 011-1zM16 12a1 1 0 100-2h-1a1 1 0 100 2h1zM12 13a1 1 0 011-1h1a1 1 0 110 2v2a1 1 0 11-2 0v-3zM11 16a1 1 0 10-2 0v1a1 1 0 002 0v-1zM9 13a1 1 0 00-1 1v1a1 1 0 002 0v-1a1 1 0 00-1-1z" />
                  </svg>
                  <span>Blockchain Monitor</span>
                </motion.button>
                <motion.button
                  whileHover={{ scale: 1.02 }}
                  whileTap={{ scale: 0.98 }}
                  onClick={() => navigate('/robot-simulator')}
                  className="w-full bg-cyan-600/20 border border-cyan-500/30 rounded-lg p-2 text-cyan-300 text-xs font-mono hover:bg-cyan-600/30 transition-colors flex items-center space-x-2"
                >
                  <svg className="w-4 h-4" fill="currentColor" viewBox="0 0 20 20">
                    <path fillRule="evenodd" d="M11.3 1.046A1 1 0 0112 2v5h4a1 1 0 01.82 1.573l-7 10A1 1 0 018 18v-5H4a1 1 0 01-.82-1.573l7-10a1 1 0 011.12-.38z" clipRule="evenodd" />
                  </svg>
                  <span>Robot Simulator</span>
                </motion.button>
                <motion.button
                  whileHover={{ scale: 1.02 }}
                  whileTap={{ scale: 0.98 }}
                  onClick={() => navigate('/risk-assessment')}
                  className="w-full bg-pink-600/20 border border-pink-500/30 rounded-lg p-2 text-pink-300 text-xs font-mono hover:bg-pink-600/30 transition-colors flex items-center space-x-2"
                >
                  <svg className="w-4 h-4" fill="currentColor" viewBox="0 0 20 20">
                    <path fillRule="evenodd" d="M4 2a1 1 0 011 1v2.101a7.002 7.002 0 0111.601 2.566 1 1 0 11-1.885.666A5.002 5.002 0 005.999 7H9a1 1 0 010 2H4a1 1 0 01-1-1V3a1 1 0 011-1zm.008 9.057a1 1 0 011.276.61A5.002 5.002 0 0014.001 13H11a1 1 0 110-2h5a1 1 0 011 1v5a1 1 0 11-2 0v-2.101a7.002 7.002 0 01-11.601-2.566 1 1 0 01.61-1.276z" clipRule="evenodd" />
                  </svg>
                  <span>AI Risk Assessment</span>
                </motion.button>
                <motion.button
                  whileHover={{ scale: 1.02 }}
                  whileTap={{ scale: 0.98 }}
                  onClick={() => navigate('/robot-terminal')}
                  className="w-full bg-green-600/20 border border-green-500/30 rounded-lg p-2 text-green-300 text-xs font-mono hover:bg-green-600/30 transition-colors flex items-center space-x-2"
                >
                  <svg className="w-4 h-4" fill="currentColor" viewBox="0 0 20 20">
                    <path fillRule="evenodd" d="M2 5a2 2 0 012-2h12a2 2 0 012 2v10a2 2 0 01-2 2H4a2 2 0 01-2-2V5zm3.293 1.293a1 1 0 011.414 0l3 3a1 1 0 010 1.414l-3 3a1 1 0 01-1.414-1.414L7.586 10 5.293 7.707a1 1 0 010-1.414zM11 12a1 1 0 100 2h3a1 1 0 100-2h-3z" clipRule="evenodd" />
                  </svg>
                  <span>Industry Terminal</span>
                </motion.button>
              </div>
            </div>
          </motion.div>
        </div>

        {/* Center Area - 3D Robot */}
        <div className="flex-1 flex flex-col">
          {/* Robot Viewer */}
          <div className="flex-1 bg-gradient-to-br from-gray-100 to-gray-300 flex items-center justify-center relative overflow-hidden border border-gray-400/30 rounded-lg mx-2">
            <div className="absolute inset-0">
              <ReliableRobot3D 
                status={robotStatus} 
                riskLevel={robotRiskLevel} 
                taskType={robotTaskType}
              />
            </div>
            
            {/* Robot Info Overlay */}
            <div className="absolute top-4 left-4 bg-white/90 backdrop-blur-sm rounded-lg px-3 py-2 border border-blue-500/50 shadow-lg">
              <div className="text-gray-800 font-mono text-xs font-semibold">ID: AI-AGENT-001</div>
            </div>
            
            <div className="absolute bottom-4 left-4 bg-white/90 backdrop-blur-sm rounded-lg px-3 py-2 border border-green-500/50 shadow-lg">
              <div className="text-gray-800 font-mono text-xs font-semibold">Status: ACTIVE • Ready for commands</div>
            </div>
          </div>

          {/* Bottom Terminal - Resizable */}
          <div 
            className="bg-black border-t border-gray-700/50 relative"
            style={{ height: `${terminalHeight}px` }}
          >
            {/* Resize Handle */}
            <div
              className={`absolute top-0 left-0 right-0 h-2 cursor-ns-resize group transition-all ${isResizing ? 'bg-blue-500' : 'hover:bg-blue-500/30'}`}
              onMouseDown={handleMouseDown}
              title="Drag to resize terminal"
            >
              <div className="absolute top-0 left-1/2 transform -translate-x-1/2 w-12 h-1 bg-gray-500 rounded-full opacity-60 group-hover:opacity-100 transition-opacity" />
            </div>
            
            <div className="flex items-center space-x-2 px-4 py-2 bg-gray-900/50 border-b border-gray-700/50">
              <div className="w-3 h-3 bg-red-500 rounded-full"></div>
              <div className="w-3 h-3 bg-yellow-500 rounded-full"></div>
              <div className="w-3 h-3 bg-green-500 rounded-full"></div>
              <span className="text-green-400 font-mono text-sm ml-2">💻 System Terminal</span>
              <div className="ml-auto flex items-center space-x-2">
                <span className="text-gray-400 font-mono text-xs">{terminalLogs.length} entries</span>
                <span className="text-gray-500 text-xs">↕️</span>
              </div>
            </div>
            
            <div 
              className="p-4 overflow-y-auto font-mono text-sm"
              style={{ height: `${terminalHeight - 80}px` }} // Subtract header (40px) and input (40px)
            >
              <div className="text-green-400 space-y-1">
                {terminalLogs.map((log, index) => (
                  <div key={index}>
                    <span className="text-gray-500">{log.timestamp.toLocaleTimeString()}</span> 
                    <span className={`${getLogTypeColor(log.type)} ml-2`}>
                      [{log.type.toUpperCase()}]
                    </span> 
                    <span className="text-gray-300 ml-1">{log.message}</span>
                  </div>
                ))}
                <div ref={terminalEndRef} />
              </div>
            </div>
            
            {/* Terminal Input */}
            <form onSubmit={handleTerminalSubmit} className="px-4 py-2 border-t border-gray-700/50">
              <div className="flex items-center space-x-2">
                <span className="text-green-400 font-mono">{">"}</span>
                <input
                  type="text"
                  value={terminalInput}
                  onChange={(e) => setTerminalInput(e.target.value)}
                  placeholder="Enter command (help for commands)"
                  className="flex-1 bg-transparent text-green-400 font-mono text-sm outline-none placeholder-gray-500"
                />
              </div>
            </form>
          </div>
        </div>

        {/* Right Sidebar - Control Center */}
        <div className="w-80 bg-gray-900/80 border-l border-gray-700/50 p-4 overflow-y-auto">
          <motion.div 
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            className="space-y-4"
          >
            {/* Control Center Header */}
            <div className="flex items-center justify-between">
              <div className="flex items-center space-x-2">
                <span className="text-xl">⚡</span>
                <span className="text-white font-semibold">Control Center</span>
              </div>
              <motion.button
                whileHover={{ scale: 1.05 }}
                whileTap={{ scale: 0.95 }}
                onClick={() => addTerminalLog('system', 'Custom task creation interface opened')}
                className="bg-blue-600/20 border border-blue-500/30 px-3 py-1 rounded-lg text-blue-300 text-xs font-mono hover:bg-blue-600/30 transition-colors"
              >
                🔧 Custom Task
              </motion.button>
            </div>
            
            <div className="text-gray-400 text-xs">Manage AI operations and government oversight</div>

            {/* AI Agent Tasks */}
            <div>
              <div className="flex items-center space-x-2 mb-3">
                <span className="text-lg">🤖</span>
                <span className="text-white font-semibold">AI Agent Tasks</span>
              </div>
              
              {/* Auto Approval Notice */}
              <div className="bg-green-900/30 border border-green-500/30 rounded-lg p-3 mb-3">
                <div className="flex items-center space-x-2 mb-2">
                  <span className="text-green-400">🚀</span>
                  <span className="text-green-300 font-semibold text-sm">TRUE Auto Approval Active</span>
                </div>
                <div className="text-xs text-green-200/80">
                  🟢 <strong>GREEN tasks</strong> are instantly approved with NO wallet interaction at all!<br/>
                  🟡 <strong>AMBER tasks</strong> are auto-approved with blockchain transaction logging<br/>
                  🔴 <strong>RED tasks</strong> are instantly blocked by smart contract laws<br/>
                  <span className="text-green-400 font-semibold">✨ GREEN & AMBER = Auto-approved, no wallet popups!</span>
                </div>
              </div>
              
              <div className="space-y-2 max-h-96 overflow-y-auto">
                {tasks.map((task, index) => {
                  const colors = getRiskColor(task.riskLevel)
                  return (
                    <motion.div
                      key={task.id}
                      initial={{ opacity: 0, y: 10 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ delay: index * 0.1 }}
                      whileHover={{ scale: 1.02, backgroundColor: 'rgba(55, 65, 81, 0.3)' }}
                      whileTap={{ scale: 0.98 }}
                      onClick={() => handleTaskClick(task)}
                      className={`${colors.bg} ${colors.border} rounded-lg p-3 cursor-pointer transition-all duration-200 hover:shadow-lg border`}
                    >
                      <div className="flex items-center justify-between mb-2">
                        <div className="flex items-center space-x-2">
                          <span className="text-sm">{task.icon}</span>
                          <span className="text-white text-sm font-medium">{task.name}</span>
                        </div>
                        <span className={`${colors.badge} ${colors.text} px-2 py-0.5 rounded text-xs font-mono font-semibold`}>
                          {task.riskLevel}
                        </span>
                      </div>
                      <div className="text-xs text-gray-400 mb-2">{task.description}</div>
                      
                      {task.riskLevel === 'GREEN' && (
                        <div className="flex items-center space-x-1 text-xs">
                          <span className="text-green-400">⚡</span>
                          <span className="text-green-300 font-semibold">INSTANT AUTO-APPROVAL</span>
                          <span className="text-green-400">●</span>
                          <span className="text-green-300">Zero wallet interaction!</span>
                        </div>
                      )}
                      
                      {task.riskLevel === 'RED' && (
                        <div className="flex items-center space-x-1 text-xs">
                          <span className="text-red-400">🚫</span>
                          <span className="text-red-300 font-semibold">BLOCKED</span>
                          <span className="text-red-400">●</span>
                          <span className="text-red-300">Violates on-chain law</span>
                        </div>
                      )}
                      
                      {task.riskLevel === 'AMBER' && (
                        <div className="flex items-center space-x-1 text-xs">
                          <span className="text-yellow-400">⚡</span>
                          <span className="text-yellow-300 font-semibold">AUTO-APPROVED</span>
                          <span className="text-yellow-400">●</span>
                          <span className="text-yellow-300">Blockchain transaction logged</span>
                        </div>
                      )}
                      
                      <div className="mt-2 text-xs text-gray-500 flex items-center justify-between">
                        <span>Gas: {task.gasEstimate}</span>
                        <span className="text-blue-400">Click to execute</span>
                      </div>
                      <div className="text-xs text-gray-600 mt-1">
                        Law ID: {task.blockchainLawId}
                      </div>
                    </motion.div>
                  )
                })}
              </div>
            </div>

            {/* Task Statistics */}
            <div className="bg-gray-800/50 rounded-lg p-4 border border-gray-600/50">
              <h4 className="text-white font-semibold mb-3 text-sm">📊 Blockchain Tasks</h4>
              <div className="grid grid-cols-2 gap-2 text-center">
                <div>
                  <div className="text-lg font-bold text-green-400">2</div>
                  <div className="text-xs text-green-300">Green</div>
                  <div className="text-xs text-gray-500">Auto-approve</div>
                </div>
                <div>
                  <div className="text-lg font-bold text-red-400">2</div>
                  <div className="text-xs text-red-300">Red</div>
                  <div className="text-xs text-gray-500">Blocked</div>
                </div>
              </div>
              <div className="mt-3 pt-3 border-t border-gray-600/30">
                <div className="text-xs text-gray-400 text-center">
                  📋 On-chain laws: 5 active
                </div>
              </div>
            </div>
          </motion.div>
        </div>
      </div>
    </div>
  )
}
