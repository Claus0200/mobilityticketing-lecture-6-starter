const m = db.getSiblingDB("mobility");

printjson(
  m.journey_search.updateMany(
    {
      _id: /^LAB05:/,
      //_id: "LAB05:A",
      "departures.tripId": "LAB05-T-OK",
    },
    {
      $set: {
        "departures.$[trip].status": "Cancelled",
      },
    },
    {
      arrayFilters: [
        {
          "trip.tripId": "LAB05-T-OK",
        },
      ],
    },
  ),
);


/*
printjson(
  m.journey_search.updateMany(
    {
      _id: /^LAB05:/,
      //_id: "LAB05:A",
      "departures.tripId": "LAB05-T-OK",
    },
    {
      $set: {
        "departures.$[trip].departureUtc": ISODate("2026-10-02T07:05:00Z"),
        "departures.$[trip].arrivalUtc": ISODate("2026-10-02T07:25:00Z"),
      },
    },
    {
      arrayFilters: [
        {
          "trip.tripId": "LAB05-T-OK",
        },
      ],
    },
  ),
);
*/



printjson(
  m.journey_search.updateMany(
    {
      cityId: "CPH",
      routeId: "LINE-M2",
    },
    {
      $set: {
        price: Decimal128("40.00"),
      },
    },
  ),
);

