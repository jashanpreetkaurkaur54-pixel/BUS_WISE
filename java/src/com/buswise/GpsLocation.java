package com.buswise;

public record GpsLocation(
    String busId,
    double latitude,
    double longitude,
    Double accuracy,
    String timestamp
) {}
