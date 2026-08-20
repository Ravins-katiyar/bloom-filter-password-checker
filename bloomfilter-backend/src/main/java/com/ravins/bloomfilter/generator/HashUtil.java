package com.ravins.bloomfilter.generator;

import java.nio.charset.StandardCharsets;
import java.security.MessageDigest;
import java.security.NoSuchAlgorithmException;

/**
 * Utility class for cryptographic hash functions.
 * Adheres to the Single Responsibility Principle by only managing string hashing.
 */
public class HashUtil {

    private HashUtil() {
        // Private constructor to prevent instantiation of utility class
    }

    public static String sha1(String input) {
        try {
            // Get a SHA-1 MessageDigest instance
            MessageDigest digest = MessageDigest.getInstance("SHA-1");
            
            // Convert input string to UTF-8 bytes and compute the hash
            byte[] hashBytes = digest.digest(input.getBytes(StandardCharsets.UTF_8));
            
            // Build the hex string from bytes
            StringBuilder hexString = new StringBuilder();
            for (byte b : hashBytes) {
                // Convert byte to hex format (keeping it unsigned)
                String hex = Integer.toHexString(0xff & b);
                
                // Pad with leading zero if single digit
                if (hex.length() == 1) {
                    hexString.append('0');
                }
                hexString.append(hex);
            }
            
            // Return uppercase string to match HIBP convention
            return hexString.toString().toUpperCase();
        } catch (NoSuchAlgorithmException e) {
            // Wrap checked exception in runtime exception for clean APIs
            throw new RuntimeException("SHA-1 hashing algorithm not found", e);
        }
    }
}
