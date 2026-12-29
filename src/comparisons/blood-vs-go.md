---
title: "Blood vs Go | File access, errors and testing"
heading: "Blood vs Go"
description: "Read a banner from a file in Blood and Go. Test it in memory, trace a missing file and compare typed effects with Go interfaces and error values."
resources: ["Testing guide","Vita"]
---

## Read a banner without touching the disk

A command-line tool prints the message in `banner.txt`. Its tests need to choose the contents of the file. Go can take a file system as an argument. Blood can declare the file system as a service and let the test supply it.

### Go

Save this as `banner_test.go` in an empty directory. Run `go test banner_test.go`.

```go
package banner

import (
    "io/fs"
    "testing"
    "testing/fstest"
)

func banner(files fs.FS) (string, error) {
    data, err := fs.ReadFile(files, "banner.txt")
    if err != nil {
        return "", err
    }
    return string(data), nil
}

func TestBanner(t *testing.T) {
    files := fstest.MapFS{
        "banner.txt": {Data: []byte("Doors open at 7")},
    }
    got, err := banner(files)
    if err != nil {
        t.Fatal(err)
    }
    if got != "Doors open at 7" {
        t.Fatalf("unexpected banner %q", got)
    }
}
```

[`fstest.MapFS`](https://pkg.go.dev/testing/fstest#MapFS) satisfies the same interface as a file system rooted at a real directory. A command can call `banner(os.DirFS("."))` using the [`os` package](https://pkg.go.dev/os#DirFS). The helper still calls [`fs.ReadFile`](https://pkg.go.dev/io/fs#ReadFile) in either case.

### Blood

Run `blood new banner`, replace `banner/main.blood` with the following code and run `blood test` from the package directory.

```blood
namespace banner

fn message() -> str needs { std.sys.Fs } fails { std.sys.IoError, std.Malformed } {
    std.sys.Fs.read_text("banner.txt")?
}

test "read the banner" {
    provide { std.sys.MemFs } {
        std.sys.write_text("banner.txt", "Doors open at 7")?
        assert message()? == "Doors open at 7"
    }
}
```

The `needs` clause tells you which service the function uses. Inside `provide`, the write and the read share an in-memory file system. A second test can [provide its own file system](https://github.com/anomalyco/blood/blob/dev/docs/guide/effects.md) and reuse the same filename.

## Follow a missing file

Change only the filename in each **helper** to `missing.txt`. Leave the tests alone and run them again.

- In Go, `fs.ReadFile` returns an error. The helper passes it back as the second return value. The test stops at `t.Fatal(err)`.
- In Blood, `read_text` fails. The first `?` propagates the failure out of `message`. The second carries it into the test.

The two readers also disagree about invalid UTF-8. Go's [byte slice to string conversion](https://go.dev/ref/spec#Conversions_to_and_from_a_string_type) preserves the bytes. Blood's text reader can fail with `std.Malformed`. Decide whether the file contains text or arbitrary bytes before porting the function.

## Choose where to supply the file system

An explicit Go parameter makes it easy to compare two directories in one call. In Blood, a group of helpers that all use the same file system can share one provider. Try adding a second helper that reads a footer, then check how many call sites you need to change.

For a larger example, follow the [Blood web server tests](../web-development/) or switch between Go and Blood in [Vita](../written-in-blood/acifani/vita/).
