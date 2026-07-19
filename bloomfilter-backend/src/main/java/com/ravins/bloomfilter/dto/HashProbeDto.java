package com.ravins.bloomfilter.dto;

/**
 * Data Transfer Object representing the details of a single hash function projection.
 */
public record HashProbeDto(
    int seed,
    String input,
    String sha256Hex,
    int signedInt,
    int index,
    boolean bitValue
) {}
