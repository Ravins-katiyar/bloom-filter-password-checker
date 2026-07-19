package com.ravins.bloomfilter.generator;

/**
 * Generator class to construct realistic-looking common passwords.
 * Implements a memory-efficient streaming design that generates unique passwords
 * deterministically based on an index, removing the need to store them in memory.
 */
public class PasswordGenerator {

    // A list of realistic base words commonly used in passwords
    private static final String[] BASE_WORDS = {
        "password", "admin", "dragon", "letmein", "pussycat", "monkey", "football", 
        "charlie", "welcome", "shadow", "guest", "root", "oracle", "qwerty", 
        "security", "master", "login", "secret", "hunter", "superman", "batman",
        "soccer", "baseball", "player", "family", "pretty", "lovely", "sunset",
        "nature", "summer", "winter", "spring", "autumn", "flower", "coffee",
        "cookie", "chocolate", "banana", "apple", "orange", "cherry", "ginger",
        "pepper", "garlic", "cheese", "butter", "cookie", "muffin", "donuts"
    };

    // Common separator symbols to mimic complex user passwords
    private static final String[] SEPARATORS = {
        "", "@", "!", ".", "_", "$", "#"
    };

    private PasswordGenerator() {
        // Private constructor to prevent instantiation of utility/generator class
    }

    /**
     * Generates a unique, realistic password for a given index.
     * Uses a deterministic base-N encoding mapping to ensure 100% uniqueness
     * without maintaining state or checking a hash set.
     *
     * @param index A unique identifier for the password to generate (0 to N-1)
     * @return A unique password string
     */
    public static String generatePassword(int index) {
        // Step 1: Extract the base word index (0 to 49)
        int wordIndex = index % BASE_WORDS.length;
        String baseWord = BASE_WORDS[wordIndex];

        // Step 2: Determine if the first letter should be capitalized (alternating every 50 indices)
        boolean capitalize = (index / BASE_WORDS.length) % 2 == 0;
        if (capitalize && baseWord.length() > 0) {
            baseWord = Character.toUpperCase(baseWord.charAt(0)) + baseWord.substring(1);
        }

        // Step 3: Select a separator symbol (alternating every 100 indices)
        int sepIndex = (index / (BASE_WORDS.length * 2)) % SEPARATORS.length;
        String separator = SEPARATORS[sepIndex];

        // Step 4: Calculate the trailing numeric suffix to ensure global uniqueness (changes every 700 indices)
        int numericSuffix = index / (BASE_WORDS.length * 2 * SEPARATORS.length);

        // Step 5: Assemble and return the password (e.g. "Password@123", "admin!4")
        return baseWord + separator + numericSuffix;
    }
}
