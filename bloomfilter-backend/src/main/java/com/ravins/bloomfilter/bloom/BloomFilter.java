package com.ravins.bloomfilter.bloom;

import java.util.BitSet;

public class BloomFilter {

    private final BitSet bitSet;

    private final int size;

    private final int hashFunctions;

    public BloomFilter(int size, int hashFunctions) {
        this.size = size;
        this.hashFunctions = hashFunctions;
        this.bitSet = new BitSet(size);
    }

    public void add(String value) {

        for (int i = 0; i < hashFunctions; i++) {

            int index = HashGenerator.hash(value, i, size);

            bitSet.set(index);

        }

    }

    public boolean mightContain(String value) {

        for (int i = 0; i < hashFunctions; i++) {

            int index = HashGenerator.hash(value, i, size);

            if (!bitSet.get(index)) {
                return false;
            }

        }

        return true;

    }

    public boolean getBit(int index) {
        return bitSet.get(index);
    }

    public int getSize() {
        return size;
    }

    public int getHashFunctions() {
        return hashFunctions;
    }

}