// Compile DecoToken evmVersion=paris, deploy Hydra testnet 8844 only.
const fs=require('fs'),path=require('path'),crypto=require('crypto');
const solc=require(path.join(process.env.HOME,'workspace/tokens/node_modules/solc'));
const {ethers}=require(path.join(process.env.HOME,'workspace/tokens/node_modules/ethers'));
const c=require('./config');
function findImports(p){try{const full=p.startsWith('@')?path.join(process.env.HOME,'workspace/tokens/node_modules',p):path.join(__dirname,'../contracts',p);return{contents:fs.readFileSync(full,'utf8')}}catch(e){return{error:'not found '+p}}}
function compile(){
 const src=fs.readFileSync(path.join(__dirname,'../contracts/DecoToken.sol'),'utf8');
 const input={language:'Solidity',sources:{'DecoToken.sol':{content:src}},settings:{evmVersion:'paris',optimizer:{enabled:true,runs:200},outputSelection:{'*':{'*':['abi','evm.bytecode.object']}}}};
 const out=JSON.parse(solc.compile(JSON.stringify(input),{import:findImports}));
 const errs=(out.errors||[]).filter(e=>e.severity==='error'); if(errs.length)throw new Error(errs.map(e=>e.formattedMessage).join('\n'));
 const k=out.contracts['DecoToken.sol'].DecoToken;
 return{abi:k.abi,bytecode:'0x'+k.evm.bytecode.object,solc:solc.version()};
}
function pk(){const k=Buffer.from(fs.readFileSync(path.join(process.env.HOME,'.config/multichain-wallet/vm-key'),'utf8').trim(),'hex');
 const ks=JSON.parse(fs.readFileSync(path.join(process.env.HOME,'workspace/multichain-wallet/keystore.enc.json'),'utf8'));
 const d=crypto.createDecipheriv('aes-256-gcm',k,Buffer.from(ks.iv,'base64'));d.setAuthTag(Buffer.from(ks.tag,'base64'));
 const payload=JSON.parse(Buffer.concat([d.update(Buffer.from(ks.data,'base64')),d.final()]).toString());
 const key=payload.keys.evm.privateKey; if(new ethers.Wallet(key).address!==c.burner)throw new Error('burner mismatch'); return key;}
(async()=>{
 const art=compile(); console.log('solc',art.solc,'evmVersion paris bytecode bytes',(art.bytecode.length-2)/2);
 fs.mkdirSync(path.join(__dirname,'../build'),{recursive:true});
 fs.writeFileSync(path.join(__dirname,'../build/DecoToken.json'),JSON.stringify({abi:art.abi,bytecode:art.bytecode,evmVersion:'paris'},null,2));
 const req=new ethers.FetchRequest(c.rpc);req.timeout=60000;req.setHeader('User-Agent','Mozilla/5.0');req.setHeader('Origin','https://testnetapp.hydrachain.org');
 const p=new ethers.JsonRpcProvider(req,c.chainId,{staticNetwork:true});
 const net=await p.getNetwork(); if(Number(net.chainId)!==8844)throw new Error('chain guard '+net.chainId);
 const w=new ethers.Wallet(pk(),p);
 console.log('burner bal tHYDRA',ethers.formatEther(await p.getBalance(c.burner)),'nonce',await p.getTransactionCount(c.burner),'block',await p.getBlockNumber());
 const f=new ethers.ContractFactory(art.abi,art.bytecode,w);
 const ct=await f.deploy(); const tx=ct.deploymentTransaction(); console.log('deploy tx',tx.hash);
 await ct.waitForDeployment(); const rc=await tx.wait(); if(rc.status!==1)throw new Error('reverted');
 const addr=await ct.getAddress();
 console.log('DECO',addr,'name',await ct.name(),'symbol',await ct.symbol(),'supply',ethers.formatUnits(await ct.totalSupply(),18),'burnerDECO',ethers.formatUnits(await ct.balanceOf(c.burner),18));
 console.log('burner bal after',ethers.formatEther(await p.getBalance(c.burner)),'gasUsed',rc.gasUsed.toString(),'block',rc.blockNumber);
 const res={chain:'Hydra Testnet',chainId:8844,explorer:c.explorer,deco:{address:addr,tx:tx.hash,block:rc.blockNumber,gasUsed:rc.gasUsed.toString()},burner:c.burner,quest:c.quest,evmVersion:'paris',solc:art.solc};
 fs.writeFileSync(path.join(__dirname,'../results.json'),JSON.stringify(res,null,2)+'\n');
 console.log(JSON.stringify(res,null,2));
})().catch(e=>{console.error(e.message);process.exit(1)});
