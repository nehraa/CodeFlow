# R01: Configurable Multi-Hop Routing

## Summary

Lib-Mix supports configurable circuit length (1-10 hops) so applications can balance privacy against latency.

## User Story

As a libp2p developer, I want to configure the number of relay hops, so that I can balance privacy requirements against latency constraints for my specific application.

## Acceptance Criteria

1. THE Lib_Mix_Protocol SHALL accept a configuration parameter specifying the number of hops per circuit
2. THE Lib_Mix_Protocol SHALL support a minimum of 1 hop and a maximum of 10 hops per circuit
3. THE Lib_Mix_Protocol SHALL default to 2 hops when no configuration is provided
4. WHEN the hop count is configured, THE Lib_Mix_Protocol SHALL construct circuits with exactly that number of Relay_Nodes
5. THE Lib_Mix_Protocol SHALL apply one Noise_Protocol encryption layer per configured hop

## Configuration

```go
type MixnetConfig struct {
    HopCount uint8  // 1-10, default 2
}
```

## Trade-offs

```mermaid
graph LR
    A[1 hop] -->|low latency| L1[~50ms RTT]
    B[2 hops default] -->|balanced| L2[~100ms RTT]
    C[5 hops] -->|high privacy| L3[~250ms RTT]
    D[10 hops max] -->|maximum privacy| L4[~500ms RTT]
```

## Implementation Reference

- `mixnet/core/config.go` — `HopCount` field
- `mixnet/circuit/manager.go` — `BuildCircuits` loops hop count
- `mixnet/core/onion.go` — onion layer generation per hop

## Status

✅ Implemented in Go (mixnet/core/).
