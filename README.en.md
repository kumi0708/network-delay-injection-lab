# Network Delay Injection Lab

[Open demo](https://kumi0708.github.io/network-delay-injection-lab/) · [日本語](README.md)

Compare a clean link and an impaired link carrying the same position updates. Inject latency, jitter or loss, then read the paths and the arrival log.

![Desktop screenshot showing sequence 3 on the clean link and sequence 2 on the impaired link](art/desktop.webp)

1. With the default preset, click **逆転を見る** (Jump to out-of-order arrival). The clean side holds update #3; the impaired side rolls back to update #2.
2. At that exact moment, toggle **古い信号を捨てる** (discard old updates). The impaired side now holds #3 and logs #2 as discarded.
3. Try fixed 500 ms delay and 30% loss. Use the next-event button or scrubber to inspect the trace.

![Update 2 is sent at 100 ms and arrives at 245 ms. Update 3 is sent at 200 ms and arrives earlier, at 234 ms.](art/arrival.en.svg)

![The same position and sequence number feed an immediate baseline and an impaired link.](art/pipeline.en.svg)

The demo sends 81 synthetic updates at 100 ms intervals. A fixed seed gives repeatable uniform jitter and independent loss draws. Delay is rounded to milliseconds and clamped to zero. Arrivals tie-break by sequence number; the optional filter ignores updates older than the largest number received. Median and nearest-rank P95 use delivered packets, including those discarded after arrival.

**Browser simulation only.** It does not modify SABERA, Wi-Fi, WebSocket or other live traffic. The unordered snapshot model does not emulate TCP/WebSocket ordering or retransmission.

<img src="art/mobile.webp" width="320" alt="Mobile comparison, counters and recent event log">

Serve `docs` with `python3 -m http.server 8000 --directory docs` and open <http://localhost:8000>. Run `node --test`. No dependencies or API keys.

[Model](docs/network.mjs) · [UI](docs/lab.mjs) · [Tests](test/network.test.mjs)
