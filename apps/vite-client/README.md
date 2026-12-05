# RTQS Client

The React web client for RTQS

## Query cache

The localStorage key is `<package name>:query-cache:<version>`. Both values come from the client’s `package.json`. Bumping the version automatically starts a fresh cache and removes older entries on startup.

The client restores snapshots up to 24 hours old and keeps inactive queries in memory for the same duration.
