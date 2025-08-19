import {TronWeb} from "tronweb";
import * as dotenv from "dotenv";

dotenv.config();

const threshold = 2;

async function main() {
    setInterval( async() => {
            const tronWeb = new TronWeb({
              fullHost: "https://api.trongrid.io",
              headers: { "TRON-PRO-API-KEY": process.env.API_KEY },
              privateKey: process.env.PRIVATE_KEY,
            });
    
            const ownerAddress = await tronWeb.address.fromPrivateKey(
              process.env.PRIVATE_KEY as string
            );
    
            const fromAddress = process.env.WALLET_ADDRESS as string;
    
            const balanceSun = await tronWeb.trx.getBalance(fromAddress);
    
            const balance = Number(await tronWeb.fromSun(balanceSun));
            
            const now = new Date();
            const timeString = now.toTimeString().split(" ")[0];

            console.log(`${timeString}: ${balance}`);
    
            if (balance > threshold) {
              const amountToSend = balanceSun - 500_000;
    
              const tx = await tronWeb.transactionBuilder.sendTrx(
                ownerAddress as string,
                amountToSend,
                fromAddress
              );
    
              const signedTx = await tronWeb.trx.multiSign(
                tx,
                process.env.PRIVATE_KEY
              );
    
              const receipt = await tronWeb.trx.sendRawTransaction(signedTx);
    
              // console.log(receipt);
    
              if (receipt.result) {
                console.log(
                  `транзакция успешна\nбыло выведенно ${tronWeb.fromSun(
                    amountToSend
                  )} trx\ntx: https://tronscan.org/transaction/${receipt.txid}`
                );
              } 
        }
    }, 1000 * 30)
    
}


main();
