import React from 'react'
import { motion } from 'framer-motion'
import { useNavigate } from 'react-router-dom'
import FaultyTerminal from '../Backgrounds/FaultyTerminal/FaultyTerminal'

function LandingPage({ connectWallet }) {
  const navigate = useNavigate()

  const handleConnect = async () => {
    await connectWallet()
    navigate('/dashboard')
  }
  return (
    <div className="min-h-screen bg-black text-white overflow-hidden relative">
      {/* SUPER VISIBLE Faulty Terminal Background - Matrix Effect */}
      <div className="fixed inset-0 z-0">
        <FaultyTerminal 
          scale={3.0}
          gridMul={[4, 3]}
          digitSize={1.5}
          timeScale={0.1}
          scanlineIntensity={0.9}
          glitchAmount={0.7}
          flickerAmount={0.6}
          noiseAmp={0.4}
          curvature={0.2}
          tint="#00ff41"
          mouseReact={true}
          mouseStrength={0.8}
          pageLoadAnimation={true}
          brightness={0.8}
          className="w-full h-full opacity-100"
        />
      </div>
      
      {/* Clean translucent overlay */}
      <div className="fixed inset-0 z-10 bg-gradient-to-br from-black/60 via-transparent to-black/70"></div>
      
      {/* Clean Modern Header */}
      <motion.header 
        initial={{ y: -30, opacity: 0 }}
        animate={{ y: 0, opacity: 1 }}
        className="relative z-50 bg-black/20 backdrop-blur-xl border-b border-white/10"
      >
        <div className="max-w-6xl mx-auto px-6 py-4">
          <div className="flex items-center justify-between">
            <motion.div 
              className="flex items-center space-x-3"
              whileHover={{ scale: 1.02 }}
            >
              <div className="w-8 h-8 bg-gradient-to-br from-green-400 to-emerald-500 rounded-xl flex items-center justify-center font-mono font-bold text-black text-sm shadow-lg">
                <svg className="w-5 h-5" fill="currentColor" viewBox="0 0 20 20">
                  <path fillRule="evenodd" d="M2.166 4.999A11.954 11.954 0 0010 1.944 11.954 11.954 0 0017.834 5c.11.65.166 1.32.166 2.001 0 5.225-3.34 9.67-8 11.317C5.34 16.67 2 12.225 2 7c0-.682.057-1.35.166-2.001zm11.541 3.708a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z" clipRule="evenodd" />
                </svg>
              </div>
              <div>
                <div className="text-lg font-bold bg-gradient-to-r from-white to-green-200 bg-clip-text text-transparent font-mono">
                  SENTINEL AI FIREWALL
                </div>
                <div className="text-xs text-green-300/70 font-mono">Team Sentinel • Avalanche Hackathon</div>
              </div>
            </motion.div>
            
            <motion.button
              whileHover={{ scale: 1.05, boxShadow: "0 0 30px rgba(34, 197, 94, 0.3)" }}
              whileTap={{ scale: 0.95 }}
              onClick={handleConnect}
              className="bg-white/10 backdrop-blur-sm px-4 py-2 rounded-lg font-semibold text-sm font-mono border border-white/20 hover:bg-white/20 hover:border-green-400/50 transition-all duration-300 text-white shadow-lg"
            >
              CONNECT WALLET
            </motion.button>
          </div>
        </div>
      </motion.header>

      {/* Clean Modern Landing Content */}
      <div className="min-h-screen flex items-center justify-center pt-20 relative z-30">
        <motion.div 
          initial={{ scale: 0.95, opacity: 0, y: 30 }}
          animate={{ scale: 1, opacity: 1, y: 0 }}
          transition={{ duration: 1, ease: "easeOut" }}
          className="text-center space-y-8 max-w-4xl mx-auto px-6"
        >
            {/* Compact Modern Card */}
          <div className="bg-white/5 backdrop-blur-2xl rounded-2xl p-6 border border-white/10 shadow-2xl relative overflow-hidden">
            {/* Subtle glow effect */}
            <div className="absolute inset-0 bg-gradient-to-br from-green-500/5 via-transparent to-blue-500/5 rounded-2xl"></div>
            
            {/* Compact AI Icon */}
            <motion.div 
              className="relative mb-4"
              whileHover={{ scale: 1.1, rotate: 5 }}
              transition={{ type: "spring", stiffness: 300 }}
            >
              <div className="w-16 h-16 mx-auto bg-gradient-to-br from-green-400 to-emerald-500 rounded-2xl flex items-center justify-center shadow-xl border border-white/20 relative z-10">
                <div className="text-xl font-mono font-bold text-black">AI</div>
              </div>
              <div className="absolute -top-1 -right-1 w-4 h-4 bg-orange-400 rounded-full animate-pulse shadow-lg"></div>
              <div className="absolute -bottom-1 -left-1 w-3 h-3 bg-blue-400 rounded-full animate-pulse delay-700 shadow-lg"></div>
            </motion.div>
            
            {/* Compact Typography */}
            <motion.h1 
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.3 }}
              className="text-3xl font-bold bg-gradient-to-r from-white via-green-200 to-emerald-300 bg-clip-text text-transparent font-mono mb-3 relative z-10"
            >
              SENTINEL AI FIREWALL
            </motion.h1>
            
            {/* Compact Description */}
            <motion.div 
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.5 }}
              className="space-y-2 mb-4 relative z-10"
            >
              <p className="text-base text-green-200 font-mono font-medium">
                Team Sentinel • AI Oversight System
              </p>
              <p className="text-xs text-white/70 font-mono max-w-xl mx-auto leading-relaxed">
                Ensuring autonomous agents operate within legal and ethical boundaries
              </p>
              <p className="text-xs text-blue-300 font-mono">
                Powered by Avalanche Blockchain • Real-time Compliance Monitoring
              </p>
            </motion.div>
            
            {/* Compact Feature Pills */}
            <motion.div 
              initial={{ opacity: 0, scale: 0.9 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ delay: 0.7 }}
              className="flex justify-center space-x-3 mb-4 relative z-10"
            >
              <div className="bg-white/10 backdrop-blur-sm border border-green-400/30 rounded-full px-3 py-1.5 hover:bg-white/20 transition-all duration-300">
                <div className="flex items-center space-x-1.5">
                  <div className="text-sm">₿</div>
                  <span className="text-xs text-green-200 font-mono">BLOCKCHAIN</span>
                </div>
              </div>
              <div className="bg-white/10 backdrop-blur-sm border border-blue-400/30 rounded-full px-3 py-1.5 hover:bg-white/20 transition-all duration-300">
                <div className="flex items-center space-x-1.5">
                  <div className="text-sm">🤖</div>
                  <span className="text-xs text-blue-200 font-mono">ROBOTICS</span>
                </div>
              </div>
              <div className="bg-white/10 backdrop-blur-sm border border-orange-400/30 rounded-full px-3 py-1.5 hover:bg-white/20 transition-all duration-300">
                <div className="flex items-center space-x-1.5">
                  <div className="text-sm">⚖️</div>
                  <span className="text-xs text-orange-200 font-mono">ETHICS</span>
                </div>
              </div>
            </motion.div>
            
            {/* Compact Modern Button */}
            <motion.button
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.9 }}
              whileHover={{ 
                scale: 1.05, 
                boxShadow: "0 10px 30px rgba(34, 197, 94, 0.2)",
                backgroundColor: "rgba(34, 197, 94, 0.15)"
              }}
              whileTap={{ scale: 0.95 }}
              onClick={handleConnect}
              className="bg-white/10 backdrop-blur-sm px-8 py-2.5 rounded-xl font-bold text-sm font-mono border border-white/20 hover:border-green-400/50 transition-all duration-300 shadow-xl relative z-10 group text-white"
            >
              <span className="relative z-10">INITIALIZE SYSTEM</span>
              <div className="absolute inset-0 bg-gradient-to-r from-green-400/10 to-emerald-500/10 rounded-xl opacity-0 group-hover:opacity-100 transition-opacity duration-300"></div>
            </motion.button>
          </div>
          
          {/* Clean Floating Elements */}
          <div className="absolute inset-0 pointer-events-none">
            <motion.div 
              animate={{ 
                x: [0, 50, 0],
                y: [0, -30, 0],
                opacity: [0.3, 0.7, 0.3]
              }}
              transition={{ duration: 6, repeat: Infinity, ease: "easeInOut" }}
              className="absolute top-1/4 left-1/4 w-1.5 h-1.5 bg-green-400/60 rounded-full shadow-lg"
            ></motion.div>
            <motion.div 
              animate={{ 
                x: [0, -40, 0],
                y: [0, 40, 0],
                opacity: [0.2, 0.6, 0.2]
              }}
              transition={{ duration: 8, repeat: Infinity, ease: "easeInOut", delay: 2 }}
              className="absolute top-1/3 right-1/4 w-1 h-1 bg-blue-400/60 rounded-full shadow-lg"
            ></motion.div>
            <motion.div 
              animate={{ 
                x: [0, 30, 0],
                y: [0, -50, 0],
                opacity: [0.4, 0.8, 0.4]
              }}
              transition={{ duration: 10, repeat: Infinity, ease: "easeInOut", delay: 4 }}
              className="absolute bottom-1/3 left-1/3 w-1.5 h-1.5 bg-emerald-400/60 rounded-full shadow-lg"
            ></motion.div>
          </div>
        </motion.div>
      </div>
    </div>
  );
};

export default LandingPage;
