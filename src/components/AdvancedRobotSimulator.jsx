import React, { useState, useEffect, useRef } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { useNavigate } from 'react-router-dom'

export default function AdvancedRobotSimulator() {
  const navigate = useNavigate()
  const [selectedRobot, setSelectedRobot] = useState('industrial')
  const [robotStatus, setRobotStatus] = useState('idle')
  const [currentTask, setCurrentTask] = useState(null)
  const [taskQueue, setTaskQueue] = useState([])
  const [logs, setLogs] = useState([])
  const [riskLevel, setRiskLevel] = useState('GREEN')
  const intervalRef = useRef(null)
  
  const robotTypes = {
    industrial: {
      name: 'Industrial Assembly Robot',
      icon: '🏭',
      color: 'blue',
      capabilities: ['Assembly', 'Welding', 'Quality Control', 'Material Handling'],
      maxSpeed: '2.5 m/s',
      payload: '50kg',
      precision: '±0.1mm'
    },
    medical: {
      name: 'Surgical Assistant Robot',
      icon: '🏥',
      color: 'green',
      capabilities: ['Microsurgery', 'Drug Dispensing', 'Patient Monitoring', 'Sterilization'],
      maxSpeed: '0.5 m/s',
      payload: '5kg',
      precision: '±0.01mm'
    },
    security: {
      name: 'Security Patrol Robot',
      icon: '🛡️',
      color: 'red',
      capabilities: ['Surveillance', 'Access Control', 'Threat Detection', 'Emergency Response'],
      maxSpeed: '5.0 m/s',
      payload: '20kg',
      precision: '±1.0mm'
    },
    domestic: {
      name: 'Home Assistant Robot',
      icon: '🏠',
      color: 'purple',
      capabilities: ['Cleaning', 'Cooking', 'Elder Care', 'Pet Care'],
      maxSpeed: '1.0 m/s',
      payload: '10kg',
      precision: '±5.0mm'
    }
  }
  
  const predefinedTasks = {
    industrial: [
      { id: 'weld_frame', name: 'Weld Frame Component', risk: 'AMBER', duration: 5000, description: 'High-temperature welding operation' },
      { id: 'quality_check', name: 'Quality Control Scan', risk: 'GREEN', duration: 3000, description: 'Non-destructive testing' },
      { id: 'heavy_lift', name: 'Lift Heavy Machinery', risk: 'RED', duration: 8000, description: 'Moving 45kg industrial equipment' },
      { id: 'assembly', name: 'Precision Assembly', risk: 'GREEN', duration: 4000, description: 'Assembling small components' }
    ],
    medical: [
      { id: 'surgery_assist', name: 'Surgical Assistance', risk: 'RED', duration: 12000, description: 'Critical surgical procedure support' },
      { id: 'drug_dispense', name: 'Dispense Medication', risk: 'AMBER', duration: 3000, description: 'Controlled substance handling' },
      { id: 'patient_monitor', name: 'Monitor Vital Signs', risk: 'GREEN', duration: 2000, description: 'Continuous patient monitoring' },
      { id: 'sterilize', name: 'Sterilization Cycle', risk: 'GREEN', duration: 6000, description: 'Equipment sterilization' }
    ],
    security: [
      { id: 'patrol', name: 'Security Patrol', risk: 'GREEN', duration: 4000, description: 'Routine security patrol' },
      { id: 'threat_response', name: 'Threat Response', risk: 'RED', duration: 7000, description: 'Active threat neutralization' },
      { id: 'access_control', name: 'Access Control Check', risk: 'AMBER', duration: 2000, description: 'Verify personnel credentials' },
      { id: 'emergency', name: 'Emergency Evacuation', risk: 'RED', duration: 10000, description: 'Coordinate emergency evacuation' }
    ],
    domestic: [
      { id: 'clean_room', name: 'Clean Living Room', risk: 'GREEN', duration: 5000, description: 'Standard cleaning routine' },
      { id: 'cook_meal', name: 'Prepare Meal', risk: 'AMBER', duration: 8000, description: 'Hot cooking with sharp tools' },
      { id: 'elder_care', name: 'Elder Assistance', risk: 'AMBER', duration: 6000, description: 'Physical assistance for elderly' },
      { id: 'pet_care', name: 'Pet Feeding', risk: 'GREEN', duration: 3000, description: 'Automated pet care routine' }
    ]
  }
  
  const addLog = (type, message) => {
    const timestamp = new Date().toLocaleTimeString()
    setLogs(prev => [{
      id: Date.now(),
      type,
      message,
      timestamp
    }, ...prev].slice(0, 50))
  }
  
  const startTask = (task) => {
    if (robotStatus !== 'idle') {
      addLog('error', 'Robot is busy. Task added to queue.')
      setTaskQueue(prev => [...prev, task])
      return
    }
    
    setCurrentTask(task)
    setRobotStatus('requesting_approval')
    setRiskLevel(task.risk)
    addLog('info', `🤖 Requesting approval for: ${task.name}`)
    
    // Simulate approval process
    setTimeout(() => {
      const approved = Math.random() > 0.2 // 80% approval rate
      
      if (approved) {
        setRobotStatus('executing')
        addLog('success', `✅ Task approved: ${task.name}`)
        
        // Simulate task execution
        setTimeout(() => {
          setRobotStatus('idle')
          setCurrentTask(null)
          addLog('success', `🎯 Task completed: ${task.name}`)
          
          // Process next task in queue
          setTaskQueue(prev => {
            if (prev.length > 0) {
              const nextTask = prev[0]
              const remaining = prev.slice(1)
              setTimeout(() => startTask(nextTask), 1000)
              return remaining
            }
            return prev
          })
        }, task.duration)
      } else {
        setRobotStatus('idle')
        setCurrentTask(null)
        addLog('error', `❌ Task rejected: ${task.name} - Risk assessment failed`)
      }
    }, 2000)
  }
  
  const emergencyStop = () => {
    setRobotStatus('emergency_stop')
    setCurrentTask(null)
    setTaskQueue([])
    addLog('error', '🚨 EMERGENCY STOP ACTIVATED')
    
    setTimeout(() => {
      setRobotStatus('idle')
      addLog('info', '🔄 Robot systems reset')
    }, 3000)
  }
  
  const getRobotStatusColor = (status) => {
    switch (status) {
      case 'idle': return 'text-green-400'
      case 'requesting_approval': return 'text-yellow-400'
      case 'executing': return 'text-blue-400'
      case 'emergency_stop': return 'text-red-400'
      default: return 'text-gray-400'
    }
  }
  
  const getRiskColor = (risk) => {
    switch (risk) {
      case 'GREEN': return 'bg-green-500/20 text-green-400 border-green-500/40'
      case 'AMBER': return 'bg-yellow-500/20 text-yellow-400 border-yellow-500/40'
      case 'RED': return 'bg-red-500/20 text-red-400 border-red-500/40'
      default: return 'bg-gray-500/20 text-gray-400 border-gray-500/40'
    }
  }
  
  const getLogTypeColor = (type) => {
    switch (type) {
      case 'success': return 'text-green-400'
      case 'error': return 'text-red-400'
      case 'info': return 'text-blue-400'
      default: return 'text-gray-400'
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
              <div className="w-10 h-10 bg-gradient-to-r from-blue-500 via-purple-500 to-green-500 rounded-xl flex items-center justify-center font-bold text-white font-mono shadow-lg">
                <svg className="w-6 h-6" fill="currentColor" viewBox="0 0 20 20">
                  <path fillRule="evenodd" d="M11.3 1.046A1 1 0 0112 2v5h4a1 1 0 01.82 1.573l-7 10A1 1 0 018 18v-5H4a1 1 0 01-.82-1.573l7-10a1 1 0 011.12-.38z" clipRule="evenodd" />
                </svg>
              </div>
              <div>
                <h1 className="text-xl font-bold text-white font-mono tracking-wider">
                  SENTINEL ROBOT SIMULATOR
                </h1>
                <p className="text-sm text-gray-400 font-mono">Advanced Multi-Robot Control Platform</p>
              </div>
            </div>
            
            <div className="flex items-center space-x-4">
              <motion.button
                whileHover={{ scale: 1.05 }}
                whileTap={{ scale: 0.95 }}
                onClick={emergencyStop}
                className="px-4 py-2 bg-red-600/20 border border-red-500/50 text-red-300 rounded-lg font-mono text-sm font-bold hover:bg-red-600/30 transition-all duration-300 flex items-center"
              >
                <svg className="w-4 h-4 mr-2" fill="currentColor" viewBox="0 0 20 20">
                  <path fillRule="evenodd" d="M18 10a8 8 0 11-16 0 8 8 0 0116 0zM7 8a1 1 0 012 0v4a1 1 0 11-2 0V8zm5-1a1 1 0 00-1 1v4a1 1 0 102 0V8a1 1 0 00-1-1z" clipRule="evenodd" />
                </svg>
                EMERGENCY STOP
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

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Robot Selection & Status */}
          <div className="lg:col-span-1 space-y-6">
            {/* Robot Type Selection */}
            <motion.div
              initial={{ opacity: 0, x: -20 }}
              animate={{ opacity: 1, x: 0 }}
              className="bg-gray-800/50 backdrop-blur-sm rounded-xl p-6 border border-gray-700/50"
            >
              <h3 className="text-lg font-semibold text-white mb-4 flex items-center">
                <svg className="w-5 h-5 mr-2" fill="currentColor" viewBox="0 0 20 20">
                  <path fillRule="evenodd" d="M3 3a1 1 0 000 2v8a2 2 0 002 2h2.586l-1.293 1.293a1 1 0 101.414 1.414L10 15.414l2.293 2.293a1 1 0 001.414-1.414L12.414 15H15a2 2 0 002-2V5a1 1 0 100-2H3zm11.707 4.707a1 1 0 00-1.414-1.414L10 9.586 8.707 8.293a1 1 0 00-1.414 0l-2 2a1 1 0 101.414 1.414L8 10.414l1.293 1.293a1 1 0 001.414 0l4-4z" clipRule="evenodd" />
                </svg>
                Select Robot Type
              </h3>
              <div className="space-y-3">
                {Object.entries(robotTypes).map(([key, robot]) => (
                  <motion.button
                    key={key}
                    whileHover={{ scale: 1.02 }}
                    whileTap={{ scale: 0.98 }}
                    onClick={() => setSelectedRobot(key)}
                    className={`w-full p-3 rounded-lg border transition-all duration-300 text-left ${
                      selectedRobot === key
                        ? 'bg-blue-600/20 border-blue-500/50 text-blue-300'
                        : 'bg-gray-700/30 border-gray-600/50 text-gray-300 hover:bg-gray-700/50'
                    }`}
                  >
                    <div className="flex items-center space-x-3">
                      <span className="text-2xl">{robot.icon}</span>
                      <div>
                        <div className="font-semibold">{robot.name}</div>
                        <div className="text-xs text-gray-400">{robot.capabilities.slice(0, 2).join(', ')}</div>
                      </div>
                    </div>
                  </motion.button>
                ))}
              </div>
            </motion.div>

            {/* Robot Status */}
            <motion.div
              initial={{ opacity: 0, x: -20 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: 0.1 }}
              className="bg-gray-800/50 backdrop-blur-sm rounded-xl p-6 border border-gray-700/50"
            >
              <h3 className="text-lg font-semibold text-white mb-4 flex items-center">
                <svg className="w-5 h-5 mr-2" fill="currentColor" viewBox="0 0 20 20">
                  <path d="M2 10a8 8 0 018-8v8h8a8 8 0 11-16 0z" />
                  <path d="M12 2.252A8.014 8.014 0 0117.748 8H12V2.252z" />
                </svg>
                Robot Status
              </h3>
              
              <div className="space-y-4">
                <div>
                  <div className="text-sm text-gray-400 mb-1">Current Status</div>
                  <div className={`text-lg font-bold font-mono ${getRobotStatusColor(robotStatus)}`}>
                    {robotStatus.replace('_', ' ').toUpperCase()}
                  </div>
                </div>
                
                {currentTask && (
                  <div>
                    <div className="text-sm text-gray-400 mb-1">Current Task</div>
                    <div className="text-white font-semibold">{currentTask.name}</div>
                    <div className={`inline-block px-2 py-1 rounded text-xs font-mono mt-1 border ${getRiskColor(currentTask.risk)}`}>
                      {currentTask.risk} RISK
                    </div>
                  </div>
                )}
                
                <div>
                  <div className="text-sm text-gray-400 mb-1">Queue Length</div>
                  <div className="text-lg font-bold text-purple-400">{taskQueue.length} tasks</div>
                </div>
              </div>
            </motion.div>

            {/* Robot Specifications */}
            <motion.div
              initial={{ opacity: 0, x: -20 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: 0.2 }}
              className="bg-gray-800/50 backdrop-blur-sm rounded-xl p-6 border border-gray-700/50"
            >
              <h3 className="text-lg font-semibold text-white mb-4">⚙️ Specifications</h3>
              
              <div className="space-y-3">
                <div className="flex justify-between">
                  <span className="text-gray-400">Max Speed:</span>
                  <span className="text-white font-mono">{robotTypes[selectedRobot].maxSpeed}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-gray-400">Payload:</span>
                  <span className="text-white font-mono">{robotTypes[selectedRobot].payload}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-gray-400">Precision:</span>
                  <span className="text-white font-mono">{robotTypes[selectedRobot].precision}</span>
                </div>
              </div>
              
              <div className="mt-4">
                <div className="text-sm text-gray-400 mb-2">Capabilities:</div>
                <div className="flex flex-wrap gap-2">
                  {robotTypes[selectedRobot].capabilities.map((capability, index) => (
                    <span
                      key={index}
                      className="px-2 py-1 bg-blue-600/20 border border-blue-500/30 rounded text-xs text-blue-300"
                    >
                      {capability}
                    </span>
                  ))}
                </div>
              </div>
            </motion.div>
          </div>

          {/* Task Control & Visualization */}
          <div className="lg:col-span-2 space-y-6">
            {/* Task Selection */}
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              className="bg-gray-800/50 backdrop-blur-sm rounded-xl p-6 border border-gray-700/50"
            >
              <h3 className="text-lg font-semibold text-white mb-4 flex items-center">
                <svg className="w-5 h-5 mr-2" fill="currentColor" viewBox="0 0 20 20">
                  <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-8.293l-3-3a1 1 0 00-1.414 0l-3 3a1 1 0 001.414 1.414L9 9.414V13a1 1 0 102 0V9.414l1.293 1.293a1 1 0 001.414-1.414z" clipRule="evenodd" />
                </svg>
                Available Tasks
              </h3>
              
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {predefinedTasks[selectedRobot].map((task) => (
                  <motion.div
                    key={task.id}
                    whileHover={{ scale: 1.02 }}
                    className="bg-gray-700/30 rounded-lg p-4 border border-gray-600/50"
                  >
                    <div className="flex items-start justify-between mb-2">
                      <h4 className="text-white font-semibold">{task.name}</h4>
                      <div className={`px-2 py-1 rounded text-xs font-mono border ${getRiskColor(task.risk)}`}>
                        {task.risk}
                      </div>
                    </div>
                    
                    <p className="text-gray-400 text-sm mb-3">{task.description}</p>
                    
                    <div className="flex items-center justify-between">
                      <span className="text-xs text-gray-500">
                        Duration: {task.duration / 1000}s
                      </span>
                      <motion.button
                        whileHover={{ scale: 1.05 }}
                        whileTap={{ scale: 0.95 }}
                        onClick={() => startTask(task)}
                        disabled={robotStatus === 'emergency_stop'}
                        className="px-3 py-1 bg-blue-600/20 border border-blue-500/30 text-blue-300 rounded text-xs font-semibold hover:bg-blue-600/30 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
                      >
                        Start Task
                      </motion.button>
                    </div>
                  </motion.div>
                ))}
              </div>
            </motion.div>

            {/* Task Queue */}
            {taskQueue.length > 0 && (
              <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                className="bg-gray-800/50 backdrop-blur-sm rounded-xl p-6 border border-gray-700/50"
              >
                <h3 className="text-lg font-semibold text-white mb-4 flex items-center">
                  <svg className="w-5 h-5 mr-2" fill="currentColor" viewBox="0 0 20 20">
                    <path fillRule="evenodd" d="M3 4a1 1 0 011-1h12a1 1 0 110 2H4a1 1 0 01-1-1zm0 4a1 1 0 011-1h12a1 1 0 110 2H4a1 1 0 01-1-1zm0 4a1 1 0 011-1h12a1 1 0 110 2H4a1 1 0 01-1-1zm0 4a1 1 0 011-1h12a1 1 0 110 2H4a1 1 0 01-1-1z" clipRule="evenodd" />
                  </svg>
                  Task Queue
                </h3>
                
                <div className="space-y-2">
                  {taskQueue.map((task, index) => (
                    <div
                      key={`${task.id}-${index}`}
                      className="flex items-center justify-between p-3 bg-gray-700/30 rounded-lg border border-gray-600/30"
                    >
                      <div className="flex items-center space-x-3">
                        <span className="text-gray-400 font-mono">#{index + 1}</span>
                        <span className="text-white">{task.name}</span>
                        <div className={`px-2 py-1 rounded text-xs font-mono border ${getRiskColor(task.risk)}`}>
                          {task.risk}
                        </div>
                      </div>
                      
                      <motion.button
                        whileHover={{ scale: 1.05 }}
                        whileTap={{ scale: 0.95 }}
                        onClick={() => setTaskQueue(prev => prev.filter((_, i) => i !== index))}
                        className="text-red-400 hover:text-red-300 text-sm"
                      >
                        ✕
                      </motion.button>
                    </div>
                  ))}
                </div>
              </motion.div>
            )}

            {/* Activity Logs */}
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.1 }}
              className="bg-gray-800/50 backdrop-blur-sm rounded-xl border border-gray-700/50 overflow-hidden"
            >
              <div className="p-6 border-b border-gray-700/50">
                <div className="flex items-center justify-between">
                  <h3 className="text-lg font-semibold text-white">📜 Activity Logs</h3>
                  <motion.button
                    whileHover={{ scale: 1.05 }}
                    whileTap={{ scale: 0.95 }}
                    onClick={() => setLogs([])}
                    className="text-gray-400 hover:text-white text-sm"
                  >
                    Clear Logs
                  </motion.button>
                </div>
              </div>
              
              <div className="max-h-64 overflow-y-auto">
                <AnimatePresence>
                  {logs.length === 0 ? (
                    <div className="p-8 text-center text-gray-500">
                      No activity logs yet. Start a task to see logs.
                    </div>
                  ) : (
                    logs.map((log, index) => (
                      <motion.div
                        key={log.id}
                        initial={{ opacity: 0, x: -20 }}
                        animate={{ opacity: 1, x: 0 }}
                        exit={{ opacity: 0, x: 20 }}
                        transition={{ delay: index * 0.05 }}
                        className="p-3 border-b border-gray-700/30 hover:bg-gray-700/20 transition-colors"
                      >
                        <div className="flex items-center justify-between">
                          <div className={`text-sm font-mono ${getLogTypeColor(log.type)}`}>
                            {log.message}
                          </div>
                          <div className="text-xs text-gray-500 font-mono">
                            {log.timestamp}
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
      </div>
    </div>
  )
}
