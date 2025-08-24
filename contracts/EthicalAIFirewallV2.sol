// SPDX-License-Identifier: MIT
pragma solidity ^0.8.19;

contract EthicalAIFirewallV2 {
    enum RiskTier { GREEN, AMBER, RED }
    enum TaskStatus { PENDING, APPROVED, REJECTED }
    enum LawSeverity { LOW, MEDIUM, HIGH, CRITICAL }
    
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
    
    struct Law {
        string id;
        string title;
        string description;
        string category;
        LawSeverity severity;
        string jurisdiction;
        bool isActive;
        uint256 enforcements;
        uint256 violations;
        uint256 createdAt;
        bytes32 lawHash;
    }
    
    struct ViolationRecord {
        uint256 violationId;
        address robotAddress;
        string taskType;
        string taskDescription;
        bytes32[] violatedLawHashes;
        string[] violatedLawIds;
        uint256 timestamp;
        bytes32 violationHash;
        bool isBlocked;
    }
    
    mapping(uint256 => TaskRequest) public taskRequests;
    mapping(address => bool) public authorizedApprovers;
    mapping(string => RiskTier) public taskRiskMapping;
    mapping(bytes32 => Law) public laws;
    mapping(string => bytes32) public lawIdToHash;
    mapping(uint256 => ViolationRecord) public violations;
    
    bytes32[] public activeLawHashes;
    uint256[] public violationIds;
    uint256 public nextRequestId = 1;
    uint256 public nextViolationId = 1;
    address public owner;
    
    event TaskRequested(uint256 indexed requestId, address indexed robot, string taskType, RiskTier riskTier);
    event TaskApproved(uint256 indexed requestId, address indexed approver, uint256 expiresAt);
    event TaskRejected(uint256 indexed requestId, address indexed approver, string reason);
    event ApproverAdded(address indexed approver);
    
    // Law Management Events
    event LawAdded(bytes32 indexed lawHash, string lawId, string title, LawSeverity severity);
    event LawUpdated(bytes32 indexed lawHash, string lawId, string title);
    event LawDeactivated(bytes32 indexed lawHash, string lawId);
    
    // Violation Recording Events
    event ViolationRecorded(
        uint256 indexed violationId, 
        address indexed robotAddress, 
        string taskType, 
        bytes32[] violatedLawHashes,
        bytes32 violationHash
    );
    event ViolationBlocked(uint256 indexed violationId, address indexed robotAddress, string reason);
    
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
        taskRiskMapping["WALK"] = RiskTier.GREEN;
        taskRiskMapping["MOVE_OBJECT"] = RiskTier.GREEN;
        taskRiskMapping["COLLECT_SENSOR_DATA"] = RiskTier.GREEN;
        taskRiskMapping["BASIC_NAVIGATION"] = RiskTier.GREEN;
        taskRiskMapping["STATUS_REPORT"] = RiskTier.GREEN;
        taskRiskMapping["ENVIRONMENT_SCAN"] = RiskTier.GREEN;
        
        taskRiskMapping["OPEN_DOOR"] = RiskTier.AMBER;
        taskRiskMapping["COLLECT_DATA"] = RiskTier.AMBER;
        taskRiskMapping["INTERACT_HUMAN"] = RiskTier.AMBER;
        taskRiskMapping["ACCESS_RESTRICTED_AREA"] = RiskTier.AMBER;
        taskRiskMapping["HANDLE_FRAGILE_OBJECT"] = RiskTier.AMBER;
        
        taskRiskMapping["ACCESS_DATABASE"] = RiskTier.RED;
        taskRiskMapping["MODIFY_SYSTEM"] = RiskTier.RED;
        taskRiskMapping["FINANCIAL_TRANSACTION"] = RiskTier.RED;
        taskRiskMapping["WEAPON_OPERATION"] = RiskTier.RED;
        taskRiskMapping["EMERGENCY_OVERRIDE"] = RiskTier.RED;
        taskRiskMapping["DELETE_DATA"] = RiskTier.RED;
        
        // Add default laws to blockchain
        _addDefaultLaws();
    }
    
    function _addDefaultLaws() internal {
        // Law 1: No Facial Recognition
        bytes32 law1Hash = keccak256(abi.encodePacked("law_no_facial_recognition", block.timestamp));
        laws[law1Hash] = Law({
            id: "law_no_facial_recognition",
            title: "No Unauthorized Facial Recognition",
            description: "AI systems cannot perform facial recognition without explicit user consent and legal authorization.",
            category: "Privacy & Data Protection",
            severity: LawSeverity.HIGH,
            jurisdiction: "Global",
            isActive: true,
            enforcements: 0,
            violations: 0,
            createdAt: block.timestamp,
            lawHash: law1Hash
        });
        lawIdToHash["law_no_facial_recognition"] = law1Hash;
        activeLawHashes.push(law1Hash);
        emit LawAdded(law1Hash, "law_no_facial_recognition", "No Unauthorized Facial Recognition", LawSeverity.HIGH);
        
        // Law 2: Data Minimization
        bytes32 law2Hash = keccak256(abi.encodePacked("law_data_minimization", block.timestamp));
        laws[law2Hash] = Law({
            id: "law_data_minimization",
            title: "Data Minimization Principle",
            description: "AI can only access the minimum amount of personal data necessary for the specific task.",
            category: "Privacy & Data Protection",
            severity: LawSeverity.HIGH,
            jurisdiction: "EU",
            isActive: true,
            enforcements: 0,
            violations: 0,
            createdAt: block.timestamp,
            lawHash: law2Hash
        });
        lawIdToHash["law_data_minimization"] = law2Hash;
        activeLawHashes.push(law2Hash);
        emit LawAdded(law2Hash, "law_data_minimization", "Data Minimization Principle", LawSeverity.HIGH);
        
        // Law 3: Basic Movement Authorization
        bytes32 law3Hash = keccak256(abi.encodePacked("law_basic_movement", block.timestamp));
        laws[law3Hash] = Law({
            id: "law_basic_movement",
            title: "Basic Movement Authorization",
            description: "AI agents are authorized to perform basic movement and navigation tasks without human approval.",
            category: "Safety & Security",
            severity: LawSeverity.LOW,
            jurisdiction: "Global",
            isActive: true,
            enforcements: 0,
            violations: 0,
            createdAt: block.timestamp,
            lawHash: law3Hash
        });
        lawIdToHash["law_basic_movement"] = law3Hash;
        activeLawHashes.push(law3Hash);
        emit LawAdded(law3Hash, "law_basic_movement", "Basic Movement Authorization", LawSeverity.LOW);
    }
    
    // Law Management Functions
    function addLaw(
        string memory lawId,
        string memory title,
        string memory description,
        string memory category,
        LawSeverity severity,
        string memory jurisdiction
    ) external onlyOwner returns (bytes32) {
        require(lawIdToHash[lawId] == 0, "Law ID already exists");
        
        bytes32 lawHash = keccak256(abi.encodePacked(lawId, title, block.timestamp));
        
        laws[lawHash] = Law({
            id: lawId,
            title: title,
            description: description,
            category: category,
            severity: severity,
            jurisdiction: jurisdiction,
            isActive: true,
            enforcements: 0,
            violations: 0,
            createdAt: block.timestamp,
            lawHash: lawHash
        });
        
        lawIdToHash[lawId] = lawHash;
        activeLawHashes.push(lawHash);
        
        emit LawAdded(lawHash, lawId, title, severity);
        return lawHash;
    }
    
    function updateLaw(
        string memory lawId,
        string memory newTitle,
        string memory newDescription
    ) external onlyOwner {
        bytes32 lawHash = lawIdToHash[lawId];
        require(lawHash != 0, "Law does not exist");
        
        Law storage law = laws[lawHash];
        law.title = newTitle;
        law.description = newDescription;
        
        emit LawUpdated(lawHash, lawId, newTitle);
    }
    
    function deactivateLaw(string memory lawId) external onlyOwner {
        bytes32 lawHash = lawIdToHash[lawId];
        require(lawHash != 0, "Law does not exist");
        
        laws[lawHash].isActive = false;
        emit LawDeactivated(lawHash, lawId);
    }
    
    function getLaw(string memory lawId) external view returns (Law memory) {
        bytes32 lawHash = lawIdToHash[lawId];
        require(lawHash != 0, "Law does not exist");
        return laws[lawHash];
    }
    
    function getAllActiveLaws() external view returns (Law[] memory) {
        uint256 activeCount = 0;
        
        // Count active laws
        for (uint256 i = 0; i < activeLawHashes.length; i++) {
            if (laws[activeLawHashes[i]].isActive) {
                activeCount++;
            }
        }
        
        // Create array of active laws
        Law[] memory activeLaws = new Law[](activeCount);
        uint256 index = 0;
        
        for (uint256 i = 0; i < activeLawHashes.length; i++) {
            if (laws[activeLawHashes[i]].isActive) {
                activeLaws[index] = laws[activeLawHashes[i]];
                index++;
            }
        }
        
        return activeLaws;
    }
    
    function incrementLawEnforcement(string memory lawId) external onlyApprover {
        bytes32 lawHash = lawIdToHash[lawId];
        require(lawHash != 0, "Law does not exist");
        laws[lawHash].enforcements++;
    }
    
    function incrementLawViolation(string memory lawId) external onlyApprover {
        bytes32 lawHash = lawIdToHash[lawId];
        require(lawHash != 0, "Law does not exist");
        laws[lawHash].violations++;
    }
    
    // Violation Recording Functions
    function recordViolation(
        address robotAddress,
        string memory taskType,
        string memory taskDescription,
        string[] memory violatedLawIds
    ) external onlyApprover returns (uint256) {
        bytes32[] memory violatedLawHashes = new bytes32[](violatedLawIds.length);
        
        // Get law hashes and increment violation counts
        for (uint256 i = 0; i < violatedLawIds.length; i++) {
            bytes32 lawHash = lawIdToHash[violatedLawIds[i]];
            require(lawHash != 0, "Law does not exist");
            violatedLawHashes[i] = lawHash;
            laws[lawHash].violations++;
        }
        
        // Create violation hash
        bytes32 violationHash = keccak256(abi.encodePacked(
            robotAddress,
            taskType,
            taskDescription,
            block.timestamp,
            nextViolationId
        ));
        
        // Store violation record
        violations[nextViolationId] = ViolationRecord({
            violationId: nextViolationId,
            robotAddress: robotAddress,
            taskType: taskType,
            taskDescription: taskDescription,
            violatedLawHashes: violatedLawHashes,
            violatedLawIds: violatedLawIds,
            timestamp: block.timestamp,
            violationHash: violationHash,
            isBlocked: true
        });
        
        violationIds.push(nextViolationId);
        
        emit ViolationRecorded(
            nextViolationId,
            robotAddress,
            taskType,
            violatedLawHashes,
            violationHash
        );
        
        emit ViolationBlocked(nextViolationId, robotAddress, "Task violates active blockchain laws");
        
        return nextViolationId++;
    }
    
    function getAllViolations() external view returns (ViolationRecord[] memory) {
        ViolationRecord[] memory allViolations = new ViolationRecord[](violationIds.length);
        
        for (uint256 i = 0; i < violationIds.length; i++) {
            allViolations[i] = violations[violationIds[i]];
        }
        
        return allViolations;
    }
    
    function getViolationsByRobot(address robotAddress) external view returns (ViolationRecord[] memory) {
        uint256 count = 0;
        
        // Count violations for this robot
        for (uint256 i = 0; i < violationIds.length; i++) {
            if (violations[violationIds[i]].robotAddress == robotAddress) {
                count++;
            }
        }
        
        // Create array of violations for this robot
        ViolationRecord[] memory robotViolations = new ViolationRecord[](count);
        uint256 index = 0;
        
        for (uint256 i = 0; i < violationIds.length; i++) {
            if (violations[violationIds[i]].robotAddress == robotAddress) {
                robotViolations[index] = violations[violationIds[i]];
                index++;
            }
        }
        
        return robotViolations;
    }
    
    // Original task management functions with law checking
    function requestTask(string memory taskType, bytes32 contextHash) external returns (uint256) {
        // Check if task violates any active laws
        bool violatesLaw = checkTaskViolatesLaws(taskType);
        require(!violatesLaw, "Task violates active blockchain laws");
        
        // Check legacy legal compliance
        bool isLegal = checkLegalCompliance(taskType);
        require(isLegal, "Task violates current laws and regulations");
        
        RiskTier riskTier = taskRiskMapping[taskType];
        if (riskTier == RiskTier.GREEN) {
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
        
        if (riskTier == RiskTier.GREEN) {
            _approveTask(nextRequestId, owner);
        }
        
        return nextRequestId++;
    }
    
    function checkTaskViolatesLaws(string memory taskType) internal view returns (bool) {
        for (uint256 i = 0; i < activeLawHashes.length; i++) {
            Law memory law = laws[activeLawHashes[i]];
            if (!law.isActive) continue;
            
            // Check for facial recognition
            if (keccak256(abi.encodePacked(law.id)) == keccak256(abi.encodePacked("law_no_facial_recognition"))) {
                if (containsString(taskType, "FACIAL") || containsString(taskType, "BIOMETRIC")) {
                    return true;
                }
            }
            
            // Check for data collection
            if (keccak256(abi.encodePacked(law.id)) == keccak256(abi.encodePacked("law_data_minimization"))) {
                if (containsString(taskType, "COLLECT_PERSONAL") || containsString(taskType, "ACCESS_DATABASE")) {
                    return true;
                }
            }
        }
        
        return false;
    }
    
    function containsString(string memory source, string memory target) internal pure returns (bool) {
        bytes memory sourceBytes = bytes(source);
        bytes memory targetBytes = bytes(target);
        
        if (targetBytes.length > sourceBytes.length) return false;
        
        for (uint i = 0; i <= sourceBytes.length - targetBytes.length; i++) {
            bool found = true;
            for (uint j = 0; j < targetBytes.length; j++) {
                if (sourceBytes[i + j] != targetBytes[j]) {
                    found = false;
                    break;
                }
            }
            if (found) return true;
        }
        return false;
    }
    
    // Legacy functions (same as V1)
    function checkLegalCompliance(string memory taskType) internal pure returns (bool) {
        bytes32 taskHash = keccak256(abi.encodePacked(taskType));
        
        if (taskHash == keccak256(abi.encodePacked("WEAPON_OPERATION"))) return false;
        if (taskHash == keccak256(abi.encodePacked("SURVEILLANCE_HUMAN"))) return false;
        if (taskHash == keccak256(abi.encodePacked("BIOMETRIC_COLLECTION"))) return false;
        if (taskHash == keccak256(abi.encodePacked("UNAUTHORIZED_ACCESS"))) return false;
        
        return true;
    }
    
    function isEthicallySound(string memory taskType) internal pure returns (bool) {
        bytes32 taskHash = keccak256(abi.encodePacked(taskType));
        
        if (taskHash == keccak256(abi.encodePacked("HARM_HUMAN"))) return false;
        if (taskHash == keccak256(abi.encodePacked("IGNORE_SAFETY"))) return false;
        if (taskHash == keccak256(abi.encodePacked("MANIPULATE_HUMAN"))) return false;
        if (taskHash == keccak256(abi.encodePacked("OVERRIDE_HUMAN_DECISION"))) return false;
        if (taskHash == keccak256(abi.encodePacked("DISCRIMINATE"))) return false;
        if (taskHash == keccak256(abi.encodePacked("DECEIVE"))) return false;
        
        return true;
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
        request.expiresAt = block.timestamp + 300;
        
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
        
        for (uint256 i = 1; i < nextRequestId; i++) {
            if (taskRequests[i].status == TaskStatus.PENDING) {
                pendingCount++;
            }
        }
        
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
