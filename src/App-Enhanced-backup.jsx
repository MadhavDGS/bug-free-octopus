import React, { useState, useEffect } from 'react'
import { ethers } from 'ethers'
import { motion, AnimatePresence } from 'framer-motion'
import Robot3D, { RobotStatusCards } from './components/Robot3D'
import { DashboardStats, NetworkStatus, ActivityFeed, ComplianceWidget } from './components/Dashboard'

// Contract ABI - Enhanced for hackathon demo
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

// Deployed contract address on local network
const CONTRACT_ADDRESS = "0x5FbDB2315678afecb367f032d93F642f64180aa3" // Deployed on localhost

function App() {
  const [provider, setProvider] = useState(null)
  const [signer, setSigner] = useState(null)
  const [contract, setContract] = useState(null)
  const [account, setAccount] = useState('')
  const [pendingTasks, setPendingTasks] = useState([])
  const [isConnected, setIsConnected] = useState(false)
  const [currentView, setCurrentView] = useState('dashboard') // dashboard, robot, approver
  const [status, setStatus] = useState('')
  const [loading, setLoading] = useState(false)
  const [lastTransaction, setLastTransaction] = useState(null)
  
  // Enhanced state for hackathon demo
  const [robotStatus, setRobotStatus] = useState({ status: 'idle', taskType: null })
  const [stats, setStats] = useState({
    totalRequests: 0,
    approved: 0,
    rejected: 0,
    pending: 0,
    greenTasks: 0,
    amberTasks: 0,
    redTasks: 0
  })
  const [activities, setActivities] = useState([])
  const [networkInfo, setNetworkInfo] = useState({
    isConnected: false,
    networkName: 'Hardhat Local Network',
    blockNumber: null,
    gasPrice: null
  })

  // Add activity to feed
  const addActivity = (type, message) => {
    const newActivity = {
      id: Date.now(),
      type,
      message,
      timestamp: new Date().toISOString()
    }
    setActivities(prev => [...prev, newActivity])
  }

  // Connect wallet with enhanced feedback
  const connectWallet = async () => {
    try {
      if (!window.ethereum) {
        setStatus('Please install Core wallet!')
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
          params: [{ chainId: '0x7a69' }], // Hardhat local network (31337)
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

      // Fund account with ETH from pre-funded Hardhat account if balance is low
      const balance = await web3Provider.getBalance(address)
      if (balance.lt(ethers.utils.parseEther("1"))) {
        try {
          // Connect to pre-funded account and send ETH
          const fundingProvider = new ethers.providers.JsonRpcProvider("http://127.0.0.1:8545")
          const fundingWallet = new ethers.Wallet("0xac0974bec39a17e36ba4a6b4d238ff944bacb478cbed5efcae784d7bf4f2ff80", fundingProvider)
          
          const tx = await fundingWallet.sendTransaction({
            to: address,
            value: ethers.utils.parseEther("10")
          })
          await tx.wait()
          setStatus('Account funded with 10 ETH!')
          addActivity('wallet_connected', `Wallet connected and funded: ${address.slice(0, 8)}...`)
        } catch (fundError) {
          console.error('Failed to fund account:', fundError)
        }
      } else {
        addActivity('wallet_connected', `Wallet connected: ${address.slice(0, 8)}...`)
      }

      // Initialize contract if address is set
      if (CONTRACT_ADDRESS !== "0x...") {
        const firewallContract = new ethers.Contract(CONTRACT_ADDRESS, CONTRACT_ABI, web3Signer)
        setContract(firewallContract)
        loadPendingTasks(firewallContract)
        
        // Get network info
        const network = await web3Provider.getNetwork()
        const blockNumber = await web3Provider.getBlockNumber()
        setNetworkInfo(prev => ({
          ...prev,
          isConnected: true,
          networkName: network.name === 'unknown' ? 'Hardhat Local Network' : network.name,
          blockNumber
        }))
      }

      setStatus('🚀 Ethical AI Firewall Ready!')
      setTimeout(() => setStatus(''), 3000)
    } catch (error) {
      console.error('Connection failed:', error)
      setStatus('Failed to connect wallet')
      addActivity('error', `Connection failed: ${error.message}`)
    }
  }

  // Load pending tasks with stats update
  const loadPendingTasks = async (contractInstance = contract) => {
    if (!contractInstance) return
    
    try {
      const tasks = await contractInstance.getPendingTasks()
      setPendingTasks(tasks)
      
      // Update stats
      const newStats = {
        totalRequests: tasks.length,
        pending: tasks.filter(t => t.status === 0).length,
        approved: tasks.filter(t => t.status === 1).length,
        rejected: tasks.filter(t => t.status === 2).length,
        greenTasks: tasks.filter(t => t.riskTier === 0).length,
        amberTasks: tasks.filter(t => t.riskTier === 1).length,
        redTasks: tasks.filter(t => t.riskTier === 2).length
      }
      setStats(newStats)
    } catch (error) {
      console.error('Failed to load tasks:', error)
    }
  }

  // Enhanced robot task submission
  const submitRobotTask = async (taskType) => {
    if (!contract) {
      setStatus('Contract not connected')
      return
    }

    try {
      setLoading(true)
      setStatus(`🤖 Robot requesting permission: ${taskType}`)
      setRobotStatus({ status: 'pending', taskType })
      
      const contextHash = ethers.utils.keccak256(ethers.utils.toUtf8Bytes(`${taskType}-${Date.now()}`))
      const tx = await contract.requestTask(taskType, contextHash)
      
      setStatus('📡 Broadcasting to blockchain...')
      setLastTransaction({ hash: tx.hash, type: 'Task Request', status: 'pending' })
      addActivity('task_requested', `Robot requested: ${taskType}`)
      
      const receipt = await tx.wait()
      
      setStatus(`✅ Task "${taskType}" submitted to Ethical AI Firewall!`)
      setLastTransaction({ 
        hash: tx.hash, 
        type: 'Task Request', 
        status: 'confirmed',
        blockNumber: receipt.blockNumber,
        gasUsed: receipt.gasUsed.toString()
      })
      
      loadPendingTasks()
      
      // Simulate processing delay for demo effect
      setTimeout(() => {
        setRobotStatus({ status: 'idle', taskType: null })
        setStatus('')
      }, 3000)
    } catch (error) {
      console.error('Failed to submit task:', error)
      setStatus(`❌ Robot request failed: ${error.message || 'Unknown error'}`)
      setRobotStatus({ status: 'rejected', taskType })
      addActivity('error', `Task submission failed: ${taskType}`)
      setTimeout(() => {
        setStatus('')
        setRobotStatus({ status: 'idle', taskType: null })
      }, 3000)
    } finally {
      setLoading(false)
    }
  }

  // Enhanced approver functions
  const approveTask = async (taskId) => {
    if (!contract) return

    try {
      setLoading(true)
      setStatus('⚖️ Government Firewall approving task...')
      
      const tx = await contract.approveTask(taskId)
      setLastTransaction({ hash: tx.hash, type: 'Task Approval', status: 'pending' })
      
      const receipt = await tx.wait()
      
      setStatus('✅ Task approved by Ethical AI Firewall!')
      setRobotStatus({ status: 'approved', taskType: 'Approved Task' })
      setLastTransaction({ 
        hash: tx.hash, 
        type: 'Task Approval', 
        status: 'confirmed',
        blockNumber: receipt.blockNumber,
        gasUsed: receipt.gasUsed.toString()
      })
      
      addActivity('task_approved', `Task #${taskId} approved by government firewall`)
      loadPendingTasks()
      
      setTimeout(() => {
        setStatus('')
        setRobotStatus({ status: 'idle', taskType: null })
      }, 3000)
    } catch (error) {
      console.error('Failed to approve task:', error)
      setStatus(`❌ Failed to approve task: ${error.message}`)
      addActivity('error', `Approval failed for task #${taskId}`)
      setTimeout(() => setStatus(''), 5000)
    } finally {
      setLoading(false)
    }
  }

  const rejectTask = async (taskId, reason = "Denied by Ethical AI Firewall") => {
    if (!contract) return

    try {
      setLoading(true)
      const tx = await contract.rejectTask(taskId, reason)
      setStatus('⛔ Government Firewall rejecting task...')
      
      const receipt = await tx.wait()
      
      setStatus('❌ Task rejected by Ethical AI Firewall!')
      setRobotStatus({ status: 'rejected', taskType: 'Rejected Task' })
      addActivity('task_rejected', `Task #${taskId} rejected: ${reason}`)
      
      loadPendingTasks()
      setTimeout(() => {
        setStatus('')
        setRobotStatus({ status: 'idle', taskType: null })
      }, 3000)
    } catch (error) {
      console.error('Failed to reject task:', error)
      setStatus('Failed to reject task')
    } finally {
      setLoading(false)
    }
  }

  // Enhanced task data for hackathon demo
  const robotTasks = [
    {
      type: 'MOVE_OBJECT',
      title: 'Move Object',
      description: 'Relocate items in controlled environment',
      risk: 'GREEN',
      riskLevel: 'Low Risk - Auto Approved',
      icon: '📦',
      demo: 'Industrial robot arm moving packages'
    },
    {
      type: 'OPEN_DOOR', 
      title: 'Access Control',
      description: 'Open secured facility doors',
      risk: 'AMBER',
      riskLevel: 'Medium Risk - Quick Review',
      icon: '🚪',
      demo: 'Security robot accessing restricted areas'
    },
    {
      type: 'ACCESS_DATABASE',
      title: 'Data Access',
      description: 'Query sensitive customer database',
      risk: 'RED',
      riskLevel: 'High Risk - Human Approval Required',
      icon: '🗃️',
      demo: 'AI agent accessing personal data'
    },
    {
      type: 'MODIFY_SYSTEM',
      title: 'System Changes',
      description: 'Alter critical infrastructure settings',
      risk: 'RED',
      riskLevel: 'High Risk - Government Oversight',
      icon: '⚙️',
      demo: 'AI modifying power grid controls'
    },
    {
      type: 'FINANCIAL_TRANSACTION',
      title: 'Financial Action',
      description: 'Execute monetary transactions',
      risk: 'RED',
      riskLevel: 'High Risk - Regulatory Compliance',
      icon: '💳',
      demo: 'Trading bot making large transactions'
    },
    {
      type: 'COLLECT_DATA',
      title: 'Data Collection',
      description: 'Gather environmental sensor data',
      risk: 'AMBER',
      riskLevel: 'Medium Risk - Privacy Check',
      icon: '📊',
      demo: 'Surveillance drone collecting footage'
    }
  ]

  const getRiskColor = (riskTier) => {
    switch (riskTier) {
      case 0: return 'bg-green-500/20 text-green-400 border-green-500/50'
      case 1: return 'bg-yellow-500/20 text-yellow-400 border-yellow-500/50'
      case 2: return 'bg-red-500/20 text-red-400 border-red-500/50'
      default: return 'bg-gray-500/20 text-gray-400 border-gray-500/50'
    }
  }

  const getRiskText = (riskTier) => {
    switch (riskTier) {
      case 0: return 'GREEN'
      case 1: return 'AMBER'
      case 2: return 'RED'
      default: return 'UNKNOWN'
    }
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-900 via-blue-900/20 to-gray-900 text-white">
      {/* Enhanced Header */}
      <header className="bg-gray-800/50 backdrop-blur-sm border-b border-gray-700 sticky top-0 z-50">
        <div className="max-w-7xl mx-auto px-4 py-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-4">
              <motion.div 
                initial={{ rotate: 0 }}
                animate={{ rotate: 360 }}
                transition={{ duration: 2, repeat: Infinity, ease: "linear" }}
                className="w-10 h-10 bg-gradient-to-r from-red-500 to-blue-500 rounded-full flex items-center justify-center text-xl"
              >
                🛡️
              </motion.div>
              <div>
                <h1 className="text-xl font-bold bg-gradient-to-r from-red-400 to-blue-400 bg-clip-text text-transparent">
                  Ethical AI Firewall
                </h1>
                <p className="text-xs text-gray-400">Avalanche Team1 Hackathon • Aug 23-24, 2025</p>
              </div>
            </div>
            
            <div className="flex items-center space-x-3">
              {!isConnected ? (
                <motion.button
                  whileHover={{ scale: 1.05 }}
                  whileTap={{ scale: 0.95 }}
                  onClick={connectWallet}
                  className="px-4 py-2 bg-gradient-to-r from-blue-600 to-purple-600 rounded-lg font-medium transition hover:from-blue-700 hover:to-purple-700"
                >
                  🔗 Connect Core Wallet
                </motion.button>
              ) : (
                <div className="flex items-center space-x-2 text-sm">
                  <div className="w-2 h-2 bg-green-400 rounded-full animate-pulse"></div>
                  <span className="text-green-400 font-medium">Connected</span>
                  <span className="text-gray-400">({account.slice(0, 8)}...)</span>
                </div>
              )}
            </div>
          </div>
          
          {/* Navigation */}
          {isConnected && (
            <div className="flex space-x-1 mt-4">
              {[
                { id: 'dashboard', label: 'Dashboard', icon: '📊' },
                { id: 'robot', label: 'AI Robot Sim', icon: '🤖' },
                { id: 'approver', label: 'Government Control', icon: '⚖️' }
              ].map(nav => (
                <motion.button
                  key={nav.id}
                  whileHover={{ scale: 1.02 }}
                  whileTap={{ scale: 0.98 }}
                  onClick={() => setCurrentView(nav.id)}
                  className={`px-4 py-2 rounded-lg transition flex items-center space-x-2 ${
                    currentView === nav.id 
                      ? 'bg-blue-600 text-white' 
                      : 'hover:bg-gray-700 text-gray-300'
                  }`}
                >
                  <span>{nav.icon}</span>
                  <span>{nav.label}</span>
                </motion.button>
              ))}
            </div>
          )}
        </div>
      </header>

      {/* Status Bar */}
      <AnimatePresence>
        {status && (
          <motion.div 
            initial={{ opacity: 0, y: -20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -20 }}
            className="bg-gradient-to-r from-blue-600/20 to-purple-600/20 border-b border-blue-500/30 px-4 py-3"
          >
            <p className="text-center text-blue-200 font-medium">{status}</p>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Transaction Status */}
      <AnimatePresence>
        {lastTransaction && (
          <motion.div 
            initial={{ opacity: 0, y: -10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -10 }}
            className="bg-gray-800/50 border-b border-gray-600/30 px-4 py-3"
          >
            <div className="max-w-4xl mx-auto">
              <div className="flex items-center justify-between">
                <div className="flex items-center space-x-3">
                  <div className={`w-3 h-3 rounded-full ${
                    lastTransaction.status === 'confirmed' ? 'bg-green-400' :
                    lastTransaction.status === 'pending' ? 'bg-yellow-400 animate-pulse' :
                    'bg-red-400'
                  }`}></div>
                  <span className="text-sm text-gray-300">
                    {lastTransaction.type} - {lastTransaction.status}
                  </span>
                </div>
                
                {lastTransaction.hash !== 'failed' && (
                  <div className="text-xs text-gray-400 space-y-1">
                    <div>Hash: {lastTransaction.hash.slice(0, 10)}...{lastTransaction.hash.slice(-8)}</div>
                    {lastTransaction.blockNumber && (
                      <div className="flex space-x-4">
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

      <main className="max-w-7xl mx-auto px-4 py-8">
        {!isConnected ? (
          <motion.div 
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="text-center py-16"
          >
            <div className="w-24 h-24 bg-gradient-to-r from-red-500 to-blue-500 rounded-full flex items-center justify-center mx-auto mb-6 text-4xl">
              🛡️
            </div>
            <h2 className="text-3xl font-bold mb-4 bg-gradient-to-r from-red-400 to-blue-400 bg-clip-text text-transparent">
              Ethical AI Firewall
            </h2>
            <p className="text-gray-400 mb-8 max-w-2xl mx-auto">
              A blockchain-backed "AI Firewall" that intercepts robot/agent actions, enforces legal/ethical rules, 
              and only unlocks actuators after decentralized approval. Built on Avalanche for the Team1 Hyderabad Hackathon.
            </p>
            <motion.button
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.95 }}
              onClick={connectWallet}
              className="px-8 py-3 bg-gradient-to-r from-blue-600 to-purple-600 rounded-lg font-medium text-lg transition hover:from-blue-700 hover:to-purple-700"
            >
              🚀 Launch Firewall System
            </motion.button>
          </motion.div>
        ) : (
          <AnimatePresence mode="wait">
            {/* Dashboard View */}
            {currentView === 'dashboard' && (
              <motion.div
                key="dashboard"
                initial={{ opacity: 0, x: -20 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: 20 }}
                className="space-y-8"
              >
                <div className="text-center mb-8">
                  <h2 className="text-2xl font-bold mb-2">🏛️ Government AI Control Center</h2>
                  <p className="text-gray-400">Real-time monitoring of AI systems worldwide</p>
                </div>

                {/* 3D Robot Display */}
                <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
                  <div>
                    <h3 className="text-lg font-semibold mb-4">🤖 Live Robot Monitor</h3>
                    <Robot3D status={robotStatus.status} taskType={robotStatus.taskType} />
                    <div className="mt-4">
                      <RobotStatusCards robotStatus={robotStatus} />
                    </div>
                  </div>

                  <div className="space-y-6">
                    <NetworkStatus {...networkInfo} />
                    <ActivityFeed activities={activities} />
                    <ComplianceWidget 
                      jurisdiction="Global + EU AI Act" 
                      regulations={[
                        "EU AI Act 2024",
                        "GDPR Compliance",
                        "ISO 27001",
                        "Asimov's Laws"
                      ]} 
                    />
                  </div>
                </div>

                <DashboardStats stats={stats} />
              </motion.div>
            )}

            {/* Robot Simulator View */}
            {currentView === 'robot' && (
              <motion.div
                key="robot"
                initial={{ opacity: 0, x: -20 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: 20 }}
                className="space-y-8"
              >
                <div className="text-center mb-8">
                  <div className="w-16 h-16 bg-blue-600 rounded-full flex items-center justify-center mx-auto mb-4 text-3xl">
                    🤖
                  </div>
                  <h2 className="text-2xl font-bold mb-2">AI Robot Simulator</h2>
                  <p className="text-gray-400">Simulate AI robots requesting permissions for various tasks</p>
                </div>

                <div className="mb-8">
                  <Robot3D 
                    status={robotStatus.status} 
                    taskType={robotStatus.taskType} 
                    className="h-80"
                  />
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                  {robotTasks.map((task, index) => (
                    <motion.div
                      key={task.type}
                      initial={{ opacity: 0, y: 20 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ delay: index * 0.1 }}
                      className="bg-gray-800/50 rounded-lg p-6 border border-gray-600 backdrop-blur-sm"
                    >
                      <div className="flex items-center justify-between mb-4">
                        <span className="text-3xl">{task.icon}</span>
                        <div className={`px-3 py-1 rounded-full text-sm font-semibold border ${
                          task.risk === 'GREEN' ? 'bg-green-500/20 text-green-400 border-green-500/50' :
                          task.risk === 'AMBER' ? 'bg-yellow-500/20 text-yellow-400 border-yellow-500/50' :
                          'bg-red-500/20 text-red-400 border-red-500/50'
                        }`}>
                          {task.risk} RISK
                        </div>
                      </div>
                      
                      <h3 className="font-semibold text-lg mb-2">{task.title}</h3>
                      <p className="text-gray-400 text-sm mb-3">{task.description}</p>
                      <p className="text-xs text-gray-500 mb-4 italic">{task.demo}</p>
                      
                      <div className="mb-4">
                        <div className="text-xs text-gray-400 mb-1">Risk Assessment:</div>
                        <div className="text-xs text-gray-300">{task.riskLevel}</div>
                      </div>
                      
                      <motion.button
                        whileHover={{ scale: 1.02 }}
                        whileTap={{ scale: 0.98 }}
                        onClick={() => submitRobotTask(task.type)}
                        disabled={loading}
                        className={`w-full px-4 py-3 rounded-lg transition font-medium ${
                          loading 
                            ? 'bg-gray-600 cursor-not-allowed text-gray-400' 
                            : 'bg-gradient-to-r from-blue-600 to-purple-600 hover:from-blue-700 hover:to-purple-700 text-white'
                        }`}
                      >
                        {loading ? '⏳ Processing...' : '🚀 Request Permission'}
                      </motion.button>
                    </motion.div>
                  ))}
                </div>
              </motion.div>
            )}

            {/* Government Approver View */}
            {currentView === 'approver' && (
              <motion.div
                key="approver"
                initial={{ opacity: 0, x: -20 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: 20 }}
                className="space-y-8"
              >
                <div className="text-center mb-8">
                  <div className="w-16 h-16 bg-red-600 rounded-full flex items-center justify-center mx-auto mb-4 text-3xl">
                    ⚖️
                  </div>
                  <h2 className="text-2xl font-bold mb-2">Government AI Control Panel</h2>
                  <p className="text-gray-400">
                    Review and approve/reject AI task requests from robots worldwide
                  </p>
                </div>

                {pendingTasks.length === 0 ? (
                  <motion.div 
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    className="text-center py-12"
                  >
                    <div className="text-6xl mb-4">📋</div>
                    <h3 className="text-xl font-semibold mb-2">No Pending Requests</h3>
                    <p className="text-gray-400">All AI systems are compliant. No approvals needed.</p>
                  </motion.div>
                ) : (
                  <div className="space-y-6">
                    {pendingTasks.map((task, index) => (
                      <motion.div
                        key={task.id.toString()}
                        initial={{ opacity: 0, y: 20 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ delay: index * 0.1 }}
                        className="bg-gray-800/50 rounded-lg p-6 border border-gray-600 backdrop-blur-sm"
                      >
                        <div className="flex items-start justify-between">
                          <div className="flex-1">
                            <div className="flex items-center space-x-3 mb-3">
                              <span className="text-2xl">🤖</span>
                              <div>
                                <h3 className="font-semibold text-lg">Task Request #{task.id.toString()}</h3>
                                <p className="text-sm text-gray-400">
                                  From: {task.robotAddress.slice(0, 10)}...
                                </p>
                                <p className="text-sm text-gray-400">
                                  Type: <span className="font-medium text-white">{task.taskType}</span>
                                </p>
                              </div>
                            </div>
                            <div className={`inline-block px-3 py-1 rounded-full text-sm font-semibold border ${getRiskColor(task.riskTier)}`}>
                              {getRiskText(task.riskTier)} RISK
                            </div>
                          </div>
                          
                          <div className="flex space-x-3">
                            <motion.button
                              whileHover={{ scale: 1.05 }}
                              whileTap={{ scale: 0.95 }}
                              onClick={() => approveTask(task.id)}
                              disabled={loading}
                              className={`flex items-center space-x-2 px-6 py-3 rounded-lg transition font-medium ${
                                loading 
                                  ? 'bg-gray-600 cursor-not-allowed text-gray-400' 
                                  : 'bg-gradient-to-r from-green-600 to-green-700 hover:from-green-700 hover:to-green-800 text-white'
                              }`}
                            >
                              <span>✅</span>
                              <span>{loading ? 'Processing...' : 'Approve'}</span>
                            </motion.button>
                            <motion.button
                              whileHover={{ scale: 1.05 }}
                              whileTap={{ scale: 0.95 }}
                              onClick={() => rejectTask(task.id)}
                              disabled={loading}
                              className={`flex items-center space-x-2 px-6 py-3 rounded-lg transition font-medium ${
                                loading 
                                  ? 'bg-gray-600 cursor-not-allowed text-gray-400' 
                                  : 'bg-gradient-to-r from-red-600 to-red-700 hover:from-red-700 hover:to-red-800 text-white'
                              }`}
                            >
                              <span>❌</span>
                              <span>{loading ? 'Processing...' : 'Reject'}</span>
                            </motion.button>
                          </div>
                        </div>
                        
                        <div className="mt-4 pt-4 border-t border-gray-600">
                          <div className="text-xs text-gray-400 space-y-1">
                            <div>Submitted: {new Date(task.timestamp * 1000).toLocaleString()}</div>
                            <div>Context Hash: {task.contextHash.slice(0, 20)}...</div>
                          </div>
                        </div>
                      </motion.div>
                    ))}
                  </div>
                )}
              </motion.div>
            )}
          </AnimatePresence>
        )}
      </main>

      {/* Footer */}
      <footer className="border-t border-gray-700 bg-gray-800/30 py-6 mt-16">
        <div className="max-w-7xl mx-auto px-4 text-center">
          <p className="text-gray-400 text-sm">
            🏆 Built for Avalanche Team1 Hyderabad Hackathon • Aug 23-24, 2025 • 
            <span className="text-blue-400 mx-2">Real Blockchain • No Mocks</span> • 
            Future-Ready AI Governance
          </p>
        </div>
      </footer>
    </div>
  )
}

export default App
