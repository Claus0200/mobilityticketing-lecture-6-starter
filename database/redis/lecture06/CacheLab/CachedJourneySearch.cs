
using System.Globalization;
using System.Text.Json;
using System.Text.Json.Serialization;
using StackExchange.Redis;

public sealed class CachedJourneySearch
{
    private const int SchemaVersion = 2;

    private readonly MongoJourneySearch source;
    private readonly IDatabase cache;
    private readonly TimeSpan expiry;

    private static readonly JsonSerializerOptions JsonOptions =
        new(JsonSerializerDefaults.Web);

    public CachedJourneySearch(
        MongoJourneySearch source,
        IDatabase cache,
        TimeSpan? expiry = null)
    {
        this.source = source;
        this.cache = cache;
        this.expiry = expiry ?? TimeSpan.FromSeconds(20);
    }

    public async Task<List<Journey>> Fetch(SearchRequest request)
    {
        ValidateRequest(request);

        string key = BuildCacheKey(request);

        string? cachedJson = null;

        // Read from Redis
        try
        {
            RedisValue value = await cache.StringGetAsync(key);

            if (value.HasValue)
                cachedJson = value.ToString();
        }
        catch (RedisException)
        {
            Console.WriteLine("cache unavailable");
        }
        catch (TimeoutException)
        {
            Console.WriteLine("cache unavailable");
        }

        // Check cached value
        if (cachedJson != null)
        {
            var cachedResult = TryDeserialize(cachedJson);

            if (cachedResult != null)
            {
                Console.WriteLine("hit - source: Redis");
                return cachedResult;
            }

            Console.WriteLine("invalid - source: MongoDB fallback");
        }
        else
        {
            Console.WriteLine("miss - source: MongoDB");
        }

        // Fetch from MongoDB
        var result = await source.Fetch(request);

        // Create cache envelope
        var envelope = new CacheEnvelope
        {
            SchemaVersion = SchemaVersion,
            CachedAtUtc = DateTimeOffset.UtcNow,
            Items = result
        };

        // Write to Redis
        try
        {
            string json = JsonSerializer.Serialize(envelope, JsonOptions);

            await cache.StringSetAsync(
                key,
                json,
                expiry);
        }
        catch (RedisException)
        {
            Console.WriteLine("cache unavailable");
        }
        catch (TimeoutException)
        {
            Console.WriteLine("cache unavailable");
        }

        return result;
    }

    private static void ValidateRequest(SearchRequest request)
    {
        if (request == null)
            throw new ArgumentNullException(nameof(request));

        if (string.IsNullOrWhiteSpace(request.CityId))
            throw new ArgumentException("CityId is required.");

        if (string.IsNullOrWhiteSpace(request.FromStopId))
            throw new ArgumentException("FromStopId is required.");

        if (string.IsNullOrWhiteSpace(request.ToStopId))
            throw new ArgumentException("ToStopId is required.");

        if (request.FromStopId == request.ToStopId)
            throw new ArgumentException("From and To stops must differ.");

        if (request.End <= request.Start)
            throw new ArgumentException("End must be after Start.");
    }

    public static string BuildCacheKey(SearchRequest request)
    {
        return string.Join(":",
            "journey",
            "search",
            "v2",
            Uri.EscapeDataString(request.CityId),
            Uri.EscapeDataString(request.FromStopId),
            Uri.EscapeDataString(request.ToStopId),
            request.Start.UtcDateTime.ToString("O", CultureInfo.InvariantCulture),
            request.End.UtcDateTime.ToString("O", CultureInfo.InvariantCulture));
    }

    private static List<Journey>? TryDeserialize(string json)
    {
        try
        {
            using JsonDocument document = JsonDocument.Parse(json);

            JsonElement root = document.RootElement;

            if (root.ValueKind != JsonValueKind.Object)
                return null;

            if (!root.TryGetProperty("schemaVersion", out var version) ||
                version.ValueKind != JsonValueKind.Number ||
                version.GetInt32() != SchemaVersion)
                return null;

            if (!root.TryGetProperty("cachedAtUtc", out var timestamp) ||
                timestamp.ValueKind != JsonValueKind.String ||
                !DateTimeOffset.TryParse(
                    timestamp.GetString(),
                    CultureInfo.InvariantCulture,
                    DateTimeStyles.RoundtripKind,
                    out var cachedAt) ||
                cachedAt.Offset != TimeSpan.Zero)
                return null;

            if (!root.TryGetProperty("items", out var items) ||
                items.ValueKind != JsonValueKind.Array)
                return null;

            var envelope =
                JsonSerializer.Deserialize<CacheEnvelope>(json, JsonOptions);

            if (envelope?.Items == null)
                return null;

            foreach (var journey in envelope.Items)
            {
                if (journey == null ||
                    string.IsNullOrWhiteSpace(journey.CityId) ||
                    string.IsNullOrWhiteSpace(journey.RouteId) ||
                    string.IsNullOrWhiteSpace(journey.FromStopId) ||
                    string.IsNullOrWhiteSpace(journey.ToStopId) ||
                    string.IsNullOrWhiteSpace(journey.TripId) ||
                    string.IsNullOrWhiteSpace(journey.Currency) ||
                    journey.ArrivalUtc < journey.DepartureUtc ||
                    journey.AvailableSeats < 0 ||
                    journey.Price < 0)
                {
                    return null;
                }
            }

            return envelope.Items;
        }
        catch (JsonException)
        {
            return null;
        }
        catch (InvalidOperationException)
        {
            return null;
        }
        catch (FormatException)
        {
            return null;
        }
        catch (OverflowException)
        {
            return null;
        }
    }

    private sealed class CacheEnvelope
    {
        [JsonRequired]
        public int SchemaVersion { get; init; }

        [JsonRequired]
        public DateTimeOffset CachedAtUtc { get; init; }

        [JsonRequired]
        public List<Journey> Items { get; init; } = [];
    }
}
