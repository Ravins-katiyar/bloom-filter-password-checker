package com.ravins.bloomfilter.service;

import com.ravins.bloomfilter.bloom.BloomFilter;
import com.ravins.bloomfilter.dto.HashProbeDto;
import com.ravins.bloomfilter.generator.HashUtil;
import jakarta.annotation.PostConstruct;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.stereotype.Service;

import java.io.BufferedReader;
import java.io.File;
import java.io.FileReader;
import java.io.IOException;
import java.nio.charset.StandardCharsets;
import java.security.MessageDigest;
import java.security.NoSuchAlgorithmException;
import java.util.ArrayList;
import java.util.List;

/**
 * Spring Service that manages the lifecycle of the Bloom Filter.
 * Responsible for loading the password hashes dataset at startup
 * and performing lookup queries on user passwords.
 */
@Service
public class BloomFilterService {

    // Configure logger for professional service logging
    private static final Logger logger = LoggerFactory.getLogger(BloomFilterService.class);

    // Optimal Bloom Filter parameters for n = 100,000 and target false positive rate p = 0.001 (0.1%)
    // Math: m = -(n * ln(p)) / (ln(2)^2) ≈ 1,437,758 bits
    private static final int BIT_ARRAY_SIZE = 1437758;

    // Math: k = (m / n) * ln(2) ≈ 10 hash functions
    private static final int HASH_FUNCTIONS_COUNT = 10;

    // Expected location of the generated dataset file
    private static final String DATASET_FILE_PATH = "data" + File.separator + "pwned-passwords.txt";

    // The core Bloom Filter instance
    private BloomFilter bloomFilter;

    /**
     * Initializes the Bloom Filter and loads the dataset from the text file.
     * Annotated with @PostConstruct to run automatically after dependency injection is complete.
     */
    @PostConstruct
    public void init() {
        logger.info("Initializing Bloom Filter with size={} bits and hashFunctions={}", BIT_ARRAY_SIZE, HASH_FUNCTIONS_COUNT);
        
        // Instantiate the Bloom Filter
        this.bloomFilter = new BloomFilter(BIT_ARRAY_SIZE, HASH_FUNCTIONS_COUNT);

        File datasetFile = new File(DATASET_FILE_PATH);
        if (!datasetFile.exists()) {
            logger.error("Dataset file not found at: {}. Please run GenerateSampleDataset first.", DATASET_FILE_PATH);
            return;
        }

        long startTime = System.currentTimeMillis();
        int loadedCount = 0;

        // Read the file line-by-line to maintain O(1) memory usage during loading
        try (BufferedReader reader = new BufferedReader(new FileReader(datasetFile))) {
            String line;
            while ((line = reader.readLine()) != null) {
                // Each line is in the format HASH:BREACH_COUNT (e.g. 5BAA61E4C9B93F3F0682250B6CF8331B7EE68FD8:13204)
                String[] parts = line.split(":");
                if (parts.length >= 1) {
                    String sha1Hash = parts[0];
                    // Insert the SHA-1 hash string into the Bloom Filter
                    bloomFilter.add(sha1Hash);
                    loadedCount++;
                }
            }
            
            long duration = System.currentTimeMillis() - startTime;
            logger.info("Successfully loaded {} password hashes into Bloom Filter in {} ms.", loadedCount, duration);

        } catch (IOException e) {
            logger.error("Error reading password dataset file", e);
        }
    }

    /**
     * Checks if a plain text password is weak (present in the Bloom Filter dataset).
     *
     * @param plainPassword The password to check
     * @return true if the password is probably compromised/weak, false if it is definitely safe
     */
    public boolean isPasswordWeak(String plainPassword) {
        if (plainPassword == null || plainPassword.isEmpty()) {
            return false;
        }

        // Step 1: Hash the incoming plain text password using SHA-1 (uppercase)
        String sha1Hash = HashUtil.sha1(plainPassword);

        // Step 2: Query the Bloom Filter for the existence of this hash
        boolean exists = bloomFilter.mightContain(sha1Hash);
        
        logger.debug("Password check for hash: {} -> Weak: {}", sha1Hash, exists);
        return exists;
    }

    /**
     * Computes the 10 SHA-256 projections and retrieves their bit values from the active Bloom Filter.
     *
     * @param plainPassword The plain text password
     * @return List of detailed projections
     */
    public List<HashProbeDto> getProbes(String plainPassword) {
        if (plainPassword == null || plainPassword.isEmpty()) {
            return new ArrayList<>();
        }

        String sha1Hash = HashUtil.sha1(plainPassword);
        List<HashProbeDto> probes = new ArrayList<>();

        for (int seed = 0; seed < HASH_FUNCTIONS_COUNT; seed++) {
            String input = sha1Hash + seed;
            try {
                MessageDigest digest = MessageDigest.getInstance("SHA-256");
                byte[] hashBytes = digest.digest(input.getBytes(StandardCharsets.UTF_8));

                // Hexadecimal representation of SHA-256
                StringBuilder hexString = new StringBuilder();
                for (byte b : hashBytes) {
                    String hex = Integer.toHexString(0xff & b);
                    if (hex.length() == 1) {
                        hexString.append('0');
                    }
                    hexString.append(hex);
                }
                String sha256Hex = hexString.toString();

                // Compute combined integer value
                int hash = 0;
                for (int i = 0; i < 4; i++) {
                    hash = (hash << 8) | (hashBytes[i] & 0xff);
                }

                int index = Math.abs(hash % BIT_ARRAY_SIZE);
                boolean bitValue = bloomFilter.getBit(index);

                probes.add(new HashProbeDto(seed, input, sha256Hex, hash, index, bitValue));
            } catch (NoSuchAlgorithmException e) {
                throw new RuntimeException("SHA-256 hashing algorithm not found", e);
            }
        }
        return probes;
    }
}
