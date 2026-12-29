// Paste-address faucet claim, 100 tHYDRA / 2h / address. Usage: node src/claim.js [address]
const c=require('./config');
async function claim(address){
 const r=await fetch(c.faucetApi+'/request/',{method:'POST',headers:{'content-type':'application/json',origin:'https://testnetapp.hydrachain.org'},body:JSON.stringify({address})});
 const j=await r.json(); if(j.error) throw new Error(j.error);
 return j.tx.hash;
}
if(require.main===module){const a=process.argv[2]||c.burner;claim(a).then(h=>console.log(a,c.explorer+'/tx/'+h)).catch(e=>{console.error('claim failed/cooldown:',e.message);process.exit(2)});}
module.exports={claim};
