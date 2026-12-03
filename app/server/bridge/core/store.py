"""SQLite（WAL）持久化：日预算计数、每 IP 限流与知乎查询缓存。"""
from __future__ import annotations

import json
import sqlite3
import threading
import time
from datetime import datetime, timedelta, timezone
from pathlib import Path
from typing import Callable, Optional

BEIJING = timezone(timedelta(hours=8))


def beijing_date(now: Optional[float] = None) -> str:
    ts = time.time() if now is None else now
    return datetime.fromtimestamp(ts, BEIJING).strftime("%Y-%m-%d")


class Store:
    def __init__(self, path: Path, clock: Callable[[], float] = time.time):
        self.path = Path(path)
        self.path.parent.mkdir(parents=True, exist_ok=True)
        self.clock = clock
        self._lock = threading.Lock()
        self._conn = sqlite3.connect(str(self.path), check_same_thread=False, isolation_level=None)
        self._conn.execute("PRAGMA journal_mode=WAL")
        self._conn.execute("PRAGMA synchronous=NORMAL")
        self._conn.executescript(
            """
            CREATE TABLE IF NOT EXISTS daily_counters(
              date TEXT NOT NULL, resource TEXT NOT NULL, used INTEGER NOT NULL, cap INTEGER NOT NULL,
              PRIMARY KEY(date, resource));
            CREATE TABLE IF NOT EXISTS rate_events(
              ip TEXT NOT NULL, kind TEXT NOT NULL, bucket INTEGER NOT NULL, count INTEGER NOT NULL,
              PRIMARY KEY(ip, kind, bucket));
            CREATE TABLE IF NOT EXISTS zhihu_query_cache(
              kind TEXT NOT NULL, query TEXT NOT NULL, payload TEXT NOT NULL, fetched_at REAL NOT NULL,
              PRIMARY KEY(kind, query));
            """
        )

    def close(self) -> None:
        self._conn.close()

    # ---------- 日预算 ----------
    def try_consume(self, resource: str, cap: int) -> bool:
        """事务内检查并 +1。cap<=0 视为不限。返回 False 表示已触顶，不计数。"""
        date = beijing_date(self.clock())
        with self._lock:
            cur = self._conn.cursor()
            cur.execute("BEGIN IMMEDIATE")
            try:
                row = cur.execute(
                    "SELECT used FROM daily_counters WHERE date=? AND resource=?", (date, resource)
                ).fetchone()
                used = row[0] if row else 0
                if cap > 0 and used >= cap:
                    cur.execute("COMMIT")
                    return False
                cur.execute(
                    "INSERT INTO daily_counters(date, resource, used, cap) VALUES(?,?,1,?) "
                    "ON CONFLICT(date, resource) DO UPDATE SET used=used+1, cap=excluded.cap",
                    (date, resource, cap),
                )
                cur.execute("COMMIT")
                return True
            except Exception:
                cur.execute("ROLLBACK")
                raise

    def used(self, resource: str) -> int:
        row = self._conn.execute(
            "SELECT used FROM daily_counters WHERE date=? AND resource=?", (beijing_date(self.clock()), resource)
        ).fetchone()
        return row[0] if row else 0

    def left(self, resource: str, cap: int) -> int:
        return max(0, cap - self.used(resource)) if cap > 0 else -1

    # ---------- 每 IP 限流（按小时桶） ----------
    def rate_hit(self, ip: str, kind: str, limit: int) -> bool:
        """返回 True 表示放行（并计数），False 表示超限。limit<=0 不限。"""
        if limit <= 0:
            return True
        bucket = int(self.clock() // 3600)
        with self._lock:
            cur = self._conn.cursor()
            cur.execute("BEGIN IMMEDIATE")
            try:
                row = cur.execute(
                    "SELECT count FROM rate_events WHERE ip=? AND kind=? AND bucket=?", (ip, kind, bucket)
                ).fetchone()
                count = row[0] if row else 0
                if count >= limit:
                    cur.execute("COMMIT")
                    return False
                cur.execute(
                    "INSERT INTO rate_events(ip, kind, bucket, count) VALUES(?,?,?,1) "
                    "ON CONFLICT(ip, kind, bucket) DO UPDATE SET count=count+1",
                    (ip, kind, bucket),
                )
                cur.execute("DELETE FROM rate_events WHERE bucket < ?", (bucket - 24,))
                cur.execute("COMMIT")
                return True
            except Exception:
                cur.execute("ROLLBACK")
                raise

    # ---------- 知乎查询缓存（TTL 24h） ----------
    def cache_get(self, kind: str, query: str, ttl_s: float = 86400) -> Optional[dict]:
        row = self._conn.execute(
            "SELECT payload, fetched_at FROM zhihu_query_cache WHERE kind=? AND query=?", (kind, query)
        ).fetchone()
        if not row:
            return None
        payload, fetched_at = row
        if self.clock() - fetched_at > ttl_s:
            return None
        return json.loads(payload)

    def cache_put(self, kind: str, query: str, payload: dict) -> None:
        with self._lock:
            self._conn.execute(
                "INSERT INTO zhihu_query_cache(kind, query, payload, fetched_at) VALUES(?,?,?,?) "
                "ON CONFLICT(kind, query) DO UPDATE SET payload=excluded.payload, fetched_at=excluded.fetched_at",
                (kind, query, json.dumps(payload, ensure_ascii=False), self.clock()),
            )
