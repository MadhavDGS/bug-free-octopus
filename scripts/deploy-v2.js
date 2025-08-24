const hre = require("hardhat");

async function main() {
  console.log("🚀 Deploying EthicalAIFirewallV2 with Law Management to Avalanche Fuji Testnet...");

  // Get the ContractFactory and Signers
  const EthicalAIFirewallV2 = await hre.ethers.getContractFactory("EthicalAIFirewallV2");
  
  // Deploy the contract
  console.log("📦 Deploying contract...");
  const ethicalAIFirewallV2 = await EthicalAIFirewallV2.deploy();

  // Wait for the contract to be deployed
  await ethicalAIFirewallV2.deployed();

  console.log("✅ EthicalAIFirewallV2 deployed to:", ethicalAIFirewallV2.address);
  console.log("🔗 View on Snowtrace:", `https://testnet.snowtrace.io/address/${ethicalAIFirewallV2.address}`);

  // Verify the contract on Snowtrace (optional)
  console.log("⏳ Waiting for block confirmations...");
  await ethicalAIFirewallV2.deployTransaction.wait(6); // Wait for 6 confirmations

  try {
    console.log("🔍 Verifying contract on Snowtrace...");
    await hre.run("verify:verify", {
      address: ethicalAIFirewallV2.address,
      constructorArguments: [],
    });
    console.log("✅ Contract verified successfully!");
  } catch (error) {
    console.log("⚠️ Contract verification failed:", error.message);
  }

  // Test law functions
  console.log("⚖️ Testing law management functions...");
  
  try {
    // Get all default laws created in constructor
    const allLaws = await ethicalAIFirewallV2.getAllActiveLaws();
    console.log(`📜 Default laws created: ${allLaws.length}`);
    
    for (let i = 0; i < allLaws.length; i++) {
      const law = allLaws[i];
      console.log(`📋 Law ${i + 1}: ${law.title} (${law.id})`);
      console.log(`   Hash: ${law.lawHash}`);
      console.log(`   Severity: ${law.severity} | Category: ${law.category}`);
    }
    
    // Test adding a new law
    console.log("📝 Adding a test law...");
    const newLawTx = await ethicalAIFirewallV2.addLaw(
      "law_test_blockchain",
      "Test Blockchain Law",
      "This is a test law created during deployment to verify blockchain law storage.",
      "Testing",
      2, // HIGH severity
      "Test"
    );
    
    const receipt = await newLawTx.wait();
    console.log("✅ Test law added successfully!");
    console.log(`🔗 Transaction hash: ${receipt.transactionHash}`);
    
    // Find the LawAdded event
    const lawAddedEvent = receipt.events?.find(e => e.event === 'LawAdded');
    if (lawAddedEvent) {
      console.log(`📋 New law hash: ${lawAddedEvent.args.lawHash}`);
      console.log(`📋 New law ID: ${lawAddedEvent.args.lawId}`);
    }
    
  } catch (error) {
    console.log("❌ Law testing failed:", error.message);
  }

  console.log("\n🎉 V2 Deployment completed!");
  console.log("📋 Contract Address:", ethicalAIFirewallV2.address);
  console.log("🔗 Snowtrace URL:", `https://testnet.snowtrace.io/address/${ethicalAIFirewallV2.address}`);
  console.log("\n📝 Next steps:");
  console.log("1. Update the CONTRACT_ADDRESS in src/services/blockchainService.js");
  console.log("2. Now laws will be visible on the blockchain explorer!");
  console.log("3. You can call addLaw(), getAllActiveLaws(), etc. and see them on Snowtrace");
  
  // Save deployment info
  const deploymentInfo = {
    network: "avalanche-fuji",
    contractAddress: ethicalAIFirewallV2.address,
    deploymentBlock: ethicalAIFirewallV2.deployTransaction.blockNumber,
    deploymentHash: ethicalAIFirewallV2.deployTransaction.hash,
    timestamp: new Date().toISOString(),
    explorerUrl: `https://testnet.snowtrace.io/address/${ethicalAIFirewallV2.address}`,
    version: "V2",
    features: ["law_management", "blockchain_law_storage", "real_law_hashes"]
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
    path.join(deploymentsDir, 'avalanche-fuji-v2.json'),
    JSON.stringify(deploymentInfo, null, 2)
  );

  console.log("💾 Deployment info saved to deployments/avalanche-fuji-v2.json");
}

// Error handling
main()
  .then(() => process.exit(0))
  .catch((error) => {
    console.error("❌ V2 Deployment failed:", error);
    process.exit(1);
  });
