# BUS-WISE – Smart Bus Journey Assistant

A responsive college-project demo for planning bus journeys. The browser UI uses plain HTML, CSS, and JavaScript. A small Node.js server and local JSON database add persistent GPS updates and delay reports.

## Run the demo

Run the Node.js server:

```bash
node server.js
```

Then open `http://localhost:3000`. The home page starts with six sample buses for Ropar to Chandigarh, with additional departures on the reverse and Anandpur Sahib routes.

## Run the Java backend

The Java implementation uses only the Java JDK. From the project folder on Windows, run:

```bat
run-java.bat
```

Then open `http://localhost:8080`.

The Java source files are in `java/src/com/buswise/`. GPS and delay-report data is stored in `data/java_database.json`.

To use **Use my location**, open the project through the Node server. Browsers require a secure context and your permission to share location. `localhost` is treated as secure.

## Demonstration walkthrough

1. Search a route and compare sample departure times, estimated fares, journey times, and crowd levels. The demo includes 12 sample departures across three routes.
2. Save a bus with its heart button, then open **Favourites** to see or remove it. Saved buses use this browser's local storage.
3. Use **I Missed My Bus** to see the next sample departure for the selected travel date.
4. Open **Track bus**, choose a sample bus, and view its illustrative route status.
5. Submit a **Report a delay** demo form to see the local confirmation.
6. Try the route swap control and mobile navigation to explore the responsive layout.

## Demo-data notice

The location button uses the browser Geolocation API to select the nearest supported sample stop (Ropar, Chandigarh, or Anandpur Sahib) when it is within 50 km. The Java backend can save selected GPS coordinates and accuracy in the local JSON database. The location feature requires browser permission and a secure context.

Routes, schedules, fares, crowd levels, map, and bus statuses are illustrative sample data. The Java demo has no transport-operator connection. Sample departures repeat daily in the demo.
