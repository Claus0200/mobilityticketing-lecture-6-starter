const m = db.getSiblingDB("mobility");

if (!m.getCollectionNames().includes("journey_search_by_trip")) {
  m.createCollection("journey_search_by_trip");
} else {
  m.journey_search_by_trip.deleteMany({
    $or: [
      { _id: /^LAB05:/ },
      { tripId: /^LAB05-/ },
    ],
  });
}

const journeys = m.journey_search.find({ _id: /^LAB05:/ }).toArray();

const trips = [];

for (const journey of journeys) {
  for (const departure of journey.departures) {
    const tripDocument = {
      // one ID for each trip and stop pair.
      _id: [
        journey.cityId,
        journey.routeId,
        journey.fromStopId,
        journey.toStopId,
        departure.tripId,
      ].join(":"),

      cityId: journey.cityId,
      routeId: journey.routeId,
      fromStopId: journey.fromStopId,
      toStopId: journey.toStopId,

      tripId: departure.tripId,
      departureUtc: departure.departureUtc,
      arrivalUtc: departure.arrivalUtc,
      status: departure.status,
      availableSeats: departure.availableSeats,

      price: journey.price,
      currency: journey.currency,
      schemaVersion: journey.schemaVersion,
    };

    trips.push(tripDocument);
  }
}

if (trips.length > 0) {
  printjson(m.journey_search_by_trip.insertMany(trips));
}

print("Documents created: " + trips.length);