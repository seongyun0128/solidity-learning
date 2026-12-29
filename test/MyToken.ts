import hre from "hardhat";
import { expect } from "chai";
import { MyToken } from "../typechain-types";
import { HardhatEthersSigner } from "@nomicfoundation/hardhat-ethers/signers";
import { assertArgumentCount } from "ethers";

const mintingAmount = 100n;
const decimals= 18n;

describe("myToken", () => {
    let myTokenC: MyToken;
    let signers: HardhatEthersSigner[];
    beforeEach("should deploy",async () =>{
        signers = await hre.ethers.getSigners();
        myTokenC = await hre.ethers.deployContract("MyToken",[
            "MyToken",
            "MT",
            decimals,
            100,
        ]);
});
    describe("Basic state value check", () => {

        it("should return name", async () => {
            expect(await myTokenC.name()).equal("MyToken");
        });
        
        it("should return symbol", async () => {
            expect(await myTokenC.symbol()).equal("MT");
        });
        it("should return decimal", async () => {
            expect(await myTokenC.decimals()).equal(decimals);
        });
        it("should return 100 totalSupply",async ()=> {
            expect(await myTokenC.totalSupply()).equal(mintingAmount*10n**decimals);
        });

     });

    describe("Mint",() => {
        it("should return 1MT balance for signer 0",async () => {
            const signer0 = signers[0];
            expect(await myTokenC.balance0f(signer0)).equal(mintingAmount*10n** decimals);
        });
     })

    describe("Transfer", () => {
         it("should have 0.5MT", async () => {
            const signer0 = signers[0]
            const signer1 = signers[1];
            await expect(myTokenC.transfer(
                hre.ethers.parseUnits("0.5",decimals),
                signer1.address
            )).to.emit(myTokenC, "Transfer").withArgs(signer0.address, signer1.address, hre.ethers.parseUnits("0.5", decimals));
            // const receipt = await tx.wait();
            // console.log(receipt?.logs);

            expect(await myTokenC.balance0f(signer1.address)).equal(
                hre.ethers.parseUnits("0.5", decimals)
            );
            
            // const filter = myTokenC.filters.Transfer(signer0.address);
            // const logs = await myTokenC.queryFilter(filter,0,"latest"); // 0 부터는 현실적으로 불가능(너무큼)
            // console.log(logs.length);

            // console.log(logs[0].args.from);
            // console.log(logs[0].args.to);
            // console.log(logs[0].args.value);
        });
        
        it("should have be reverted with insufficient balance error",async() => {
            const signer1 = signers[1];
            await expect(
                myTokenC.transfer(hre.ethers.parseUnits((mintingAmount + 1n).toString() ,decimals), signer1.address)
            ).to.be.revertedWith("insufficient balance");
            // expect(await myTokenC.balance0f(signer1)).equal(hre.ethers.parseUnits("0.5",18));
        });

    });
    describe("TransferFrom", () => {
        it("should emit Approval event", async () => {
            const signer1 = signers[1];
            await expect(myTokenC.approve(signer1.address,hre.ethers.parseUnits("10", decimals))
        )
        .to.emit(myTokenC,"Approval")
        .withArgs(signer1.address, hre.ethers.parseUnits("10",decimals));
        });
        it("should be reverted with insufficient allowance error", async () => {
            const signer0 = signers[0];
            const signer1 = signers[1];
            await expect(myTokenC
            .connect(signer1)
            .transferFrom(
                signer0.address,
                signer1.address,
                hre.ethers.parseUnits("1",decimals)
            )
        ).to.be.revertedWith("insufficient allowance");
        });
        
        //과제2
        it("should transfer tokens from signer0 to signer1 by signer1", async () =>{
            const signer0 = signers[0];
            const signer1 = signers[1];
            const amount = hre.ethers.parseUnits("10", decimals);
            
            // signer1에게 권한 부여
            await myTokenC.connect(signer0).approve(
                signer1.address,
                amount
            );
            
            //signer1이 signer0의 토큰을 자기의 주소로 전송
            await expect(
                myTokenC.connect(signer1).transferFrom(
                    signer0.address,
                    signer1.address,
                    amount
                )
            ).to.emit(myTokenC,"Transfer")
            .withArgs(signer0.address,signer1.address,amount);

            //잔액 확인
            expect(await myTokenC.balance0f(signer0.address)).equal(
                mintingAmount * 10n ** decimals - amount
            );
            expect(await myTokenC.balance0f(signer1.address)).equal(
                amount
            );
        });
    });

});