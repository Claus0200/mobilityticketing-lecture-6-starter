
using System.Globalization;

public static class SearchCacheKey
{
    static string Part(string value)
    {
        if (string.IsNullOrWhiteSpace(value))
            throw new ArgumentException("ID cannot be empty.");

        return Uri.EscapeDataString(value);
    }

    static string Instant(DateTimeOffset value) =>
        value.UtcDateTime.ToString(
            "O",
            CultureInfo.InvariantCulture);

    public static string Build(
        string city,
        string origin,
        string destination,
        DateTimeOffset startTime,
        DateTimeOffset endTime)
    {
        if (endTime <= startTime)
            throw new ArgumentException(
                "End time must be after start time.");

        return string.Join(":",
            "search",
            "LAB06",
            "v2",
            Part(city),
            Part(origin),
            Part(destination),
            Instant(startTime),
            Instant(endTime));
    }
}