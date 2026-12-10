# United States

The original **usaciv** pipeline is built into the shared engine, not into this
directory:

```bash
uv run python -m pipeline serve        # http://127.0.0.1:8765
uv run python -m pipeline all          # rebuild web/data from open downloads
```

`region.json` here only registers the region for the landing page and the site
assembler. There are no region scripts.
