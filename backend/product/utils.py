import numpy as np

def mock_demand_forecast(cp, sp, stock):
    cp = float(cp) 
    sp = float(sp)
    base_demand = max(10, stock * 0.8)
    price_factor = max(0.1, (cp * 1.5) / sp)
    noise = np.random.randint(-5, 5)
    return max(0, int(base_demand * price_factor + noise))

def mock_demand_curve(cp, sp, stock):
    cp = float(cp)
    sp = float(sp)
    base_demand = max(10, stock * 0.8)
    price_factor = max(0.1, (cp * 1.5) / sp)
    noise = np.random.randint(-5, 5)
    return max(0, int(base_demand * price_factor + noise))

def mock_price_optimization(cp, sp, stock):
    cp = float(cp)
    sp = float(sp)
    prices = np.linspace(cp, cp * 2, 10) 
    results = []
    for price in prices:
        demand = mock_demand_curve(cp, price, stock)
        sales = min(demand, stock)
        profit = (price - cp) * sales
        results.append((price, demand, sales, profit))
    best = max(results, key=lambda x: x[3]) 
    return round(best[0], 2)