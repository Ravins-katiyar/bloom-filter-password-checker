package com.ravins.bloomfilter.bloom;

import java.nio.charset.StandardCharsets;
import java.security.MessageDigest;
import java.security.NoSuchAlgorithmException;

public class HashGenerator {

    private HashGenerator() {
    }

    public static int hash(String value, int seed, int bitArraySize) {

        try {

            MessageDigest digest = MessageDigest.getInstance("SHA-256");

            digest.update((value + seed).getBytes(StandardCharsets.UTF_8));

            byte[] hashBytes = digest.digest();

            int hash = 0;

            for (int i = 0; i < 4; i++) {
                hash = (hash << 8) | (hashBytes[i] & 0xff);
            }

            return Math.abs(hash % bitArraySize);

        } catch (NoSuchAlgorithmException e) {
            throw new RuntimeException(e);
        }
    }

}