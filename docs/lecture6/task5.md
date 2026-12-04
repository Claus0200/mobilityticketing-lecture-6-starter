## Test results

--- Request 1 ---
miss - source: MongoDB
Trip IDs: LAB05-T-OK
Data source: MongoDB
MongoDB calls: 1
Elapsed time: 49 ms

--- Request 2 ---
hit - source: Redis
Trip IDs: LAB05-T-OK
Data source: Redis
MongoDB calls: 0
Elapsed time: 6 ms



--- Request 1 ---
hit - source: Redis
Trip IDs: 
Data source: Redis
MongoDB calls: 0
Elapsed time: 24 ms

--- Request 2 ---
hit - source: Redis
Trip IDs: 
Data source: Redis
MongoDB calls: 0
Elapsed time: 0 ms


# Explanation

1. Before the cache was deleted, the passenger could still see `LAB05-T-OK` even though the departure had been cancelled in MongoDB. This happened because Redis still contained the old cached search result.

2. If MongoDB had not yet received the cancellation when the cache key was deleted, the next search would have fetched the old, unchanged data from MongoDB. It could then have cached `LAB05-T-OK` in Redis again.

3. An in-progress search can also cause a race condition. Fx, a search might read the old departure from MongoDB before the cancellation is saved. Then the cancellation is saved and the cache key is deleted. The original search might finish afterwards and write its previously retrieved result into Redis.