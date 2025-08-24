const { ethers } = require("ethers");
require("dotenv").config();

async function getAddress() {
  try {
    const wallet = new ethers.Wallet(process.env.PRIVATE_KEY);
    console.log("Your wallet address:", wallet.address);
    console.log("Go to https://faucet.avax.network/");
    console.log("Select 'Fuji Testnet'");
    console.log("Enter this address to get testnet AVAX");
  } catch (error) {
    console.error("Error:", error.message);
  }
}

getAddress();
