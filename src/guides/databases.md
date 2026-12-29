---
title: "Using Databases with Blood | SQLite and PostgreSQL"
heading: "Databases in Blood"
description: "Run a parameterized query against SQLite in memory, then see what changes when a Blood application uses a file or PostgreSQL."
resources: ["pkg/sql","Spatter","b-gres","BloodDB"]
---

## Choose a database layer

A query that declares `needs { sql.Db }` asks the caller for a database. Choose the connection where the program starts. This keeps connection details out of the query.

| Goal | Package | Layer |
| --- | --- | --- |
| Start each test with an empty database | `sql.sqlite` | `sql.sqlite.Memory` |
| Keep data across restarts | `sql.sqlite` | `sql.sqlite.Open` |
| Connect to PostgreSQL | `sql.pg` | `sql.pg.Open` or `sql.pg.Pooled` |

## Set up SQLite

Run `blood new catalog` and enter the new folder. Use `blood pkg add sql` to inspect the requested clock access. After reviewing it, `blood pkg add sql --caps Clock` adds that dependency. Then run `blood pkg add sql.sqlite` to see the adapter’s permissions.

Here is the complete `package.blood` used for this example with Blood 0.0.26. The grant covers the SQLite implementation that the adapter imports.

```blood
Package {
    name: "catalog"
    version: "0.1.0"
    entry: "catalog.main"
    deps: [
        Dep { name: "sql", source: .Blood, caps: [.Clock] },
        Dep { name: "sql.sqlite", source: .Blood, caps: [.Clock, .Fs, .Stdio] }
    ]
    grants: [
        Grant { via: ["sql.sqlite", "bsqlite"], caps: [.Clock, .Fs, .Stdio] }
    ]
}
```

Save the manifest, then run `blood pkg lock` and `blood pkg fetch`. For more on permissions, see [adding a package](../written-in-blood/libraries/#how-do-i-add-a-first-party-package).

## Count books by title

Replace `main.blood` with this test and run `blood test`. It creates a table, adds one book and checks two counts. No external database process is required.

```blood
namespace catalog

fn copies(title: str) -> i64 needs { sql.Db } fails { sql.Error } {
    sql"SELECT count(*) FROM books WHERE title = $title".scalar<i64>()?
}

test "a title with an apostrophe" {
    provide { std.sys.Clock.Live, sql.sqlite.Memory } {
        sql.exec_script("CREATE TABLE books (title TEXT NOT NULL)")?
        let book = "Ada's Map"
        sql"INSERT INTO books (title) VALUES ($book)".exec()?
        assert copies(book)? == 1
        assert copies("Another Map")? == 0
    }
}
```

The apostrophe in `Ada's Map` makes this a useful test. Inside a `sql` literal, `$title` is a bound value. The driver receives the query and its parameter separately. The second assertion distinguishes a filter that works from a query that always returns the total row count.

## Move to PostgreSQL

Add `sql.pg`, review its requested permissions and configure a connection using the [adapter examples](https://github.com/anomalyco/blood/tree/dev/pkg/sql). Supply the PostgreSQL layer at the call site. The `copies` function only depends on `sql.Db`.

Keep the in-memory test for quick feedback. Run integration tests against the intended database as well, especially for dialect-specific syntax, migrations and transactions. An [HTTP service](../web-development/) can call the same query from a request handler.
