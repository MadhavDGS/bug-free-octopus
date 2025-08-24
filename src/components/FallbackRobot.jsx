import React from 'react'

// Simple CSS-only robot component (no Canvas/Three.js)
function FallbackRobot({ status = 'idle', riskLevel = 'GREEN', taskType, fullscreen = false }) {
  const getRiskColor = () => {
    switch (riskLevel) {
      case 'GREEN': return 'text-green-400 border-green-400 bg-green-400/20'
      case 'AMBER': return 'text-amber-400 border-amber-400 bg-amber-400/20'
      case 'RED': return 'text-red-400 border-red-400 bg-red-400/20'
      default: return 'text-blue-400 border-blue-400 bg-blue-400/20'
    }
  }

  const getStatusIcon = () => {
    switch (status) {
      case 'working': return '⚙️'
      case 'approved': return '✅'
      case 'rejected': return '❌'
      case 'pending': return '⏳'
      default: return '🤖'
    }
  }

  const containerClass = fullscreen 
    ? "w-full h-screen bg-gradient-to-b from-slate-900/80 to-black rounded-none border-0" 
    : "w-full h-96 bg-gradient-to-b from-slate-900/50 to-black/80 rounded-3xl border border-white/10"

  return (
    <div className={`${containerClass} overflow-hidden relative flex items-center justify-center`}>
      {/* CSS Robot */}
      <div className="relative">
        {/* Robot Body */}
        <div className={`${getRiskColor()} border-2 rounded-2xl relative transition-all duration-500 ${
          status === 'working' ? 'animate-bounce' : 
          status === 'pending' ? 'animate-pulse' : ''
        } ${fullscreen ? 'w-32 h-40' : 'w-20 h-28'}`}>
          
          {/* Robot Head */}
          <div className={`${getRiskColor()} border-2 rounded-xl absolute -top-6 left-1/2 transform -translate-x-1/2 flex items-center justify-center ${
            fullscreen ? 'w-16 h-12' : 'w-10 h-8'
          }`}>
            {/* Eyes */}
            <div className="flex space-x-1">
              <div className={`bg-green-400 rounded-full animate-pulse ${fullscreen ? 'w-2 h-2' : 'w-1 h-1'}`}></div>
              <div className={`bg-green-400 rounded-full animate-pulse ${fullscreen ? 'w-2 h-2' : 'w-1 h-1'}`} style={{ animationDelay: '0.5s' }}></div>
            </div>
          </div>

          {/* Robot Arms */}
          <div className={`absolute -left-3 top-2 ${getRiskColor()} border rounded-lg ${
            status === 'working' ? 'animate-ping' : ''
          } ${fullscreen ? 'w-2 h-8' : 'w-1 h-6'}`}></div>
          <div className={`absolute -right-3 top-2 ${getRiskColor()} border rounded-lg ${
            status === 'working' ? 'animate-ping' : ''
          } ${fullscreen ? 'w-2 h-8' : 'w-1 h-6'}`} style={{ animationDelay: '0.3s' }}></div>

          {/* Robot Legs */}
          <div className={`absolute -bottom-6 left-2 ${getRiskColor()} border rounded-lg ${fullscreen ? 'w-2 h-6' : 'w-1 h-4'}`}></div>
          <div className={`absolute -bottom-6 right-2 ${getRiskColor()} border rounded-lg ${fullscreen ? 'w-2 h-6' : 'w-1 h-4'}`}></div>

          {/* Status Display */}
          <div className="absolute inset-0 flex items-center justify-center">
            <span className={`${fullscreen ? 'text-2xl' : 'text-lg'}`}>
              {getStatusIcon()}
            </span>
          </div>
        </div>

        {/* Status Text */}
        <div className={`text-center mt-6 ${fullscreen ? 'space-y-2' : 'space-y-1'}`}>
          <p className={`font-bold ${getRiskColor().split(' ')[0]} ${fullscreen ? 'text-lg' : 'text-sm'}`}>
            {status.toUpperCase()}
          </p>
          {taskType && (
            <p className={`text-gray-400 ${fullscreen ? 'text-sm' : 'text-xs'}`}>
              {taskType.replace(/_/g, ' ')}
            </p>
          )}
        </div>
      </div>

      {/* Status overlay */}
      <div className={`absolute top-6 left-6 bg-black/60 backdrop-blur-md text-white rounded-2xl border border-white/20 ${
        fullscreen ? 'px-8 py-6' : 'px-4 py-3'
      }`}>
        <div className={`flex items-center space-x-3 ${fullscreen ? 'mb-4' : 'mb-2'}`}>
          <div className={`rounded-full ${fullscreen ? 'w-4 h-4' : 'w-3 h-3'} ${
            status === 'pending' ? 'bg-amber-400 animate-pulse' :
            status === 'approved' ? 'bg-green-400' :
            status === 'rejected' ? 'bg-red-400' :
            status === 'working' ? 'bg-blue-400 animate-pulse' :
            'bg-gray-400'
          }`}></div>
          <span className={`font-semibold ${fullscreen ? 'text-lg' : 'text-sm'}`}>
            {status.toUpperCase()}
          </span>
        </div>
        {taskType && (
          <div className={`text-gray-300 ${fullscreen ? 'text-base mb-2' : 'text-xs mb-1'}`}>
            Task: {taskType.replace(/_/g, ' ')}
          </div>
        )}
        <div className={`text-blue-300 ${fullscreen ? 'text-sm' : 'text-xs'}`}>
          🤖 CSS Robot Active
        </div>
      </div>

      {/* Risk level indicator */}
      {riskLevel && (
        <div className={`absolute top-6 right-6`}>
          <div className={`rounded-xl text-xs font-bold border ${fullscreen ? 'px-6 py-3' : 'px-3 py-1'} ${
            riskLevel === 'GREEN' ? 'bg-green-500/20 text-green-300 border-green-500/40' :
            riskLevel === 'AMBER' ? 'bg-amber-500/20 text-amber-300 border-amber-500/40' :
            'bg-red-500/20 text-red-300 border-red-500/40'
          }`}>
            {riskLevel} RISK
          </div>
        </div>
      )}
    </div>
  )
}

export default FallbackRobot
