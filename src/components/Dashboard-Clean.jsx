import React, { useState, useEffect, useRef } from 'react'
import { motion } from 'framer-motion'
import { useNavigate } from 'react-router-dom'
import SimpleRobot3D from './SimpleRobot3D'
import { Icons } from './Icons'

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
      icon: Icons.Chart,
      color: 'blue',
      description: 'All AI task requests'
    },
    {
      title: 'Approved',
      value: data.approved,
      icon: Icons.CheckCircle,
      color: 'green',
      description: 'Successfully approved'
    },
    {
      title: 'Rejected',
      value: data.rejected,
      icon: Icons.XCircle,
      color: 'red',
      description: 'Denied by firewall'
    },
    {
      title: 'Pending',
      value: data.pending,
      icon: Icons.Clock,
      color: 'yellow',
      description: 'Awaiting review'
    }
  ]
  
  return (
    <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
      {statCards.map((stat, index) => (
        <motion.div
          key={index}
          className="bg-gray-800/60 backdrop-blur-sm p-4 rounded-xl border border-gray-700/50"
          whileHover={{ scale: 1.02 }}
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: index * 0.1 }}
        >
          <div className="flex items-center justify-between">
            <div>
              <p className="text-gray-400 text-sm font-medium">{stat.title}</p>
              <p className={`text-2xl font-bold ${
                stat.color === 'blue' ? 'text-blue-400' :
                stat.color === 'green' ? 'text-green-400' :
                stat.color === 'red' ? 'text-red-400' :
                'text-yellow-400'
              }`}>
                {stat.value}
              </p>
              <p className="text-xs text-gray-500 mt-1">{stat.description}</p>
            </div>
            <div className={`p-2 rounded-lg ${
              stat.color === 'blue' ? 'bg-blue-500/20 text-blue-400' :
              stat.color === 'green' ? 'bg-green-500/20 text-green-400' :
              stat.color === 'red' ? 'bg-red-500/20 text-red-400' :
              'bg-yellow-500/20 text-yellow-400'
            }`}>
              <stat.icon className="w-6 h-6" />
            </div>
          </div>
        </motion.div>
      ))}
    </div>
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
  blockchainActivity,
  addNewTask,
  newTask,
  setNewTask
}) {
  const navigate = useNavigate()
  const [robotState, setRobotState] = useState({
    isListening: false,
    isProcessing: false,
    taskStatus: 'idle',
    currentTask: null
  })

  // Calculate stats from pending tasks
  const stats = {
    totalRequests: activities.length,
    approved: activities.filter(a => a.type === 'approved').length,
    rejected: activities.filter(a => a.type === 'rejected').length,
    pending: pendingTasks.length,
    greenTasks: pendingTasks.filter(t => t.risk === 'GREEN').length,
    amberTasks: pendingTasks.filter(t => t.risk === 'AMBER').length,
    redTasks: pendingTasks.filter(t => t.risk === 'RED').length
  }

  // Handle task approval with robot response
  const handleApprove = async (taskId) => {
    setRobotState(prev => ({ ...prev, isProcessing: true, taskStatus: 'processing' }))
    
    try {
      await approveTask(taskId)
      setRobotState(prev => ({ 
        ...prev, 
        isProcessing: false, 
        taskStatus: 'approved',
        currentTask: pendingTasks.find(t => t.id === taskId)
      }))
      
      // Reset robot state after animation
      setTimeout(() => {
        setRobotState(prev => ({ ...prev, taskStatus: 'idle', currentTask: null }))
      }, 3000)
    } catch (error) {
      setRobotState(prev => ({ 
        ...prev, 
        isProcessing: false, 
        taskStatus: 'rejected'
      }))
      
      setTimeout(() => {
        setRobotState(prev => ({ ...prev, taskStatus: 'idle' }))
      }, 3000)
    }
  }

  // Handle task rejection with robot response
  const handleReject = async (taskId) => {
    setRobotState(prev => ({ ...prev, isProcessing: true, taskStatus: 'processing' }))
    
    try {
      await rejectTask(taskId)
      setRobotState(prev => ({ 
        ...prev, 
        isProcessing: false, 
        taskStatus: 'rejected',
        currentTask: pendingTasks.find(t => t.id === taskId)
      }))
      
      setTimeout(() => {
        setRobotState(prev => ({ ...prev, taskStatus: 'idle', currentTask: null }))
      }, 3000)
    } catch (error) {
      setRobotState(prev => ({ 
        ...prev, 
        isProcessing: false, 
        taskStatus: 'rejected'
      }))
      
      setTimeout(() => {
        setRobotState(prev => ({ ...prev, taskStatus: 'idle' }))
      }, 3000)
    }
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-900 via-blue-900 to-gray-900 text-white overflow-x-hidden">
      {/* Header */}
      <div className="border-b border-gray-700/50 bg-gray-800/40 backdrop-blur-sm p-4">
        <div className="flex items-center justify-between">
          <div className="flex items-center space-x-4">
            <div className="bg-blue-600 p-2 rounded-lg">
              <Icons.Shield className="w-6 h-6 text-white" />
            </div>
            <div>
              <h1 className="text-xl font-bold text-white">AI Ethics Firewall</h1>
              <p className="text-sm text-gray-400">v2.0 - Team Hyderabad Hackathon</p>
            </div>
          </div>
          
          {/* Status Indicators */}
          <div className="flex items-center space-x-4">
            <div className="flex items-center space-x-2">
              <div className="w-2 h-2 bg-green-400 rounded-full animate-pulse"></div>
              <span className="text-sm text-gray-300">ACTIVE</span>
            </div>
            
            <div className="text-sm text-gray-400">
              Contract: <span className="text-blue-400 font-mono">0x5FbD...aa3</span>
            </div>
            
            <div className="text-sm text-gray-400">
              <span className="text-green-400">●</span> 0xc206...B193
            </div>
            
            <div className="text-sm text-gray-400">
              Network: <span className="text-orange-400">Avalanche</span>
            </div>
            
            <button
              onClick={() => navigate('/government')}
              className="bg-purple-600 hover:bg-purple-700 px-3 py-1 rounded text-sm font-medium transition-colors duration-200"
            >
              <Icons.Settings className="w-4 h-4 inline mr-1" />
              GOVERNMENT
            </button>
            
            <button
              onClick={disconnectWallet}
              className="bg-red-600 hover:bg-red-700 px-3 py-1 rounded text-sm font-medium transition-colors duration-200"
            >
              DISCONNECT
            </button>
          </div>
        </div>
      </div>

      {/* Main Content */}
      <div className="flex h-[calc(100vh-73px)]">
        {/* Left Sidebar - AI Agent Status */}
        <div className="w-80 bg-gray-800/20 border-r border-gray-700/50 p-6 overflow-y-auto">
          <div className="space-y-6">
            {/* Agent Info */}
            <div className="bg-gray-800/60 backdrop-blur-sm p-4 rounded-xl border border-gray-700/50">
              <div className="flex items-center space-x-3 mb-3">
                <Icons.Robot className="w-5 h-5 text-green-400" />
                <span className="font-semibold text-white">AI Agent Status</span>
              </div>
              <div className="space-y-2 text-sm">
                <div className="flex justify-between">
                  <span className="text-gray-400">ID:</span>
                  <span className="text-white font-mono">AI-AGENT-001</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-gray-400">MediaPipe:</span>
                  <span className="text-green-400">Active</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-gray-400">Success Rate:</span>
                  <span className="text-white">0%</span>
                </div>
              </div>
            </div>

            {/* Security Status */}
            <div className="bg-purple-900/30 backdrop-blur-sm p-4 rounded-xl border border-purple-700/50">
              <div className="flex items-center space-x-3 mb-3">
                <Icons.Shield className="w-5 h-5 text-purple-400" />
                <span className="font-semibold text-white">Security Status</span>
              </div>
              <div className="bg-green-900/50 border border-green-700/50 rounded-lg p-3">
                <div className="text-center">
                  <div className="text-green-400 font-bold">ALL SYSTEMS SECURE</div>
                </div>
              </div>
            </div>

            {/* Quick Actions */}
            <div className="space-y-3">
              <div className="flex items-center space-x-2 text-white font-semibold">
                <Icons.Zap className="w-4 h-4 text-yellow-400" />
                <span>Quick Actions</span>
              </div>
              
              <button className="w-full flex items-center space-x-3 p-3 bg-purple-600/20 border border-purple-500/50 rounded-lg hover:bg-purple-600/30 transition-colors duration-200">
                <Icons.Mic className="w-4 h-4 text-purple-400" />
                <span className="text-white">Voice Command</span>
              </button>
              
              <button 
                onClick={() => navigate('/laws')}
                className="w-full flex items-center space-x-3 p-3 bg-blue-600/20 border border-blue-500/50 rounded-lg hover:bg-blue-600/30 transition-colors duration-200"
              >
                <Icons.BookOpen className="w-4 h-4 text-blue-400" />
                <span className="text-white">Manage Laws</span>
              </button>
              
              <button className="w-full flex items-center space-x-3 p-3 bg-green-600/20 border border-green-500/50 rounded-lg hover:bg-green-600/30 transition-colors duration-200">
                <Icons.Play className="w-4 h-4 text-green-400" />
                <span className="text-white">Run Diagnostics</span>
              </button>
              
              <button className="w-full flex items-center space-x-3 p-3 bg-gray-600/20 border border-gray-500/50 rounded-lg hover:bg-gray-600/30 transition-colors duration-200">
                <Icons.FileText className="w-4 h-4 text-gray-400" />
                <span className="text-white">Clear Logs</span>
              </button>
            </div>
          </div>
        </div>

        {/* Center Area - 3D Robot */}
        <div className="flex-1 flex flex-col">
          {/* Robot Viewer */}
          <div className="flex-1 bg-gray-900/40 flex items-center justify-center relative overflow-hidden min-h-[600px]">
            <div className="absolute inset-0 w-full h-full">
              <SimpleRobot3D 
                status={robotState.taskStatus === 'approved' ? 'approved' : 
                       robotState.taskStatus === 'rejected' ? 'rejected' :
                       robotState.isProcessing ? 'working' : 'pending'}
                riskLevel={robotState.currentTask?.risk || 'GREEN'}
                taskType={robotState.currentTask?.category || 'idle'}
              />
            </div>
            
            {/* Status Overlay */}
            <div className="absolute bottom-4 left-4 bg-black/60 backdrop-blur-sm rounded-lg p-3">
              <div className="flex items-center space-x-2">
                <div className={`w-2 h-2 rounded-full ${
                  robotState.taskStatus === 'approved' ? 'bg-green-400' :
                  robotState.taskStatus === 'rejected' ? 'bg-red-400' :
                  robotState.isProcessing ? 'bg-yellow-400 animate-pulse' :
                  'bg-blue-400'
                }`}></div>
                <span className="text-white text-sm font-medium">
                  Status: {robotState.taskStatus === 'approved' ? 'APPROVED' :
                           robotState.taskStatus === 'rejected' ? 'DENIED' :
                           robotState.isProcessing ? 'PROCESSING' : 'READY'}
                </span>
              </div>
            </div>
          </div>

          {/* Statistics */}
          <div className="p-6 bg-gray-800/20">
            <DashboardStats stats={stats} />
          </div>
        </div>

        {/* Right Sidebar - Control Center */}
        <div className="w-96 bg-gray-800/20 border-l border-gray-700/50 p-6 overflow-y-auto">
          <div className="space-y-6">
            {/* Control Center Header */}
            <div className="flex items-center space-x-2">
              <Icons.Settings className="w-5 h-5 text-yellow-400" />
              <h2 className="text-lg font-bold text-white">Control Center</h2>
              <button className="ml-auto text-blue-400 hover:text-blue-300">
                <Icons.Plus className="w-4 h-4" />
              </button>
            </div>

            <p className="text-sm text-gray-400">Manage AI operations and government oversight</p>

            {/* AI Agent Tasks */}
            <div className="space-y-4">
              <div className="flex items-center space-x-2">
                <Icons.Robot className="w-4 h-4 text-green-400" />
                <span className="font-semibold text-white">AI Agent Tasks</span>
              </div>
              
              {/* Pending Tasks */}
              <div className="space-y-3 max-h-60 overflow-y-auto">
                {pendingTasks.length === 0 ? (
                  <div className="text-center py-8 text-gray-500">
                    <Icons.CheckCircle className="w-8 h-8 mx-auto mb-2" />
                    <p>No pending tasks</p>
                  </div>
                ) : (
                  pendingTasks.map((task) => (
                    <motion.div
                      key={task.id}
                      className="bg-gray-800/60 backdrop-blur-sm p-4 rounded-lg border border-gray-700/50"
                      initial={{ opacity: 0, x: 20 }}
                      animate={{ opacity: 1, x: 0 }}
                      whileHover={{ scale: 1.02 }}
                    >
                      <div className="flex items-start justify-between mb-2">
                        <h4 className="font-medium text-white text-sm">{task.title}</h4>
                        <span className={`px-2 py-1 rounded text-xs font-medium ${
                          task.risk === 'GREEN' ? 'bg-green-500/20 text-green-400' :
                          task.risk === 'AMBER' ? 'bg-yellow-500/20 text-yellow-400' :
                          'bg-red-500/20 text-red-400'
                        }`}>
                          {task.risk}
                        </span>
                      </div>
                      <p className="text-xs text-gray-400 mb-3 line-clamp-2">{task.description}</p>
                      <div className="flex space-x-2">
                        <button
                          onClick={() => handleApprove(task.id)}
                          disabled={loading}
                          className="flex-1 bg-green-600 hover:bg-green-700 disabled:bg-gray-600 px-3 py-2 rounded text-xs font-medium transition-colors duration-200 flex items-center justify-center space-x-1"
                        >
                          <Icons.CheckCircle className="w-3 h-3" />
                          <span>Approve</span>
                        </button>
                        <button
                          onClick={() => handleReject(task.id)}
                          disabled={loading}
                          className="flex-1 bg-red-600 hover:bg-red-700 disabled:bg-gray-600 px-3 py-2 rounded text-xs font-medium transition-colors duration-200 flex items-center justify-center space-x-1"
                        >
                          <Icons.XCircle className="w-3 h-3" />
                          <span>Reject</span>
                        </button>
                      </div>
                    </motion.div>
                  ))
                )}
              </div>
            </div>

            {/* Task Statistics */}
            <div className="bg-gray-800/60 backdrop-blur-sm p-4 rounded-xl border border-gray-700/50">
              <div className="flex items-center space-x-2 mb-3">
                <Icons.BarChart className="w-4 h-4 text-blue-400" />
                <span className="font-semibold text-white">Task Statistics</span>
              </div>
              <div className="grid grid-cols-3 gap-4 text-center">
                <div>
                  <div className="text-lg font-bold text-green-400">{stats.greenTasks}</div>
                  <div className="text-xs text-gray-400">Green</div>
                </div>
                <div>
                  <div className="text-lg font-bold text-yellow-400">{stats.amberTasks}</div>
                  <div className="text-xs text-gray-400">Amber</div>
                </div>
                <div>
                  <div className="text-lg font-bold text-red-400">{stats.redTasks}</div>
                  <div className="text-xs text-gray-400">Red</div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* System Terminal */}
      <div className="bg-black/80 border-t border-gray-700/50 p-4 h-32 overflow-y-auto">
        <div className="flex items-center space-x-2 mb-2">
          <div className="w-2 h-2 bg-red-500 rounded-full"></div>
          <div className="w-2 h-2 bg-yellow-500 rounded-full"></div>
          <div className="w-2 h-2 bg-green-500 rounded-full"></div>
          <span className="text-green-400 font-mono text-sm ml-2">System Terminal</span>
          <span className="text-gray-500 text-xs ml-auto">5 entries</span>
        </div>
        
        <div className="space-y-1 font-mono text-xs">
          <div className="text-green-400">3:40:44 AM [SYSTEM] AI Ethics Firewall v2.0 initialized</div>
          <div className="text-blue-400">3:46:44 AM [BLOCKCHAIN] Smart Contract deployed at 0x5FbDB2315678afecb367f032d93F642f64180aa3</div>
          <div className="text-yellow-400">3:46:44 AM [WALLET] Connected: 0xc2064124560421b006F...</div>
          <div className="text-blue-400">3:46:44 AM [BLOCKCHAIN] Smart contract interface initialized</div>
          {status && (
            <div className="text-white">
              &gt; {status}
            </div>
          )}
          <div className="text-green-400">
            &gt; <span className="animate-pulse">_</span>
          </div>
        </div>
      </div>
    </div>
  )
}
