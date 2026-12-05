"""Sharding: run a quarter of the suite per machine.

Every test boots the game from scratch (about 3 s of chunks, shaders and IndexedDB), so the suite is
only a few minutes long when four runners each run a quarter of it. The tests share no state, so the
split is a stable round robin over the collected order, which keeps the slow groups (missions, prison,
lobby) spread across the shards.

    E2E_SHARD=2/4 pytest -q

Without E2E_SHARD the whole suite runs, as before.
"""
import os

import pytest


def pytest_collection_modifyitems(config, items):
    spec = os.environ.get("E2E_SHARD", "").strip()
    if not spec:
        return
    try:
        index, total = (int(part) for part in spec.split("/", 1))
    except ValueError:
        pytest.exit(f'E2E_SHARD must look like "2/4", not {spec!r}', returncode=4)
    if total < 1 or not 1 <= index <= total:
        pytest.exit(f"E2E_SHARD {spec!r} needs 1 <= shard <= total", returncode=4)
    mine = items[index - 1 :: total]
    keep = {id(item) for item in mine}
    config.hook.pytest_deselected(items=[item for item in items if id(item) not in keep])
    print(f"E2E_SHARD {index}/{total}: {len(mine)} of {len(items)} tests in this shard")
    items[:] = mine
