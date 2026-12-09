package com.buswise;

public record Bus(
    String id,
    String number,
    String source,
    String destination,
    String departure,
    int fare,
    String duration,
    String crowd,
    String crowdClass,
    String status
) {}
