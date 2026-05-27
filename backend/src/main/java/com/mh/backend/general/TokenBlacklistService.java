package com.mh.backend.general;

import org.springframework.stereotype.Service;

import java.util.*;

@Service
public class TokenBlacklistService {

    // Use Redis or a DB in production instead of in-memory
    private final Set<String> blacklistedTokens = Collections.synchronizedSet(new HashSet<>());

    public void blacklistToken(String token, Date expiration) {
        blacklistedTokens.add(token);
        // Schedule removal after expiration to avoid memory leaks
        long delay = expiration.getTime() - System.currentTimeMillis();
        new Timer().schedule(new TimerTask() {
            @Override
            public void run() {
                blacklistedTokens.remove(token);
            }
        }, delay);
    }

    public boolean isBlacklisted(String token) {
        return blacklistedTokens.contains(token);
    }
}
