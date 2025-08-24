const { ethers } = require("hardhat");

async function main() {
  console.log("Deploying Ethical AI Firewall contract...");

  const EthicalAIFirewall = await ethers.getContractFactory("EthicalAIFirewall");
  const firewall = await EthicalAIFirewall.deploy();

  await firewall.deployed();

  console.log("EthicalAIFirewall deployed to:", firewall.address);
  console.log("Update the CONTRACT_ADDRESS in src/App.jsx with:", firewall.address);
  
  // Add some sample approvers for demo
  const [deployer] = await ethers.getSigners();
  console.log("Deployer address:", deployer.address);
  console.log("Deployer is automatically added as an approver");
}

main()
  .then(() => process.exit(0))
  .catch((error) => {
    console.error(error);
    process.exit(1);
  });
