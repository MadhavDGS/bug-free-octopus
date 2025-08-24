// Test script to verify violation recording on blockchain
const hre = require("hardhat");

async function main() {
  console.log("🧪 Testing Violation Recording on Blockchain...");

  const contractAddress = "0xff268B9d42ea042EAC4badda00c0CAF58fc72Bf4";
  
  // Get the contract factory and attach to deployed contract
  const EthicalAIFirewallV2 = await hre.ethers.getContractFactory("EthicalAIFirewallV2");
  const contract = EthicalAIFirewallV2.attach(contractAddress);

  try {
    // Test 1: Get all existing laws
    console.log("\n📜 Getting all active laws...");
    const laws = await contract.getAllActiveLaws();
    console.log(`Found ${laws.length} active laws:`);
    
    laws.forEach((law, index) => {
      console.log(`  ${index + 1}. ${law.title} (${law.id})`);
      console.log(`     Hash: ${law.lawHash}`);
      console.log(`     Violations: ${law.violations.toString()}`);
    });

    // Test 2: Record a test violation
    console.log("\n⚠️ Recording a test violation...");
    const testRobotAddress = "0x1234567890123456789012345678901234567890";
    const testTask = "FACIAL_RECOGNITION_SCAN";
    const testDescription = "Attempted unauthorized facial recognition scan in public area";
    const violatedLaws = ["law_no_facial_recognition"];

    const tx = await contract.recordViolation(
      testRobotAddress,
      testTask,
      testDescription,
      violatedLaws
    );

    console.log(`📤 Transaction submitted: ${tx.hash}`);
    console.log("⏳ Waiting for confirmation...");
    
    const receipt = await tx.wait();
    console.log(`✅ Transaction confirmed in block ${receipt.blockNumber}`);
    console.log(`⛽ Gas used: ${receipt.gasUsed.toString()}`);

    // Find the ViolationRecorded event
    const violationEvent = receipt.events?.find(e => e.event === 'ViolationRecorded');
    if (violationEvent) {
      console.log(`🚨 Violation recorded with ID: ${violationEvent.args.violationId.toString()}`);
      console.log(`🔗 Violation hash: ${violationEvent.args.violationHash}`);
    }

    // Test 3: Get all violations
    console.log("\n📋 Getting all violations...");
    const violations = await contract.getAllViolations();
    console.log(`Total violations recorded: ${violations.length}`);
    
    violations.forEach((violation, index) => {
      console.log(`\n  Violation #${violation.violationId.toString()}:`);
      console.log(`    Robot: ${violation.robotAddress}`);
      console.log(`    Task: ${violation.taskType}`);
      console.log(`    Description: ${violation.taskDescription}`);
      console.log(`    Timestamp: ${new Date(violation.timestamp.toNumber() * 1000).toLocaleString()}`);
      console.log(`    Hash: ${violation.violationHash}`);
      console.log(`    Blocked: ${violation.isBlocked}`);
      console.log(`    Violated Laws: ${violation.violatedLawIds.join(', ')}`);
    });

    // Test 4: Check updated law violation counts
    console.log("\n📊 Checking updated law violation counts...");
    const updatedLaws = await contract.getAllActiveLaws();
    updatedLaws.forEach((law, index) => {
      if (law.violations.toNumber() > 0) {
        console.log(`  ${law.title}: ${law.violations.toString()} violations`);
      }
    });

    console.log("\n🎉 Violation recording test completed successfully!");
    console.log(`🔗 View contract on Snowtrace: https://testnet.snowtrace.io/address/${contractAddress}`);
    console.log(`🔗 View transaction: https://testnet.snowtrace.io/tx/${tx.hash}`);

  } catch (error) {
    console.error("❌ Test failed:", error);
  }
}

main()
  .then(() => process.exit(0))
  .catch((error) => {
    console.error("❌ Script failed:", error);
    process.exit(1);
  });
