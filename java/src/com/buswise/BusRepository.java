package com.buswise;

import java.util.List;

public class BusRepository {
    private final List<Bus> buses = List.of(
        new Bus("PB-12-4821", "PB-12-4821", "Ropar", "Chandigarh", "08:15 AM", 75, "1 hr 20 min", "Low", "low", "On schedule"),
        new Bus("PB-12-5734", "PB-12-5734", "Ropar", "Chandigarh", "09:40 AM", 85, "1 hr 15 min", "Medium", "medium", "Approaching Kurali"),
        new Bus("PB-12-6190", "PB-12-6190", "Ropar", "Chandigarh", "11:05 AM", 70, "1 hr 30 min", "High", "high", "Departed Ropar"),
        new Bus("PB-12-8043", "PB-12-8043", "Ropar", "Chandigarh", "12:35 PM", 80, "1 hr 25 min", "Low", "low", "On schedule"),
        new Bus("PB-12-9106", "PB-12-9106", "Ropar", "Chandigarh", "02:10 PM", 90, "1 hr 15 min", "Medium", "medium", "On schedule"),
        new Bus("PB-12-2368", "PB-12-2368", "Ropar", "Chandigarh", "04:45 PM", 75, "1 hr 30 min", "Low", "low", "On schedule"),
        new Bus("PB-12-7402", "PB-12-7402", "Chandigarh", "Ropar", "01:20 PM", 80, "1 hr 25 min", "Low", "low", "On schedule"),
        new Bus("PB-12-8264", "PB-12-8264", "Chandigarh", "Ropar", "04:30 PM", 85, "1 hr 20 min", "Medium", "medium", "On schedule"),
        new Bus("PB-16-3085", "PB-16-3085", "Ropar", "Anandpur Sahib", "10:30 AM", 55, "55 min", "Low", "low", "On schedule"),
        new Bus("PB-16-5073", "PB-16-5073", "Ropar", "Anandpur Sahib", "01:45 PM", 60, "1 hr", "Medium", "medium", "On schedule"),
        new Bus("PB-16-4216", "PB-16-4216", "Anandpur Sahib", "Ropar", "12:10 PM", 60, "1 hr", "Medium", "medium", "Approaching Ropar"),
        new Bus("PB-16-6024", "PB-16-6024", "Anandpur Sahib", "Ropar", "03:30 PM", 55, "55 min", "Low", "low", "On schedule")
    );

    public List<Bus> findAll() {
        return buses;
    }

    public Bus findById(String id) {
        return buses.stream().filter(bus -> bus.id().equals(id)).findFirst().orElse(null);
    }

    public String toJson() {
        StringBuilder json = new StringBuilder("{\"buses\":[");
        for (int i = 0; i < buses.size(); i++) {
            if (i > 0) json.append(',');
            json.append(busJson(buses.get(i)));
        }
        return json.append("]}").toString();
    }

    private String busJson(Bus bus) {
        return "{"
            + "\"id\":\"" + JsonDatabase.escape(bus.id()) + "\","
            + "\"number\":\"" + JsonDatabase.escape(bus.number()) + "\","
            + "\"source\":\"" + JsonDatabase.escape(bus.source()) + "\","
            + "\"destination\":\"" + JsonDatabase.escape(bus.destination()) + "\","
            + "\"departure\":\"" + JsonDatabase.escape(bus.departure()) + "\","
            + "\"fare\":" + bus.fare() + ","
            + "\"duration\":\"" + JsonDatabase.escape(bus.duration()) + "\","
            + "\"crowd\":\"" + JsonDatabase.escape(bus.crowd()) + "\","
            + "\"crowdClass\":\"" + JsonDatabase.escape(bus.crowdClass()) + "\","
            + "\"status\":\"" + JsonDatabase.escape(bus.status()) + "\""
            + "}";
    }
}
