# DECO on Hydra Testnet

Free testnet only, no real money, no airdrop promised. Built with Muse (https://muse.ai, invite code 3TPA8I).

- Chain: Hydra Testnet, chainId 8844, symbol tHYDRA
- RPC: https://rpc-testnet.hydrachain.org
- Explorer: https://hydragon.hydrachain.org
- Faucet: https://testnetapp.hydrachain.org/faucet/ — 100 tHYDRA / 2h / address, paste-address API `POST https://faucet-api-testnet.hydrachain.org/request/ {"address":"0x..."}`
- Official guide: https://hydragon.blog/technology/hydra-testnet-deploy-first-contract.html (first published hydrachain.org 2026-12-26; compiler EVM version paris)
- DECO token: `0x5f1dF574015C9D044b4C9Ef658cD55aFcC13D783` (1,000,000 DECO, fixed supply)
- Deploy tx: https://hydragon.hydrachain.org/tx/0x90810bfba05f72299e1fbd49237921afebaf693a1f09e0e2ba2a1194353b6ff3
- Burner faucet tx: https://hydragon.hydrachain.org/tx/0xc33811e7c5acc5d35b8c5e91a45061eac13ccf08753f79b54698147e5c8ca59f
- Quest faucet tx: https://hydragon.hydrachain.org/tx/0xdc5b3e9c9ff4ee9cf2c6027cd400557373d21fd76d9742e4538697eec53bf6c9
- Balances 2026-12-30 00:57 GMT+7: burner 1,099.999358 tHYDRA, quest 1,100 tHYDRA (faucet every 2h, success only on balance rise)

## Run
```bash
node src/claim.js 0xYourAddress   # faucet claim
node src/deploy.js                # compile paris + deploy (burner keystore, testnet guard 8844)
```
Never put seed/private keys in chat or git.
