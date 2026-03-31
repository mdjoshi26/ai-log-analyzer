import redis

cache = redis.Redis(host="localhost", port=6379, db=0)

def get_cache(q):
    val = cache.get(q)
    return val.decode() if val else None

def set_cache(q, res):
    cache.set(q, res, ex=3600)