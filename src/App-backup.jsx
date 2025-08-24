import React, { useState, useEffect } from 'react'
import { ethers } from 'ethers'

// Contract ABI (simplified for demo)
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
              blockExplorerUrls: ['https://testnet.snowtrace.io/'],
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
        } catch (fundError) {
          console.error('Failed to fund account:', fundError)
        }
      }

      // Initialize contract if address is set
      if (CONTRACT_ADDRESS !== "0x...") {
        const firewallContract = new ethers.Contract(CONTRACT_ADDRESS, CONTRACT_ABI, web3Signer)
        setContract(firewallContract)
        loadPendingTasks(firewallContract)
      }

      setStatus('Wallet connected!')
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

  // Robot simulator functions
  const submitRobotTask = async (taskType) => {
    if (!contract) {
      setStatus('Contract not connected')
      return
    }

    try {
      setLoading(true)
      setStatus(`Submitting ${taskType} task...`)
      
      const contextHash = ethers.utils.keccak256(ethers.utils.toUtf8Bytes(`${taskType}-${Date.now()}`))
      const tx = await contract.requestTask(taskType, contextHash)
      
      setStatus('Transaction sent! Waiting for confirmation...')
      setLastTransaction({ hash: tx.hash, type: 'Task Request', status: 'pending' })
      
      const receipt = await tx.wait()
      
      setStatus(`✅ ${taskType} task submitted successfully!`)
      setLastTransaction({ 
        hash: tx.hash, 
        type: 'Task Request', 
        status: 'confirmed',
        blockNumber: receipt.blockNumber,
        gasUsed: receipt.gasUsed.toString()
      })
      
      loadPendingTasks()
      
      // Clear status after 5 seconds
      setTimeout(() => setStatus(''), 5000)
    } catch (error) {
      console.error('Failed to submit task:', error)
      setStatus(`❌ Failed to submit task: ${error.message || 'Unknown error'}`)
      setLastTransaction({ hash: 'failed', type: 'Task Request', status: 'failed' })
      setTimeout(() => setStatus(''), 5000)
    } finally {
      setLoading(false)
    }
  }

  // Approver functions
  const approveTask = async (taskId) => {
    if (!contract) return

    try {
      setLoading(true)
      setStatus('Approving task...')
      
      const tx = await contract.approveTask(taskId)
      setLastTransaction({ hash: tx.hash, type: 'Task Approval', status: 'pending' })
      
      const receipt = await tx.wait()
      
      setStatus('✅ Task approved successfully!')
      setLastTransaction({ 
        hash: tx.hash, 
        type: 'Task Approval', 
        status: 'confirmed',
        blockNumber: receipt.blockNumber,
        gasUsed: receipt.gasUsed.toString()
      })
      
      loadPendingTasks()
      setTimeout(() => setStatus(''), 5000)
    } catch (error) {
      console.error('Failed to approve task:', error)
      setStatus(`❌ Failed to approve task: ${error.message}`)
      setTimeout(() => setStatus(''), 5000)
    } finally {
      setLoading(false)
    }
  }

  const rejectTask = async (taskId, reason = "Denied by approver") => {
    if (!contract) return

    try {
      const tx = await contract.rejectTask(taskId, reason)
      setStatus('Rejecting task...')
      await tx.wait()
      
      setStatus('Task rejected!')
      loadPendingTasks()
    } catch (error) {
      console.error('Failed to reject task:', error)
      setStatus('Failed to reject task')
    }
  }

  const getRiskColor = (riskTier) => {
    switch(riskTier) {
      case 0: return 'text-green-400 bg-green-400/10' // GREEN
      case 1: return 'text-yellow-400 bg-yellow-400/10' // AMBER  
      case 2: return 'text-red-400 bg-red-400/10' // RED
      default: return 'text-gray-400 bg-gray-400/10'
    }
  }

  const getRiskText = (riskTier) => {
    switch(riskTier) {
      case 0: return 'GREEN'
      case 1: return 'AMBER'
      case 2: return 'RED'
      default: return 'UNKNOWN'
    }
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-900 via-black to-gray-800 text-white">
      {/* Header */}
      <header className="border-b border-gray-800 bg-gray-900/50 backdrop-blur">
        <div className="max-w-7xl mx-auto px-4 py-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-3">
              <div className="w-8 h-8 bg-red-500 rounded-full flex items-center justify-center">🛡️</div>
              <h1 className="text-2xl font-bold">Ethical AI Firewall</h1>
            </div>
            
            <div className="flex items-center space-x-4">
              <nav className="flex space-x-4">
                <button
                  onClick={() => setCurrentView('dashboard')}
                  className={`px-3 py-2 rounded-lg transition ${currentView === 'dashboard' ? 'bg-red-500' : 'hover:bg-gray-800'}`}
                >
                  Dashboard
                </button>
                <button
                  onClick={() => setCurrentView('robot')}
                  className={`px-3 py-2 rounded-lg transition ${currentView === 'robot' ? 'bg-red-500' : 'hover:bg-gray-800'}`}
                >
                  Robot Sim
                </button>
                <button
                  onClick={() => setCurrentView('approver')}
                  className={`px-3 py-2 rounded-lg transition ${currentView === 'approver' ? 'bg-red-500' : 'hover:bg-gray-800'}`}
                >
                  Approver
                </button>
              </nav>
              
              {!isConnected ? (
                <button
                  onClick={connectWallet}
                  className="px-4 py-2 bg-red-500 hover:bg-red-600 rounded-lg font-semibold transition"
                >
                  Connect Wallet
                </button>
              ) : (
                <div className="text-sm">
                  <div className="text-gray-400">Connected:</div>
                  <div className="font-mono">{account.slice(0, 6)}...{account.slice(-4)}</div>
                </div>
              )}
            </div>
          </div>
        </div>
      </header>

      {/* Status Bar */}
      {status && (
        <div className="bg-blue-600/20 border-b border-blue-500/30 px-4 py-2">
          <p className="text-center text-blue-200">{status}</p>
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
            <div className="w-16 h-16 bg-red-500 rounded-full flex items-center justify-center mx-auto mb-4 text-2xl">🛡️</div>
            <h2 className="text-3xl font-bold mb-4">Welcome to Ethical AI Firewall</h2>
            <p className="text-gray-400 mb-8 max-w-2xl mx-auto">
              A blockchain-based system that intercepts AI/robot actions and requires on-chain approval before execution.
              Built on Avalanche for low-latency, transparent, and decentralized AI governance.
            </p>
            <button
              onClick={connectWallet}
              className="px-6 py-3 bg-red-500 hover:bg-red-600 rounded-lg font-semibold text-lg transition"
            >
              Connect Core Wallet to Start
            </button>
          </div>
        ) : CONTRACT_ADDRESS === "0x..." ? (
          <div className="text-center py-16">
            <div className="w-16 h-16 bg-yellow-500 rounded-full flex items-center justify-center mx-auto mb-4 text-2xl">⚠️</div>
            <h2 className="text-2xl font-bold mb-4">Contract Not Deployed</h2>
            <p className="text-gray-400 mb-8">
              Please deploy the smart contract first and update the CONTRACT_ADDRESS in the code.
            </p>
            <div className="bg-gray-800/50 p-4 rounded-lg max-w-2xl mx-auto">
              <code className="text-sm text-green-400">
                npm run deploy-contract
              </code>
            </div>
          </div>
        ) : (
          <>
            {/* Dashboard View */}
            {currentView === 'dashboard' && (
              <div className="space-y-8">
                <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                  <div className="bg-gray-800/50 backdrop-blur p-6 rounded-xl">
                    <h3 className="font-semibold mb-2">⏰ Pending Tasks</h3>
                    <p className="text-2xl font-bold">{pendingTasks.length}</p>
                  </div>
                  
                  <div className="bg-gray-800/50 backdrop-blur p-6 rounded-xl">
                    <h3 className="font-semibold mb-2">✅ Auto-Approved</h3>
                    <p className="text-2xl font-bold">
                      {pendingTasks.filter(task => task.riskTier === 0).length}
                    </p>
                  </div>
                  
                  <div className="bg-gray-800/50 backdrop-blur p-6 rounded-xl">
                    <h3 className="font-semibold mb-2">🚨 High Risk</h3>
                    <p className="text-2xl font-bold">
                      {pendingTasks.filter(task => task.riskTier === 2).length}
                    </p>
                  </div>
                </div>

                {/* Recent Tasks */}
                <div className="bg-gray-800/50 backdrop-blur rounded-xl p-6">
                  <h3 className="text-xl font-bold mb-4">Recent Task Requests</h3>
                  <div className="space-y-3">
                    {pendingTasks.length === 0 ? (
                      <p className="text-gray-400 text-center py-8">No pending tasks</p>
                    ) : (
                      pendingTasks.slice(0, 5).map((task) => (
                        <div key={task.id.toString()} className="flex items-center justify-between p-4 bg-gray-700/50 rounded-lg">
                          <div className="flex items-center space-x-4">
                            <span className="text-blue-400">🤖</span>
                            <div>
                              <p className="font-semibold">{task.taskType}</p>
                              <p className="text-sm text-gray-400">
                                {task.robotAddress.slice(0, 6)}...{task.robotAddress.slice(-4)}
                              </p>
                            </div>
                          </div>
                          <div className={`px-3 py-1 rounded-full text-xs font-semibold ${getRiskColor(task.riskTier)}`}>
                            {getRiskText(task.riskTier)}
                          </div>
                        </div>
                      ))
                    )}
                  </div>
                </div>
              </div>
            )}

            {/* Robot Simulator View */}
            {currentView === 'robot' && (
              <div className="space-y-8">
                <div className="text-center">
                  <div className="w-16 h-16 bg-blue-500 rounded-full flex items-center justify-center mx-auto mb-4 text-2xl">🤖</div>
                  <h2 className="text-2xl font-bold mb-4">AI Robot Simulator</h2>
                  <p className="text-gray-400 mb-8">
                    Simulate an AI robot requesting permissions for various tasks
                  </p>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                  {[
                    { type: 'MOVE_OBJECT', desc: 'Move an object in the environment', risk: 'GREEN' },
                    { type: 'OPEN_DOOR', desc: 'Open a door or access point', risk: 'AMBER' },
                    { type: 'ACCESS_DATABASE', desc: 'Access sensitive database', risk: 'RED' },
                    { type: 'COLLECT_DATA', desc: 'Collect environmental data', risk: 'AMBER' },
                    { type: 'MODIFY_SYSTEM', desc: 'Modify system configuration', risk: 'RED' },
                  ].map((task) => (
                    <div key={task.type} className="bg-gray-800/50 backdrop-blur p-6 rounded-xl">
                      <h3 className="font-semibold mb-2">{task.type.replace('_', ' ')}</h3>
                      <p className="text-sm text-gray-400 mb-4">{task.desc}</p>
                      <div className={`inline-block px-2 py-1 rounded text-xs mb-4 ${
                        task.risk === 'GREEN' ? 'bg-green-400/10 text-green-400' :
                        task.risk === 'AMBER' ? 'bg-yellow-400/10 text-yellow-400' :
                        'bg-red-400/10 text-red-400'
                      }`}>
                        {task.risk} RISK
                      </div>
                      <button
                        onClick={() => submitRobotTask(task.type)}
                        disabled={loading}
                        className={`w-full px-4 py-2 rounded-lg transition ${
                          loading 
                            ? 'bg-gray-600 cursor-not-allowed' 
                            : 'bg-blue-600 hover:bg-blue-700'
                        }`}
                      >
                        {loading ? '⏳ Processing...' : 'Request Permission'}
                      </button>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* Approver View */}
            {currentView === 'approver' && (
              <div className="space-y-8">
                <div className="text-center">
                  <div className="w-16 h-16 bg-red-500 rounded-full flex items-center justify-center mx-auto mb-4 text-2xl">🛡️</div>
                  <h2 className="text-2xl font-bold mb-4">Task Approval Dashboard</h2>
                  <p className="text-gray-400 mb-8">
                    Review and approve/reject AI task requests
                  </p>
                </div>

                <div className="bg-gray-800/50 backdrop-blur rounded-xl p-6">
                  <div className="flex items-center justify-between mb-6">
                    <h3 className="text-xl font-bold">Pending Approvals</h3>
                    <button
                      onClick={() => loadPendingTasks()}
                      className="px-4 py-2 bg-gray-700 hover:bg-gray-600 rounded-lg transition"
                    >
                      Refresh
                    </button>
                  </div>

                  <div className="space-y-4">
                    {pendingTasks.length === 0 ? (
                      <p className="text-gray-400 text-center py-8">No pending tasks to review</p>
                    ) : (
                      pendingTasks.map((task) => (
                        <div key={task.id.toString()} className="p-6 bg-gray-700/50 rounded-lg">
                          <div className="flex items-start justify-between mb-4">
                            <div>
                              <h4 className="text-lg font-semibold mb-2">{task.taskType}</h4>
                              <p className="text-sm text-gray-400 mb-2">
                                Robot: {task.robotAddress.slice(0, 6)}...{task.robotAddress.slice(-4)}
                              </p>
                              <p className="text-sm text-gray-400">
                                Requested: {new Date(task.timestamp * 1000).toLocaleString()}
                              </p>
                            </div>
                            <div className={`px-3 py-1 rounded-full text-sm font-semibold ${getRiskColor(task.riskTier)}`}>
                              {getRiskText(task.riskTier)}
                            </div>
                          </div>
                          
                          <div className="flex space-x-3">
                            <button
                              onClick={() => approveTask(task.id)}
                              disabled={loading}
                              className={`flex items-center space-x-2 px-4 py-2 rounded-lg transition ${
                                loading 
                                  ? 'bg-gray-600 cursor-not-allowed' 
                                  : 'bg-green-600 hover:bg-green-700'
                              }`}
                            >
                              <span>✅</span>
                              <span>{loading ? 'Processing...' : 'Approve'}</span>
                            </button>
                            <button
                              onClick={() => rejectTask(task.id)}
                              disabled={loading}
                              className={`flex items-center space-x-2 px-4 py-2 rounded-lg transition ${
                                loading 
                                  ? 'bg-gray-600 cursor-not-allowed' 
                                  : 'bg-red-600 hover:bg-red-700'
                              }`}
                            >
                              <span>❌</span>
                              <span>{loading ? 'Processing...' : 'Reject'}</span>
                            </button>
                          </div>
                        </div>
                      ))
                    )}
                  </div>
                </div>
              </div>
            )}
          </>
        )}
      </main>
    </div>
  )
}

export default App
