
const m = db.getSiblingDB("mobility");

function searchAlternative(cityId, fromStopId, toStopId, start, end) {
  if (
    typeof cityId !== "string" ||
    typeof fromStopId !== "string" ||
    typeof toStopId !== "string" ||
    !cityId.trim() ||
    !fromStopId.trim() ||
    !toStopId.trim()
  ) {
    throw new Error("City and stop IDs must be non-empty strings");
  }

  if (
    !(start instanceof Date) ||
    !(end instanceof Date) ||
    isNaN(start.getTime()) ||
    isNaN(end.getTime()) ||
    end <= start
  ) {
    throw new Error("Invalid search time range");
  }

  return m.journey_search_by_trip.aggregate([
    {
      $match: {
        cityId: cityId,
        fromStopId: fromStopId,
        toStopId: toStopId,
        status: "Scheduled",
        departureUtc: {
          $gte: start,
          $lt: end,
        },
      },
    },
    {
      $project: {
        _id: 0,
        cityId: 1,
        routeId: 1,
        fromStopId: 1,
        toStopId: 1,
        tripId: 1,
        departureUtc: 1,
        arrivalUtc: 1,
        availableSeats: 1,
        price: 1,
        currency: 1,
      },
    },
    {
      $sort: {
        departureUtc: 1,
      },
    },
  ]).toArray();
}

printjson(
  searchAlternative(
    "CPH",
    "STOP-NORREPORT",
    "STOP-AIRPORT",
    ISODate("2026-10-02T06:00:00Z"),
    ISODate("2026-10-02T07:00:00Z")
  )
);


// Test cases
const dayStart = ISODate("2026-10-02T06:00:00Z");
const dayEnd = ISODate("2026-10-02T07:00:00Z");

const tests = [
    {
        name: "Nørreport to Airport, 06:00-07:00",
        expected: ["LAB05-T-OK"],
        results: searchAlternative(
            "CPH", "STOP-NORREPORT", "STOP-AIRPORT",
            dayStart, dayEnd
        )
    },
    {
        name: "End at 06:20 (exclusive)",
        expected: [],
        results: searchAlternative(
            "CPH", "STOP-NORREPORT", "STOP-AIRPORT",
            dayStart, ISODate("2026-10-02T06:20:00Z")
        )
    },
    {
        name: "Start at 06:20 (inclusive)",
        expected: ["LAB05-T-OK"],
        results: searchAlternative(
            "CPH", "STOP-NORREPORT", "STOP-AIRPORT",
            ISODate("2026-10-02T06:20:00Z"), dayEnd
        )
    },
    {
        name: "Airport to Nørreport",
        expected: ["LAB05-T-E"],
        results: searchAlternative(
            "CPH", "STOP-AIRPORT", "STOP-NORREPORT",
            dayStart, dayEnd
        )
    },
    {
        name: "Same search on 3 October",
        expected: ["LAB05-T-F"],
        results: searchAlternative(
            "CPH", "STOP-NORREPORT", "STOP-AIRPORT",
            ISODate("2026-10-03T06:00:00Z"),
            ISODate("2026-10-03T07:00:00Z")
        )
    },
    {
        name: "Destination does not exist",
        expected: [],
        results: searchAlternative(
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