# 🚀 High-Performance Bloom Filter Password Leak Analyzer

An enterprise-ready, memory-optimized system design demonstrator showing how to perform high-throughput password leak checks at scale. By employing an in-memory **Bloom Filter** implemented via Java's `BitSet`, the system achieves $O(k)$ constant-time lookup performance with **zero disk/database access** for secure credential checks.

The project features a **Spring Boot** backend serving a REST API and an **Angular** frontend that acts as an interactive analyzer dashboard to visualize hash distributions, bit collisions, and early-exit membership queries.

---

## 📺 Interactive Analyzer Demo

https://github.com/Ravins-katiyar/bloom-filter-password-checker/raw/main/assets/demo.mp4

---

## 📐 Mathematical & Design Foundations

A Bloom Filter is a space-efficient probabilistic data structure used to test whether an element is a member of a set. 
- **No False Negatives:** If the filter returns `false` (not found), the password is guaranteed not to be in the dataset.
- **Controlled False Positives:** If the filter returns `true`, the password *might* be in the dataset. A fallback database lookup can confirm this, shielding the database from $99.9\%$ of unnecessary query load.

### Optimal Configuration Math
Our implementation handles a target dataset size ($n$) of **$100,000$** records. We configured the filter to guarantee a **$0.1\%$ ($0.001$)** false positive probability ($p$).

1. **Bit Array Size ($m$):**
   $$m = -\frac{n \cdot \ln(p)}{(\ln(2))^2}$$
   $$m = -\frac{100,000 \cdot \ln(0.001)}{0.480453} \approx 1,437,758 \text{ bits}$$

2. **Optimal Hashing Functions ($k$):**
   $$k = \frac{m}{n} \cdot \ln(2)$$
   $$k = 14.37758 \cdot 0.693147 \approx 10 \text{ hash functions}$$

Hence, the bit array size is set to **$1,437,758$ bits** (under $180\text{ KB}$ of JVM memory), queried using **$10$ independent hash offsets**.

---

## 🏗️ System Architecture

The following diagram illustrates the request lifecycle, highlighting the **Early-Exit Optimization** where search terminates immediately upon hitting a unset bit (`0`), saving CPU cycles:

```mermaid
sequenceDiagram
    autonumber
    actor User as Client (Angular)
    participant API as Spring Boot Controller
    participant Service as Bloom Filter Service
    participant BF as Bloom Filter BitSet

    User->>API: POST /api/passwords/check { "password": "..." }
    API->>Service: isPasswordWeak(password)
    
    rect rgb(240, 248, 255)
        note over Service, BF: Probe Cycle (k = 10 SHA-256 hashes)
        loop Hash Functions (i = 0 to 9)
            Service->>BF: check bit at HashIndex(password, seed_i)
            BF-->>Service: bit value (1 or 0)
            alt bit is 0
                note over Service: Early Exit! Element is definitely not in set.
                Service-->>API: returns false (Safe)
            end
        end
    end
    
    Service-->>API: returns true (Weak - Probe Complete)
    API-->>User: HTTP 200 { "weak": boolean, "probes": [...] }
```

---

## ⚡ Key Technical Highlights

- **Dynamic Hashing Logic:** Implemented using a seeded SHA-256 scheme in [HashGenerator.java](bloomfilter-backend/src/main/java/com/ravins/bloomfilter/bloom/HashGenerator.java). Dynamic seeds ($0$ to $9$) generate $10$ pseudo-independent hash indexes mapped uniformly across the $1,437,758$-bit range.
- **Early-Exit Optimization:** The query logic stops evaluating further hashes the moment it hits a `0` bit, minimizing CPU hashing overhead for valid passwords.
- **Heap Efficiency:** Standard Java lists of $100,000$ SHA-1 hashes require several megabytes of memory. Using Java's `BitSet`, the Bloom Filter consumes just **$175.5\text{ KB}$** in memory.
- **Visual Diagnostics:** The Angular frontend maps out each probe step, allowing engineers to visual-test the index calculation, bit states, and trace the early-exit mechanism interactively.

---

## 🔌 API Specification

### Check Password Strength
Enforces secure standards by transmitting the credential via the request body (avoiding query parameters which leak in server and proxy logs).

- **Endpoint:** `POST /api/passwords/check`
- **Headers:** `Content-Type: application/json`
- **Request Body:**
  ```json
  {
    "password": "Password@0"
  }
  ```
- **Response Body (Weak Match):**
  ```json
  {
    "weak": true,
    "message": "Password is weak (found in Bloom Filter)",
    "sha1Hash": "5BAA61E4C9B93F3F0682250B6CF8331B7EE68FD8",
    "probes": [
      { "seed": 0, "input": "Password@0", "sha256Hex": "...", "signedInt": 1283912, "index": 43598, "bitValue": true },
      ...
    ]
  }
  ```

---

## 🚀 Getting Started

### Prerequisites
* Java Development Kit (JDK) 17 or higher
* Node.js (v18.x or higher) and npm (v9.x or higher)
* Maven 3.6+ (or use the provided Maven wrapper `./mvnw`)

---

### Step 1: Set up the Backend

1. Navigate to the backend directory:
   ```bash
   cd bloomfilter-backend
   ```

2. **Generate the Sample Breach Dataset:**
   The backend relies on a dataset of $100,000$ mock breached passwords (SHA-1 formatted). Run the generator main class:
   ```bash
   # Windows
   .\mvnw compile exec:java -Dexec.mainClass="com.ravins.bloomfilter.generator.GenerateSampleDataset"
   
   # macOS/Linux
   ./mvnw compile exec:java -Dexec.mainClass="com.ravins.bloomfilter.generator.GenerateSampleDataset"
   ```
   This generates the dataset at `data/pwned-passwords.txt`.

3. **Start the Spring Boot Application:**
   ```bash
   # Windows
   .\mvnw spring-boot:run
   
   # macOS/Linux
   ./mvnw spring-boot:run
   ```
   The backend server starts running on `http://localhost:8080`.

---

### Step 2: Set up the Frontend

1. Navigate to the frontend directory:
   ```bash
   cd ../bloomfilter-frontend
   ```

2. **Install Dependencies:**
   ```bash
   npm install
   ```

3. **Run the Development Server:**
   ```bash
   npm run dev
   ```
   Navigate to `http://localhost:4200` in your web browser.

---

## 📂 Project Structure

```
Bloom-Filter/
├── bloomfilter-backend/           # Spring Boot Service
│   ├── src/main/java/             # Source files
│   │   └── com/ravins/bloomfilter/
│   │       ├── bloom/             # BloomFilter & Hash logic
│   │       ├── controller/        # REST Controller
│   │       ├── generator/         # Dataset Generator code
│   │       └── service/           # Service layer
│   ├── data/                      # Output path for generated dataset
│   └── pom.xml                    # Maven configuration
│
└── bloomfilter-frontend/          # Angular SPA
    ├── src/app/
    │   ├── components/            # Analyzer visual UI
    │   └── services/              # API Client Service
    └── package.json               # Frontend dependencies & scripts
```
