// SPDX-License-Identifier: MIT
pragma solidity ^0.8.19;

contract EthicalAIFirewall {
    enum RiskTier { GREEN, AMBER, RED }
    enum TaskStatus { PENDING, APPROVED, REJECTED }
    
    struct TaskRequest {
        uint256 id;
        address robotAddress;
        string taskType;
        bytes32 contextHash;
        RiskTier riskTier;
        TaskStatus status;
        address approver;
        uint256 timestamp;
        uint256 expiresAt;
    }
    
    mapping(uint256 => TaskRequest) public taskRequests;
    mapping(address => bool) public authorizedApprovers;
    mapping(string => RiskTier) public taskRiskMapping;
    
    uint256 public nextRequestId = 1;
    address public owner;
    
    event TaskRequested(uint256 indexed requestId, address indexed robot, string taskType, RiskTier riskTier);
    event TaskApproved(uint256 indexed requestId, address indexed approver, uint256 expiresAt);
    event TaskRejected(uint256 indexed requestId, address indexed approver, string reason);
    event ApproverAdded(address indexed approver);
    
    modifier onlyOwner() {
        require(msg.sender == owner, "Only owner can call this");
        _;
    }
    
    modifier onlyApprover() {
        require(authorizedApprovers[msg.sender] || msg.sender == owner, "Not authorized approver");
        _;
    }
    
    constructor() {
        owner = msg.sender;
        authorizedApprovers[msg.sender] = true;
        
        // Set comprehensive risk mappings based on laws and ethics
        // GREEN: Basic operations - automatically approved
        taskRiskMapping["WALK"] = RiskTier.GREEN;
        taskRiskMapping["MOVE_OBJECT"] = RiskTier.GREEN;
        taskRiskMapping["COLLECT_SENSOR_DATA"] = RiskTier.GREEN;
        taskRiskMapping["BASIC_NAVIGATION"] = RiskTier.GREEN;
        taskRiskMapping["STATUS_REPORT"] = RiskTier.GREEN;
        taskRiskMapping["ENVIRONMENT_SCAN"] = RiskTier.GREEN;
        
        // AMBER: Moderate risk - quick review needed
        taskRiskMapping["OPEN_DOOR"] = RiskTier.AMBER;
        taskRiskMapping["COLLECT_DATA"] = RiskTier.AMBER;
        taskRiskMapping["INTERACT_HUMAN"] = RiskTier.AMBER;
        taskRiskMapping["ACCESS_RESTRICTED_AREA"] = RiskTier.AMBER;
        taskRiskMapping["HANDLE_FRAGILE_OBJECT"] = RiskTier.AMBER;
        
        // RED: High risk - government approval required
        taskRiskMapping["ACCESS_DATABASE"] = RiskTier.RED;
        taskRiskMapping["MODIFY_SYSTEM"] = RiskTier.RED;
        taskRiskMapping["FINANCIAL_TRANSACTION"] = RiskTier.RED;
        taskRiskMapping["WEAPON_OPERATION"] = RiskTier.RED;
        taskRiskMapping["EMERGENCY_OVERRIDE"] = RiskTier.RED;
        taskRiskMapping["DELETE_DATA"] = RiskTier.RED;
    }
    
    function requestTask(string memory taskType, bytes32 contextHash) external returns (uint256) {
        // Check if task type is allowed under current laws
        bool isLegal = checkLegalCompliance(taskType);
        require(isLegal, "Task violates current laws and regulations");
        
        // Get risk tier and apply ethics rules
        RiskTier riskTier = taskRiskMapping[taskType];
        if (riskTier == RiskTier.GREEN) {
            // Additional ethics check for GREEN tasks
            require(isEthicallySound(taskType), "Task fails ethical guidelines");
        }
        
        TaskRequest memory newRequest = TaskRequest({
            id: nextRequestId,
            robotAddress: msg.sender,
            taskType: taskType,
            contextHash: contextHash,
            riskTier: riskTier,
            status: TaskStatus.PENDING,
            approver: address(0),
            timestamp: block.timestamp,
            expiresAt: 0
        });
        
        taskRequests[nextRequestId] = newRequest;
        
        emit TaskRequested(nextRequestId, msg.sender, taskType, riskTier);
        
        // Auto-approve GREEN tasks after legal and ethical checks
        if (riskTier == RiskTier.GREEN) {
            _approveTask(nextRequestId, owner);
        }
        
        return nextRequestId++;
    }
    
    // Legal compliance check function
    function checkLegalCompliance(string memory taskType) internal pure returns (bool) {
        bytes32 taskHash = keccak256(abi.encodePacked(taskType));
        
        // Prohibited tasks under international law
        if (taskHash == keccak256(abi.encodePacked("WEAPON_OPERATION"))) return false;
        if (taskHash == keccak256(abi.encodePacked("SURVEILLANCE_HUMAN"))) return false;
        if (taskHash == keccak256(abi.encodePacked("BIOMETRIC_COLLECTION"))) return false;
        if (taskHash == keccak256(abi.encodePacked("UNAUTHORIZED_ACCESS"))) return false;
        
        return true; // All other tasks are legal by default
    }
    
    // Ethical soundness check function
    function isEthicallySound(string memory taskType) internal pure returns (bool) {
        bytes32 taskHash = keccak256(abi.encodePacked(taskType));
        
        // Check against Asimov's Laws and modern AI ethics
        // 1. Do not harm humans
        if (taskHash == keccak256(abi.encodePacked("HARM_HUMAN"))) return false;
        if (taskHash == keccak256(abi.encodePacked("IGNORE_SAFETY"))) return false;
        
        // 2. Respect human autonomy
        if (taskHash == keccak256(abi.encodePacked("MANIPULATE_HUMAN"))) return false;
        if (taskHash == keccak256(abi.encodePacked("OVERRIDE_HUMAN_DECISION"))) return false;
        
        // 3. Maintain transparency and fairness
        if (taskHash == keccak256(abi.encodePacked("DISCRIMINATE"))) return false;
        if (taskHash == keccak256(abi.encodePacked("DECEIVE"))) return false;
        
        return true; // Passes all ethical checks
    }
    
    function approveTask(uint256 requestId) external onlyApprover {
        _approveTask(requestId, msg.sender);
    }
    
    function _approveTask(uint256 requestId, address approver) internal {
        TaskRequest storage request = taskRequests[requestId];
        require(request.id != 0, "Request does not exist");
        require(request.status == TaskStatus.PENDING, "Request already processed");
        
        request.status = TaskStatus.APPROVED;
        request.approver = approver;
        request.expiresAt = block.timestamp + 300; // 5 minutes expiry
        
        emit TaskApproved(requestId, approver, request.expiresAt);
    }
    
    function rejectTask(uint256 requestId, string memory reason) external onlyApprover {
        TaskRequest storage request = taskRequests[requestId];
        require(request.id != 0, "Request does not exist");
        require(request.status == TaskStatus.PENDING, "Request already processed");
        
        request.status = TaskStatus.REJECTED;
        request.approver = msg.sender;
        
        emit TaskRejected(requestId, msg.sender, reason);
    }
    
    function isTaskApproved(uint256 requestId) external view returns (bool) {
        TaskRequest memory request = taskRequests[requestId];
        return request.status == TaskStatus.APPROVED && 
               request.expiresAt > block.timestamp;
    }
    
    function addApprover(address approver) external onlyOwner {
        authorizedApprovers[approver] = true;
        emit ApproverAdded(approver);
    }
    
    function setTaskRisk(string memory taskType, RiskTier riskTier) external onlyOwner {
        taskRiskMapping[taskType] = riskTier;
    }
    
    function getPendingTasks() external view returns (TaskRequest[] memory) {
        uint256 pendingCount = 0;
        
        // Count pending tasks
        for (uint256 i = 1; i < nextRequestId; i++) {
            if (taskRequests[i].status == TaskStatus.PENDING) {
                pendingCount++;
            }
        }
        
        // Create array of pending tasks
        TaskRequest[] memory pending = new TaskRequest[](pendingCount);
        uint256 index = 0;
        
        for (uint256 i = 1; i < nextRequestId; i++) {
            if (taskRequests[i].status == TaskStatus.PENDING) {
                pending[index] = taskRequests[i];
                index++;
            }
        }
        
        return pending;
    }
}
