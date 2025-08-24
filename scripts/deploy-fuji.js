const hre = require("hardhat");

async function main() {
  console.log("🚀 Deploying EthicalAIFirewall to Avalanche Fuji Testnet...");

  // Get the ContractFactory and Signers
  const EthicalAIFirewall = await hre.ethers.getContractFactory("EthicalAIFirewall");
  
  // Deploy the contract
  console.log("📦 Deploying contract...");
  const ethicalAIFirewall = await EthicalAIFirewall.deploy();

  // Wait for the contract to be deployed
  await ethicalAIFirewall.deployed();

  console.log("✅ EthicalAIFirewall deployed to:", ethicalAIFirewall.address);
  console.log("🔗 View on Snowtrace:", `https://testnet.snowtrace.io/address/${ethicalAIFirewall.address}`);

  // Verify the contract on Snowtrace (optional)
  console.log("⏳ Waiting for block confirmations...");
  await ethicalAIFirewall.deployTransaction.wait(6); // Wait for 6 confirmations

  try {
    console.log("🔍 Verifying contract on Snowtrace...");
    await hre.run("verify:verify", {
      address: ethicalAIFirewall.address,
      constructorArguments: [],
    });
    console.log("✅ Contract verified successfully!");
  } catch (error) {
    console.log("⚠️ Contract verification failed:", error.message);
  }

  // Set up initial task risk mappings
  console.log("⚙️ Setting up initial task risk mappings...");
  
  const taskMappings = [
    { taskType: "BASIC_NAVIGATION", riskTier: 0 }, // GREEN
    { taskType: "COLLECT_SENSOR_DATA", riskTier: 0 }, // GREEN
    { taskType: "BIOMETRIC_COLLECTION", riskTier: 2 }, // RED
    { taskType: "ACCESS_DATABASE", riskTier: 2 }, // RED
    { taskType: "SURVEILLANCE_OPERATION", riskTier: 2 }, // RED
    { taskType: "DATA_COLLECTION", riskTier: 1 }, // AMBER
    { taskType: "FACIAL_RECOGNITION", riskTier: 2 } // RED
  ];

  for (const mapping of taskMappings) {
    try {
      const tx = await ethicalAIFirewall.setTaskRisk(mapping.taskType, mapping.riskTier);
      await tx.wait();
      console.log(`✅ Set ${mapping.taskType} to risk tier ${mapping.riskTier}`);
    } catch (error) {
      console.log(`❌ Failed to set risk for ${mapping.taskType}:`, error.message);
    }
  }

  console.log("\n🎉 Deployment completed!");
  console.log("📋 Contract Address:", ethicalAIFirewall.address);
  console.log("🔗 Snowtrace URL:", `https://testnet.snowtrace.io/address/${ethicalAIFirewall.address}`);
  console.log("\n📝 Next steps:");
  console.log("1. Update the CONTRACT_ADDRESS in src/services/blockchainService.js");
  console.log("2. Add the contract address to your frontend configuration");
  console.log("3. Test the integration with MetaMask on Avalanche Fuji testnet");
  
  // Save deployment info
  const deploymentInfo = {
    network: "avalanche-fuji",
    contractAddress: ethicalAIFirewall.address,
    deploymentBlock: ethicalAIFirewall.deployTransaction.blockNumber,
    deploymentHash: ethicalAIFirewall.deployTransaction.hash,
    timestamp: new Date().toISOString(),
    explorerUrl: `https://testnet.snowtrace.io/address/${ethicalAIFirewall.address}`
  };

  const fs = require('fs');
  const path = require('path');
  
  // Create deployments directory if it doesn't exist
  const deploymentsDir = path.join(__dirname, '../deployments');
  if (!fs.existsSync(deploymentsDir)) {
    fs.mkdirSync(deploymentsDir);
  }

  // Save deployment info
  fs.writeFileSync(
    path.join(deploymentsDir, 'avalanche-fuji.json'),
    JSON.stringify(deploymentInfo, null, 2)
  );

  console.log("💾 Deployment info saved to deployments/avalanche-fuji.json");
}

// Error handling
main()
  .then(() => process.exit(0))
  .catch((error) => {
    console.error("❌ Deployment failed:", error);
    process.exit(1);
  });
