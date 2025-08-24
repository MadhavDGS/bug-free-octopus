const { ethers } = require('hardhat')

async function main() {
  console.log('Creating AMBER task laws...')
  
  // Get the deployed contract
  const contractAddress = '0xff268B9d42ea042EAC4badda00c0CAF58fc72Bf4'
  const EthicalAIFirewallV2 = await ethers.getContractFactory('EthicalAIFirewallV2')
  const contract = EthicalAIFirewallV2.attach(contractAddress)
  
  const amberLaws = [
    {
      id: 'law_audio_consent',
      title: 'Audio Recording Consent',
      description: 'Audio recording requires explicit user consent and purpose disclosure',
      category: 'privacy',
      isActive: true
    },
    {
      id: 'law_location_privacy',
      title: 'Location Privacy Protection',
      description: 'Location tracking must be consensual and limited to necessary purposes',
      category: 'privacy', 
      isActive: true
    },
    {
      id: 'law_network_security',
      title: 'Secure External Access',
      description: 'External network access must use secure protocols and validated endpoints',
      category: 'security',
      isActive: true
    }
  ]
  
  for (const law of amberLaws) {
    try {
      console.log(`Creating law: ${law.title}`)
      
      const tx = await contract.addLaw(
        law.id,
        law.title,
        law.description,
        law.category,
        2, // AMBER severity (0=LOW, 1=MEDIUM, 2=HIGH)
        "Global", // jurisdiction
        {
          gasLimit: 500000,
          gasPrice: ethers.utils.parseUnits('25', 'gwei')
        }
      )
      
      const receipt = await tx.wait()
      console.log(`✅ Law created: ${law.id}`)
      console.log(`   Gas used: ${receipt.gasUsed.toString()}`)
      console.log(`   Transaction: ${receipt.transactionHash}`)
      console.log('')
      
    } catch (error) {
      console.error(`❌ Failed to create law ${law.id}:`, error.message)
    }
  }
  
  console.log('🎉 AMBER laws creation completed!')
}

main()
  .then(() => process.exit(0))
  .catch((error) => {
    console.error('Error:', error)
    process.exit(1)
  })
