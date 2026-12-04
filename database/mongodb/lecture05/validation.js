const m = db.getSiblingDB("mobility");
const invalid = m.journey_search.findOne({ _id: "LAB05:A" });

if (!invalid) {
    throw new Error("document LAB05:A was not found.");
}

invalid._id = "LAB05:INVALID";

// Test 1: Invalid departureUtc (string instead of Date).
const invalidDate = structuredClone(invalid);

invalidDate._id = "LAB05:INVALID-DATE";

// Change one field so the document becomes invalid.
invalidDate.departures[0].departureUtc =
    "2026-10-02T06:20:00Z";

print("Testing invalid departureUtc...");

// Test result
try {
    // Then try m.journey_search.insertOne(invalid).
    m.journey_search.insertOne(invalidDate);
    print("FAILED: Invalid date was accepted.");
} catch (error) {
    print("Insert rejected. Error code: " + error.code);

    if (error.code !== 121) {
        throw error;
    }
}


// Test 2: Invalid availableSeats (negative number).
const invalidSeats = structuredClone(invalid);

invalidSeats._id = "LAB05:INVALID-SEATS";

// Change one field so the document becomes invalid.
invalidSeats.departures[0].availableSeats = NumberInt(-1);

print("\nTesting negative availableSeats...");


// Test result
try {
    m.journey_search.insertOne(invalidSeats);
    print("FAILED: Negative availableSeats was accepted.");
} catch (error) {
    print("Insert rejected. Error code: " + error.code);

    if (error.code !== 121) {
        throw error;
    }
}

print("\nBoth schema validation tests passed.");