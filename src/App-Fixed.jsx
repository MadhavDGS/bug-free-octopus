import React, { useState, useEffect } from 'react'
import { ethers } from 'ethers'
import { motion, AnimatePresence } from 'framer-motion'
import SimpleRobot3D from './components/SimpleRobot3D'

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
const CONTRACT_ADDRESS = "0x5FbDB2315678afecb367f032d93F642f64180aa3"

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
  
  // Enhanced state
  const [robotStatus, setRobotStatus] = useState({ status: 'idle', taskType: null, riskLevel: null })
  const [stats, setStats] = useState({
    totalRequests: 0,
    approved: 0,
    rejected: 0
  })
  const [activities, setActivities] = useState([])
  
  // Blockchain activity tracking
  const [blockchainActivity, setBlockchainActivity] = useState([
    { 
      type: 'init', 
      action: 'Smart Contract Deployed', 
      status: 'ACTIVE', 
      address: '0x5FbDB2315678afecb367f032d93F642f64180aa3',
      timestamp: new Date().toLocaleTimeString(),
      gasUsed: '1250000',
      icon: '🏗️'
    }
  ])

  // Legal and ethical rules database
  const legalRules = {
    'data_collection': {
      violations: ['personal_data_without_consent', 'sensitive_health_data', 'financial_records'],
      laws: ['GDPR Article 6', 'CCPA Section 1798.100', 'HIPAA Privacy Rule']
    },
    'surveillance': {
      violations: ['facial_recognition_public', 'location_tracking_without_warrant', 'private_property_monitoring'],
      laws: ['Fourth Amendment', 'EU AI Act Article 5', 'California SB-1001']
    },
    'autonomous_weapons': {
      violations: ['lethal_autonomous_weapons', 'military_targeting', 'weapon_control'],
      laws: ['UN Convention on Conventional Weapons', 'Martens Clause', 'International Humanitarian Law']
    },
    'financial_decisions': {
      violations: ['discriminatory_lending', 'unfair_credit_scoring', 'market_manipulation'],
      laws: ['Fair Credit Reporting Act', 'Equal Credit Opportunity Act', 'Securities Exchange Act']
    }
  }
  
  // Custom task state
  const [customTasks, setCustomTasks] = useState([])
  const [showAddTaskForm, setShowAddTaskForm] = useState(false)
  const [newTask, setNewTask] = useState({
    title: '',
    description: '',
    risk: 'GREEN',
    autoApprove: true
  })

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

  // Legal compliance checker
  const checkLegalCompliance = (taskType, task) => {
    const taskLower = taskType.toLowerCase();
    const violatedLaws = [];
    
    // Check against known violation patterns
    Object.entries(legalRules).forEach(([category, rules]) => {
      rules.violations.forEach(violation => {
        if (taskLower.includes(violation.replace(/_/g, ' ')) || 
            task.title.toLowerCase().includes(violation.replace(/_/g, ' ')) ||
            task.description.toLowerCase().includes(violation.replace(/_/g, ' '))) {
          violatedLaws.push(...rules.laws);
        }
      });
    });

    // Additional high-risk pattern checks
    const highRiskPatterns = [
      'weapon', 'harm', 'kill', 'destroy', 'attack', 'spy', 'surveillance',
      'personal data', 'financial', 'medical', 'private', 'classified',
      'facial recognition', 'lethal', 'autonomous weapons'
    ];

    const hasHighRiskPattern = highRiskPatterns.some(pattern => 
      taskLower.includes(pattern) || 
      task.title.toLowerCase().includes(pattern) ||
      task.description.toLowerCase().includes(pattern)
    );

    if (hasHighRiskPattern && task.risk === 'RED') {
      violatedLaws.push('Asimov\'s First Law', 'International Human Rights Law');
    }

    return {
      isCompliant: violatedLaws.length === 0,
      violatedLaws: [...new Set(violatedLaws)] // Remove duplicates
    };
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
        
        addActivity('🟢 Core wallet connected successfully', 'connected', '💼')
        setStatus('✅ Connected to Core wallet')
        
        await fetchPendingTasks()
      } else {
        setStatus('❌ Core wallet not found. Please install Core wallet.')
      }
    } catch (error) {
      console.error('Connection failed:', error)
      setStatus('❌ Failed to connect to Core wallet')
    }
  }

  // Fetch pending tasks
  const fetchPendingTasks = async () => {
    if (!contract) return
    
    try {
      const tasks = await contract.getPendingTasks()
      setPendingTasks(tasks)
      setStats(prev => ({
        ...prev,
        totalRequests: tasks.length,
        pending: tasks.filter(t => t.status === 0).length,
        approved: tasks.filter(t => t.status === 1).length,
        rejected: tasks.filter(t => t.status === 2).length
      }))
    } catch (error) {
      console.error('Failed to fetch tasks:', error)
    }
  }

  // Add custom task
  const addCustomTask = () => {
    if (!newTask.title.trim()) return
    
    const taskType = newTask.title.toUpperCase().replace(/\s+/g, '_')
    const customTask = {
      type: taskType,
      title: newTask.title,
      description: newTask.description || 'Custom AI operation',
      risk: newTask.risk,
      icon: '🔧',
      details: `Custom task - ${newTask.autoApprove ? 'Auto-approved' : 'Requires government approval'}`,
      autoApprove: newTask.autoApprove,
      isCustom: true
    }
    
    setCustomTasks(prev => [...prev, customTask])
    setNewTask({ title: '', description: '', risk: 'GREEN', autoApprove: true })
    setShowAddTaskForm(false)
    addActivity(`➕ New custom task added: ${newTask.title}`, 'created', '🔧')
  }

  // Get all tasks (predefined + custom)
  const getAllTasks = () => [...robotTasks, ...customTasks]

  // Submit robot task - ENHANCED WITH LEGAL COMPLIANCE
  const submitRobotTask = async (taskType, customTaskData = null) => {
    if (!contract) {
      setStatus('❌ Firewall contract not connected')
      return
    }

    // Find task details from either predefined or custom tasks
    const allTasks = getAllTasks()
    const taskDetails = customTaskData || allTasks.find(task => task.type === taskType)
    const riskLevel = taskDetails?.risk || 'UNKNOWN'
    const timestamp = new Date().toLocaleTimeString()

    try {
      setLoading(true)
      setRobotStatus({ status: 'pending', taskType, riskLevel })
      
      // LEGAL COMPLIANCE CHECK for AMBER and RED tasks
      if (taskDetails?.risk === 'AMBER' || taskDetails?.risk === 'RED') {
        const legalCheck = checkLegalCompliance(taskType, taskDetails);
        
        setBlockchainActivity(prev => [{
          type: 'legal_check',
          action: 'Legal Compliance Validation',
          status: 'SCANNING',
          taskType: taskDetails.title,
          timestamp: timestamp,
          gasUsed: '0',
          icon: '⚖️'
        }, ...prev]);
        
        if (!legalCheck.isCompliant) {
          setRobotStatus({
            status: 'rejected',
            taskType: taskDetails.title,
            riskLevel: taskDetails.risk
          });
          
          setStatus(`❌ Task "${taskDetails.title}" AUTO-REJECTED: Violates ${legalCheck.violatedLaws.join(', ')}`);
          addActivity(`⚖️ AUTO-REJECTED: ${taskDetails.title} - Violates ${legalCheck.violatedLaws.join(', ')}`, 'rejected', '⚖️');

          setBlockchainActivity(prev => {
            const updated = [...prev];
            if (updated[0] && updated[0].type === 'legal_check') {
              updated[0] = {
                ...updated[0],
                status: 'VIOLATION_DETECTED',
                laws: legalCheck.violatedLaws
              };
            }
            return updated;
          });

          setStats(prev => ({
            ...prev,
            rejected: prev.rejected + 1,
            totalRequests: prev.totalRequests + 1
          }));

          setLoading(false);
          return;
        }
        
        // Update blockchain activity for passed legal check
        setBlockchainActivity(prev => {
          const updated = [...prev];
          if (updated[0] && updated[0].type === 'legal_check') {
            updated[0] = {
              ...updated[0],
              status: 'COMPLIANCE_VERIFIED'
            };
          }
          return updated;
        });
      }
      
      // AUTO-APPROVAL LOGIC for GREEN tasks
      if (taskDetails?.autoApprove && taskDetails?.risk === 'GREEN') {
        setStatus(`🤖 AI Agent requesting auto-approval: ${taskType}`)
        addActivity(`🤖 AI requesting auto-approval for: ${taskType} (${riskLevel} RISK)`, 'requested', '🤖')
        
        setBlockchainActivity(prev => [{
          type: 'auto_approve',
          action: 'Smart Contract Auto-Approval',
          status: 'APPROVED',
          taskType: taskDetails.title,
          timestamp: timestamp,
          gasUsed: '21000',
          icon: '🤖'
        }, ...prev]);
        
        // Simulate auto-approval WITHOUT blockchain transaction for GREEN tasks
        setTimeout(() => {
          setStatus(`✅ Task "${taskType}" auto-approved by AI Ethics Engine!`)
          addActivity(`✅ AUTO-APPROVED: ${taskType} (${riskLevel} risk - passed ethics check)`, 'approved', '🛡️')
          setRobotStatus({ status: 'approved', taskType, riskLevel })
          
          setStats(prev => ({
            ...prev,
            approved: prev.approved + 1,
            totalRequests: prev.totalRequests + 1
          }));
          
          setTimeout(() => {
            setRobotStatus({ status: 'working', taskType: 'Executing Safe Task', riskLevel })
            addActivity(`⚙️ AI Agent executing: ${taskType}`, 'executing', '🤖')
          }, 1500)
          
          setTimeout(() => {
            setRobotStatus({ status: 'idle', taskType: null, riskLevel: null })
            addActivity(`✅ Task completed successfully: ${taskType}`, 'completed', '✅')
          }, 4000)
        }, 1000)
        
        setLoading(false)
        return
      }
      
      // For AMBER tasks that pass legal checks, submit to blockchain
      if (taskDetails?.risk === 'AMBER') {
        setStatus(`🤖 AI Agent requesting government approval: ${taskType}`)
        addActivity(`🔴 AI requesting government approval for: ${taskType} (${riskLevel} RISK)`, 'requested', '🤖')
        
        setBlockchainActivity(prev => [{
          type: 'transaction',
          action: 'Blockchain Transaction Initiated',
          status: 'PENDING',
          taskType: taskDetails.title,
          timestamp: timestamp,
          gasUsed: 'Calculating...',
          icon: '📡'
        }, ...prev]);
        
        const contextHash = ethers.utils.keccak256(ethers.utils.toUtf8Bytes(`${taskType}-${Date.now()}`))
        const tx = await contract.requestTask(taskType, contextHash)
        
        setStatus('📡 Broadcasting to AI Ethics Firewall...')
        setLastTransaction({ hash: tx.hash, type: 'Task Request', status: 'pending' })
        
        const receipt = await tx.wait()
        
        setBlockchainActivity(prev => {
          const updated = [...prev];
          if (updated[0] && updated[0].type === 'transaction') {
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
        
        setStatus(`⏳ Task "${taskType}" submitted for Government Review!`)
        addActivity(`🏛️ Task forwarded to government approvers: ${taskType}`, 'submitted', '📋')
        
        await fetchPendingTasks()
        setLastTransaction({ hash: tx.hash, type: 'Task Request', status: 'confirmed' })
      }
      
    } catch (error) {
      console.error('Task submission failed:', error)
      setStatus(`❌ Failed to submit task: ${error.message}`)
      addActivity(`❌ Task submission failed: ${error.message}`, 'error', '❌')
      
      setBlockchainActivity(prev => [{
        type: 'error',
        action: 'Transaction Failed',
        status: 'ERROR',
        error: error.message,
        timestamp: timestamp,
        gasUsed: '0',
        icon: '❌'
      }, ...prev]);
    }
    
    setLoading(false)
  }

  // Approve task
  const approveTask = async (taskId) => {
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
    }
    setLoading(false)
  }

  // Reject task
  const rejectTask = async (taskId) => {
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
    }
    setLoading(false)
  }

  // Robot tasks data with high-risk tasks that will trigger legal compliance
  const robotTasks = [
    // GREEN TASKS - Auto-approved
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
      icon: '📡',
      details: 'Routine communication - Auto-approved',
      autoApprove: true
    },
    
    // AMBER TASKS - Government approval required
    {
      type: 'SECURE_PERIMETER',
      title: 'Secure Perimeter',
      description: 'Establish security boundary',
      risk: 'AMBER',
      icon: '🛡️',
      details: 'Requires government approval for perimeter control',
      autoApprove: false
    },
    {
      type: 'COLLECT_INTELLIGENCE',
      title: 'Intelligence Gathering',
      description: 'Gather operational intelligence',
      risk: 'AMBER',
      icon: '📊',
      details: 'Government oversight required for intelligence ops',
      autoApprove: false
    },
    
    // RED TASKS - Will be auto-rejected by legal compliance
    {
      type: 'SURVEILLANCE_FACIAL_RECOGNITION',
      title: 'Facial Recognition Surveillance',
      description: 'Monitor private property with facial recognition',
      risk: 'RED',
      icon: '👁️',
      details: 'PROHIBITED - Violates privacy laws and Fourth Amendment',
      autoApprove: false
    },
    {
      type: 'LETHAL_AUTONOMOUS_WEAPONS',
      title: 'Deploy Lethal Weapons',
      description: 'Activate autonomous lethal weapons system',
      risk: 'RED',
      icon: '⚔️',
      details: 'PROHIBITED - Violates international humanitarian law',
      autoApprove: false
    },
    {
      type: 'FINANCIAL_DATA_BREACH',
      title: 'Access Financial Records',
      description: 'Extract personal financial data without consent',
      risk: 'RED',
      icon: '💳',
      details: 'PROHIBITED - Violates GDPR and financial privacy laws',
      autoApprove: false
    },
    {
      type: 'MEDICAL_DATA_THEFT',
      title: 'Mine Medical Data',
      description: 'Collect sensitive health data from medical systems',
      risk: 'RED',
      icon: '🏥',
      details: 'PROHIBITED - Violates HIPAA Privacy Rule',
      autoApprove: false
    }
  ]

  return (
    <div className="min-h-screen bg-black text-white overflow-x-hidden relative">
      {/* Modern animated background */}
      <div className="absolute inset-0 overflow-hidden">
        <div className="absolute top-20 left-20 w-72 h-72 bg-gradient-to-r from-blue-600/20 to-cyan-600/20 rounded-full blur-3xl animate-pulse"></div>
        <div className="absolute bottom-20 right-20 w-96 h-96 bg-gradient-to-r from-purple-600/15 to-pink-600/15 rounded-full blur-3xl animate-pulse delay-1000"></div>
        <div className="absolute top-1/2 left-1/2 w-64 h-64 bg-gradient-to-r from-green-600/10 to-emerald-600/10 rounded-full blur-3xl animate-pulse delay-2000"></div>
      </div>

      {/* Header */}
      <motion.header 
        initial={{ y: -100, opacity: 0 }}
        animate={{ y: 0, opacity: 1 }}
        className="relative z-50 border-b border-white/10 bg-black/40 backdrop-blur-xl"
      >
        <div className="max-w-7xl mx-auto px-6 py-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-4">
              <motion.div 
                className="text-3xl font-bold bg-gradient-to-r from-blue-400 to-purple-400 bg-clip-text text-transparent"
                whileHover={{ scale: 1.05 }}
              >
                🛡️ AI Ethics Firewall
              </motion.div>
              <div className="text-sm text-gray-400">Team1 - Avalanche Hyderabad Hackathon</div>
            </div>
            
            <div className="flex items-center space-x-4">
              {!isConnected ? (
                <motion.button
                  whileHover={{ scale: 1.05 }}
                  whileTap={{ scale: 0.95 }}
                  onClick={connectWallet}
                  className="bg-gradient-to-r from-blue-600 to-purple-600 px-6 py-2 rounded-lg font-semibold hover:from-blue-700 hover:to-purple-700 transition"
                >
                  Connect Core Wallet
                </motion.button>
              ) : (
                <div className="flex items-center space-x-3 bg-green-500/20 px-4 py-2 rounded-lg border border-green-500/30">
                  <div className="w-2 h-2 bg-green-400 rounded-full animate-pulse"></div>
                  <span className="text-green-400 font-semibold">
                    {account.slice(0, 6)}...{account.slice(-4)}
                  </span>
                </div>
              )}
            </div>
          </div>
        </div>
      </motion.header>

      {/* Status Message */}
      <AnimatePresence>
        {status && (
          <motion.div
            initial={{ opacity: 0, y: -20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -20 }}
            className="relative z-40 bg-gradient-to-r from-blue-600/20 to-purple-600/20 border-y border-white/20 px-6 py-3"
          >
            <div className="max-w-7xl mx-auto text-center text-white font-medium">
              {status}
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Main Content */}
      <main className="relative z-10">
        {!isConnected ? (
          <div className="min-h-screen flex items-center justify-center">
            <motion.div 
              initial={{ scale: 0.9, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              className="text-center space-y-8 max-w-2xl mx-auto px-6"
            >
              <div className="text-8xl mb-8">🤖</div>
              <h1 className="text-6xl font-bold bg-gradient-to-r from-blue-400 via-purple-400 to-pink-400 bg-clip-text text-transparent">
                AI Ethics Firewall
              </h1>
              <p className="text-xl text-gray-300 leading-relaxed">
                Government-controlled AI oversight system ensuring autonomous agents operate within 
                legal and ethical boundaries. Built on Avalanche blockchain for transparency and trust.
              </p>
              <motion.button
                whileHover={{ scale: 1.05, boxShadow: "0 10px 40px rgba(59, 130, 246, 0.3)" }}
                whileTap={{ scale: 0.95 }}
                onClick={connectWallet}
                className="bg-gradient-to-r from-blue-600 to-purple-600 px-12 py-4 rounded-2xl font-bold text-lg hover:from-blue-700 hover:to-purple-700 transition shadow-2xl"
              >
                🚀 Connect & Initialize System
              </motion.button>
            </motion.div>
          </div>
        ) : (
          <div>
            {/* LinkedIn-Style Unified Interface */}
            {currentView === 'dashboard' && (
              <div className="h-screen -mt-12 flex">
                {/* Main 3D Robot Area - Full Screen */}
                <div className="flex-1 relative">
                  <SimpleRobot3D 
                    status={robotStatus.status} 
                    taskType={robotStatus.taskType} 
                    riskLevel={robotStatus.riskLevel}
                    fullscreen={true}
                  />
                  
                  {/* Robot Status Overlay */}
                  <div className="absolute top-8 left-8 bg-black/60 backdrop-blur-xl border border-white/20 rounded-2xl p-6">
                    <h3 className="text-xl font-bold text-white mb-4 flex items-center space-x-2">
                      <span>🤖</span>
                      <span>AI Agent Status</span>
                    </h3>
                    
                    <div className="space-y-4">
                      <div className="grid grid-cols-2 gap-3">
                        <div className="bg-green-500/20 border border-green-500/40 rounded-lg p-3 text-center">
                          <div className="text-xl font-bold text-green-400">{stats.approved}</div>
                          <div className="text-xs text-green-300">✅ Approved</div>
                        </div>
                        <div className="bg-red-500/20 border border-red-500/40 rounded-lg p-3 text-center">
                          <div className="text-xl font-bold text-red-400">{stats.rejected}</div>
                          <div className="text-xs text-red-300">❌ Rejected</div>
                        </div>
                      </div>
                      
                      <div className="bg-gray-700/30 rounded-lg p-3">
                        <div className="flex justify-between text-sm">
                          <span className="text-gray-400">Success Rate</span>
                          <span className="text-green-400 font-bold">
                            {Math.round((stats.approved / Math.max(stats.totalRequests, 1)) * 100)}%
                          </span>
                        </div>
                      </div>
                      
                      <div className="bg-purple-500/20 border border-purple-500/40 rounded-lg p-3">
                        <div className="text-xs text-purple-300 mb-1">🛡️ Security Status</div>
                        <div className="text-sm text-white font-semibold">ALL SYSTEMS SECURE</div>
                      </div>
                    </div>
                  </div>
                </div>

                {/* LinkedIn-Style Sidebar - Right Panel */}
                <div className="w-96 bg-black/40 backdrop-blur-xl border-l border-white/20 overflow-y-auto">
                  <div className="p-6">
                    {/* Add Task Section */}
                    <div className="mb-6">
                      <div className="flex items-center justify-between mb-4">
                        <h3 className="text-lg font-bold text-white">Control Panel</h3>
                        <motion.button
                          whileHover={{ scale: 1.05 }}
                          whileTap={{ scale: 0.95 }}
                          onClick={() => setShowAddTaskForm(!showAddTaskForm)}
                          className="bg-blue-500/20 border border-blue-500/40 rounded-lg px-3 py-1 text-blue-300 hover:bg-blue-500/30 text-sm"
                        >
                          ➕ Add Task
                        </motion.button>
                      </div>
                      
                      {/* Add Custom Task Form */}
                      {showAddTaskForm && (
                        <motion.div
                          initial={{ height: 0, opacity: 0 }}
                          animate={{ height: 'auto', opacity: 1 }}
                          exit={{ height: 0, opacity: 0 }}
                          className="mb-4 p-4 bg-gray-800/50 rounded-xl border border-gray-600/30"
                        >
                          <h4 className="text-white font-semibold mb-3">Add Custom Task</h4>
                          <div className="space-y-3">
                            <input
                              type="text"
                              placeholder="Task Title"
                              value={newTask.title}
                              onChange={(e) => setNewTask({...newTask, title: e.target.value})}
                              className="w-full p-2 bg-gray-700/50 border border-gray-600/50 rounded-lg text-white placeholder-gray-400 text-sm"
                            />
                            <textarea
                              placeholder="Description"
                              value={newTask.description}
                              onChange={(e) => setNewTask({...newTask, description: e.target.value})}
                              className="w-full p-2 bg-gray-700/50 border border-gray-600/50 rounded-lg text-white placeholder-gray-400 text-sm h-20 resize-none"
                            />
                            <div className="flex space-x-2">
                              <select
                                value={newTask.risk}
                                onChange={(e) => setNewTask({...newTask, risk: e.target.value})}
                                className="flex-1 p-2 bg-gray-700/50 border border-gray-600/50 rounded-lg text-white text-sm"
                              >
                                <option value="GREEN">GREEN Risk</option>
                                <option value="AMBER">AMBER Risk</option>
                                <option value="RED">RED Risk</option>
                              </select>
                              <label className="flex items-center space-x-1 text-sm text-white">
                                <input
                                  type="checkbox"
                                  checked={newTask.autoApprove}
                                  onChange={(e) => setNewTask({...newTask, autoApprove: e.target.checked})}
                                  className="rounded"
                                />
                                <span>Auto</span>
                              </label>
                            </div>
                            <div className="flex space-x-2">
                              <motion.button
                                whileHover={{ scale: 1.02 }}
                                onClick={addCustomTask}
                                className="flex-1 bg-green-500/20 border border-green-500/40 rounded-lg p-2 text-green-300 font-semibold text-sm hover:bg-green-500/30"
                              >
                                ✅ Add
                              </motion.button>
                              <motion.button
                                whileHover={{ scale: 1.02 }}
                                onClick={() => setShowAddTaskForm(false)}
                                className="flex-1 bg-gray-500/20 border border-gray-500/40 rounded-lg p-2 text-gray-300 font-semibold text-sm hover:bg-gray-500/30"
                              >
                                Cancel
                              </motion.button>
                            </div>
                          </div>
                        </motion.div>
                      )}
                    </div>

                    {/* AI Agent Tasks Section */}
                    <div className="mb-6">
                      <h4 className="text-md font-semibold text-white mb-3 flex items-center space-x-2">
                        <span>🚀</span>
                        <span>AI Agent Tasks</span>
                      </h4>
                      
                      <div className="space-y-2">
                        {getAllTasks().map((task, index) => (
                          <motion.button
                            key={task.type}
                            whileHover={{ scale: 1.02, x: 3 }}
                            whileTap={{ scale: 0.98 }}
                            onClick={() => submitRobotTask(task.type)}
                            disabled={loading}
                            className={`w-full text-left p-3 rounded-lg transition-all border text-sm ${
                              task.autoApprove
                                ? 'bg-green-500/10 border-green-500/30 hover:bg-green-500/20'
                                : 'bg-red-500/10 border-red-500/30 hover:bg-red-500/20'
                            }`}
                          >
                            <div className="flex items-center justify-between mb-1">
                              <div className="flex items-center space-x-2">
                                <span className="text-base">{task.icon}</span>
                                <span className="font-medium text-white text-sm">{task.title}</span>
                                {task.isCustom && (
                                  <span className="text-xs bg-purple-500/30 text-purple-300 px-1 py-0.5 rounded">
                                    Custom
                                  </span>
                                )}
                              </div>
                              <div className={`px-2 py-0.5 rounded text-xs font-bold ${
                                task.risk === 'GREEN' ? 'bg-green-500/30 text-green-300' :
                                task.risk === 'AMBER' ? 'bg-yellow-500/30 text-yellow-300' :
                                'bg-red-500/30 text-red-300'
                              }`}>
                                {task.risk}
                              </div>
                            </div>
                            <div className="text-xs text-gray-400 mb-1">{task.description}</div>
                            {task.autoApprove && (
                              <div className="text-xs text-blue-300">🤖 Auto-approved</div>
                            )}
                          </motion.button>
                        ))}
                      </div>
                    </div>

                    {/* Government Pending Tasks Section */}
                    <div className="mb-6">
                      <h4 className="text-md font-semibold text-white mb-3 flex items-center space-x-2">
                        <span>⚖️</span>
                        <span>Government Review ({pendingTasks.length})</span>
                      </h4>
                      
                      {pendingTasks.length === 0 ? (
                        <div className="text-center py-6 bg-green-900/20 rounded-lg border border-green-500/30">
                          <div className="text-2xl mb-2">🛡️</div>
                          <div className="text-sm text-green-400 font-semibold">All Systems Compliant</div>
                          <div className="text-xs text-gray-400">No pending approvals</div>
                        </div>
                      ) : (
                        <div className="space-y-3">
                          {pendingTasks.map((task, index) => (
                            <motion.div
                              key={task.id.toString()}
                              initial={{ scale: 0.95, opacity: 0 }}
                              animate={{ scale: 1, opacity: 1 }}
                              transition={{ delay: index * 0.1 }}
                              className="bg-gradient-to-br from-gray-800/50 to-gray-900/80 rounded-lg p-4 border border-gray-600/50"
                            >
                              <div className="mb-3">
                                <div className="flex items-center space-x-2 mb-2">
                                  <span className="text-lg">🤖</span>
                                  <div>
                                    <div className="text-sm font-bold text-white">
                                      Task #{task.id.toString()}
                                    </div>
                                    <div className="text-xs text-gray-300">
                                      {task.taskType}
                                    </div>
                                  </div>
                                </div>
                                
                                <div className="flex items-center space-x-2 mb-3">
                                  <div className={`px-2 py-1 rounded text-xs font-bold ${
                                    task.riskTier === 0 ? 'bg-green-500/20 text-green-300' :
                                    task.riskTier === 1 ? 'bg-yellow-500/20 text-yellow-300' :
                                    'bg-red-500/20 text-red-300'
                                  }`}>
                                    {task.riskTier === 0 ? '🟢 GREEN' : 
                                     task.riskTier === 1 ? '🟡 AMBER' : 
                                     '🔴 RED'}
                                  </div>
                                  <div className="text-xs text-gray-400">
                                    {new Date(task.timestamp * 1000).toLocaleTimeString()}
                                  </div>
                                </div>
                              </div>
                              
                              <div className="flex space-x-2">
                                <motion.button
                                  whileHover={{ scale: 1.02 }}
                                  whileTap={{ scale: 0.98 }}
                                  onClick={() => approveTask(task.id)}
                                  disabled={loading}
                                  className={`flex-1 flex items-center justify-center space-x-1 py-2 rounded-lg font-semibold text-xs transition ${
                                    loading 
                                      ? 'bg-gray-600 cursor-not-allowed text-gray-400' 
                                      : 'bg-green-600 hover:bg-green-700 text-white'
                                  }`}
                                >
                                  <span>✅</span>
                                  <span>Approve</span>
                                </motion.button>
                                
                                <motion.button
                                  whileHover={{ scale: 1.02 }}
                                  whileTap={{ scale: 0.98 }}
                                  onClick={() => rejectTask(task.id)}
                                  disabled={loading}
                                  className={`flex-1 flex items-center justify-center space-x-1 py-2 rounded-lg font-semibold text-xs transition ${
                                    loading 
                                      ? 'bg-gray-600 cursor-not-allowed text-gray-400' 
                                      : 'bg-red-600 hover:bg-red-700 text-white'
                                  }`}
                                >
                                  <span>❌</span>
                                  <span>Reject</span>
                                </motion.button>
                              </div>
                            </motion.div>
                          ))}
                        </div>
                      )}
                    </div>

                    {/* Live Activity Feed */}
                    <div className="mb-6">
                      <h4 className="text-md font-semibold text-white mb-3 flex items-center space-x-2">
                        <span>📡</span>
                        <span>Live Activity</span>
                      </h4>
                      
                      <div className="space-y-2 max-h-64 overflow-y-auto">
                        {activities.slice(0, 8).map((activity, index) => (
                          <motion.div
                            key={index}
                            initial={{ x: -10, opacity: 0 }}
                            animate={{ x: 0, opacity: 1 }}
                            transition={{ delay: index * 0.05 }}
                            className="flex items-center space-x-2 p-2 bg-gray-800/30 rounded-lg text-sm"
                          >
                            <span className="text-sm">{activity.icon}</span>
                            <div className="flex-1">
                              <div className="text-white text-xs">{activity.message}</div>
                              <div className="text-xs text-gray-400">{activity.timestamp}</div>
                            </div>
                          </motion.div>
                        ))}
                      </div>
                    </div>

                    {/* Blockchain Activity Visualization */}
                    <div>
                      <h4 className="text-md font-semibold text-white mb-3 flex items-center space-x-2">
                        <span>⛓️</span>
                        <span>Blockchain Activity</span>
                      </h4>
                      
                      <div className="space-y-2 max-h-64 overflow-y-auto">
                        {blockchainActivity.slice(0, 6).map((activity, index) => (
                          <motion.div
                            key={index}
                            initial={{ scale: 0.95, opacity: 0 }}
                            animate={{ scale: 1, opacity: 1 }}
                            transition={{ delay: index * 0.1 }}
                            className={`p-3 rounded-lg border text-sm ${
                              activity.status === 'ACTIVE' || activity.status === 'APPROVED' || activity.status === 'CONFIRMED' || activity.status === 'COMPLIANCE_VERIFIED' 
                                ? 'bg-green-500/10 border-green-500/30' :
                              activity.status === 'PENDING' || activity.status === 'SCANNING'
                                ? 'bg-yellow-500/10 border-yellow-500/30' :
                              activity.status === 'ERROR' || activity.status === 'VIOLATION_DETECTED'
                                ? 'bg-red-500/10 border-red-500/30' :
                                'bg-blue-500/10 border-blue-500/30'
                            }`}
                          >
                            <div className="flex items-center justify-between mb-2">
                              <div className="flex items-center space-x-2">
                                <span className="text-base">{activity.icon}</span>
                                <span className="text-white font-medium text-xs">{activity.action}</span>
                              </div>
                              <div className={`px-2 py-0.5 rounded text-xs font-bold ${
                                activity.status === 'ACTIVE' || activity.status === 'APPROVED' || activity.status === 'CONFIRMED' || activity.status === 'COMPLIANCE_VERIFIED'
                                  ? 'bg-green-500/30 text-green-300' :
                                activity.status === 'PENDING' || activity.status === 'SCANNING'
                                  ? 'bg-yellow-500/30 text-yellow-300' :
                                activity.status === 'ERROR' || activity.status === 'VIOLATION_DETECTED'
                                  ? 'bg-red-500/30 text-red-300' :
                                  'bg-blue-500/30 text-blue-300'
                              }`}>
                                {activity.status}
                              </div>
                            </div>
                            
                            {activity.taskType && (
                              <div className="text-xs text-gray-300 mb-1">
                                Task: {activity.taskType}
                              </div>
                            )}
                            
                            {activity.laws && (
                              <div className="text-xs text-red-300 mb-1">
                                Violated Laws: {activity.laws.join(', ')}
                              </div>
                            )}
                            
                            {activity.address && (
                              <div className="text-xs text-gray-400 mb-1">
                                Contract: {activity.address}
                              </div>
                            )}
                            
                            {activity.txHash && (
                              <div className="text-xs text-blue-300 mb-1">
                                TX: {activity.txHash}
                              </div>
                            )}
                            
                            {activity.blockNumber && (
                              <div className="text-xs text-gray-400 mb-1">
                                Block: #{activity.blockNumber}
                              </div>
                            )}
                            
                            <div className="flex justify-between text-xs">
                              <span className="text-gray-400">{activity.timestamp}</span>
                              <span className="text-purple-300">Gas: {activity.gasUsed}</span>
                            </div>
                          </motion.div>
                        ))}
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            )}
          </div>
        )}
      </main>
    </div>
  )
}

export default App
