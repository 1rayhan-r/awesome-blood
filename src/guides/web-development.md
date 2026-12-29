---
title: "Web Development with Blood | HTTP servers and APIs"
heading: "Web development in Blood"
description: "Build a JSON endpoint, test it without opening a port and choose between Blood’s HTTP package, blood-web and Artery."
resources: ["pkg/http","blood-web","Artery","bopenapi","Vessel"]
---

## Pick a starting point

| What you want to ship | Start with | What you write |
| --- | --- | --- |
| An HTTP API | `pkg/http` | A service with typed routes and a layer to implement it |
| HTML pages with interactive components | blood-web | Pages and components in Blood, with WebAssembly for interactive islands |
| A Cloudflare Worker | Artery | Routes and templates with services for KV, D1 or R2 |
| A React app with a native HTTP server | Vessel | React and TypeScript, with Blood handling HTTP on supported targets |

The next example uses the first option. Keep it local. Blood’s maintainers [warn against production use of its pre-alpha TLS and cryptography](https://github.com/anomalyco/blood/blob/dev/.github/SECURITY.md).

## Create the API package

With Blood 0.0.26, run `blood new api` and enter the `api` folder. Run `blood pkg add http` to see which capabilities the package requests. The compiler pauses before changing the manifest when it needs your approval.

Review the requested access. For this example the complete `package.blood` looks like this.

```blood
Package {
    name: "api"
    version: "0.1.0"
    entry: "api.main"
    deps: [
        Dep { name: "http", source: .Blood, caps: [.Clock, .Fs, .Net, .Process, .Random, .Scheduler] }
    ]
    grants: [
        Grant { via: ["http", "schedule"], caps: [.Clock] },
        Grant { via: ["http", "tls"], caps: [.Fs] },
        Grant { via: ["http", "tls.io"], caps: [.Fs, .Net] }
    ]
}
```

Run `blood pkg lock` and `blood pkg fetch`. If a different version asks for different grants, follow the [package guide](../written-in-blood/libraries/#how-do-i-add-a-first-party-package) for that version.

## Serve a seat count

Replace `main.blood` with this program. The service defines the public route. The demo layer supplies the data. The derive generates a router and a client from the same declaration.

```blood
namespace api

@derive(std.Json)
struct Status { seats: u64 }

@derive(http.Api)
service BoxOffice {
    @http.get(path: "/status")
    fn status() -> Status
}

layer BoxOffice.Demo: BoxOffice {
    fn status() -> Status { Status { seats: 12 } }
}

pub fn main() fails { std.sys.IoError, http.RouteConflict } {
    provide { std.sys.Host, BoxOffice.Demo, BoxOffice.Http.App } {
        http.serve(8080)?
    }
}

test "seats over HTTP" {
    provide { BoxOffice.Demo, BoxOffice.Http.App, http.Call.Loopback } {
        let client = BoxOffice.Http.Client { base: "http://local" }
        assert client.status()?.seats == 12
    }
}
```

## Test the route

Run `blood test` first. The client makes a request through the router in memory and checks the decoded response. You can run this test even when another process uses port 8080.

For a local manual check, run `blood run`. In another terminal, run `curl http://127.0.0.1:8080/status`. Expect a JSON object with `seats` equal to 12. Stop the server with Ctrl+C.

To replace the fixed number, keep the service contract and change the layer to [read a database](../databases/). For a real browser check, explore the [testing tools](../written-in-blood/testing-and-verification/).
