import os

from psycopg import AsyncConnection


# Atomic per-user hourly budget, shared by all Render processes.
async def reserve(uid):
    async with await AsyncConnection.connect(
        os.environ["DATABASE_URL"], connect_timeout=6
    ) as conn:
        cur = await conn.execute(
            """INSERT INTO gradience_usage AS u (uid,period,requests)
           VALUES (%s,date_trunc('hour',now()),1)
           ON CONFLICT (uid) DO UPDATE SET period=excluded.period,
           requests=CASE WHEN u.period=excluded.period THEN u.requests+1 ELSE 1 END
           WHERE u.period<>excluded.period OR u.requests<20 RETURNING requests""",
            (uid,),
        )
        return await cur.fetchone() is not None
