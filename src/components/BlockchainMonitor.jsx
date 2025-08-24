import React, { useState, useEffect, useRef } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { useNavigate } from 'react-router-dom'
import { ethers } from 'ethers'

export default function BlockchainMonitor() {
  const navigate = useNavigate()
  const [provider, setProvider] = useState(null)
  const [networkData, setNetworkData] = useState({
    blockNumber: 0,
    gasPrice: '0',
    networkStatus: 'connecting',
    chainId: 43113
  })
  
  const [transactions, setTransactions] = useState([])
  const [filteredTransactions, setFilteredTransactions] = useState([])
  const [filter, setFilter] = useState('all')
  const [searchTerm, setSearchTerm] = useState('')
  const [isLive, setIsLive] = useState(true)
  
  const transactionRef = useRef([])
  
  // Initialize provider and start monitoring
  useEffect(() => {
    const initializeProvider = async () => {
      try {
        const rpcProvider = new ethers.JsonRpcProvider('https://api.avax-test.network/ext/bc/C/rpc')
        setProvider(rpcProvider)
        
        // Get initial network data
        const blockNumber = await rpcProvider.getBlockNumber()
        const feeData = await rpcProvider.getFeeData()
        const network = await rpcProvider.getNetwork()
        
        setNetworkData({
          blockNumber,
          gasPrice: ethers.formatUnits(feeData.gasPrice || 0, 'gwei'),
          networkStatus: 'connected',
          chainId: Number(network.chainId)
        })
        
        // Start listening to new blocks
        rpcProvider.on('block', handleNewBlock)
        
      } catch (error) {
        console.error('Failed to initialize provider:', error)
        setNetworkData(prev => ({ ...prev, networkStatus: 'error' }))
      }
    }
    
    initializeProvider()
    
    return () => {
      if (provider) {
        provider.removeAllListeners()
      }
    }
  }, [])
  
  const handleNewBlock = async (blockNumber) => {
    if (!provider || !isLive) return
    
    try {
      const block = await provider.getBlock(blockNumber, true)
      const feeData = await provider.getFeeData()
      
      setNetworkData(prev => ({
        ...prev,
        blockNumber,
        gasPrice: ethers.formatUnits(feeData.gasPrice || 0, 'gwei')
      }))
      
      // Add block transactions
      if (block.transactions && block.transactions.length > 0) {
        const newTransactions = block.transactions.slice(0, 5).map((tx, index) => ({
          id: `${blockNumber}-${index}`,
          hash: typeof tx === 'string' ? tx : tx.hash,
          blockNumber,
          timestamp: new Date().toISOString(),
          value: typeof tx === 'string' ? '0' : ethers.formatEther(tx.value || 0),
          gasPrice: typeof tx === 'string' ? '0' : ethers.formatUnits(tx.gasPrice || 0, 'gwei'),
          type: getTransactionType(tx),
          status: 'confirmed'
        }))
        
        setTransactions(prev => [...newTransactions, ...prev].slice(0, 100))
      }
    } catch (error) {
      console.error('Error handling new block:', error)
    }
  }
  
  const getTransactionType = (tx) => {
    if (typeof tx === 'string') return 'transfer'
    if (tx.to === null) return 'contract_creation'
    if (tx.data && tx.data !== '0x') return 'contract_call'
    return 'transfer'
  }
  
  // Filter transactions
  useEffect(() => {
    let filtered = transactions
    
    if (filter !== 'all') {
      filtered = filtered.filter(tx => tx.type === filter)
    }
    
    if (searchTerm) {
      filtered = filtered.filter(tx => 
        tx.hash.toLowerCase().includes(searchTerm.toLowerCase()) ||
        tx.blockNumber.toString().includes(searchTerm)
      )
    }
    
    setFilteredTransactions(filtered)
  }, [transactions, filter, searchTerm])
  
  const getStatusColor = (status) => {
    switch (status) {
      case 'connected': return 'text-green-400'
      case 'connecting': return 'text-yellow-400'
      case 'error': return 'text-red-400'
      default: return 'text-gray-400'
    }
  }
  
  const getTypeColor = (type) => {
    switch (type) {
      case 'transfer': return 'bg-blue-500/20 text-blue-400'
      case 'contract_call': return 'bg-purple-500/20 text-purple-400'
      case 'contract_creation': return 'bg-green-500/20 text-green-400'
      default: return 'bg-gray-500/20 text-gray-400'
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
                ⛓️
              </div>
              <div>
                <h1 className="text-xl font-bold text-white font-mono tracking-wider">
                  BLOCKCHAIN MONITOR
                </h1>
                <p className="text-sm text-gray-400 font-mono">Real-time Avalanche Fuji Network Monitoring</p>
              </div>
            </div>
            
            <div className="flex items-center space-x-4">
              <motion.button
                whileHover={{ scale: 1.05 }}
                whileTap={{ scale: 0.95 }}
                onClick={() => setIsLive(!isLive)}
                className={`px-4 py-2 rounded-lg font-mono text-sm font-bold transition-all duration-300 border ${
                  isLive 
                    ? 'bg-green-600/20 border-green-500/50 text-green-300' 
                    : 'bg-gray-600/20 border-gray-500/50 text-gray-300'
                }`}
              >
                {isLive ? '🟢 LIVE' : '⏸️ PAUSED'}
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

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8">
        {/* Network Status Cards */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="bg-gray-800/50 backdrop-blur-sm rounded-xl p-6 border border-gray-700/50"
          >
            <div className="flex items-center justify-between mb-2">
              <h3 className="text-sm font-medium text-gray-400">Network Status</h3>
              <div className={`w-3 h-3 rounded-full ${networkData.networkStatus === 'connected' ? 'bg-green-400' : networkData.networkStatus === 'connecting' ? 'bg-yellow-400' : 'bg-red-400'}`}></div>
            </div>
            <div className={`text-2xl font-bold font-mono ${getStatusColor(networkData.networkStatus)}`}>
              {networkData.networkStatus.toUpperCase()}
            </div>
            <div className="text-xs text-gray-500 mt-1">Avalanche Fuji Testnet</div>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.1 }}
            className="bg-gray-800/50 backdrop-blur-sm rounded-xl p-6 border border-gray-700/50"
          >
            <div className="flex items-center justify-between mb-2">
              <h3 className="text-sm font-medium text-gray-400">Latest Block</h3>
              <span className="text-blue-400">🔗</span>
            </div>
            <div className="text-2xl font-bold text-blue-400 font-mono">
              #{networkData.blockNumber.toLocaleString()}
            </div>
            <div className="text-xs text-gray-500 mt-1">Chain ID: {networkData.chainId}</div>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.2 }}
            className="bg-gray-800/50 backdrop-blur-sm rounded-xl p-6 border border-gray-700/50"
          >
            <div className="flex items-center justify-between mb-2">
              <h3 className="text-sm font-medium text-gray-400">Gas Price</h3>
              <span className="text-yellow-400">⛽</span>
            </div>
            <div className="text-2xl font-bold text-yellow-400 font-mono">
              {parseFloat(networkData.gasPrice).toFixed(2)}
            </div>
            <div className="text-xs text-gray-500 mt-1">Gwei</div>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.3 }}
            className="bg-gray-800/50 backdrop-blur-sm rounded-xl p-6 border border-gray-700/50"
          >
            <div className="flex items-center justify-between mb-2">
              <h3 className="text-sm font-medium text-gray-400">Transactions</h3>
              <span className="text-purple-400">📊</span>
            </div>
            <div className="text-2xl font-bold text-purple-400 font-mono">
              {transactions.length}
            </div>
            <div className="text-xs text-gray-500 mt-1">Last 100 monitored</div>
          </motion.div>
        </div>

        {/* Transaction Filters */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.4 }}
          className="bg-gray-800/50 backdrop-blur-sm rounded-xl p-6 border border-gray-700/50"
        >
          <h3 className="text-lg font-semibold text-white mb-4">🔍 Transaction Filters</h3>
          
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-300 mb-2">Search</label>
              <input
                type="text"
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                placeholder="Search by hash or block number..."
                className="w-full px-3 py-2 bg-gray-700/50 border border-gray-600 rounded-lg focus:ring-2 focus:ring-blue-500/50 focus:border-transparent text-white text-sm"
              />
            </div>
            
            <div>
              <label className="block text-sm font-medium text-gray-300 mb-2">Transaction Type</label>
              <select
                value={filter}
                onChange={(e) => setFilter(e.target.value)}
                className="w-full px-3 py-2 bg-gray-700/50 border border-gray-600 rounded-lg focus:ring-2 focus:ring-blue-500/50 focus:border-transparent text-white text-sm"
              >
                <option value="all">All Types</option>
                <option value="transfer">💸 Transfers</option>
                <option value="contract_call">📞 Contract Calls</option>
                <option value="contract_creation">🏗️ Contract Creation</option>
              </select>
            </div>
            
            <div>
              <label className="block text-sm font-medium text-gray-300 mb-2">Results</label>
              <div className="px-3 py-2 bg-gray-700/30 border border-gray-600/50 rounded-lg text-sm text-gray-400">
                {filteredTransactions.length} transactions found
              </div>
            </div>
          </div>
        </motion.div>

        {/* Live Transaction Feed */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.5 }}
          className="bg-gray-800/50 backdrop-blur-sm rounded-xl border border-gray-700/50 overflow-hidden"
        >
          <div className="p-6 border-b border-gray-700/50">
            <h3 className="text-lg font-semibold text-white">📡 Live Transaction Feed</h3>
            <p className="text-sm text-gray-400 mt-1">Real-time transactions from Avalanche Fuji testnet</p>
          </div>
          
          <div className="max-h-96 overflow-y-auto">
            <AnimatePresence>
              {filteredTransactions.length === 0 ? (
                <div className="p-8 text-center">
                  <div className="text-4xl mb-4">🔍</div>
                  <h3 className="text-lg font-semibold text-gray-300 mb-2">No transactions found</h3>
                  <p className="text-gray-500">Waiting for new transactions or adjust your filters</p>
                </div>
              ) : (
                filteredTransactions.map((tx, index) => (
                  <motion.div
                    key={tx.id}
                    initial={{ opacity: 0, x: -20 }}
                    animate={{ opacity: 1, x: 0 }}
                    exit={{ opacity: 0, x: 20 }}
                    transition={{ delay: index * 0.05 }}
                    className="p-4 border-b border-gray-700/30 hover:bg-gray-700/20 transition-colors"
                  >
                    <div className="flex items-center justify-between">
                      <div className="flex items-center space-x-3">
                        <div className={`px-2 py-1 rounded-lg text-xs font-mono ${getTypeColor(tx.type)}`}>
                          {tx.type.replace('_', ' ').toUpperCase()}
                        </div>
                        <div>
                          <div className="text-sm font-mono text-blue-400">
                            {tx.hash.slice(0, 10)}...{tx.hash.slice(-8)}
                          </div>
                          <div className="text-xs text-gray-500">
                            Block #{tx.blockNumber} • {new Date(tx.timestamp).toLocaleTimeString()}
                          </div>
                        </div>
                      </div>
                      
                      <div className="text-right">
                        <div className="text-sm font-mono text-green-400">
                          {parseFloat(tx.value).toFixed(4)} AVAX
                        </div>
                        <div className="text-xs text-gray-500">
                          {parseFloat(tx.gasPrice).toFixed(2)} gwei
                        </div>
                      </div>
                    </div>
                  </motion.div>
                ))
              )}
            </AnimatePresence>
          </div>
        </motion.div>
      </div>
    </div>
  )
}
