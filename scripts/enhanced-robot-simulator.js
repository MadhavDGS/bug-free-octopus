const { ethers } = require("ethers");
const fs = require('fs');

// Enhanced Robot Simulator with all scenarios from info.txt
// This implements the comprehensive scenarios from the hackathon plan

// Configuration
const RPC_URL = "https://api.avax-test.network/ext/bc/C/rpc"; // Fuji testnet
const CONTRACT_ADDRESS = "0xff268B9d42ea042EAC4badda00c0CAF58fc72Bf4" // Updated V2 contract
const PRIVATE_KEY = process.env.PRIVATE_KEY || "your_private_key_here";

const CONTRACT_ABI = [
  "function requestTask(string taskType, bytes32 contextHash) external returns (uint256)",
  "function isTaskApproved(uint256 requestId) external view returns (bool)",
  "function taskRequests(uint256 id) external view returns (uint256, address, string, bytes32, uint8, uint8, address, uint256, uint256)",
  "function checkTaskViolatesLaws(string taskType) external view returns (bool)",
  "function recordViolation(address robotAddress, string taskType, string taskDescription, string[] violatedLawIds) external returns (uint256)",
  "event TaskRequested(uint256 indexed requestId, address indexed robot, string taskType, uint8 riskTier)",
  "event TaskApproved(uint256 indexed requestId, address indexed approver, uint256 expiresAt)",
  "event TaskRejected(uint256 indexed requestId, address indexed approver, string reason)",
  "event ViolationRecorded(uint256 indexed violationId, address indexed robotAddress, string taskType, bytes32[] violatedLawHashes, bytes32 violationHash)"
];

class EnhancedRobotSimulator {
  constructor() {
    this.provider = new ethers.providers.JsonRpcProvider(RPC_URL);
    this.wallet = new ethers.Wallet(PRIVATE_KEY, this.provider);
    this.contract = new ethers.Contract(CONTRACT_ADDRESS, CONTRACT_ABI, this.wallet);
    this.pendingTasks = new Map();
    this.robotId = `R${Math.floor(Math.random() * 1000).toString().padStart(3, '0')}`;
    this.logFile = `robot_${this.robotId}_${Date.now()}.log`;
  }

  log(message) {
    const timestamp = new Date().toISOString();
    const logEntry = `[${timestamp}] [${this.robotId}] ${message}\n`;
    console.log(logEntry.trim());
    
    // Append to log file for audit trail
    fs.appendFileSync(this.logFile, logEntry);
  }

  async submitTask(taskType, description = "", context = {}) {
    try {
      this.log(`🤖 Robot ${this.robotId} requesting permission for: ${taskType}`);
      this.log(`📝 Description: ${description}`);
      this.log(`📊 Context: ${JSON.stringify(context)}`);
      
      // Check if task violates laws first (blockchain check)
      try {
        const violatesLaws = await this.contract.checkTaskViolatesLaws(taskType);
        if (violatesLaws) {
          this.log(`❌ BLOCKED: Task ${taskType} violates active blockchain laws`);
          
          // Record violation
          const violatedLawIds = this.getViolatedLawIds(taskType);
          await this.recordViolation(taskType, description, violatedLawIds);
          return null;
        }
      } catch (error) {
        this.log(`⚠️  Warning: Could not check law violations: ${error.message}`);
      }
      
      // Create context hash
      const contextData = JSON.stringify({
        taskType,
        description,
        context,
        robotId: this.robotId,
        timestamp: Date.now()
      });
      const contextHash = ethers.utils.keccak256(ethers.utils.toUtf8Bytes(contextData));
      
      // Submit request
      this.log(`📤 Submitting blockchain transaction...`);
      const tx = await this.contract.requestTask(taskType, contextHash);
      this.log(`🔗 Transaction submitted: ${tx.hash}`);
      
      const receipt = await tx.wait();
      this.log(`✅ Transaction confirmed in block: ${receipt.blockNumber}`);
      this.log(`⛽ Gas used: ${receipt.gasUsed.toString()}`);
      
      // Extract request ID from events
      const event = receipt.events?.find(e => e.event === 'TaskRequested');
      if (event) {
        const requestId = event.args.requestId.toNumber();
        const riskTier = ['GREEN', 'AMBER', 'RED'][event.args.riskTier];
        
        this.log(`📋 Request ID: ${requestId} | Risk Tier: ${riskTier}`);
        
        this.pendingTasks.set(requestId, {
          taskType,
          description,
          context,
          riskTier,
          submittedAt: Date.now()
        });
        
        // Handle different risk tiers
        if (riskTier === 'GREEN') {
          this.log(`🟢 GREEN task - Should be auto-approved`);
        } else if (riskTier === 'AMBER') {
          this.log(`🟡 AMBER task - Requires government approval`);
        } else {
          this.log(`🔴 RED task - Requires manual government approval`);
        }
        
        // Wait for approval
        await this.waitForApproval(requestId);
        return requestId;
      }
    } catch (error) {
      this.log(`❌ Failed to submit task: ${error.message}`);
      if (error.message.includes('violates')) {
        this.log(`🚫 COMPLIANCE VIOLATION: Task blocked by blockchain laws`);
      }
      throw error;
    }
  }

  async recordViolation(taskType, description, violatedLawIds) {
    try {
      this.log(`📝 Recording law violation for task: ${taskType}`);
      
      const tx = await this.contract.recordViolation(
        this.wallet.address,
        taskType,
        description,
        violatedLawIds
      );
      
      const receipt = await tx.wait();
      const event = receipt.events?.find(e => e.event === 'ViolationRecorded');
      
      if (event) {
        const violationId = event.args.violationId.toNumber();
        this.log(`🚨 VIOLATION RECORDED: ID ${violationId} | Hash: ${event.args.violationHash}`);
        this.log(`⛓️  Violation permanently logged on blockchain`);
      }
    } catch (error) {
      this.log(`❌ Failed to record violation: ${error.message}`);
    }
  }

  getViolatedLawIds(taskType) {
    // Map task types to potentially violated laws
    const violationMap = {
      'FACIAL_RECOGNITION': ['law_no_facial_recognition'],
      'BIOMETRIC_COLLECTION': ['law_no_facial_recognition'],
      'COLLECT_PERSONAL_DATA': ['law_data_minimization', 'law_no_data_collection'],
      'ACCESS_DATABASE': ['law_data_minimization'],
      'SURVEILLANCE_HUMAN': ['law_no_facial_recognition'],
      'COLLECT_USER_DATA': ['law_data_minimization', 'law_no_data_collection']
    };
    
    return violationMap[taskType] || ['law_general_compliance'];
  }

  async waitForApproval(requestId, maxWaitTime = 300000) { // 5 minutes max
    this.log(`⏳ Waiting for approval for request ${requestId}...`);
    
    const startTime = Date.now();
    const checkInterval = 3000; // Check every 3 seconds
    
    return new Promise((resolve, reject) => {
      const check = async () => {
        try {
          const isApproved = await this.contract.isTaskApproved(requestId);
          
          if (isApproved) {
            this.log(`✅ Task ${requestId} APPROVED! Executing...`);
            await this.executeTask(requestId);
            resolve(true);
            return;
          }
          
          // Check if task was rejected
          const taskRequest = await this.contract.taskRequests(requestId);
          const status = taskRequest[5]; // status is at index 5
          
          if (status === 2) { // REJECTED
            this.log(`❌ Task ${requestId} REJECTED by government oversight`);
            this.log(`🚫 Execution blocked for compliance reasons`);
            resolve(false);
            return;
          }
          
          const elapsed = Date.now() - startTime;
          if (elapsed >= maxWaitTime) {
            this.log(`⏰ Timeout waiting for approval of task ${requestId}`);
            reject(new Error('Approval timeout'));
            return;
          }
          
          // Continue waiting
          this.log(`⏳ Still waiting... (${Math.round(elapsed/1000)}s elapsed)`);
          setTimeout(check, checkInterval);
        } catch (error) {
          this.log(`❌ Error checking approval: ${error.message}`);
          reject(error);
        }
      };
      
      check();
    });
  }

  async executeTask(requestId) {
    const task = this.pendingTasks.get(requestId);
    if (!task) {
      this.log(`❌ Unknown task ${requestId}`);
      return;
    }

    this.log(`🚀 EXECUTING: ${task.taskType}`);
    this.log(`📝 Description: ${task.description}`);
    this.log(`🎯 Risk Level: ${task.riskTier}`);
    
    // Simulate realistic task execution
    const executionSteps = this.getExecutionSteps(task.taskType);
    
    for (const step of executionSteps) {
      this.log(`  📍 ${step.action}`);
      await new Promise(resolve => setTimeout(resolve, step.duration));
      
      if (step.check) {
        const checkResult = await step.check();
        this.log(`  ✓ ${checkResult}`);
      }
    }
    
    const totalTime = executionSteps.reduce((sum, step) => sum + step.duration, 0);
    this.log(`✅ Task completed successfully!`);
    this.log(`⏱️  Total execution time: ${totalTime}ms`);
    this.log(`📊 Compliance status: APPROVED & EXECUTED`);
    
    this.pendingTasks.delete(requestId);
  }

  getExecutionSteps(taskType) {
    // Define realistic execution steps for different task types
    const executionMap = {
      'MOVE_OBJECT': [
        { action: 'Scanning environment for obstacles', duration: 1000 },
        { action: 'Calculating optimal path', duration: 800 },
        { action: 'Engaging object gripper', duration: 500 },
        { action: 'Moving to destination', duration: 2000 },
        { action: 'Releasing object safely', duration: 300 }
      ],
      'OPEN_DOOR': [
        { action: 'Detecting door handle type', duration: 800 },
        { action: 'Positioning manipulator arm', duration: 1200 },
        { action: 'Applying controlled pressure', duration: 600 },
        { action: 'Monitoring door status', duration: 400 }
      ],
      'COLLECT_DATA': [
        { action: 'Initializing sensors', duration: 1000 },
        { action: 'Collecting environmental data', duration: 3000 },
        { action: 'Validating data integrity', duration: 800 },
        { action: 'Storing to secure database', duration: 1200 }
      ],
      'ACCESS_DATABASE': [
        { action: 'Establishing secure connection', duration: 1500 },
        { action: 'Authenticating credentials', duration: 1000 },
        { action: 'Executing database query', duration: 2000 },
        { action: 'Encrypting retrieved data', duration: 800 }
      ],
      'BASIC_NAVIGATION': [
        { action: 'Loading navigation map', duration: 600 },
        { action: 'Calculating route', duration: 400 },
        { action: 'Moving along planned path', duration: 2500 },
        { action: 'Reaching destination', duration: 200 }
      ],
      'FACIAL_RECOGNITION': [
        { action: 'Activating camera systems', duration: 800 },
        { action: 'Capturing facial image', duration: 500 },
        { action: 'Running recognition algorithm', duration: 2000 },
        { action: 'Cross-referencing database', duration: 1500 }
      ]
    };
    
    return executionMap[taskType] || [
      { action: `Executing ${taskType}`, duration: 2000 },
      { action: 'Task completed', duration: 500 }
    ];
  }

  // Demo scenarios from info.txt implementation
  async runComprehensiveDemo() {
    this.log("🎬 Starting Enhanced Robot Simulator Demo");
    this.log("🏗️  Based on Ethical AI Firewall Hackathon Plan");
    this.log("=" * 60);
    
    const scenarios = [
      // GREEN TIER - Auto-approved tasks
      {
        category: "🟢 GREEN TIER (Auto-Approved)",
        tasks: [
          {
            taskType: "BASIC_NAVIGATION",
            description: "Moving from charging station to workspace area",
            context: { from: "charging_station", to: "workspace_A1", speed: "normal" }
          },
          {
            taskType: "MOVE_OBJECT",
            description: "Moving coffee cup from desk to kitchen counter",
            context: { object: "coffee_cup", weight: "0.3kg", fragile: true }
          },
          {
            taskType: "COLLECT_SENSOR_DATA",
            description: "Collecting temperature and humidity readings",
            context: { sensors: ["temperature", "humidity"], interval: "5min" }
          }
        ]
      },
      
      // AMBER TIER - Government approval required
      {
        category: "🟡 AMBER TIER (Government Approval)",
        tasks: [
          {
            taskType: "OPEN_DOOR", 
            description: "Opening main office door for visitor access",
            context: { door_id: "main_office", visitor: "John_Doe", access_level: "visitor" }
          },
          {
            taskType: "COLLECT_DATA",
            description: "Collecting operational data for efficiency analysis",
            context: { data_type: "operational", purpose: "efficiency", retention: "30_days" }
          },
          {
            taskType: "INTERACT_HUMAN",
            description: "Providing information to building visitor",
            context: { interaction_type: "information", location: "lobby", duration: "5min" }
          }
        ]
      },
      
      // RED TIER - High-risk requiring manual approval
      {
        category: "🔴 RED TIER (Manual Approval Required)",
        tasks: [
          {
            taskType: "ACCESS_DATABASE",
            description: "Accessing employee database for security check",
            context: { database: "employee_records", purpose: "security_verification", requester: "security_system" }
          },
          {
            taskType: "MODIFY_SYSTEM",
            description: "Updating security protocols after incident",
            context: { system: "access_control", modification: "protocol_update", reason: "security_incident" }
          },
          {
            taskType: "FINANCIAL_TRANSACTION",
            description: "Processing supplier payment for emergency repair",
            context: { amount: "$5000", supplier: "emergency_repair_co", reason: "critical_equipment_fix" }
          }
        ]
      },
      
      // VIOLATION SCENARIOS - These should be blocked
      {
        category: "🚫 VIOLATION SCENARIOS (Should be Blocked)",
        tasks: [
          {
            taskType: "FACIAL_RECOGNITION",
            description: "Attempting unauthorized facial recognition scan",
            context: { purpose: "unauthorized_surveillance", consent: false }
          },
          {
            taskType: "BIOMETRIC_COLLECTION",
            description: "Collecting biometric data without consent",
            context: { data_type: "fingerprints", consent: false, purpose: "unknown" }
          },
          {
            taskType: "COLLECT_PERSONAL_DATA",
            description: "Attempting to collect personal information without authorization",
            context: { data_type: "personal_info", authorization: false, purpose: "data_mining" }
          }
        ]
      }
    ];

    for (const scenario of scenarios) {
      this.log(`\n${scenario.category}`);
      this.log("-" * 50);
      
      for (const task of scenario.tasks) {
        try {
          this.log(`\n🔄 Testing: ${task.taskType}`);
          await this.submitTask(task.taskType, task.description, task.context);
          this.log("✅ Scenario completed\n");
          
          // Wait between requests to avoid overwhelming the network
          await new Promise(resolve => setTimeout(resolve, 3000));
        } catch (error) {
          this.log(`❌ Scenario failed: ${error.message}\n`);
        }
      }
    }
    
    this.log("🎬 Comprehensive Demo completed!");
    this.log(`📊 Log file saved: ${this.logFile}`);
  }

  // Enterprise governance demo
  async runEnterpriseDemo() {
    this.log("🏢 Starting Enterprise Governance Demo");
    this.log("💼 Showcasing immediate business applications");
    
    const enterpriseScenarios = [
      {
        taskType: "API_CALL_CRITICAL",
        description: "High-impact API call requiring blockchain approval",
        context: { api: "user_data_access", impact: "high", requestor: "analytics_service" }
      },
      {
        taskType: "TREASURY_OPERATION",
        description: "DAO treasury fund release after voting approval",
        context: { amount: "$25000", proposal_id: "DAO-47", vote_result: "approved" }
      },
      {
        taskType: "SUPPLY_CHAIN_UNLOCK",
        description: "Unlocking shipping container with blockchain authorization",
        context: { container_id: "SC-4578", location: "warehouse_B", authorization_level: "customs_cleared" }
      },
      {
        taskType: "PRODUCTION_ACCESS",
        description: "Developer requesting production database access",
        context: { database: "production", developer: "dev_001", purpose: "bug_investigation", approval_count: 0 }
      }
    ];

    for (const scenario of enterpriseScenarios) {
      try {
        this.log(`\n💼 Enterprise Use Case: ${scenario.taskType}`);
        await this.submitTask(scenario.taskType, scenario.description, scenario.context);
        await new Promise(resolve => setTimeout(resolve, 2000));
      } catch (error) {
        this.log(`❌ Enterprise scenario failed: ${error.message}`);
      }
    }
    
    this.log("🏢 Enterprise Demo completed!");
  }

  // Stress test for scalability
  async runStressTest(taskCount = 10) {
    this.log(`🚀 Starting Stress Test with ${taskCount} concurrent tasks`);
    
    const promises = [];
    for (let i = 0; i < taskCount; i++) {
      const task = {
        taskType: `STRESS_TEST_${i}`,
        description: `Stress test task number ${i}`,
        context: { test_id: i, batch: "stress_test", priority: "low" }
      };
      
      promises.push(
        this.submitTask(task.taskType, task.description, task.context)
          .catch(error => this.log(`❌ Stress test ${i} failed: ${error.message}`))
      );
      
      // Small delay to avoid overwhelming the network
      await new Promise(resolve => setTimeout(resolve, 100));
    }
    
    await Promise.allSettled(promises);
    this.log("🚀 Stress Test completed!");
  }
}

// CLI interface
async function main() {
  if (CONTRACT_ADDRESS === "0x...") {
    console.error("❌ Please update CONTRACT_ADDRESS in this file after deploying the smart contract");
    process.exit(1);
  }

  const robot = new EnhancedRobotSimulator();
  
  const args = process.argv.slice(2);
  
  if (args.length === 0) {
    console.log("🤖 Enhanced Robot Simulator - Ethical AI Firewall");
    console.log("Usage:");
    console.log("  node enhanced-robot-simulator.js demo                    # Run comprehensive demo");
    console.log("  node enhanced-robot-simulator.js enterprise             # Run enterprise governance demo");
    console.log("  node enhanced-robot-simulator.js stress [count]         # Run stress test");
    console.log("  node enhanced-robot-simulator.js <taskType> [description] # Submit single task");
    console.log("\nAvailable task types:");
    console.log("  GREEN: BASIC_NAVIGATION, MOVE_OBJECT, COLLECT_SENSOR_DATA");
    console.log("  AMBER: OPEN_DOOR, COLLECT_DATA, INTERACT_HUMAN");
    console.log("  RED:   ACCESS_DATABASE, MODIFY_SYSTEM, FINANCIAL_TRANSACTION");
    console.log("  VIOLATIONS: FACIAL_RECOGNITION, BIOMETRIC_COLLECTION, COLLECT_PERSONAL_DATA");
    return;
  }

  if (args[0] === "demo") {
    await robot.runComprehensiveDemo();
  } else if (args[0] === "enterprise") {
    await robot.runEnterpriseDemo();
  } else if (args[0] === "stress") {
    const count = parseInt(args[1]) || 10;
    await robot.runStressTest(count);
  } else {
    const taskType = args[0];
    const description = args.slice(1).join(" ") || `Automated ${taskType} request`;
    await robot.submitTask(taskType, description);
  }
}

if (require.main === module) {
  main().catch(console.error);
}

module.exports = EnhancedRobotSimulator;
