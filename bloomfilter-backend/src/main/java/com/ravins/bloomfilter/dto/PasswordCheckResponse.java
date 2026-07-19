package com.ravins.bloomfilter.dto;

import java.util.List;

/**
 * Data Transfer Object representing the final password validation check.
 */
public record PasswordCheckResponse(
    boolean weak,
    String message,
    String sha1Hash,
    List<HashProbeDto> probes
) {}
