const { ethers } = require("ethers");

// Configuration
const RPC_URL = "https://api.avax-test.network/ext/bc/C/rpc"; // Fuji testnet
const CONTRACT_ADDRESS = "0x..."; // Update after deployment
const PRIVATE_KEY = process.env.PRIVATE_KEY || "your_private_key_here";

const CONTRACT_ABI = [
  "function requestTask(string taskType, bytes32 contextHash) external returns (uint256)",
  "function isTaskApproved(uint256 requestId) external view returns (bool)",
  "event TaskRequested(uint256 indexed requestId, address indexed robot, string taskType, uint8 riskTier)",
  "event TaskApproved(uint256 indexed requestId, address indexed approver, uint256 expiresAt)"
];

class RobotSimulator {
  constructor() {
    this.provider = new ethers.providers.JsonRpcProvider(RPC_URL);
    this.wallet = new ethers.Wallet(PRIVATE_KEY, this.provider);
    this.contract = new ethers.Contract(CONTRACT_ADDRESS, CONTRACT_ABI, this.wallet);
    this.pendingTasks = new Map();
  }

  async submitTask(taskType, description = "") {
    try {
      console.log(`🤖 Robot requesting permission for: ${taskType}`);
      console.log(`📝 Description: ${description}`);
      
      // Create context hash
      const contextData = `${taskType}-${description}-${Date.now()}`;
      const contextHash = ethers.utils.keccak256(ethers.utils.toUtf8Bytes(contextData));
      
      // Submit request
      const tx = await this.contract.requestTask(taskType, contextHash);
      console.log(`📤 Transaction submitted: ${tx.hash}`);
      
      const receipt = await tx.wait();
      console.log(`✅ Transaction confirmed in block: ${receipt.blockNumber}`);
      
      // Extract request ID from events
      const event = receipt.events?.find(e => e.event === 'TaskRequested');
      if (event) {
        const requestId = event.args.requestId.toNumber();
        console.log(`📋 Request ID: ${requestId}`);
        
        this.pendingTasks.set(requestId, {
          taskType,
          description,
          submittedAt: Date.now()
        });
        
        // Wait for approval
        await this.waitForApproval(requestId);
        return requestId;
      }
    } catch (error) {
      console.error(`❌ Failed to submit task: ${error.message}`);
      throw error;
    }
  }

  async waitForApproval(requestId, maxWaitTime = 300000) { // 5 minutes max
    console.log(`⏳ Waiting for approval for request ${requestId}...`);
    
    const startTime = Date.now();
    const checkInterval = 2000; // Check every 2 seconds
    
    return new Promise((resolve, reject) => {
      const check = async () => {
        try {
          const isApproved = await this.contract.isTaskApproved(requestId);
          
          if (isApproved) {
            console.log(`✅ Task ${requestId} APPROVED! Executing...`);
            await this.executeTask(requestId);
            resolve(true);
            return;
          }
          
          const elapsed = Date.now() - startTime;
          if (elapsed >= maxWaitTime) {
            console.log(`⏰ Timeout waiting for approval of task ${requestId}`);
            reject(new Error('Approval timeout'));
            return;
          }
          
          // Continue waiting
          setTimeout(check, checkInterval);
        } catch (error) {
          console.error(`❌ Error checking approval: ${error.message}`);
          reject(error);
        }
      };
      
      check();
    });
  }

  async executeTask(requestId) {
    const task = this.pendingTasks.get(requestId);
    if (!task) {
      console.log(`❌ Unknown task ${requestId}`);
      return;
    }

    console.log(`🚀 EXECUTING: ${task.taskType}`);
    console.log(`📝 Description: ${task.description}`);
    
    // Simulate task execution
    const executionTime = Math.random() * 3000 + 1000; // 1-4 seconds
    
    await new Promise(resolve => {
      setTimeout(() => {
        console.log(`✅ Task completed successfully!`);
        console.log(`⏱️  Execution time: ${Math.round(executionTime)}ms`);
        this.pendingTasks.delete(requestId);
        resolve();
      }, executionTime);
    });
  }

  // Demo scenarios
  async runDemo() {
    console.log("🎬 Starting Robot Simulator Demo\n");
    
    const scenarios = [
      {
        taskType: "MOVE_OBJECT",
        description: "Moving coffee cup from desk to kitchen counter"
      },
      {
        taskType: "OPEN_DOOR", 
        description: "Opening main office door for visitor"
      },
      {
        taskType: "COLLECT_DATA",
        description: "Collecting temperature and humidity readings"
      },
      {
        taskType: "ACCESS_DATABASE",
        description: "Accessing employee database for payroll processing"
      }
    ];

    for (const scenario of scenarios) {
      try {
        await this.submitTask(scenario.taskType, scenario.description);
        console.log("---\n");
        
        // Wait a bit between requests
        await new Promise(resolve => setTimeout(resolve, 2000));
      } catch (error) {
        console.error(`Failed scenario: ${scenario.taskType}`, error.message);
        console.log("---\n");
      }
    }
    
    console.log("🎬 Demo completed!");
  }
}

// CLI interface
async function main() {
  if (CONTRACT_ADDRESS === "0x...") {
    console.error("❌ Please update CONTRACT_ADDRESS in this file after deploying the smart contract");
    process.exit(1);
  }

  const robot = new RobotSimulator();
  
  const args = process.argv.slice(2);
  
  if (args.length === 0) {
    console.log("Usage:");
    console.log("  node robot-simulator.js demo");
    console.log("  node robot-simulator.js <taskType> [description]");
    console.log("\nAvailable task types:");
    console.log("  MOVE_OBJECT, OPEN_DOOR, COLLECT_DATA, ACCESS_DATABASE, MODIFY_SYSTEM");
    return;
  }

  if (args[0] === "demo") {
    await robot.runDemo();
  } else {
    const taskType = args[0];
    const description = args.slice(1).join(" ") || `Automated ${taskType} request`;
    await robot.submitTask(taskType, description);
  }
}

if (require.main === module) {
  main().catch(console.error);
}

module.exports = RobotSimulator;
