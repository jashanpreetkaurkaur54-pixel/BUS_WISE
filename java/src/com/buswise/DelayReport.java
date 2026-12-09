package com.buswise;

public record DelayReport(
    String id,
    String busId,
    String reason,
    String details,
    String timestamp
) {}
