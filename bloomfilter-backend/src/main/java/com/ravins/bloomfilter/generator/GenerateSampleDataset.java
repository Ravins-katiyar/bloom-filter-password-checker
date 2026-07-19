package com.ravins.bloomfilter.generator;

import org.slf4j.Logger;
import org.slf4j.LoggerFactory;

import java.io.BufferedWriter;
import java.io.File;
import java.io.FileWriter;
import java.io.IOException;
import java.util.Random;

/**
 * Orchestrator class responsible for generating the sample password dataset.
 * Combines PasswordGenerator and HashUtil to stream hashed passwords into a file
 * matching the Have I Been Pwned dataset format with O(1) memory usage.
 */
public class GenerateSampleDataset {

    // Configure SLF4J Logger for professional application logging
    private static final Logger logger = LoggerFactory.getLogger(GenerateSampleDataset.class);

    // Number of password records to generate in the dataset
    private static final int RECORD_COUNT = 100000;

    // Output directory and file name, matching standard project layout
    private static final String DIRECTORY_PATH = "data";
    private static final String FILE_PATH = DIRECTORY_PATH + File.separator + "pwned-passwords.txt";

    public static void main(String[] args) {
        logger.info("Starting password dataset generation...");
        long startTime = System.currentTimeMillis();

        try {
            // Step 1: Ensure output directory exists
            File directory = new File(DIRECTORY_PATH);
            if (!directory.exists()) {
                boolean created = directory.mkdirs();
                if (created) {
                    logger.info("Created directory: {}", DIRECTORY_PATH);
                }
            }

            // Step 2: Initialize a Random instance for breach counts
            Random random = new Random();

            // Step 3: Open file with BufferedWriter to optimize I/O performance
            try (BufferedWriter writer = new BufferedWriter(new FileWriter(FILE_PATH))) {
                for (int i = 0; i < RECORD_COUNT; i++) {
                    // Generate a unique realistic password (e.g. "Password@0")
                    String password = PasswordGenerator.generatePassword(i);

                    // Compute SHA-1 hash in uppercase to match HIBP format
                    String sha1Hash = HashUtil.sha1(password);

                    // Generate a realistic mock breach count
                    int breachCount = random.nextInt(500000) + 1;

                    // Write formatted output line: HASH:BREACH_COUNT (e.g. "5BAA61E4...:3303")
                    writer.write(sha1Hash + ":" + breachCount);
                    writer.newLine();

                    // Log progress info every 10,000 records to show execution feedback
                    if ((i + 1) % 10000 == 0) {
                        logger.info("Generated {} / {} records...", (i + 1), RECORD_COUNT);
                    }
                }
            }

            long duration = System.currentTimeMillis() - startTime;
            logger.info("Successfully generated {} records in {} ms.", RECORD_COUNT, duration);
            logger.info("Dataset saved to: {}", FILE_PATH);

        } catch (IOException e) {
            logger.error("Failed to generate password dataset due to I/O error", e);
        }
    }
}
