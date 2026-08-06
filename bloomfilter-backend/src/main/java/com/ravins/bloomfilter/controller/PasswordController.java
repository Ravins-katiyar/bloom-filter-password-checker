package com.ravins.bloomfilter.controller;

import com.ravins.bloomfilter.service.BloomFilterService;
import com.ravins.bloomfilter.dto.PasswordCheckResponse;
import com.ravins.bloomfilter.dto.HashProbeDto;
import com.ravins.bloomfilter.generator.HashUtil;

import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;

import java.util.HashMap;
import java.util.Map;

/**
 * REST Controller exposing API endpoints for checking passwords.
 * Enforces secure practices by only allowing POST requests to avoid
 * transmitting sensitive passwords in URL query parameters.
 */
@RestController
@CrossOrigin(origins = {"http://localhost:8080", "http://localhost:4200"})
@RequestMapping("/api/passwords")
public class PasswordController {

    private final BloomFilterService bloomFilterService;
    private static final Logger logger = LoggerFactory.getLogger(PasswordController.class);

    // Use constructor injection, which is standard Spring best practice
    @Autowired
    public PasswordController(BloomFilterService bloomFilterService) {
        this.bloomFilterService = bloomFilterService;
    }

    /**
     * Checks if a password is weak using a POST request body.
     * Enforces that the payload is transmitted securely in the HTTP request body
     * rather than query parameters, preventing leakage in server and proxy logs.
     *
     * @param body JSON map containing the 'password' key
     * @return JSON response detailing if the password is weak
     */
    @PostMapping("/check")
    public ResponseEntity<?> checkPassword(@RequestBody Map<String, String> body) {
        String password = body.get("password");
        
        // Handle invalid request payloads
        if (password == null) {
            Map<String, Object> errorResponse = new HashMap<>();
            errorResponse.put("error", "Bad Request");
            errorResponse.put("message", "Missing 'password' field in request body");
            return ResponseEntity.badRequest().body(errorResponse);
        }
        logger.info("is PasswordWeek!!!");

        boolean isWeak = bloomFilterService.isPasswordWeak(password);
        List<HashProbeDto> probes = bloomFilterService.getProbes(password);
        String sha1Hash = HashUtil.sha1(password);

        String message = isWeak 
            ? "Password is weak (found in Bloom Filter)" 
            : "Password is safe (not found in Bloom Filter)";

        PasswordCheckResponse response = new PasswordCheckResponse(isWeak, message, sha1Hash, probes);
        return ResponseEntity.ok(response);
    }
}
