//SPDX-License - Identifier:MIT
//Token: smart contract based
//BIT,ETH,XRP,KAIA : native token

// SPDX-License-Identifier: MIT
pragma solidity ^0.8.28;

contract MyToken {
    event Transfer(address indexed from, address indexed to, uint256 value);
    event Approval(address indexed spender, uint256 amount);

    string public name;
    string public symbol;
    uint8 public decimals;

    uint256 public totalSupply;
    mapping(address => uint256) public balance0f;
    mapping(address => mapping(address => uint256)) allowance;

    constructor(
        string memory _name,
        string memory _symbol,
        uint8 _decimal,
        uint256 _amount
    ) {
        name = _name;
        symbol = _symbol;
        decimals = _decimal;
        _mint(_amount * 10 ** uint256(decimals), msg.sender);
    }
    // transaction
    //from, to, data, value, gas, ...

    function approve(address spender, uint256 amount) external {
        allowance[msg.sender][spender] = amount;
        emit Approval(spender, amount);
    }

    //transferform은 허락받은 사람이 호출, from 주소는 토큰의 오너
    function transferFrom(address from, address to, uint256 amount) external {
        address spender = msg.sender;
        require(allowance[from][spender] >= amount, "insufficient allowance");
        allowance[from][spender] -= amount;
        balance0f[from] -= amount; // 여기가 위험한 기능
        balance0f[to] += amount;
        emit Transfer(from, to, amount);
    }

    function _mint(uint256 amount, address owner) internal {
        totalSupply += amount;
        balance0f[owner] += amount;

        emit Transfer(address(0), owner, amount);
    }

    // 호출자가 owner가 됨
    function transfer(uint256 amount, address to) external {
        require(balance0f[msg.sender] >= amount, "insufficient balance"); // 조건

        balance0f[msg.sender] -= amount;
        balance0f[to] += amount;

        emit Transfer(msg.sender, to, amount);
    }

    // function totalSupply() external view returns (uint256){
    //     return totalSupply;
    // }

    // function balance0f(address owner) external view returns (uint256){
    //     return balance0f[owner];
    // }

    // function name() external view returns (string memory){
    //     return name;
    // }
}

/*
approve
- allow spender address to send my token
transferFrom
- spender: owner -> target address

* token owner --> bank contract
* token owner --> router contract --> bank contract
* token owner --> router contract --> bank contract(multi contract)
*/
