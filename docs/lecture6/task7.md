## Test results

### first 10 calls

--- Concurrent test: 10 requests ---
miss - source: MongoDB
miss - source: MongoDB
miss - source: MongoDB
miss - source: MongoDB
miss - source: MongoDB
miss - source: MongoDB
miss - source: MongoDB
miss - source: MongoDB
miss - source: MongoDB
miss - source: MongoDB
Total requests: 10
MongoDB calls: 10
Elapsed time: 278 ms
Trip IDs: LAB05-T-OK

### 10 calls after first run

--- Concurrent test: 10 requests ---
hit - source: Redis
hit - source: Redis
hit - source: Redis
hit - source: Redis
hit - source: Redis
hit - source: Redis
hit - source: Redis
hit - source: Redis
hit - source: Redis
hit - source: Redis
Total requests: 10
MongoDB calls: 0
Elapsed time: 31 ms
Trip IDs: LAB05-T-OK



## Why can the first batch query MongoDB more than once? Explain what the requests might be doing at the same time.

All ten requests check Redis at approximately the same time. They all find a cache miss and start querying MongoDB. Because the first request hasn't finished writing the result to Redis, the other requests also query MongoDB.