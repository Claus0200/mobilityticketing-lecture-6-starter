const m = db.getSiblingDB("mobility");

function search(cityId, fromStopId, toStopId, start, end) {

  if (!cityId || !fromStopId || !toStopId) {
    throw new Error("City ID, origin and destination are required.");
  }

  if (end <= start) {
    throw new Error("End time must be after start time.");
  }

  return m.journey_search
    .aggregate([
      {
        $match: {
          cityId,
          fromStopId,
          toStopId
        }
      },

      {
        $unwind: "$departures"
      },

      {
        $match: {
          "departures.status": "Scheduled",
          "departures.departureUtc": {
            $gte: start,
            $lt: end
          }
        }
      },

      {
        $project: {
          _id: 0,
          cityId: 1,
          routeId: 1,
          fromStopId: 1,
          toStopId: 1,
          tripId: "$departures.tripId",
          departureUtc: "$departures.departureUtc",
          arrivalUtc: "$departures.arrivalUtc",
          availableSeats: "$departures.availableSeats",
          price: 1,
          currency: 1
        }
      },

      {
        $sort: {
          departureUtc: 1
        }
      }

      // TODO: work with the departures array here.
    ])
    .toArray();
}

const start = ISODate("2026-10-02T06:00:00Z");
const end = ISODate("2026-10-02T07:00:00Z");

printjson(search("CPH", "STOP-NORREPORT", "STOP-AIRPORT", start, end));




// Test cases
const dayStart = ISODate("2026-10-02T06:00:00Z");
const dayEnd = ISODate("2026-10-02T07:00:00Z");

const tests = [
    {
        name: "Nørreport to Airport, 06:00-07:00",
        expected: ["LAB05-T-OK"],
        results: search(
            "CPH", "STOP-NORREPORT", "STOP-AIRPORT",
            dayStart, dayEnd
        )
    },
    {
        name: "End at 06:20 (exclusive)",
        expected: [],
        results: search(
            "CPH", "STOP-NORREPORT", "STOP-AIRPORT",
            dayStart, ISODate("2026-10-02T06:20:00Z")
        )
    },
    {
        name: "Start at 06:20 (inclusive)",
        expected: ["LAB05-T-OK"],
        results: search(
            "CPH", "STOP-NORREPORT", "STOP-AIRPORT",
            ISODate("2026-10-02T06:20:00Z"), dayEnd
        )
    },
    {
        name: "Airport to Nørreport",
        expected: ["LAB05-T-E"],
        results: search(
            "CPH", "STOP-AIRPORT", "STOP-NORREPORT",
            dayStart, dayEnd
        )
    },
    {
        name: "Same search on 3 October",
        expected: ["LAB05-T-F"],
        results: search(
            "CPH", "STOP-NORREPORT", "STOP-AIRPORT",
            ISODate("2026-10-03T06:00:00Z"),
            ISODate("2026-10-03T07:00:00Z")
        )
    },
    {
        name: "Destination does not exist",
        expected: [],
        results: search(
            "CPH", "STOP-NORREPORT", "STOP-NO-MATCH",
            dayStart, dayEnd
        )
    }
];

for (const test of tests) {
    const actual = test.results.map(result => result.tripId);

    const passed =
        JSON.stringify(actual) === JSON.stringify(test.expected);

    print(
        (passed ? "PASS: " : "FAIL: ") +
        test.name +
        " | Actual: " + JSON.stringify(actual)
    );
}