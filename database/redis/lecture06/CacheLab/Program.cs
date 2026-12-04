using System.Diagnostics;
using StackExchange.Redis;

//var source = new MongoJourneySearch();
var source = new MongoJourneySearch
{
    DelayMilliseconds = 200
};

// Redis connection
var options = ConfigurationOptions.Parse("127.0.0.1:6379");

options.AbortOnConnectFail = false;
options.ConnectTimeout = 500;
options.AsyncTimeout = 500;
options.ConnectRetry = 1;

using var redis = await ConnectionMultiplexer.ConnectAsync(options);

var cache = redis.GetDatabase();

// Morning search: 06:00-07:00 UTC
var morning = new SearchRequest(
    "CPH",
    "STOP-NORREPORT",
    "STOP-AIRPORT",
    DateTimeOffset.Parse("2026-10-02T06:00:00Z"),
    DateTimeOffset.Parse("2026-10-02T07:00:00Z")
);

// Evening search: 18:00-19:00 UTC
var evening = new SearchRequest(
    "CPH",
    "STOP-NORREPORT",
    "STOP-AIRPORT",
    DateTimeOffset.Parse("2026-10-02T18:00:00Z"),
    DateTimeOffset.Parse("2026-10-02T19:00:00Z")
);

var search = new CachedJourneySearch(
    source,
    cache,
    TimeSpan.FromSeconds(300)
);

// Select test
string test = args.Length > 0
    ? args[0].ToLowerInvariant()
    : "morning";

SearchRequest request = test switch
{
    "morning" => morning,
    "evening" => evening,
    _ => throw new ArgumentException(
        "Use: morning or evening")
};

string key = CachedJourneySearch.BuildCacheKey(request);

Console.WriteLine($"Test: {test}");
Console.WriteLine($"Cache key: {key}");
Console.WriteLine();

for (int i = 1; i <= 2; i++)
{
    Console.WriteLine($"--- Request {i} ---");

    int callsBefore = source.Calls;

    var stopwatch = Stopwatch.StartNew();

    try
    {
        var result = await search.Fetch(request);

        stopwatch.Stop();

        int mongoCalls = source.Calls - callsBefore;

        Console.WriteLine(
            $"Trip IDs: {string.Join(", ", result.Select(x => x.TripId))}");

        Console.WriteLine(
            $"Data source: {(mongoCalls > 0 ? "MongoDB" : "Redis")}");

        Console.WriteLine($"MongoDB calls: {mongoCalls}");

        Console.WriteLine(
            $"Elapsed time: {stopwatch.ElapsedMilliseconds} ms");
    }
    catch (Exception ex)
    {
        stopwatch.Stop();

        Console.WriteLine($"Search error: {ex.Message}");

        Console.WriteLine(
            $"MongoDB calls: {source.Calls - callsBefore}");

        Console.WriteLine(
            $"Elapsed time: {stopwatch.ElapsedMilliseconds} ms");
    }

    Console.WriteLine();
}

/*Console.WriteLine("--- Concurrent test: 10 requests ---");

int callsBefore = source.Calls;

var stopwatch = Stopwatch.StartNew();

try
{
    var results = await Task.WhenAll(
        Enumerable.Range(0, 10)
            .Select(_ => search.Fetch(request)));

    stopwatch.Stop();

    int mongoCalls = source.Calls - callsBefore;

    Console.WriteLine($"Total requests: {results.Length}");
    Console.WriteLine($"MongoDB calls: {mongoCalls}");
    Console.WriteLine($"Elapsed time: {stopwatch.ElapsedMilliseconds} ms");

    Console.WriteLine(
        $"Trip IDs: {string.Join(", ", results[0].Select(x => x.TripId))}");
}
catch (Exception ex)
{
    stopwatch.Stop();
    Console.WriteLine($"Search error: {ex.Message}");
}*/
