## Test A: Repeat a search
dotnet run --project database/redis/lecture06/CacheLab -- morning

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

## Test B: Cache an empty result

--- Request 1 ---
miss - source: MongoDB
Trip IDs: 
Data source: MongoDB
MongoDB calls: 1
Elapsed time: 46 ms

--- Request 2 ---
hit - source: Redis
Trip IDs: 
Data source: Redis
MongoDB calls: 0
Elapsed time: 5 ms

## Test C: Expire a result

--- Request 1 ---
miss - source: MongoDB
Trip IDs: LAB05-T-OK
Data source: MongoDB
MongoDB calls: 1
Elapsed time: 54 ms

--- Request 2 ---
hit - source: Redis
Trip IDs: LAB05-T-OK
Data source: Redis
MongoDB calls: 0
Elapsed time: 7 ms

## Test D1: Store an invalid value

docker compose exec -T redis redis-cli SET "YOUR-ACTUAL-KEY" "not-json" EX 20

--- Request 1 ---
invalid - source: MongoDB fallback
Trip IDs: LAB05-T-OK
Data source: MongoDB
MongoDB calls: 1
Elapsed time: 54 ms

--- Request 2 ---
hit - source: Redis
Trip IDs: LAB05-T-OK
Data source: Redis
MongoDB calls: 0
Elapsed time: 5 ms

## Test D2: Store an invalid value with wrong schema version

docker compose exec -T redis redis-cli SET "YOUR-ACTUAL-KEY" "{\"schemaVersion\":1,\"cachedAtUtc\":\"2026-10-02T06:00:00Z\",\"items\":[]}" EX 20

--- Request 1 ---
invalid - source: MongoDB fallback
Trip IDs: LAB05-T-OK
Data source: MongoDB
MongoDB calls: 1
Elapsed time: 52 ms

--- Request 2 ---
hit - source: Redis
Trip IDs: LAB05-T-OK
Data source: Redis
MongoDB calls: 0
Elapsed time: 4 ms

## Test D3: Store an invalid value with missing items

docker compose exec -T redis redis-cli SET "YOUR-ACTUAL-KEY" "{\"schemaVersion\":2,\"cachedAtUtc\":\"2026-10-02T06:00:00Z\"}" EX 20

--- Request 1 ---
invalid - source: MongoDB fallback
Trip IDs: LAB05-T-OK
Data source: MongoDB
MongoDB calls: 1
Elapsed time: 53 ms

--- Request 2 ---
hit - source: Redis
Trip IDs: LAB05-T-OK
Data source: Redis
MongoDB calls: 0
Elapsed time: 3 ms