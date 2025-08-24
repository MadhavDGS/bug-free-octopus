import React, { useState, useEffect, useRef } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { useNavigate } from 'react-router-dom'

export default function IndustryRobotTerminal() {
  const navigate = useNavigate()
  const [terminalLogs, setTerminalLogs] = useState([])
  const [commandInput, setCommandInput] = useState('')
  const [robotConnections, setRobotConnections] = useState([])
  const [selectedRobot, setSelectedRobot] = useState(null)
  const [connectionStatus, setConnectionStatus] = useState('disconnected')
  const [protocolType, setProtocolType] = useState('ros2')
  const terminalRef = useRef(null)
  
  // Industry-standard robot communication protocols
  const protocols = {
    ros2: {
      name: 'ROS2 (Robot Operating System)',
      port: 11311,
      commands: ['ros2 node list', 'ros2 topic echo', 'ros2 service call', 'ros2 param get'],
      description: 'Standard robotics middleware for distributed robot systems'
    },
    mqtt: {
      name: 'MQTT (Message Queuing Telemetry Transport)',
      port: 1883,
      commands: ['mqtt pub', 'mqtt sub', 'mqtt status', 'mqtt disconnect'],
      description: 'Lightweight messaging protocol for IoT and robot communication'
    },
    modbus: {
      name: 'Modbus TCP/IP',
      port: 502,
      commands: ['modbus read', 'modbus write', 'modbus scan', 'modbus status'],
      description: 'Industrial communication protocol for PLCs and automation'
    },
    websocket: {
      name: 'WebSocket Real-time',
      port: 8080,
      commands: ['ws connect', 'ws send', 'ws listen', 'ws close'],
      description: 'Real-time bidirectional communication for web-based control'
    },
    opcua: {
      name: 'OPC-UA (Open Platform Communications)',
      port: 4840,
      commands: ['opcua browse', 'opcua read', 'opcua write', 'opcua subscribe'],
      description: 'Industrial automation standard for secure, reliable data exchange'
    }
  }
  
  // Simulated robot fleet with real-world specifications
  const robotFleet = [
    {
      id: 'kuka_kr10',
      name: 'KUKA KR 10 R1100',
      type: 'Industrial Arm',
      ip: '192.168.1.101',
      protocol: 'ros2',
      status: 'online',
      capabilities: ['6DOF manipulation', 'Payload: 10kg', 'Reach: 1101mm'],
      manufacturer: 'KUKA Robotics',
      firmware: 'KSS 8.6.1'
    },
    {
      id: 'fanuc_m20id',
      name: 'FANUC M-20iD/25',
      type: 'Heavy Duty Robot',
      ip: '192.168.1.102',
      protocol: 'modbus',
      status: 'online',
      capabilities: ['6DOF heavy lifting', 'Payload: 25kg', 'Reach: 1853mm'],
      manufacturer: 'FANUC Corporation',
      firmware: 'R-30iB Plus'
    },
    {
      id: 'abb_irb1200',
      name: 'ABB IRB 1200',
      type: 'Compact Robot',
      ip: '192.168.1.103',
      protocol: 'opcua',
      status: 'maintenance',
      capabilities: ['Compact design', 'Payload: 7kg', 'Reach: 901mm'],
      manufacturer: 'ABB Robotics',
      firmware: 'RobotWare 6.05'
    },
    {
      id: 'ur5e',
      name: 'Universal Robots UR5e',
      type: 'Collaborative Robot',
      ip: '192.168.1.104',
      protocol: 'websocket',
      status: 'online',
      capabilities: ['Human-safe cobot', 'Payload: 5kg', 'Reach: 850mm'],
      manufacturer: 'Universal Robots',
      firmware: 'PolyScope 5.12'
    },
    {
      id: 'boston_spot',
      name: 'Boston Dynamics Spot',
      type: 'Mobile Robot',
      ip: '192.168.1.105',
      protocol: 'mqtt',
      status: 'patrol',
      capabilities: ['4-legged mobility', 'Autonomous navigation', 'Sensor payload'],
      manufacturer: 'Boston Dynamics',
      firmware: 'Spot SDK 3.2'
    }
  ]
  
  // Industry-standard robot commands
  const standardCommands = {
    ros2: {
      'status': () => addLog('system', 'ROS2 Master Status: RUNNING | Nodes: 12 | Topics: 45'),
      'scan': () => simulateRobotScan(),
      'connect <robot_id>': () => connectToRobot(),
      'emergency_stop': () => addLog('emergency', '🚨 EMERGENCY STOP ACTIVATED - ALL ROBOTS HALTED'),
      'get_pose': () => addLog('data', 'Robot Pose: [x:1.23, y:2.45, z:0.85, rx:0.12, ry:-0.05, rz:1.57]'),
      'move_joint <angles>': () => addLog('command', 'Joint movement command sent: [45°, 90°, -30°, 0°, 60°, 0°]'),
      'gripper_open': () => addLog('actuator', 'Gripper opened: 85mm aperture'),
      'gripper_close': () => addLog('actuator', 'Gripper closed: Gripping force: 15N')
    },
    mqtt: {
      'status': () => addLog('system', 'MQTT Broker: CONNECTED | QoS: 2 | Retained Messages: 23'),
      'pub <topic> <msg>': () => addLog('publish', 'Message published to /robot/cmd_vel'),
      'sub <topic>': () => addLog('subscribe', 'Subscribed to /robot/sensor_data'),
      'patrol_start': () => addLog('navigation', 'Autonomous patrol initiated: Route A -> B -> C'),
      'sensor_read': () => addLog('sensor', 'LIDAR: 360° scan complete | Camera: 1920x1080 | IMU: Stable')
    },
    modbus: {
      'read_coils 0x01 10': () => addLog('modbus', 'Read 10 coils from address 0x01: [1,0,1,1,0,0,1,0,1,1]'),
      'write_register 0x40001 500': () => addLog('modbus', 'Written value 500 to holding register 0x40001'),
      'servo_enable': () => addLog('servo', 'Servo motors enabled: All 6 axes ready'),
      'conveyor_start': () => addLog('conveyor', 'Conveyor belt started: Speed 0.5 m/s'),
      'safety_check': () => addLog('safety', 'Safety system check: PASSED | Light curtains: OK | E-stops: OK')
    }
  }
  
  useEffect(() => {
    // Initialize terminal with welcome message
    addLog('system', '🤖 INDUSTRY ROBOT TERMINAL v2.1.3')
    addLog('system', `🔧 Protocol: ${protocols[protocolType].name}`)
    addLog('system', '📡 Scanning for robots on network...')
    
    setTimeout(() => {
      robotFleet.forEach(robot => {
        if (robot.status === 'online') {
          addLog('network', `✅ Found ${robot.name} at ${robot.ip} (${robot.protocol.toUpperCase()})`)
        }
      })
      addLog('system', `📊 Network scan complete: ${robotFleet.filter(r => r.status === 'online').length} robots online`)
    }, 1500)
  }, [protocolType])
  
  const addLog = (type, message, metadata = {}) => {
    const logEntry = {
      id: Date.now() + Math.random(),
      timestamp: new Date(),
      type,
      message,
      metadata
    }
    setTerminalLogs(prev => [...prev.slice(-100), logEntry]) // Keep last 100 logs
  }
  
  const simulateRobotScan = () => {
    addLog('system', '🔍 Initiating robot discovery...')
    setTimeout(() => {
      robotFleet.forEach((robot, index) => {
        setTimeout(() => {
          const status = robot.status === 'online' ? '🟢' : robot.status === 'maintenance' ? '🟡' : '🔵'
          addLog('discovery', `${status} ${robot.name} | ${robot.ip} | ${robot.firmware}`)
        }, index * 300)
      })
    }, 500)
  }
  
  const connectToRobot = (robotId = 'kuka_kr10') => {
    const robot = robotFleet.find(r => r.id === robotId)
    if (robot) {
      setSelectedRobot(robot)
      setConnectionStatus('connecting')
      addLog('connection', `🔌 Connecting to ${robot.name}...`)
      
      setTimeout(() => {
        setConnectionStatus('connected')
        addLog('success', `✅ Connected to ${robot.name}`)
        addLog('handshake', `🤝 Protocol: ${robot.protocol.toUpperCase()} | Firmware: ${robot.firmware}`)
        addLog('capabilities', `⚙️ Capabilities: ${robot.capabilities.join(', ')}`)
      }, 2000)
    }
  }
  
  const executeCommand = (command) => {
    if (!command.trim()) return
    
    addLog('input', `$ ${command}`)
    
    // Parse command
    const cmd = command.toLowerCase().trim()
    const currentProtocolCommands = standardCommands[protocolType] || {}
    
    // Check for exact matches or pattern matches
    let executed = false
    for (const [pattern, handler] of Object.entries(currentProtocolCommands)) {
      if (cmd === pattern || cmd.startsWith(pattern.split(' ')[0])) {
        handler()
        executed = true
        break
      }
    }
    
    if (!executed) {
      // General system commands
      if (cmd === 'help') {
        addLog('help', 'Available commands:')
        Object.keys(currentProtocolCommands).forEach(cmd => {
          addLog('help', `  ${cmd}`)
        })
      } else if (cmd === 'clear') {
        setTerminalLogs([])
      } else if (cmd.startsWith('ping ')) {
        const ip = cmd.split(' ')[1]
        addLog('network', `PING ${ip}: 64 bytes from ${ip}: icmp_seq=1 ttl=64 time=1.2ms`)
      } else {
        addLog('error', `Command not found: ${command}`)
        addLog('hint', 'Type "help" for available commands')
      }
    }
    
    setCommandInput('')
  }
  
  const handleKeyPress = (e) => {
    if (e.key === 'Enter') {
      executeCommand(commandInput)
    } else if (e.key === 'ArrowUp') {
      // Command history could be implemented here
      e.preventDefault()
    }
  }
  
  const getLogColor = (type) => {
    const colors = {
      system: 'text-blue-400',
      network: 'text-green-400',
      discovery: 'text-cyan-400',
      connection: 'text-yellow-400',
      success: 'text-green-500',
      error: 'text-red-400',
      emergency: 'text-red-500 bg-red-900/20',
      input: 'text-white font-mono',
      help: 'text-gray-400',
      hint: 'text-gray-500',
      data: 'text-purple-400',
      command: 'text-orange-400',
      actuator: 'text-indigo-400',
      publish: 'text-teal-400',
      subscribe: 'text-lime-400',
      navigation: 'text-blue-300',
      sensor: 'text-pink-400',
      modbus: 'text-amber-400',
      servo: 'text-violet-400',
      conveyor: 'text-emerald-400',
      safety: 'text-green-600',
      handshake: 'text-cyan-300',
      capabilities: 'text-indigo-300'
    }
    return colors[type] || 'text-gray-300'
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
              <div className="w-10 h-10 bg-gradient-to-r from-green-500 via-blue-500 to-purple-500 rounded-xl flex items-center justify-center font-bold text-white font-mono text-lg shadow-lg">
                <svg className="w-6 h-6" fill="currentColor" viewBox="0 0 20 20">
                  <path fillRule="evenodd" d="M2 5a2 2 0 012-2h12a2 2 0 012 2v10a2 2 0 01-2 2H4a2 2 0 01-2-2V5zm3.293 1.293a1 1 0 011.414 0l3 3a1 1 0 010 1.414l-3 3a1 1 0 01-1.414-1.414L7.586 10 5.293 7.707a1 1 0 010-1.414zM11 12a1 1 0 100 2h3a1 1 0 100-2h-3z" clipRule="evenodd" />
                </svg>
              </div>
              <div>
                <h1 className="text-xl font-bold text-white font-mono tracking-wider">
                  SENTINEL ROBOT TERMINAL
                </h1>
                <p className="text-sm text-gray-400 font-mono">
                  {protocols[protocolType].name} | Port: {protocols[protocolType].port}
                </p>
              </div>
            </div>
            
            <div className="flex items-center space-x-4">
              {/* Protocol Selector */}
              <select
                value={protocolType}
                onChange={(e) => setProtocolType(e.target.value)}
                className="px-3 py-2 bg-gray-800 border border-gray-600 rounded-lg text-white font-mono text-sm"
              >
                {Object.entries(protocols).map(([key, protocol]) => (
                  <option key={key} value={key}>{protocol.name}</option>
                ))}
              </select>
              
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
        <div className="grid grid-cols-1 lg:grid-cols-4 gap-6">
          
          {/* Robot Fleet Status */}
          <div className="lg:col-span-1">
            <div className="bg-gray-800/50 backdrop-blur-sm rounded-xl p-6 border border-gray-700/50">
              <h3 className="text-lg font-semibold text-white mb-4 font-mono">🤖 Robot Fleet</h3>
              
              <div className="space-y-3">
                {robotFleet.map((robot) => (
                  <motion.div
                    key={robot.id}
                    whileHover={{ scale: 1.02 }}
                    className={`p-3 rounded-lg border cursor-pointer transition-all ${
                      selectedRobot?.id === robot.id
                        ? 'border-blue-500/50 bg-blue-600/20'
                        : 'border-gray-600/50 bg-gray-700/30 hover:bg-gray-700/50'
                    }`}
                    onClick={() => connectToRobot(robot.id)}
                  >
                    <div className="flex items-center justify-between mb-2">
                      <h4 className="text-white font-semibold text-sm">{robot.name}</h4>
                      <div className={`w-2 h-2 rounded-full ${
                        robot.status === 'online' ? 'bg-green-500' :
                        robot.status === 'maintenance' ? 'bg-yellow-500' :
                        'bg-blue-500'
                      }`}></div>
                    </div>
                    <div className="text-xs text-gray-400">{robot.ip}</div>
                    <div className="text-xs text-gray-500">{robot.protocol.toUpperCase()}</div>
                  </motion.div>
                ))}
              </div>
              
              {/* Connection Status */}
              {selectedRobot && (
                <div className="mt-4 p-3 bg-gray-700/50 rounded-lg border border-gray-600/50">
                  <div className="text-sm text-gray-400 mb-1">Connected to:</div>
                  <div className="text-white font-semibold">{selectedRobot.name}</div>
                  <div className={`text-xs mt-1 ${
                    connectionStatus === 'connected' ? 'text-green-400' :
                    connectionStatus === 'connecting' ? 'text-yellow-400' :
                    'text-red-400'
                  }`}>
                    {connectionStatus.toUpperCase()}
                  </div>
                </div>
              )}
            </div>
          </div>
          
          {/* Terminal Interface */}
          <div className="lg:col-span-3">
            <div className="bg-gray-900/90 backdrop-blur-sm rounded-xl border border-gray-700/50 overflow-hidden">
              {/* Terminal Header */}
              <div className="flex items-center justify-between px-4 py-3 bg-gray-800/50 border-b border-gray-700/50">
                <div className="flex items-center space-x-2">
                  <div className="w-3 h-3 bg-red-500 rounded-full"></div>
                  <div className="w-3 h-3 bg-yellow-500 rounded-full"></div>
                  <div className="w-3 h-3 bg-green-500 rounded-full"></div>
                  <span className="ml-3 text-gray-400 font-mono text-sm">
                    robot-terminal@{protocols[protocolType].name.toLowerCase().replace(/\s+/g, '-')}
                  </span>
                </div>
                <div className="text-gray-400 font-mono text-xs">
                  {new Date().toLocaleTimeString()}
                </div>
              </div>
              
              {/* Terminal Content */}
              <div className="h-96 overflow-y-auto p-4 font-mono text-sm" ref={terminalRef}>
                <AnimatePresence>
                  {terminalLogs.map((log) => (
                    <motion.div
                      key={log.id}
                      initial={{ opacity: 0, y: 10 }}
                      animate={{ opacity: 1, y: 0 }}
                      className={`mb-1 ${getLogColor(log.type)}`}
                    >
                      <span className="text-gray-500 text-xs">
                        [{log.timestamp.toLocaleTimeString()}]
                      </span>
                      <span className="ml-2">{log.message}</span>
                    </motion.div>
                  ))}
                </AnimatePresence>
              </div>
              
              {/* Command Input */}
              <div className="border-t border-gray-700/50 p-4">
                <div className="flex items-center space-x-2">
                  <span className="text-green-400 font-mono">robot@terminal:~$</span>
                  <input
                    type="text"
                    value={commandInput}
                    onChange={(e) => setCommandInput(e.target.value)}
                    onKeyPress={handleKeyPress}
                    placeholder="Enter command (type 'help' for available commands)"
                    className="flex-1 bg-transparent text-white font-mono outline-none"
                    autoFocus
                  />
                </div>
              </div>
            </div>
            
            {/* Quick Commands */}
            <div className="mt-4 grid grid-cols-2 md:grid-cols-4 gap-2">
              {Object.keys(standardCommands[protocolType] || {}).slice(0, 8).map((cmd) => (
                <motion.button
                  key={cmd}
                  whileHover={{ scale: 1.05 }}
                  whileTap={{ scale: 0.95 }}
                  onClick={() => executeCommand(cmd)}
                  className="px-3 py-2 bg-gray-800/50 hover:bg-gray-700/50 border border-gray-600/50 rounded-lg text-white font-mono text-xs transition-all"
                >
                  {cmd}
                </motion.button>
              ))}
            </div>
          </div>
        </div>
        
        {/* Protocol Information */}
        <div className="mt-6 bg-gray-800/50 backdrop-blur-sm rounded-xl p-6 border border-gray-700/50">
          <h3 className="text-lg font-semibold text-white mb-4">📋 Protocol Information</h3>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <div>
              <h4 className="text-white font-semibold mb-2">Current Protocol</h4>
              <p className="text-gray-300">{protocols[protocolType].name}</p>
              <p className="text-gray-400 text-sm mt-1">{protocols[protocolType].description}</p>
            </div>
            <div>
              <h4 className="text-white font-semibold mb-2">Connection Details</h4>
              <p className="text-gray-300">Port: {protocols[protocolType].port}</p>
              <p className="text-gray-300">Status: {connectionStatus.toUpperCase()}</p>
            </div>
            <div>
              <h4 className="text-white font-semibold mb-2">Available Commands</h4>
              <p className="text-gray-400 text-sm">{Object.keys(standardCommands[protocolType] || {}).length} commands available</p>
              <p className="text-gray-400 text-sm">Type 'help' in terminal for full list</p>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
