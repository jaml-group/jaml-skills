# Why does the first HTTPS visit take an extra round trip? {#tls-first-visit}

The browser and server must agree on keys before any request is sent: **one extra round trip** with TLS 1.3.

- The browser sends its key share in the first message, so one round trip is enough.[](source:rfc8446)
- The server replies with its key share, then its certificate, already encrypted.
- A returning browser can resume and send data immediately.

@answer scope="TLS 1.3 · first visit · no proxy"
@meta locale=en style=clean
@source rfc8446 title="RFC 8446: TLS 1.3" url=https://www.rfc-editor.org/rfc/rfc8446

## What is exchanged before the first request? {#handshake}

@sequence id=handshake-flow title="TLS 1.3 full handshake"
| actor browser | Browser | frontend |
| actor server | Server | backend |
| browser | server | ClientHello + key share |
| server | browser | ServerHello + key share | return |
| server | browser | Certificate + Finished | return |
| browser | server | Finished + GET / | emphasis |
| server | browser | 200 OK | return |

@steps id=handshake-steps
| hello | ClientHello | Offers cipher suites and a key share. | handshake-flow | browser |
| reply | ServerHello | Picks a suite and sends its encrypted certificate. | handshake-flow | server |
| done | Finished | Both sides confirm keys; HTTP request rides along. | handshake-flow | browser |

## How does TLS 1.3 compare with TLS 1.2? {#versions span=6}

| Criterion | TLS 1.2 | TLS 1.3 |
| --- | --- | --- |
| Round trips before data | Two {caution:Slower} | One {good:Faster} |
| Resumed connection | One | Zero {good:0-RTT} |
| Cipher negotiation | Legacy RSA allowed {bad:Weak} | Ephemeral PFS only {good:Forward-secure} |

## Latency impact (illustrative) {#latency span=6}

```mermaid title="Handshake latency before HTTP data (ms)"
xychart-beta
  x-axis ["TLS 1.2", "TLS 1.3", "TLS 1.3 Resume"]
  y-axis "ms" 0 --> 200
  bar "First Byte" [160, 85, 25]
```

@metric id=rtt-budget label="Handshake RTT" value=1 limit=2 unit="RTT" note="Measured on 40ms link"

## Verification checklist {#verify-checks}

- [ ] Confirm TLS 1.3 is negotiated in DevTools Security panel.
- [ ] Verify session tickets rotate on schedule.
