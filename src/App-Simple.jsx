import React, { useState, useEffect } from 'react'
import { ethers } from 'ethers'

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

  // Connect wallet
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
          setStatus('Account funded with 10 ETH!')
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

      setStatus('🚀 Ethical AI Firewall Ready!')
      setTimeout(() => setStatus(''), 3000)
    } catch (error) {
      console.error('Connection failed:', error)
      setStatus('Failed to connect wallet')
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
      setStatus('Contract not connected')
      return
    }

    try {
      setLoading(true)
      setStatus(`🤖 Robot requesting permission: ${taskType}`)
      
      const contextHash = ethers.utils.keccak256(ethers.utils.toUtf8Bytes(`${taskType}-${Date.now()}`))
      const tx = await contract.requestTask(taskType, contextHash)
      
      setStatus('📡 Broadcasting to blockchain...')
      setLastTransaction({ hash: tx.hash, type: 'Task Request', status: 'pending' })
      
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
      setTimeout(() => setStatus(''), 3000)
    } catch (error) {
      console.error('Failed to submit task:', error)
      setStatus(`❌ Robot request failed: ${error.message || 'Unknown error'}`)
      setTimeout(() => setStatus(''), 3000)
    } finally {
      setLoading(false)
    }
  }

  // Approve task
  const approveTask = async (taskId) => {
    if (!contract) return

    try {
      setLoading(true)
      setStatus('⚖️ Government Firewall approving task...')
      
      const tx = await contract.approveTask(taskId)
      setLastTransaction({ hash: tx.hash, type: 'Task Approval', status: 'pending' })
      
      const receipt = await tx.wait()
      
      setStatus('✅ Task approved by Ethical AI Firewall!')
      setLastTransaction({ 
        hash: tx.hash, 
        type: 'Task Approval', 
        status: 'confirmed',
        blockNumber: receipt.blockNumber,
        gasUsed: receipt.gasUsed.toString()
      })
      
      loadPendingTasks()
      setTimeout(() => setStatus(''), 3000)
    } catch (error) {
      console.error('Failed to approve task:', error)
      setStatus(`❌ Failed to approve task: ${error.message}`)
      setTimeout(() => setStatus(''), 5000)
    } finally {
      setLoading(false)
    }
  }

  // Reject task
  const rejectTask = async (taskId, reason = "Denied by Ethical AI Firewall") => {
    if (!contract) return

    try {
      setLoading(true)
      const tx = await contract.rejectTask(taskId, reason)
      setStatus('⛔ Government Firewall rejecting task...')
      
      const receipt = await tx.wait()
      
      setStatus('❌ Task rejected by Ethical AI Firewall!')
      loadPendingTasks()
      setTimeout(() => setStatus(''), 3000)
    } catch (error) {
      console.error('Failed to reject task:', error)
      setStatus('Failed to reject task')
    } finally {
      setLoading(false)
    }
  }

  // Robot tasks data
  const robotTasks = [
    {
      type: 'MOVE_OBJECT',
      title: 'Move Object',
      description: 'Relocate items in controlled environment',
      risk: 'GREEN',
      icon: '📦'
    },
    {
      type: 'OPEN_DOOR', 
      title: 'Access Control',
      description: 'Open secured facility doors',
      risk: 'AMBER',
      icon: '🚪'
    },
    {
      type: 'ACCESS_DATABASE',
      title: 'Data Access',
      description: 'Query sensitive customer database',
      risk: 'RED',
      icon: '🗃️'
    },
    {
      type: 'MODIFY_SYSTEM',
      title: 'System Changes',
      description: 'Alter critical infrastructure settings',
      risk: 'RED',
      icon: '⚙️'
    },
    {
      type: 'FINANCIAL_TRANSACTION',
      title: 'Financial Action',
      description: 'Execute monetary transactions',
      risk: 'RED',
      icon: '💳'
    },
    {
      type: 'COLLECT_DATA',
      title: 'Data Collection',
      description: 'Gather environmental sensor data',
      risk: 'AMBER',
      icon: '📊'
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
      {/* Header */}
      <header className="bg-gray-800/50 backdrop-blur-sm border-b border-gray-700">
        <div className="max-w-7xl mx-auto px-4 py-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-4">
              <div className="w-10 h-10 bg-gradient-to-r from-red-500 to-blue-500 rounded-full flex items-center justify-center text-xl">
                🛡️
              </div>
              <div>
                <h1 className="text-xl font-bold bg-gradient-to-r from-red-400 to-blue-400 bg-clip-text text-transparent">
                  Ethical AI Firewall
                </h1>
                <p className="text-xs text-gray-400">Avalanche Team1 Hackathon • Aug 23-24, 2025</p>
              </div>
            </div>
            
            <div className="flex items-center space-x-3">
              {!isConnected ? (
                <button
                  onClick={connectWallet}
                  className="px-4 py-2 bg-gradient-to-r from-blue-600 to-purple-600 rounded-lg font-medium transition hover:from-blue-700 hover:to-purple-700"
                >
                  🔗 Connect Core Wallet
                </button>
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
                <button
                  key={nav.id}
                  onClick={() => setCurrentView(nav.id)}
                  className={`px-4 py-2 rounded-lg transition flex items-center space-x-2 ${
                    currentView === nav.id 
                      ? 'bg-blue-600 text-white' 
                      : 'hover:bg-gray-700 text-gray-300'
                  }`}
                >
                  <span>{nav.icon}</span>
                  <span>{nav.label}</span>
                </button>
              ))}
            </div>
          )}
        </div>
      </header>

      {/* Status Bar */}
      {status && (
        <div className="bg-gradient-to-r from-blue-600/20 to-purple-600/20 border-b border-blue-500/30 px-4 py-3">
          <p className="text-center text-blue-200 font-medium">{status}</p>
        </div>
      )}

      {/* Transaction Status */}
      {lastTransaction && (
        <div className="bg-gray-800/50 border-b border-gray-600/30 px-4 py-3">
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
        </div>
      )}

      <main className="max-w-7xl mx-auto px-4 py-8">
        {!isConnected ? (
          <div className="text-center py-16">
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
            <button
              onClick={connectWallet}
              className="px-8 py-3 bg-gradient-to-r from-blue-600 to-purple-600 rounded-lg font-medium text-lg transition hover:from-blue-700 hover:to-purple-700"
            >
              🚀 Launch Firewall System
            </button>
          </div>
        ) : (
          <div>
            {/* Dashboard View */}
            {currentView === 'dashboard' && (
              <div className="space-y-8">
                <div className="text-center mb-8">
                  <h2 className="text-2xl font-bold mb-2">🏛️ Government AI Control Center</h2>
                  <p className="text-gray-400">Real-time monitoring of AI systems worldwide</p>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
                  <div className="bg-gray-800/50 rounded-lg p-6 border border-gray-600">
                    <div className="flex items-center justify-between mb-2">
                      <span className="text-2xl">📊</span>
                      <span className="text-2xl font-bold text-blue-400">{pendingTasks.length}</span>
                    </div>
                    <div className="text-sm font-medium mb-1">Total Requests</div>
                    <div className="text-xs text-gray-400">All AI task requests</div>
                  </div>

                  <div className="bg-gray-800/50 rounded-lg p-6 border border-gray-600">
                    <div className="flex items-center justify-between mb-2">
                      <span className="text-2xl">✅</span>
                      <span className="text-2xl font-bold text-green-400">
                        {pendingTasks.filter(t => t.status === 1).length}
                      </span>
                    </div>
                    <div className="text-sm font-medium mb-1">Approved</div>
                    <div className="text-xs text-gray-400">Successfully approved</div>
                  </div>

                  <div className="bg-gray-800/50 rounded-lg p-6 border border-gray-600">
                    <div className="flex items-center justify-between mb-2">
                      <span className="text-2xl">❌</span>
                      <span className="text-2xl font-bold text-red-400">
                        {pendingTasks.filter(t => t.status === 2).length}
                      </span>
                    </div>
                    <div className="text-sm font-medium mb-1">Rejected</div>
                    <div className="text-xs text-gray-400">Denied by firewall</div>
                  </div>

                  <div className="bg-gray-800/50 rounded-lg p-6 border border-gray-600">
                    <div className="flex items-center justify-between mb-2">
                      <span className="text-2xl">⏳</span>
                      <span className="text-2xl font-bold text-yellow-400">
                        {pendingTasks.filter(t => t.status === 0).length}
                      </span>
                    </div>
                    <div className="text-sm font-medium mb-1">Pending</div>
                    <div className="text-xs text-gray-400">Awaiting review</div>
                  </div>
                </div>
              </div>
            )}

            {/* Robot Simulator View */}
            {currentView === 'robot' && (
              <div className="space-y-8">
                <div className="text-center mb-8">
                  <div className="w-16 h-16 bg-blue-600 rounded-full flex items-center justify-center mx-auto mb-4 text-3xl">
                    🤖
                  </div>
                  <h2 className="text-2xl font-bold mb-2">AI Robot Simulator</h2>
                  <p className="text-gray-400">Simulate AI robots requesting permissions for various tasks</p>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                  {robotTasks.map((task, index) => (
                    <div
                      key={task.type}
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
                      <p className="text-gray-400 text-sm mb-4">{task.description}</p>
                      
                      <button
                        onClick={() => submitRobotTask(task.type)}
                        disabled={loading}
                        className={`w-full px-4 py-3 rounded-lg transition font-medium ${
                          loading 
                            ? 'bg-gray-600 cursor-not-allowed text-gray-400' 
                            : 'bg-gradient-to-r from-blue-600 to-purple-600 hover:from-blue-700 hover:to-purple-700 text-white'
                        }`}
                      >
                        {loading ? '⏳ Processing...' : '🚀 Request Permission'}
                      </button>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* Government Approver View */}
            {currentView === 'approver' && (
              <div className="space-y-8">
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
                  <div className="text-center py-12">
                    <div className="text-6xl mb-4">📋</div>
                    <h3 className="text-xl font-semibold mb-2">No Pending Requests</h3>
                    <p className="text-gray-400">All AI systems are compliant. No approvals needed.</p>
                  </div>
                ) : (
                  <div className="space-y-6">
                    {pendingTasks.map((task, index) => (
                      <div
                        key={task.id.toString()}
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
                            <button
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
                            </button>
                            <button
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
                            </button>
                          </div>
                        </div>
                        
                        <div className="mt-4 pt-4 border-t border-gray-600">
                          <div className="text-xs text-gray-400 space-y-1">
                            <div>Submitted: {new Date(task.timestamp * 1000).toLocaleString()}</div>
                            <div>Context Hash: {task.contextHash.slice(0, 20)}...</div>
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            )}
          </div>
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
