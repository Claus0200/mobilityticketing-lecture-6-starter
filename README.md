# MobilityTicketing: Lecture 6 starter

## Work and evidence

### Lecture 5 - https://github.com/Claus0200/mobilityticketing-lecture-5-starter

Journey-search document model and queries [link](https://github.com/Claus0200/mobilityticketing-lecture-5-starter/tree/main/database/mongodb/lecture05)

Evidence [link](https://github.com/Claus0200/mobilityticketing-lecture-5-starter/tree/main/docs)

### Lecture 6 - https://github.com/Claus0200/mobilityticketing-lecture-6-starter

Redis cache implementation [link](https://github.com/Claus0200/mobilityticketing-lecture-6-starter/tree/main/database/redis/lecture06/CacheLab)

Evidence [link](https://github.com/Claus0200/mobilityticketing-lecture-6-starter/tree/main/docs/lecture6)

### Lecture 7 - https://github.com/Claus0200/mobilityticketing-lecture-7-starter

Implementation [link](https://github.com/Claus0200/mobilityticketing-lecture-7-starter/tree/main/src/MobilityTicketing.Lecture07)
Design [link](https://github.com/Claus0200/mobilityticketing-lecture-7-starter/blob/main/docs/design.md)

Evidence [link](https://github.com/Claus0200/mobilityticketing-lecture-7-starter/blob/main/docs/evidence/lecture07/results.md)

### Lecture 8 - https://github.com/Claus0200/mobilityticketing-lecture-8-starter

Candidate.sql [link](https://github.com/Claus0200/mobilityticketing-lecture-8-starter/blob/main/queries/candidate.sql)
Indexes.sql [link](https://github.com/Claus0200/mobilityticketing-lecture-8-starter/blob/main/queries/indexes.sql)

Evidence [link](https://github.com/Claus0200/mobilityticketing-lecture-8-starter/blob/main/docs/evidence.md)

### Lecture 9 - https://github.com/Claus0200/mobilityticketing-lecture-9-starter

Different variants [link](https://github.com/Claus0200/mobilityticketing-lecture-9-starter/tree/main/sql/variants)
Book.sql [link](https://github.com/Claus0200/mobilityticketing-lecture-9-starter/blob/main/sql/book.sql)

Evidence [link](https://github.com/Claus0200/mobilityticketing-lecture-9-starter/tree/main/docs)


## Two decisions worth discussing

### Decision 1 Indexing and query performance - Lecture 8

I chose to use indexes to improve query performance for frequently executed queries, such as searching for departures and retrieving ticket validation history. However, indexes also introduce additional storage requirements and make INSERT, UPDATE and DELETE operations more expensive. Therefore, indexes should be selected based on actual query patterns and execution plans rather than added everywhere. Evidence [link](https://github.com/Claus0200/mobilityticketing-lecture-8-starter/blob/main/docs/evidence.md)

### Decision 2 Cache invalidation and data consistency - Lecture 6

I chose to invalidate the cached departure search results when a trip is cancelled in MongoDB. This ensures that users do not continue seeing cancelled departures from outdated cached data. I tested this by cancelling the LAB05-T-OK departure and comparing the cached and uncached search results. I found that deleting the relevant cache key forced the next search to retrieve the updated data from MongoDB.

The trade-off is that cache invalidation introduces additional complexity. If the cache is not invalidated correctly, users may receive stale information. Evidence [link](https://github.com/Claus0200/mobilityticketing-lecture-6-starter/blob/main/database/redis/lecture06/CacheLab/CachedJourneySearch.cs)

### One limitation or open question - Lecture 6

One limitation of using Redis caching is that cached data can become outdated when the underlying MongoDB data changes. Although cache invalidation and TTL reduce this problem, there can still be a short period where users receive stale information. An open question is how to guarantee that important changes, such as trip cancellations, are reflected immediately across all cached results without significantly reducing the performance benefits of caching.


# Setup for lecture 6

Add Redis caching around your journey search. Continue in your existing repository, or use this starter with the lecture 5 fixture.

You need Docker Desktop with Compose and .NET 8 or later for the optional C# helper. Start MongoDB and Redis from this directory:

```sh
docker compose up -d mongo redis
docker compose exec -T redis redis-cli PING
docker compose exec -T mongo mongosh --quiet --file /scripts/lecture05/reset.js
```

Run the uncached C# helper:

```sh
dotnet run --project database/redis/lecture06/CacheLab
```

Expect only `LAB05-T-OK` and one MongoDB call. MongoDB is available at `localhost:27017`; Redis at `localhost:6379`. PostgreSQL setup is retained from the lecture 5 starter.

The helper supplies the original `journey_search` query. Adapt it if you use the alternative collection. Implement your key function, cache-aside wrapper and failure handling in `database/redis/lecture06/`. Save the Lua script from the lab there. Record your observations in `docs/evidence/lecture06/README.md` and link them from your existing `docs/dossier.md`.

Follow the Implementation lab in Moodle for the exercises and expected results. Redis persistence is disabled because it is a disposable cache for this lab.

Stop the services:

```sh
docker compose down
```
