# Bloom Filter: Comprehensive Study Guide & Notes

## 1. What is a Bloom Filter?
A **Bloom Filter** is a space-efficient probabilistic data structure used to test whether an element is a member of a set. 
- It can tell you if an element is **definitely not** in the set.
- It can tell you if an element is **possibly** in the set.

**Key Characteristic:** False positives are possible, but false negatives are not. This means if the Bloom filter says a password is "safe" (not in the set of weak passwords), it is 100% safe. If it says it is "weak" (in the set), it *might* be a false positive, but usually, it's correct.

## 2. How Does it Work?
A Bloom filter consists of:
1. A **bit array** of size `m`, initially all set to `0`.
2. `k` **hash functions**, each mapping an input string to one of the `m` array positions.

### Insertion (Adding an item)
To add an item (e.g., a known weak password) to the Bloom filter:
1. Feed the item to all `k` hash functions.
2. Each hash function produces an index (from `0` to `m-1`).
3. Set the bits at all these `k` indices to `1` in the bit array.

### Lookup (Checking an item)
To check if an item (e.g., a user's new password) is in the set:
1. Feed the item to the same `k` hash functions to get `k` indices.
2. Check the bits at all these indices in the bit array.
3. **If any bit is `0`**: The item is definitely **not** in the set.
4. **If all bits are `1`**: The item is **probably** in the set (could be a false positive due to hash collisions from other items).

### Sequence Diagram: Password Check Flow
Here is a UML sequence diagram showing exactly how the process flows when a user checks a password:

```mermaid
%%{init: {'theme': 'base', 'themeVariables': { 'primaryColor': '#e6f2ff', 'edgeLabelBackground':'#fff', 'tertiaryColor': '#fff0f0'}}}%%
sequenceDiagram
    autonumber
    actor User as 👤 User
    participant Controller as 🌐 PasswordController
    participant Service as ⚙️ BloomFilterService
    participant HashUtil as 🧮 HashUtil (e.g. SHA-1)
    participant BitArray as 💾 Memory (BitArray)

    User->>Controller: POST /api/passwords/check {password: "*****"}
    Controller->>Service: isPasswordWeak("*****")
    
    rect rgb(230, 240, 255)
        loop For k times (e.g. k=3)
            Service->>HashUtil: hash("*****", k_index)
            HashUtil-->>Service: 🔢 Returns Index
            Service->>BitArray: 🔍 Check bit at Index
            BitArray-->>Service: 📤 Return bit (0 or 1)
        end
    end
    
    alt If ANY bit is 0
        Service-->>Controller: 🟢 Return False (Safe)
    else If ALL bits are 1
        Service-->>Controller: 🔴 Return True (Weak/Compromised)
    end
    
    Controller-->>User: 📄 Return PasswordCheckResponse JSON
```

---

## 3. System Design Architecture Diagram
Here is a high-level architecture diagram of a Bloom Filter used for a Password Checker service:

```mermaid
%%{init: {'theme': 'neutral'}}%%
graph TD
    classDef userStyle fill:#f9d0c4,stroke:#333,stroke-width:2px;
    classDef apiStyle fill:#d4e157,stroke:#333,stroke-width:2px;
    classDef logicStyle fill:#81d4fa,stroke:#333,stroke-width:2px;
    classDef memStyle fill:#b39ddb,stroke:#333,stroke-width:2px,stroke-dasharray: 5 5;
    classDef decisionStyle fill:#ffb74d,stroke:#333,stroke-width:2px;
    classDef safeStyle fill:#81c784,stroke:#333,stroke-width:2px;
    classDef weakStyle fill:#e57373,stroke:#333,stroke-width:2px;

    User([👤 User]):::userStyle -->|Submits Password| API[🌐 Password API Controller]:::apiStyle
    API -->|Password String| BFService[⚙️ Bloom Filter Service]:::logicStyle
    
    subgraph Bloom Filter Logic
        BFService --> H1(🧮 Hash Function 1: e.g. MurmurHash):::logicStyle
        BFService --> H2(🧮 Hash Function 2: e.g. SHA-1 based):::logicStyle
        BFService --> Hk(🧮 Hash Function k: ...):::logicStyle
        
        H1 -->|Index 1| BitArray[(💾 Bit Array in Memory)]:::memStyle
        H2 -->|Index 2| BitArray
        Hk -->|Index k| BitArray
    end
    
    BitArray -.->|Returns Bits| BFService
    
    BFService -->|Evaluates Bits| Decision{⚖️ Are all bits 1?}:::decisionStyle
    Decision -->|No: Definitely Safe| SafeResult[🟢 Return: Password Safe]:::safeStyle
    Decision -->|Yes: Probably Weak| WeakResult[🔴 Return: Password Weak]:::weakStyle
    
    SafeResult --> API
    WeakResult --> API
    API -->|📄 JSON Response| User
```

### UML Class Diagram
Below is a UML Class diagram representing the core components of the Spring Boot implementation for the Bloom Filter:

```mermaid
classDiagram
    %% Apply custom styles
    classDef controller fill:#e1f5fe,stroke:#0288d1,stroke-width:2px;
    classDef service fill:#fff3e0,stroke:#f57c00,stroke-width:2px;
    classDef util fill:#f1f8e9,stroke:#689f38,stroke-width:2px;
    classDef dto fill:#fce4ec,stroke:#c2185b,stroke-width:2px;

    class PasswordController {
        - BloomFilterService bloomFilterService
        + checkPassword(Map body) ResponseEntity
    }
    
    class BloomFilterService {
        - BitSet bitArray
        - int numHashFunctions
        - int filterSize
        + isPasswordWeak(String password) boolean
        + getProbes(String password) List~HashProbeDto~
        - calculateHashes(String item) int[]
    }
    
    class HashUtil {
        <<utility>>
        + sha1(String input) String
        + murmurHash(String input, int seed) int
    }
    
    class PasswordCheckResponse {
        + boolean isWeak
        + String message
        + String sha1Hash
        + List~HashProbeDto~ probes
    }
    
    PasswordController --> BloomFilterService : Uses
    PasswordController ..> PasswordCheckResponse : Returns
    BloomFilterService --> HashUtil : Calls for hashing

    %% Assign classes to defined styles
    class PasswordController controller
    class BloomFilterService service
    class HashUtil util
    class PasswordCheckResponse dto
```

---

## 4. Key Properties & Formulas
- **Size of Bit Array (`m`)** and **Number of Hash Functions (`k`)** determine the false positive rate.
- **Formula for False Positive Rate (`p`)**:
  `p ≈ (1 - e^(-k*n/m))^k` (where `n` is the number of inserted elements).
- **Optimal number of hash functions (`k`)**: 
  `k = (m/n) * ln(2)`

---

## 5. Interview Questions & Answers

### Basic / Fundamentals
**Q1: Why use a Bloom filter instead of a Hash Set?**
**A:** A Hash Set stores the actual elements, which takes up a lot of memory. A Bloom filter only sets bits, meaning it can represent billions of elements in just a few megabytes of memory. The tradeoff is the introduction of a small false positive rate.

**Q2: Can you delete an element from a standard Bloom Filter?**
**A:** No. If you unset a bit, you might accidentally "delete" another element that shares that same bit due to hash collisions. (To support deletion, you would need a *Counting Bloom Filter*).

**Q3: What are False Positives and False Negatives in the context of a Bloom Filter?**
**A:** 
- **False Positive:** The filter says the item is present, but it actually isn't. This happens when the bits for an item were set by a combination of other items.
- **False Negative:** The filter says the item is not present, but it actually is. **This is impossible** in a standard Bloom filter because once a bit is set to `1`, it is never flipped back to `0`.

### Deep Dive / Hashing (Hashcode & Hash Functions)
**Q4: Does the choice of hash function matter for a Bloom filter?**
**A:** Yes, significantly. Hash functions used in a Bloom filter should be fast, independent, and uniformly distributed. Cryptographic hashes (like SHA-256) are often too slow. Non-cryptographic hashes like **MurmurHash**, **CityHash**, or **xxHash** are preferred because they are very fast and distribute bits uniformly.

**Q5: How do you get `k` different hash functions?**
**A:** Instead of using `k` entirely different hash algorithms (which is slow and hard to implement), a common technique (Kirsch-Mitzenmacher optimization) is to use a single hash function that produces a wide output (like a 64-bit hash), split it into two 32-bit hashes (`h1` and `h2`), and compute the `i`-th hash as:
`hash_i = h1 + i * h2` (where `i` goes from `0` to `k-1`).

**Q6: What happens if your bit array (`m`) is too small?**
**A:** If `m` is too small relative to the number of inserted elements (`n`), the bit array fills up with `1`s very quickly. When most bits are `1`, the probability of a false positive approaches 100%, rendering the filter useless.

### System Design
**Q7: How would you scale a Bloom Filter in a distributed system?**
**A:** 
1. **Replication:** You can calculate the Bloom filter on one master node and push the bit array to read replicas (since the array is small, e.g., a few MBs).
2. **Partitioning / Sharding:** If the filter becomes too large for one machine's memory, you can shard the filter. Hash the input to determine which node holds the Bloom filter for that specific item.

**Q8: If you are building a "Weak Password Checker", is a false positive acceptable?**
**A:** Yes. If a safe password is accidentally flagged as "weak" (false positive), the user just has to pick a different password. This is a minor UX inconvenience compared to the massive security benefit and memory savings. A false negative (allowing a weak password) would be bad, but Bloom filters guarantee no false negatives.

**Q9: How do you update a Bloom filter with new weak passwords over time?**
**A:** You can simply hash the new passwords and set the corresponding bits to `1` on the live filter. However, if the filter becomes too full (increasing the false positive rate), you will need to create a brand new, larger Bloom filter in the background, populate it with all historical data + new data, and hot-swap it.
