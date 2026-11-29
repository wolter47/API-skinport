import math
from DB_handler import GetAllItemPrices

#--------------------------------------------------------
#               CURRENTLY FULLY AI NOT YET CHECKED 
#--------------------------------------------------------



# -------------------- HELPERS --------------------

def clamp(value, min_value=0.0, max_value=1.0):
    return max(min_value, min(max_value, value))


# -------------------- CORE MODEL --------------------

def weighted_fair_price(stats):
    return (
        stats["24h"]["median"] * 0.4 +
        stats["7days"]["median"] * 0.3 +
        stats["30days"]["median"] * 0.2 +
        stats["90days"]["median"] * 0.1
    )


def calculate_discount_score(price, fair_price):
    if fair_price == 0:
        return 0.5

    discount_ratio = (fair_price - price) / fair_price
    return clamp(discount_ratio + 0.5)


def calculate_trend_score(stats):
    short_term = stats["24h"]["avg"]
    long_term = stats["30days"]["avg"]

    if long_term == 0:
        return 0.5

    trend_ratio = (short_term - long_term) / long_term
    return clamp(trend_ratio + 0.5)


def calculate_volatility_score(stats):
    low = stats["30days"]["min"]
    high = stats["30days"]["max"]
    avg = stats["30days"]["avg"]

    if avg == 0:
        return 0.5

    volatility = (high - low) / avg
    return clamp(1 - volatility)


def calculate_liquidity_score(stats):
    volume = stats["30days"]["volume"]
    return clamp(math.log10(volume + 1) / 5)


def detect_crash_opportunity(price, stats):
    m7 = stats["7days"]["median"]
    m30 = stats["30days"]["median"]

    if m30 == 0:
        return 0.0

    crash_factor = (m7 - price) / m30
    return clamp(crash_factor)


# -------------------- MAIN ANALYZER --------------------

def calculate_profit_rating(market_hash_name, price, link):
    stats = GetAllItemPrices(market_hash_name)

    fair_price = weighted_fair_price(stats)

    discount_score = calculate_discount_score(price, fair_price)
    trend_score = calculate_trend_score(stats)
    volatility_score = calculate_volatility_score(stats)
    liquidity_score = calculate_liquidity_score(stats)
    crash_score = detect_crash_opportunity(price, stats)

    rating = (
        discount_score * 0.35 +
        trend_score * 0.20 +
        volatility_score * 0.15 +
        liquidity_score * 0.15 +
        crash_score * 0.15
    ) * 100

    rating = round(clamp(rating / 100) * 100, 2)

    discount_pct = ((fair_price - price) / fair_price * 100) if fair_price else 0.0

    return {
        "market_hash_name": market_hash_name,
        "link": link,
        "price": price,
        "rating": rating,
        "fair_price": round(fair_price, 2),
        "discount_pct": round(discount_pct, 1),
        "scores": {
            "discount": round(discount_score * 100, 1),
            "trend": round(trend_score * 100, 1),
            "volatility": round(volatility_score * 100, 1),
            "liquidity": round(liquidity_score * 100, 1),
            "crash": round(crash_score * 100, 1),
        },
    }


# -------------------- EXAMPLE --------------------

if __name__ == "__main__":
    result = calculate_profit_rating(
        "Recoil Case",
        0.38,
        "https://skinport.com/nl/item/recoil-case/78401448"
    )

    print(result)