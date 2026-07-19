package com.ravins.bloomfilter.service;

import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.context.SpringBootTest;

import static org.junit.jupiter.api.Assertions.assertFalse;
import static org.junit.jupiter.api.Assertions.assertTrue;

/**
 * Integration test to verify that the BloomFilterService correctly loads
 * the password hashes and checks passwords for weakness accurately.
 */
@SpringBootTest
public class BloomFilterServiceTest {

    @Autowired
    private BloomFilterService bloomFilterService;

    /**
     * Verifies that passwords generated in our dataset are correctly identified as weak.
     */
    @Test
    public void testKnownWeakPasswords() {
        // According to our PasswordGenerator sequence:
        // PasswordGenerator.generatePassword(0) -> "Password0"
        // PasswordGenerator.generatePassword(1) -> "admin1"
        // PasswordGenerator.generatePassword(2) -> "dragon2"
        // PasswordGenerator.generatePassword(3) -> "letmein3"
        
        assertTrue(bloomFilterService.isPasswordWeak("Password0"), "Password0 should be identified as weak");
        assertTrue(bloomFilterService.isPasswordWeak("admin1"), "admin1 should be identified as weak");
        assertTrue(bloomFilterService.isPasswordWeak("dragon2"), "dragon2 should be identified as weak");
        assertTrue(bloomFilterService.isPasswordWeak("letmein3"), "letmein3 should be identified as identified as weak");
    }

    /**
     * Verifies that complex, unique passwords not in our dataset are identified as safe.
     */
    @Test
    public void testSecureUniquePasswords() {
        // Unique complex passwords that are guaranteed not to be in the 100,000 generated passwords dataset
        assertFalse(bloomFilterService.isPasswordWeak("SuperCalifragi1isticExpiali@docious_2026!"), "Unique complex password should be safe");
        assertFalse(bloomFilterService.isPasswordWeak("xYz_987#@!qWeRtYuIoP_lkjhgfdsa"), "Unique random sequence password should be safe");
    }
}
