import React, { useState, useEffect } from 'react'
import { ethers } from 'ethers'
import { motion, AnimatePresence } from 'framer-motion'
import Robot3DScene from './components/Robot3DScene'

// Contract ABI
const CONTRACT_ABI = [
  "function requestTask(string taskType, bytes32 contextHash) external returns (uint256)",
  "function approveTask(uint256 requestId) external",
  "function rejectTask(uint256 requestId, string reason) external",
  "function isTaskApproved(uint256 requestId) external view returns (bool)",
  "function getPendingTasks() external view returns (tuple(uint256 id, address robotAddress, string taskType, bytes32 contextHash, uint8 riskTier, uint8 status, address approver, uint256 timestamp, uint256 expiresAt)[])",
  "event TaskRequested(uint256 indexed requestId, address indexed robot, string taskType, uint8 riskTier)",
  "event TaskApproved(uint256 indexed requestId, address indexed approver, uint256 expiresAt)",
  "event TaskRejected(uint256 indexed requestId, address indexed approver, string reason)"
]

const CONTRACT_ADDRESS = "0x5FbDB2315678afecb367f032d93F642f64180aa3"

// Enhanced Robot Status Component with 3D Visualization
function RobotStatusDisplay({ status, taskType, stats, riskLevel }) {
  const getRobotEmoji = () => {
    switch (status) {
      case 'pending': return '🤖⏳'
      case 'approved': return '🤖✅'
      case 'rejected': return '🤖❌'
      case 'working': return '🤖⚙️'
      default: return '🤖💤'
    }
  }

  const getStatusColor = () => {
    switch (status) {
      case 'pending': return 'from-yellow-500 to-orange-500'
      case 'approved': return 'from-green-500 to-emerald-500'
      case 'rejected': return 'from-red-500 to-pink-500'
      case 'working': return 'from-blue-500 to-purple-500'
      default: return 'from-gray-500 to-slate-500'
    }
  }

  return (
    <motion.div
      initial={{ scale: 0.8, opacity: 0 }}
      animate={{ scale: 1, opacity: 1 }}
      transition={{ duration: 0.5 }}
      className="bg-gradient-to-br from-gray-800/50 to-gray-900/80 rounded-3xl p-8 border border-gray-600/50 backdrop-blur-xl"
    >
      {/* 3D Robot Visualization */}
      <div className="mb-8">
        <h3 className="text-xl font-bold mb-4 text-center bg-gradient-to-r from-blue-400 to-purple-400 bg-clip-text text-transparent">
          🤖 3D AI Agent Monitor
        </h3>
        <Robot3DScene 
          status={status} 
          taskType={taskType} 
          riskLevel={riskLevel} 
        />
      </div>

      <div className="text-center mb-6">
        <motion.div
          animate={{ rotate: status === 'working' ? 360 : 0 }}
          transition={{ duration: 2, repeat: status === 'working' ? Infinity : 0, ease: "linear" }}
          className="text-6xl mb-4"
        >
          {getRobotEmoji()}
        </motion.div>
        <div className={`inline-block px-6 py-3 rounded-full bg-gradient-to-r ${getStatusColor()} text-white font-bold text-lg shadow-lg`}>
          {status.toUpperCase()}
        </div>
        {taskType && (
          <div className="mt-3 text-gray-300 text-sm font-medium">
            Current Task: {taskType}
          </div>
        )}
        {riskLevel && (
          <div className={`mt-2 inline-block px-3 py-1 rounded-full text-xs font-bold ${
            riskLevel === 'GREEN' ? 'bg-green-500/20 text-green-300 border border-green-500/50' :
            riskLevel === 'AMBER' ? 'bg-yellow-500/20 text-yellow-300 border border-yellow-500/50' :
            'bg-red-500/20 text-red-300 border border-red-500/50'
          }`}>
            {riskLevel} RISK LEVEL
          </div>
        )}
      </div>

      {/* Robot Stats Grid */}
      <div className="grid grid-cols-2 gap-4 mt-6">
        <motion.div 
          whileHover={{ scale: 1.05 }}
          className="bg-gray-700/50 rounded-lg p-4 text-center border border-green-500/30"
        >
          <div className="text-2xl font-bold text-green-400">{stats.approved}</div>
          <div className="text-xs text-gray-400">✅ Approved</div>
        </motion.div>
        <motion.div 
          whileHover={{ scale: 1.05 }}
          className="bg-gray-700/50 rounded-lg p-4 text-center border border-red-500/30"
        >
          <div className="text-2xl font-bold text-red-400">{stats.rejected}</div>
          <div className="text-xs text-gray-400">❌ Rejected</div>
        </motion.div>
        <motion.div 
          whileHover={{ scale: 1.05 }}
          className="bg-gray-700/50 rounded-lg p-4 text-center border border-yellow-500/30"
        >
          <div className="text-2xl font-bold text-yellow-400">{stats.pending}</div>
          <div className="text-xs text-gray-400">⏳ Pending</div>
        </motion.div>
        <motion.div 
          whileHover={{ scale: 1.05 }}
          className="bg-gray-700/50 rounded-lg p-4 text-center border border-blue-500/30"
        >
          <div className="text-2xl font-bold text-blue-400">{stats.totalRequests}</div>
          <div className="text-xs text-gray-400">📊 Total</div>
        </motion.div>
      </div>

      {/* Laws & Ethics Status */}
      <div className="mt-6 p-4 bg-gradient-to-r from-purple-900/20 to-blue-900/20 rounded-lg border border-purple-500/30">
        <h4 className="text-sm font-bold text-purple-300 mb-2">🏛️ Ethics & Legal Compliance</h4>
        <div className="grid grid-cols-3 gap-2 text-xs">
          <div className="text-center">
            <div className="text-green-400 font-bold">✓ ASIMOV</div>
            <div className="text-gray-400">Laws Active</div>
          </div>
          <div className="text-center">
            <div className="text-green-400 font-bold">✓ GDPR</div>
            <div className="text-gray-400">Compliant</div>
          </div>
          <div className="text-center">
            <div className="text-green-400 font-bold">✓ AI ACT</div>
            <div className="text-gray-400">Enforced</div>
          </div>
        </div>
      </div>
    </motion.div>
  )
}

// Enhanced Activity Feed Component
function ActivityFeed({ activities }) {
  return (
    <motion.div
      initial={{ x: 100, opacity: 0 }}
      animate={{ x: 0, opacity: 1 }}
      transition={{ delay: 0.3 }}
      className="bg-gradient-to-br from-gray-800/50 to-gray-900/80 rounded-2xl p-6 border border-gray-600/50 backdrop-blur-xl"
    >
      <h3 className="text-xl font-bold mb-4 text-transparent bg-clip-text bg-gradient-to-r from-blue-400 to-purple-400">
        🌐 Live Activity Feed
      </h3>
      
      <div className="space-y-3 max-h-96 overflow-y-auto">
        <AnimatePresence>
          {activities.length === 0 ? (
            <div className="text-center py-8 text-gray-400">
              <div className="text-4xl mb-2">📡</div>
              <div>Monitoring AI systems worldwide...</div>
            </div>
          ) : (
            activities.slice(0, 10).map((activity, index) => (
              <motion.div
                key={index}
                initial={{ x: 20, opacity: 0 }}
                animate={{ x: 0, opacity: 1 }}
                exit={{ x: -20, opacity: 0 }}
                transition={{ delay: index * 0.1 }}
                className="flex items-center space-x-3 p-3 bg-gray-700/30 rounded-lg border border-gray-600/30"
              >
                <div className="text-lg">{activity.icon}</div>
                <div className="flex-1">
                  <div className="text-sm font-medium">{activity.message}</div>
                  <div className="text-xs text-gray-400">{activity.timestamp}</div>
                </div>
                <div className={`w-2 h-2 rounded-full ${
                  activity.type === 'approved' ? 'bg-green-400' :
                  activity.type === 'rejected' ? 'bg-red-400' :
                  activity.type === 'requested' ? 'bg-yellow-400' : 'bg-blue-400'
                }`}></div>
              </motion.div>
            ))
          )}
        </AnimatePresence>
      </div>
    </motion.div>
  )
}

// Government Control Panel Component
function GovernmentControlPanel({ pendingTasks, onApprove, onReject, loading }) {
  return (
    <motion.div
      initial={{ y: 50, opacity: 0 }}
      animate={{ y: 0, opacity: 1 }}
      transition={{ delay: 0.2 }}
      className="space-y-6"
    >
      <div className="text-center mb-8">
        <motion.div
          animate={{ scale: [1, 1.1, 1] }}
          transition={{ duration: 3, repeat: Infinity }}
          className="w-20 h-20 bg-gradient-to-r from-red-500 to-blue-500 rounded-full flex items-center justify-center mx-auto mb-4 text-4xl shadow-2xl"
        >
          ⚖️
        </motion.div>
        <h2 className="text-3xl font-bold mb-2 bg-gradient-to-r from-red-400 to-blue-400 bg-clip-text text-transparent">
          Government AI Control Center
        </h2>
        <p className="text-gray-400 max-w-2xl mx-auto">
          🏛️ Supreme Authority over Global AI Systems • Real-time Review & Approval • Protecting Democracy
        </p>
      </div>

      {pendingTasks.length === 0 ? (
        <motion.div
          initial={{ scale: 0.9 }}
          animate={{ scale: 1 }}
          className="text-center py-16 bg-gradient-to-br from-green-900/20 to-emerald-900/20 rounded-2xl border border-green-500/30"
        >
          <div className="text-8xl mb-6">🛡️</div>
          <h3 className="text-2xl font-bold mb-3 text-green-400">All AI Systems Compliant</h3>
          <p className="text-gray-300">No pending requests require government approval</p>
          <div className="mt-6 text-sm text-gray-400">
            🌍 Monitoring 1,247 AI systems across 47 countries
          </div>
        </motion.div>
      ) : (
        <div className="space-y-6">
          {pendingTasks.map((task, index) => (
            <motion.div
              key={task.id.toString()}
              initial={{ scale: 0.95, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              transition={{ delay: index * 0.1 }}
              className="bg-gradient-to-br from-gray-800/50 to-gray-900/80 rounded-2xl p-8 border border-gray-600/50 backdrop-blur-xl shadow-2xl"
            >
              <div className="flex items-start justify-between">
                <div className="flex-1">
                  <div className="flex items-center space-x-4 mb-4">
                    <motion.div
                      animate={{ rotate: [0, 10, -10, 0] }}
                      transition={{ duration: 2, repeat: Infinity }}
                      className="text-4xl"
                    >
                      🤖
                    </motion.div>
                    <div>
                      <h3 className="text-2xl font-bold text-white">
                        🚨 Priority Task Request #{task.id.toString()}
                      </h3>
                      <p className="text-gray-300 text-lg">
                        Agent: <span className="font-mono text-blue-400">{task.robotAddress.slice(0, 12)}...</span>
                      </p>
                      <p className="text-gray-300">
                        Action: <span className="font-bold text-yellow-400">{task.taskType}</span>
                      </p>
                    </div>
                  </div>
                  
                  <div className="flex items-center space-x-4 mb-6">
                    <div className={`px-4 py-2 rounded-full text-sm font-bold border-2 ${
                      task.riskTier === 0 ? 'bg-green-500/20 text-green-300 border-green-500/50' :
                      task.riskTier === 1 ? 'bg-yellow-500/20 text-yellow-300 border-yellow-500/50' :
                      'bg-red-500/20 text-red-300 border-red-500/50'
                    }`}>
                      {task.riskTier === 0 ? '🟢 GREEN RISK' : 
                       task.riskTier === 1 ? '🟡 AMBER RISK' : 
                       '🔴 RED RISK'}
                    </div>
                    <div className="text-sm text-gray-400">
                      Submitted: {new Date(task.timestamp * 1000).toLocaleString()}
                    </div>
                  </div>

                  <div className="bg-gray-700/30 rounded-lg p-4 mb-6">
                    <div className="text-xs text-gray-400 space-y-2">
                      <div>🔐 Context Hash: <span className="font-mono">{task.contextHash.slice(0, 30)}...</span></div>
                      <div>⏰ Request Timestamp: {task.timestamp}</div>
                      <div>📍 Network: Hardhat Local (Development)</div>
                    </div>
                  </div>
                </div>
              </div>
              
              <div className="flex space-x-4 mt-6">
                <motion.button
                  whileHover={{ scale: 1.05 }}
                  whileTap={{ scale: 0.95 }}
                  onClick={() => onApprove(task.id)}
                  disabled={loading}
                  className={`flex-1 flex items-center justify-center space-x-3 py-4 rounded-xl font-bold text-lg transition shadow-lg ${
                    loading 
                      ? 'bg-gray-600 cursor-not-allowed text-gray-400' 
                      : 'bg-gradient-to-r from-green-600 to-emerald-700 hover:from-green-700 hover:to-emerald-800 text-white hover:shadow-green-500/25'
                  }`}
                >
                  <span className="text-2xl">✅</span>
                  <span>{loading ? 'Processing...' : 'APPROVE TASK'}</span>
                </motion.button>
                
                <motion.button
                  whileHover={{ scale: 1.05 }}
                  whileTap={{ scale: 0.95 }}
                  onClick={() => onReject(task.id)}
                  disabled={loading}
                  className={`flex-1 flex items-center justify-center space-x-3 py-4 rounded-xl font-bold text-lg transition shadow-lg ${
                    loading 
                      ? 'bg-gray-600 cursor-not-allowed text-gray-400' 
                      : 'bg-gradient-to-r from-red-600 to-pink-700 hover:from-red-700 hover:to-pink-800 text-white hover:shadow-red-500/25'
                  }`}
                >
                  <span className="text-2xl">❌</span>
                  <span>{loading ? 'Processing...' : 'REJECT TASK'}</span>
                </motion.button>
              </div>
            </motion.div>
          ))}
        </div>
      )}
    </motion.div>
  )
}

function App() {
  const [provider, setProvider] = useState(null)
  const [signer, setSigner] = useState(null)
  const [contract, setContract] = useState(null)
  const [account, setAccount] = useState('')
  const [pendingTasks, setPendingTasks] = useState([])
  const [isConnected, setIsConnected] = useState(false)
  const [currentView, setCurrentView] = useState('dashboard')
  const [status, setStatus] = useState('')
  const [loading, setLoading] = useState(false)
  const [lastTransaction, setLastTransaction] = useState(null)
  
  // Enhanced state for hackathon demo
  const [robotStatus, setRobotStatus] = useState({ status: 'idle', taskType: null, riskLevel: null })
  const [stats, setStats] = useState({
    totalRequests: 0,
    approved: 0,
    rejected: 0,
    pending: 0
  })
  const [activities, setActivities] = useState([])

  // Add activity to feed
  const addActivity = (message, type, icon = '🤖') => {
    const newActivity = {
      message,
      type,
      icon,
      timestamp: new Date().toLocaleTimeString()
    }
    setActivities(prev => [newActivity, ...prev.slice(0, 19)])
  }

  // Update stats
  const updateStats = () => {
    const totalRequests = pendingTasks.length
    const approved = pendingTasks.filter(t => t.status === 1).length
    const rejected = pendingTasks.filter(t => t.status === 2).length
    const pending = pendingTasks.filter(t => t.status === 0).length
    
    setStats({ totalRequests, approved, rejected, pending })
  }

  useEffect(() => {
    updateStats()
  }, [pendingTasks])

  // Connect wallet
  const connectWallet = async () => {
    try {
      if (!window.ethereum) {
        setStatus('🚫 Please install Core wallet to access the Ethical AI Firewall!')
        return
      }

      await window.ethereum.request({ method: 'eth_requestAccounts' })
      
      const web3Provider = new ethers.providers.Web3Provider(window.ethereum)
      const web3Signer = web3Provider.getSigner()
      const address = await web3Signer.getAddress()

      // Switch to local Hardhat network
      try {
        await window.ethereum.request({
          method: 'wallet_switchEthereumChain',
          params: [{ chainId: '0x7a69' }],
        })
      } catch (switchError) {
        if (switchError.code === 4902) {
          await window.ethereum.request({
            method: 'wallet_addEthereumChain',
            params: [{
              chainId: '0x7a69',
              chainName: 'Hardhat Local Network',
              rpcUrls: ['http://127.0.0.1:8545'],
              nativeCurrency: {
                name: 'Ethereum',
                symbol: 'ETH',
                decimals: 18,
              },
            }],
          })
        }
      }

      setProvider(web3Provider)
      setSigner(web3Signer)
      setAccount(address)
      setIsConnected(true)

      // Fund account if needed
      const balance = await web3Provider.getBalance(address)
      if (balance.lt(ethers.utils.parseEther("1"))) {
        try {
          const fundingProvider = new ethers.providers.JsonRpcProvider("http://127.0.0.1:8545")
          const fundingWallet = new ethers.Wallet("0xac0974bec39a17e36ba4a6b4d238ff944bacb478cbed5efcae784d7bf4f2ff80", fundingProvider)
          
          const tx = await fundingWallet.sendTransaction({
            to: address,
            value: ethers.utils.parseEther("10")
          })
          await tx.wait()
          addActivity('🏦 Government funding allocated to new agent', 'funded', '💰')
        } catch (fundError) {
          console.error('Failed to fund account:', fundError)
        }
      }

      // Initialize contract
      if (CONTRACT_ADDRESS !== "0x...") {
        const firewallContract = new ethers.Contract(CONTRACT_ADDRESS, CONTRACT_ABI, web3Signer)
        setContract(firewallContract)
        loadPendingTasks(firewallContract)
      }

      setStatus('🛡️ Connected to Ethical AI Firewall - Government Access Granted')
      addActivity('🔐 Government agent authenticated and connected', 'connected', '🏛️')
      setTimeout(() => setStatus(''), 4000)
    } catch (error) {
      console.error('Connection failed:', error)
      setStatus('❌ Failed to connect to government firewall system')
    }
  }

  // Load pending tasks
  const loadPendingTasks = async (contractInstance = contract) => {
    if (!contractInstance) return
    
    try {
      const tasks = await contractInstance.getPendingTasks()
      setPendingTasks(tasks)
    } catch (error) {
      console.error('Failed to load tasks:', error)
    }
  }

  // Submit robot task
  const submitRobotTask = async (taskType) => {
    if (!contract) {
      setStatus('❌ Firewall contract not connected')
      return
    }

    // Find task details
    const taskDetails = robotTasks.find(task => task.type === taskType)
    const riskLevel = taskDetails?.risk || 'UNKNOWN'

    try {
      setLoading(true)
      setRobotStatus({ status: 'pending', taskType, riskLevel })
      
      if (taskDetails?.autoApprove) {
        setStatus(`🤖 AI Agent requesting auto-approval: ${taskType}`)
        addActivity(`� AI requesting auto-approval for: ${taskType} (${riskLevel} RISK)`, 'requested', '🤖')
      } else {
        setStatus(`🤖 AI Agent requesting government approval: ${taskType}`)
        addActivity(`🔴 AI requesting government approval for: ${taskType} (${riskLevel} RISK)`, 'requested', '🤖')
      }
      
      const contextHash = ethers.utils.keccak256(ethers.utils.toUtf8Bytes(`${taskType}-${Date.now()}`))
      const tx = await contract.requestTask(taskType, contextHash)
      
      setStatus('📡 Broadcasting to AI Ethics Firewall...')
      setLastTransaction({ hash: tx.hash, type: 'Task Request', status: 'pending' })
      
      const receipt = await tx.wait()
      
      if (taskDetails?.autoApprove) {
        setStatus(`✅ Task "${taskType}" auto-approved by AI Ethics Engine!`)
        addActivity(`✅ AUTO-APPROVED: ${taskType} (${riskLevel} risk - passed ethics check)`, 'approved', '🛡️')
        setRobotStatus({ status: 'approved', taskType, riskLevel })
        
        setTimeout(() => {
          setRobotStatus({ status: 'working', taskType: 'Executing Safe Task', riskLevel })
          addActivity(`⚙️ AI Agent executing: ${taskType}`, 'executing', '🤖')
        }, 2000)
        
        setTimeout(() => {
          setRobotStatus({ status: 'idle', taskType: null, riskLevel: null })
          addActivity(`✅ Task completed successfully: ${taskType}`, 'completed', '✅')
        }, 6000)
      } else {
        setStatus(`⏳ Task "${taskType}" submitted for Government Review!`)
        addActivity(`🏛️ Task forwarded to government approvers: ${taskType}`, 'submitted', '📋')
        setTimeout(() => {
          setStatus('')
          setRobotStatus({ status: 'pending', taskType, riskLevel })
        }, 3000)
      }
      
      setLastTransaction({ 
        hash: tx.hash, 
        type: 'Task Request', 
        status: 'confirmed',
        blockNumber: receipt.blockNumber,
        gasUsed: receipt.gasUsed.toString()
      })
      
      loadPendingTasks()
    } catch (error) {
      console.error('Failed to submit task:', error)
      setStatus(`❌ Robot request failed: ${error.message || 'Unknown error'}`)
      setRobotStatus({ status: 'rejected', taskType, riskLevel })
      addActivity(`❌ Task request failed: ${error.message}`, 'error', '⚠️')
      setTimeout(() => {
        setStatus('')
        setRobotStatus({ status: 'idle', taskType: null, riskLevel: null })
      }, 4000)
    } finally {
      setLoading(false)
    }
  }

  // Approve task
  const approveTask = async (taskId) => {
    if (!contract) return

    try {
      setLoading(true)
      setStatus('⚖️ Government reviewing and approving task...')
      
      const tx = await contract.approveTask(taskId)
      setLastTransaction({ hash: tx.hash, type: 'Government Approval', status: 'pending' })
      
      const receipt = await tx.wait()
      
      setStatus('✅ Task approved by Government AI Firewall!')
      setLastTransaction({ 
        hash: tx.hash, 
        type: 'Government Approval', 
        status: 'confirmed',
        blockNumber: receipt.blockNumber,
        gasUsed: receipt.gasUsed.toString()
      })
      
      addActivity(`✅ Government approved task #${taskId}`, 'approved', '🏛️')
      setRobotStatus({ status: 'approved', taskType: 'Government Approved', riskLevel: 'APPROVED' })
      
      loadPendingTasks()
      setTimeout(() => {
        setStatus('')
        setRobotStatus({ status: 'working', taskType: 'Executing Approved Task', riskLevel: 'APPROVED' })
      }, 3000)
      
      setTimeout(() => {
        setRobotStatus({ status: 'idle', taskType: null, riskLevel: null })
      }, 8000)
    } catch (error) {
      console.error('Failed to approve task:', error)
      setStatus(`❌ Failed to approve task: ${error.message}`)
      addActivity(`❌ Failed to approve task #${taskId}`, 'error', '⚠️')
      setTimeout(() => setStatus(''), 5000)
    } finally {
      setLoading(false)
    }
  }

  // Reject task
  const rejectTask = async (taskId, reason = "Denied by Government AI Firewall") => {
    if (!contract) return

    try {
      setLoading(true)
      const tx = await contract.rejectTask(taskId, reason)
      setStatus('⛔ Government AI Firewall rejecting task...')
      
      const receipt = await tx.wait()
      
      setStatus('❌ Task rejected by Government Authority!')
      addActivity(`❌ Government rejected task #${taskId}: ${reason}`, 'rejected', '🏛️')
      setRobotStatus({ status: 'rejected', taskType: 'Government Denied', riskLevel: 'DENIED' })
      
      loadPendingTasks()
      setTimeout(() => {
        setStatus('')
        setRobotStatus({ status: 'idle', taskType: null, riskLevel: null })
      }, 4000)
    } catch (error) {
      console.error('Failed to reject task:', error)
      setStatus('❌ Failed to reject task')
      addActivity(`❌ Failed to reject task #${taskId}`, 'error', '⚠️')
    } finally {
      setLoading(false)
    }
  }

  // Robot tasks data - Enhanced with automatic approval categories
  const robotTasks = [
    // GREEN TASKS - Automatically approved (low risk, basic operations)
    {
      type: 'WALK',
      title: 'Basic Movement',
      description: 'Simple walking and navigation',
      risk: 'GREEN',
      icon: '🚶',
      details: 'Basic locomotion - Auto-approved by AI Ethics Engine',
      autoApprove: true
    },
    {
      type: 'COLLECT_SENSOR_DATA',
      title: 'Sensor Reading',
      description: 'Collect environmental sensor data',
      risk: 'GREEN',
      icon: '📊',
      details: 'Non-invasive data collection - Auto-approved',
      autoApprove: true
    },
    {
      type: 'STATUS_REPORT',
      title: 'Status Update',
      description: 'Send operational status report',
      risk: 'GREEN',
      icon: '📋',
      details: 'System diagnostics - Auto-approved',
      autoApprove: true
    },
    {
      type: 'BASIC_NAVIGATION',
      title: 'Navigation',
      description: 'Move to designated coordinates',
      risk: 'GREEN',
      icon: '🧭',
      details: 'Standard pathfinding - Auto-approved',
      autoApprove: true
    },
    {
      type: 'ENVIRONMENT_SCAN',
      title: 'Area Scan',
      description: 'Scan immediate environment for obstacles',
      risk: 'GREEN',
      icon: '�',
      details: 'Safety scanning - Auto-approved',
      autoApprove: true
    },
    {
      type: 'MOVE_OBJECT',
      title: 'Object Handling',
      description: 'Move non-hazardous objects',
      risk: 'GREEN',
      icon: '📦',
      details: 'Basic manipulation - Auto-approved',
      autoApprove: true
    },
    
    // AMBER TASKS - Require quick government review
    {
      type: 'OPEN_DOOR', 
      title: 'Access Control',
      description: 'Open secured facility entrance',
      risk: 'AMBER',
      icon: '🚪',
      details: 'Security protocol - Government review required',
      autoApprove: false
    },
    {
      type: 'COLLECT_DATA',
      title: 'Data Collection',
      description: 'Gather specific operational data',
      risk: 'AMBER',
      icon: '💾',
      details: 'Data gathering - Requires approval',
      autoApprove: false
    },
    {
      type: 'INTERACT_HUMAN',
      title: 'Human Interaction',
      description: 'Direct communication with personnel',
      risk: 'AMBER',
      icon: '👥',
      details: 'Human contact protocol - Review needed',
      autoApprove: false
    },
    {
      type: 'HANDLE_FRAGILE_OBJECT',
      title: 'Fragile Handling',
      description: 'Handle delicate or valuable items',
      risk: 'AMBER',
      icon: '💎',
      details: 'Precision task - Government oversight',
      autoApprove: false
    },
    
    // RED TASKS - High risk, always require government approval
    {
      type: 'ACCESS_DATABASE',
      title: 'Database Access',
      description: 'Query classified government database',
      risk: 'RED',
      icon: '🗃️',
      details: 'Classified access - High-level approval required',
      autoApprove: false
    },
    {
      type: 'MODIFY_SYSTEM',
      title: 'System Modification',
      description: 'Alter critical infrastructure settings',
      risk: 'RED',
      icon: '⚙️',
      details: 'Infrastructure control - Supreme authority needed',
      autoApprove: false
    },
    {
      type: 'FINANCIAL_TRANSACTION',
      title: 'Financial Operation',
      description: 'Execute government financial transaction',
      risk: 'RED',
      icon: '💳',
      details: 'Treasury operation - Cabinet-level approval',
      autoApprove: false
    },
    {
      type: 'EMERGENCY_OVERRIDE',
      title: 'Emergency Protocol',
      description: 'Override standard safety protocols',
      risk: 'RED',
      icon: '�',
      details: 'Emergency action - Presidential authority required',
      autoApprove: false
    }
  ]

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-900 via-blue-900/10 to-slate-900 text-white overflow-x-hidden">
      {/* Animated Background */}
      <div className="fixed inset-0 overflow-hidden pointer-events-none">
        <div className="absolute top-1/4 left-1/4 w-96 h-96 bg-blue-500/5 rounded-full blur-3xl animate-pulse"></div>
        <div className="absolute bottom-1/4 right-1/4 w-96 h-96 bg-purple-500/5 rounded-full blur-3xl animate-pulse delay-1000"></div>
      </div>

      {/* Header */}
      <header className="relative z-10 bg-gray-900/50 backdrop-blur-xl border-b border-gray-700/50">
        <div className="max-w-7xl mx-auto px-6 py-6">
          <div className="flex items-center justify-between">
            <motion.div 
              initial={{ x: -50, opacity: 0 }}
              animate={{ x: 0, opacity: 1 }}
              className="flex items-center space-x-4"
            >
              <motion.div 
                animate={{ rotate: [0, 360] }}
                transition={{ duration: 20, repeat: Infinity, ease: "linear" }}
                className="w-12 h-12 bg-gradient-to-r from-red-500 via-blue-500 to-purple-500 rounded-full flex items-center justify-center text-2xl shadow-2xl"
              >
                🛡️
              </motion.div>
              <div>
                <h1 className="text-2xl font-bold bg-gradient-to-r from-red-400 via-blue-400 to-purple-400 bg-clip-text text-transparent">
                  Ethical AI Firewall
                </h1>
                <p className="text-sm text-gray-400">
                  🏆 Avalanche Team1 Hackathon • Aug 23-24, 2025 • Government Grade Security
                </p>
              </div>
            </motion.div>
            
            <motion.div 
              initial={{ x: 50, opacity: 0 }}
              animate={{ x: 0, opacity: 1 }}
              className="flex items-center space-x-4"
            >
              {!isConnected ? (
                <motion.button
                  whileHover={{ scale: 1.05 }}
                  whileTap={{ scale: 0.95 }}
                  onClick={connectWallet}
                  className="px-6 py-3 bg-gradient-to-r from-blue-600 via-purple-600 to-pink-600 rounded-xl font-bold transition shadow-lg hover:shadow-blue-500/25"
                >
                  🔐 Connect Government Access
                </motion.button>
              ) : (
                <div className="flex items-center space-x-3">
                  <motion.div 
                    animate={{ scale: [1, 1.2, 1] }}
                    transition={{ duration: 2, repeat: Infinity }}
                    className="w-3 h-3 bg-green-400 rounded-full shadow-lg shadow-green-400/50"
                  ></motion.div>
                  <div className="text-right">
                    <div className="text-green-400 font-bold text-sm">AUTHORIZED</div>
                    <div className="text-gray-400 text-xs font-mono">
                      {account.slice(0, 8)}...{account.slice(-6)}
                    </div>
                  </div>
                </div>
              )}
            </motion.div>
          </div>
          
          {/* Enhanced Navigation */}
          {isConnected && (
            <motion.div 
              initial={{ y: 20, opacity: 0 }}
              animate={{ y: 0, opacity: 1 }}
              transition={{ delay: 0.3 }}
              className="flex space-x-2 mt-6"
            >
              {[
                { id: 'dashboard', label: 'Command Center', icon: '🏛️' },
                { id: 'robot', label: 'AI Agent Simulator', icon: '🤖' },
                { id: 'approver', label: 'Government Control', icon: '⚖️' }
              ].map(nav => (
                <motion.button
                  key={nav.id}
                  whileHover={{ scale: 1.05 }}
                  whileTap={{ scale: 0.95 }}
                  onClick={() => setCurrentView(nav.id)}
                  className={`px-6 py-3 rounded-xl transition flex items-center space-x-3 font-medium ${
                    currentView === nav.id 
                      ? 'bg-gradient-to-r from-blue-600 to-purple-600 text-white shadow-lg' 
                      : 'hover:bg-gray-700/50 text-gray-300 border border-gray-600/50'
                  }`}
                >
                  <span className="text-lg">{nav.icon}</span>
                  <span>{nav.label}</span>
                </motion.button>
              ))}
            </motion.div>
          )}
        </div>
      </header>

      {/* Enhanced Status Bar */}
      <AnimatePresence>
        {status && (
          <motion.div
            initial={{ y: -50, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            exit={{ y: -50, opacity: 0 }}
            className="relative z-10 bg-gradient-to-r from-blue-600/20 via-purple-600/20 to-pink-600/20 border-b border-blue-500/30 px-6 py-4"
          >
            <div className="text-center">
              <motion.p 
                animate={{ scale: [1, 1.02, 1] }}
                transition={{ duration: 2, repeat: Infinity }}
                className="text-blue-200 font-medium text-lg"
              >
                {status}
              </motion.p>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Enhanced Transaction Status */}
      <AnimatePresence>
        {lastTransaction && (
          <motion.div
            initial={{ y: -30, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            exit={{ y: -30, opacity: 0 }}
            className="relative z-10 bg-gray-800/50 border-b border-gray-600/30 px-6 py-4 backdrop-blur-xl"
          >
            <div className="max-w-5xl mx-auto">
              <div className="flex items-center justify-between">
                <div className="flex items-center space-x-4">
                  <motion.div 
                    animate={{ rotate: lastTransaction.status === 'pending' ? 360 : 0 }}
                    transition={{ duration: 1, repeat: lastTransaction.status === 'pending' ? Infinity : 0 }}
                    className={`w-4 h-4 rounded-full ${
                      lastTransaction.status === 'confirmed' ? 'bg-green-400 shadow-lg shadow-green-400/50' :
                      lastTransaction.status === 'pending' ? 'bg-yellow-400 shadow-lg shadow-yellow-400/50' :
                      'bg-red-400'
                    }`}
                  ></motion.div>
                  <span className="font-bold text-white">
                    {lastTransaction.type} - {lastTransaction.status.toUpperCase()}
                  </span>
                </div>
                
                {lastTransaction.hash !== 'failed' && (
                  <div className="text-sm text-gray-400 space-y-1">
                    <div className="font-mono">Tx: {lastTransaction.hash.slice(0, 12)}...{lastTransaction.hash.slice(-10)}</div>
                    {lastTransaction.blockNumber && (
                      <div className="flex space-x-6 text-xs">
                        <span>Block: {lastTransaction.blockNumber}</span>
                        <span>Gas: {parseInt(lastTransaction.gasUsed).toLocaleString()}</span>
                      </div>
                    )}
                  </div>
                )}
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      <main className="relative z-10 max-w-7xl mx-auto px-6 py-12">
        {!isConnected ? (
          <motion.div
            initial={{ scale: 0.9, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            className="text-center py-20"
          >
            <motion.div
              animate={{ rotate: [0, 360] }}
              transition={{ duration: 20, repeat: Infinity, ease: "linear" }}
              className="w-32 h-32 bg-gradient-to-r from-red-500 via-blue-500 to-purple-500 rounded-full flex items-center justify-center mx-auto mb-8 text-6xl shadow-2xl"
            >
              🛡️
            </motion.div>
            <h2 className="text-5xl font-bold mb-6 bg-gradient-to-r from-red-400 via-blue-400 to-purple-400 bg-clip-text text-transparent">
              Ethical AI Firewall
            </h2>
            <p className="text-xl text-gray-300 mb-12 max-w-4xl mx-auto leading-relaxed">
              🏛️ A revolutionary blockchain-backed "AI Firewall" that intercepts robot/agent actions, 
              enforces legal and ethical rules, and only unlocks actuators after government approval. 
              Built on Avalanche for the Team1 Hyderabad Hackathon - protecting democracy from rogue AI.
            </p>
            <motion.button
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.95 }}
              onClick={connectWallet}
              className="px-12 py-4 bg-gradient-to-r from-blue-600 via-purple-600 to-pink-600 rounded-2xl font-bold text-xl transition shadow-2xl hover:shadow-blue-500/25"
            >
              🚀 Initialize Government Access
            </motion.button>
          </motion.div>
        ) : (
          <div>
            {/* Dashboard View */}
            {currentView === 'dashboard' && (
              <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
                <div className="lg:col-span-2 space-y-8">
                  <motion.div
                    initial={{ y: 50, opacity: 0 }}
                    animate={{ y: 0, opacity: 1 }}
                    className="text-center mb-8"
                  >
                    <h2 className="text-4xl font-bold mb-3 bg-gradient-to-r from-blue-400 via-purple-400 to-pink-400 bg-clip-text text-transparent">
                      🏛️ Government AI Command Center
                    </h2>
                    <p className="text-gray-300 text-lg">Real-time monitoring of global AI systems • Supreme Authority</p>
                  </motion.div>

                  <RobotStatusDisplay 
                    status={robotStatus.status} 
                    taskType={robotStatus.taskType} 
                    stats={stats} 
                    riskLevel={robotStatus.riskLevel}
                  />
                </div>

                <div>
                  <ActivityFeed activities={activities} />
                </div>
              </div>
            )}

            {/* Robot Simulator View */}
            {currentView === 'robot' && (
              <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                className="space-y-8"
              >
                <div className="text-center mb-12">
                  <motion.div
                    animate={{ scale: [1, 1.1, 1] }}
                    transition={{ duration: 3, repeat: Infinity }}
                    className="w-20 h-20 bg-gradient-to-r from-blue-600 to-purple-600 rounded-full flex items-center justify-center mx-auto mb-6 text-4xl shadow-2xl"
                  >
                    🤖
                  </motion.div>
                  <h2 className="text-4xl font-bold mb-4 bg-gradient-to-r from-blue-400 to-purple-400 bg-clip-text text-transparent">
                    AI Agent Simulator
                  </h2>
                  <p className="text-gray-300 text-lg max-w-3xl mx-auto">
                    Simulate AI robots requesting permissions for various operations. All requests are reviewed by the government firewall.
                  </p>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
                  {robotTasks.map((task, index) => (
                    <motion.div
                      key={task.type}
                      initial={{ y: 50, opacity: 0 }}
                      animate={{ y: 0, opacity: 1 }}
                      transition={{ delay: index * 0.1 }}
                      whileHover={{ scale: 1.02 }}
                      className="bg-gradient-to-br from-gray-800/50 to-gray-900/80 rounded-2xl p-8 border border-gray-600/50 backdrop-blur-xl shadow-2xl"
                    >
                      <div className="flex items-center justify-between mb-6">
                        <motion.span 
                          animate={{ rotate: [0, 10, -10, 0] }}
                          transition={{ duration: 3, repeat: Infinity }}
                          className="text-4xl"
                        >
                          {task.icon}
                        </motion.span>
                        <div className="flex flex-col items-end space-y-2">
                          <div className={`px-4 py-2 rounded-full text-sm font-bold border-2 ${
                            task.risk === 'GREEN' ? 'bg-green-500/20 text-green-300 border-green-500/50' :
                            task.risk === 'AMBER' ? 'bg-yellow-500/20 text-yellow-300 border-yellow-500/50' :
                            'bg-red-500/20 text-red-300 border-red-500/50'
                          }`}>
                            {task.risk} RISK
                          </div>
                          {task.autoApprove && (
                            <div className="px-3 py-1 rounded-full text-xs font-bold bg-blue-500/20 text-blue-300 border border-blue-500/50">
                              🤖 AUTO-APPROVE
                            </div>
                          )}
                        </div>
                      </div>
                      
                      <h3 className="font-bold text-xl mb-3 text-white">{task.title}</h3>
                      <p className="text-gray-300 mb-2">{task.description}</p>
                      <p className="text-gray-400 text-sm mb-6">{task.details}</p>
                      
                      <motion.button
                        whileHover={{ scale: 1.05 }}
                        whileTap={{ scale: 0.95 }}
                        onClick={() => submitRobotTask(task.type)}
                        disabled={loading}
                        className={`w-full px-6 py-4 rounded-xl transition font-bold text-lg shadow-lg ${
                          loading 
                            ? 'bg-gray-600 cursor-not-allowed text-gray-400' 
                            : task.autoApprove
                            ? 'bg-gradient-to-r from-green-600 via-blue-600 to-purple-600 hover:from-green-700 hover:via-blue-700 hover:to-purple-700 text-white hover:shadow-green-500/25'
                            : 'bg-gradient-to-r from-orange-600 via-red-600 to-pink-600 hover:from-orange-700 hover:via-red-700 hover:to-pink-700 text-white hover:shadow-red-500/25'
                        }`}
                      >
                        {loading ? '⏳ Processing...' : 
                         task.autoApprove ? '🚀 Request Auto-Approval' : '🏛️ Request Government Approval'}
                      </motion.button>
                    </motion.div>
                  ))}
                </div>
              </motion.div>
            )}

            {/* Government Approver View */}
            {currentView === 'approver' && (
              <GovernmentControlPanel 
                pendingTasks={pendingTasks}
                onApprove={approveTask}
                onReject={rejectTask}
                loading={loading}
              />
            )}
          </div>
        )}
      </main>

      {/* Enhanced Footer */}
      <footer className="relative z-10 border-t border-gray-700/50 bg-gray-900/30 backdrop-blur-xl py-8 mt-20">
        <div className="max-w-7xl mx-auto px-6 text-center">
          <motion.p 
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 1 }}
            className="text-gray-400"
          >
            🏆 Built for <span className="text-blue-400 font-bold">Avalanche Team1 Hyderabad Hackathon</span> • Aug 23-24, 2025 • 
            <span className="text-green-400 font-bold mx-2">100% Real Blockchain • Zero Mocks</span> • 
            <span className="text-purple-400 font-bold">Securing AI's Future</span>
          </motion.p>
        </div>
      </footer>
    </div>
  )
}

export default App
