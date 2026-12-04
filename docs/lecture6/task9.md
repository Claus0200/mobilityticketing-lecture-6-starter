## Would you use these expiry times?

Data 	Proposed expiry
Search results 	30 minutes
Route/day seat counts 	8 hours
Route information 	24 hours
Stop information 	24 hours

I would use this

| Data | Example Redis key | Example value | Source database | Expiry |
|---|---|---|---|---|
| Search results | `journey:search:v2:CPH:STOP-NORREPORT:STOP-AIRPORT:...` | JSON array of matching journeys | MongoDB | 1 minute |
| Trip availability | `availability:LAB06:TRIP-ONE` | `10` (remaining seats) | PostgreSQL | 5 seconds |
| Route information | `route:LINE-M2` | `{"routeId":"LINE-M2","name":"Metro M2"}` | MongoDB | 24 hours |
| Stop information | `stop:STOP-NORREPORT` | `{"stopId":"STOP-NORREPORT","name":"Nørreport"}` | MongoDB | 24 hours |

## Choose an expiry you would try for journey search outside the lab. Explain your choice and what could still make a result out of date.

I would choose around 1 minute for journey search outside the lab.

Search results can become outdated when departures are cancelled, schedules change or seats become unavailable. A short expiry reduces the time outdated information can remain in Redis while still allowing repeated searches to benefit from caching. However evven 1 minute expiry can still be outdated, and not guarantee up to date results.

## Will two passengers searching a minute apart share a cache entry? Why?

Yes they can share the same cache entry, if they search for the exactly same city, departure, arrival and stop times.

If the search parameters differ then the cache keys will also be different.