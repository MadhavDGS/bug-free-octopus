import React, { useState, useEffect } from 'react'
import { BrowserRouter as Router, Routes, Route, Navigate, useNavigate } from 'react-router-dom'
import { ethers } from 'ethers'
import { motion, AnimatePresence } from 'framer-motion'
import LandingPage from './components/LandingPage'
import Dashboard from './components/Dashboard'
import Laws from './components/Laws'
import GovernmentDashboard from './components/GovernmentDashboard'
import EnterpriseGovernance from './components/EnterpriseGovernance'
import CostFeasibilityAnalysis from './components/CostFeasibilityAnalysis'
import BlockchainMonitor from './components/BlockchainMonitor'
import AdvancedRobotSimulator from './components/AdvancedRobotSimulator'
import AIRiskAssessment from './components/AIRiskAssessment'
import IndustryRobotTerminal from './components/IndustryRobotTerminal'
import './index.css'

// Contract configuration - UPDATED with new deployment
const CONTRACT_ADDRESS = "0x5FbDB2315678afecb367f032d93F642f64180aa3"
const CONTRACT_ABI = [
  "function requestTask(string taskType, bytes32 contextHash) external returns (uint256)",
  "function approveTask(uint256 requestId) external",
  "function rejectTask(uint256 requestId, string reason) external",
  "function getPendingTasks() external view returns (tuple(uint256 id, address robotAddress, string taskType, bytes32 contextHash, uint8 riskTier, uint8 status, address approver, uint256 timestamp, uint256 expiresAt)[])",
  "event TaskRequested(uint256 indexed requestId, address indexed robot, string taskType, uint8 riskTier)",
  "event TaskApproved(uint256 indexed requestId, address indexed approver)",
  "event TaskRejected(uint256 indexed requestId, address indexed approver, string reason)"
]

// Main App Component with Routing
function AppContent() {
  // State management
  const [account, setAccount] = useState('')
  const [isConnected, setIsConnected] = useState(false)
  const [contract, setContract] = useState(null)
  const [provider, setProvider] = useState(null)
  const [signer, setSigner] = useState(null)
  const [status, setStatus] = useState('')
  const [loading, setLoading] = useState(false)
  const [pendingTasks, setPendingTasks] = useState([])
  const [activities, setActivities] = useState([])
  const [blockchainActivity, setBlockchainActivity] = useState([])
  const [newTask, setNewTask] = useState({
    title: '',
    description: '',
    risk: 'GREEN',
    autoApprove: true
  })

  const navigate = useNavigate()

  // Initialize sample data
  useEffect(() => {
    const sampleActivities = [
      {
        id: 1,
        message: 'System initialized successfully',
        timestamp: new Date().toLocaleTimeString(),
        type: 'system',
        icon: '🚀'
      },
      {
        id: 2,
        message: 'Waiting for wallet connection...',
        timestamp: new Date().toLocaleTimeString(),
        type: 'info',
        icon: '🔗'
      }
    ]
    setActivities(sampleActivities)
    
    // Add sample pending tasks
    const sampleTasks = [
      {
        id: 1,
        title: 'Facial Recognition Scan',
        description: 'AI wants to scan user face for authentication',
        risk: 'AMBER',
        timestamp: new Date().toISOString()
      },
      {
        id: 2,
        title: 'Data Mining Operation',
        description: 'Access to personal data for market research',
        risk: 'RED',
        timestamp: new Date().toISOString()
      },
      {
        id: 3,
        title: 'Basic Navigation',
        description: 'Simple movement commands for robot',
        risk: 'GREEN',
        timestamp: new Date().toISOString()
      }
    ]
    setPendingTasks(sampleTasks)
  }, [])

  // Add activity helper function
  const addActivity = (message, type = 'info', icon = '📋') => {
    const newActivity = {
      id: Date.now(),
      message,
      timestamp: new Date().toLocaleTimeString(),
      type,
      icon
    }
    setActivities(prev => [newActivity, ...prev.slice(0, 9)])
  }

  // Connect to Core wallet
  const connectWallet = async () => {
    try {
      if (typeof window.ethereum !== 'undefined') {
        const provider = new ethers.providers.Web3Provider(window.ethereum)
        await window.ethereum.request({ method: 'eth_requestAccounts' })
        const signer = provider.getSigner()
        const account = await signer.getAddress()
        
        setProvider(provider)
        setSigner(signer)
        setAccount(account)
        setIsConnected(true)
        
        // Initialize contract
        const contractInstance = new ethers.Contract(CONTRACT_ADDRESS, CONTRACT_ABI, signer)
        setContract(contractInstance)
        
        setStatus(`✅ Connected to wallet: ${account.slice(0, 6)}...${account.slice(-4)}`)
        addActivity(`🔗 Wallet connected: ${account.slice(0, 6)}...${account.slice(-4)}`, 'success', '🔗')
        
        // Navigate to dashboard after successful connection
        navigate('/dashboard')
        
        // Fetch pending tasks from contract
        await fetchPendingTasks()
      } else {
        setStatus(`❌ MetaMask not found! Please install MetaMask.`)
        addActivity('❌ MetaMask not found', 'error', '❌')
      }
    } catch (error) {
      console.error('Connection failed:', error)
      setStatus(`❌ Connection failed: ${error.message}`)
      addActivity(`❌ Connection failed: ${error.message}`, 'error', '❌')
    }
  }

  // Disconnect wallet
  const disconnectWallet = () => {
    setProvider(null)
    setSigner(null)
    setAccount('')
    setIsConnected(false)
    setContract(null)
    setStatus('')
    addActivity('🔌 Wallet disconnected', 'info', '🔌')
    navigate('/')
  }

  // Fetch pending tasks from blockchain
  const fetchPendingTasks = async () => {
    if (!contract) return
    
    try {
      const tasks = await contract.getPendingTasks()
      setPendingTasks(tasks.map(task => ({
        id: task.id.toNumber(),
        title: task.taskType,
        description: `Task #${task.id.toNumber()}: ${task.taskType}`,
        risk: task.riskTier === 0 ? 'GREEN' : task.riskTier === 1 ? 'AMBER' : 'RED',
        timestamp: new Date(task.timestamp.toNumber() * 1000).toISOString()
      })))
    } catch (error) {
      console.error('Failed to fetch pending tasks:', error)
    }
  }

  // Approve task
  const approveTask = async (taskId) => {
    // Validation checks
    if (!isConnected) {
      setStatus(`❌ Error: Wallet not connected! Please connect your wallet first.`)
      addActivity(`❌ Approval failed: Wallet not connected`, 'error', '🚫')
      return
    }
    
    if (!contract) {
      setStatus(`❌ Error: Smart contract not initialized! Please reconnect your wallet.`)
      addActivity(`❌ Approval failed: Contract not available`, 'error', '🚫')
      return
    }
    
    if (!pendingTasks.find(task => task.id === taskId)) {
      setStatus(`❌ Error: Task #${taskId} not found or already processed!`)
      addActivity(`❌ Approval failed: Invalid task ID`, 'error', '🚫')
      return
    }

    try {
      setLoading(true)
      const timestamp = new Date().toLocaleTimeString()
      
      setBlockchainActivity(prev => [{
        type: 'approval',
        action: 'Government Approval Transaction',
        status: 'PENDING',
        taskId: taskId.toString(),
        timestamp: timestamp,
        gasUsed: 'Calculating...',
        icon: '✅'
      }, ...prev]);
      
      const tx = await contract.approveTask(taskId)
      const receipt = await tx.wait()
      
      setBlockchainActivity(prev => {
        const updated = [...prev];
        if (updated[0] && updated[0].type === 'approval') {
          updated[0] = {
            ...updated[0],
            status: 'CONFIRMED',
            gasUsed: receipt.gasUsed.toString(),
            blockNumber: receipt.blockNumber,
            txHash: receipt.transactionHash.substring(0, 12) + '...'
          };
        }
        return updated;
      });
      
      setStatus(`✅ Task ${taskId} approved!`)
      addActivity(`✅ Government approved task #${taskId}`, 'approved', '🏛️')
      await fetchPendingTasks()
    } catch (error) {
      console.error('Approval failed:', error)
      setStatus(`❌ Failed to approve task: ${error.message}`)
      addActivity(`❌ Blockchain error: ${error.message}`, 'error', '🚫')
    }
    setLoading(false)
  }

  // Reject task
  const rejectTask = async (taskId) => {
    // Validation checks
    if (!isConnected) {
      setStatus(`❌ Error: Wallet not connected! Please connect your wallet first.`)
      addActivity(`❌ Rejection failed: Wallet not connected`, 'error', '🚫')
      return
    }
    
    if (!contract) {
      setStatus(`❌ Error: Smart contract not initialized! Please reconnect your wallet.`)
      addActivity(`❌ Rejection failed: Contract not available`, 'error', '🚫')
      return
    }
    
    if (!pendingTasks.find(task => task.id === taskId)) {
      setStatus(`❌ Error: Task #${taskId} not found or already processed!`)
      addActivity(`❌ Rejection failed: Invalid task ID`, 'error', '🚫')
      return
    }

    try {
      setLoading(true)
      const timestamp = new Date().toLocaleTimeString()
      
      setBlockchainActivity(prev => [{
        type: 'rejection',
        action: 'Government Rejection Transaction',
        status: 'PENDING',
        taskId: taskId.toString(),
        timestamp: timestamp,
        gasUsed: 'Calculating...',
        icon: '❌'
      }, ...prev]);
      
      const tx = await contract.rejectTask(taskId, "Government denied")
      const receipt = await tx.wait()
      
      setBlockchainActivity(prev => {
        const updated = [...prev];
        if (updated[0] && updated[0].type === 'rejection') {
          updated[0] = {
            ...updated[0],
            status: 'CONFIRMED',
            gasUsed: receipt.gasUsed.toString(),
            blockNumber: receipt.blockNumber,
            txHash: receipt.transactionHash.substring(0, 12) + '...'
          };
        }
        return updated;
      });
      
      setStatus(`❌ Task ${taskId} rejected!`)
      addActivity(`❌ Government rejected task #${taskId}`, 'rejected', '🏛️')
      await fetchPendingTasks()
    } catch (error) {
      console.error('Rejection failed:', error)
      setStatus(`❌ Failed to reject task: ${error.message}`)
      addActivity(`❌ Blockchain error: ${error.message}`, 'error', '🚫')
    }
    setLoading(false)
  }

  // Add new task function
  const addNewTask = async () => {
    if (!newTask.title || !newTask.description) return

    try {
      setLoading(true)
      
      const task = {
        id: Date.now(),
        title: newTask.title,
        description: newTask.description,
        risk: newTask.risk,
        timestamp: new Date().toISOString(),
        autoApprove: newTask.autoApprove
      }

      setPendingTasks(prev => [...prev, task])
      addActivity(`📝 New ${newTask.risk} risk task added: ${newTask.title}`, 'task_added', '📝')
      
      // Reset form
      setNewTask({ title: '', description: '', risk: 'GREEN', autoApprove: true })
      setStatus(`✅ Task "${task.title}" added successfully`)
    } catch (error) {
      console.error('Failed to add task:', error)
      setStatus(`❌ Failed to add task: ${error.message}`)
    }
    
    setLoading(false)
  }

  return (
    <Routes>
      <Route path="/" element={
        !isConnected ? (
          <LandingPage connectWallet={connectWallet} />
        ) : (
          <Navigate to="/dashboard" replace />
        )
      } />
      <Route path="/dashboard" element={
        isConnected ? (
          <Dashboard 
            account={account}
            isConnected={isConnected}
            contract={contract}
            loading={loading}
            status={status}
            activities={activities}
            pendingTasks={pendingTasks}
            approveTask={approveTask}
            rejectTask={rejectTask}
            disconnectWallet={disconnectWallet}
            blockchainActivity={blockchainActivity}
            addNewTask={addNewTask}
            newTask={newTask}
            setNewTask={setNewTask}
          />
        ) : (
          <Navigate to="/" replace />
        )
      } />
      <Route path="/laws" element={
        isConnected ? (
          <Laws 
            account={account}
            disconnectWallet={disconnectWallet}
          />
        ) : (
          <Navigate to="/" replace />
        )
      } />
      <Route path="/government" element={
        isConnected ? (
          <GovernmentDashboard />
        ) : (
          <Navigate to="/" replace />
        )
      } />
      <Route path="/enterprise" element={
        isConnected ? (
          <EnterpriseGovernance />
        ) : (
          <Navigate to="/" replace />
        )
      } />
      <Route path="/cost-analysis" element={
        isConnected ? (
          <CostFeasibilityAnalysis />
        ) : (
          <Navigate to="/" replace />
        )
      } />
      <Route path="/blockchain-monitor" element={
        isConnected ? (
          <BlockchainMonitor />
        ) : (
          <Navigate to="/" replace />
        )
      } />
      <Route path="/robot-simulator" element={
        isConnected ? (
          <AdvancedRobotSimulator />
        ) : (
          <Navigate to="/" replace />
        )
      } />
      <Route path="/risk-assessment" element={
        isConnected ? (
          <AIRiskAssessment />
        ) : (
          <Navigate to="/" replace />
        )
      } />
      <Route path="/robot-terminal" element={
        isConnected ? (
          <IndustryRobotTerminal />
        ) : (
          <Navigate to="/" replace />
        )
      } />
    </Routes>
  )
}

// Main App wrapper with Router
function App() {
  return (
    <Router>
      <AppContent />
    </Router>
  )
}

export default App
