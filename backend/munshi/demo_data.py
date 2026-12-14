"""Deterministic synthetic Indian retail dataset generator."""

from __future__ import annotations

import csv
import datetime
import io
import random

_STORES: list[tuple[int, str, str, str]] = [
    (1, "Munshi Flagship Mangaluru", "Mangaluru", "Karnataka"),
    (2, "Coastal Mart Udupi", "Udupi", "Karnataka"),
    (3, "Heritage Bazaar Mysuru", "Mysuru", "Karnataka"),
    (4, "Indiranagar Superstore", "Bengaluru", "Karnataka"),
    (5, "Jayanagar Express", "Bengaluru", "Karnataka"),
    (6, "Marine Drive Mart Kochi", "Kochi", "Kerala"),
    (7, "Panjim Central Store", "Panaji", "Goa"),
    (8, "Malleshwaram Fresh", "Bengaluru", "Karnataka"),
]

_CATEGORIES: dict[str, list[tuple[str, float]]] = {
    "Staples": [
        ("Sona Masoori Rice 5kg", 340.0),
        ("Matta Rice 5kg", 310.0),
        ("Toor Dal 1kg", 165.0),
        ("Moong Dal 1kg", 145.0),
        ("Urad Dal 1kg", 155.0),
        ("Whole Wheat Atta 5kg", 240.0),
        ("Ragi Flour 1kg", 75.0),
        ("Cold Pressed Coconut Oil 1L", 290.0),
    ],
    "Beverages": [
        ("Filter Coffee Powder 500g", 260.0),
        ("Assam Leaf Tea 500g", 220.0),
        ("Spiced Buttermilk Pack", 35.0),
        ("Tender Coconut Water 250ml", 45.0),
        ("Mango Nectar 1L", 110.0),
        ("Masala Chai Premix 250g", 180.0),
        ("Green Tea 25 Bags", 150.0),
        ("Badam Milk Mix 200g", 140.0),
    ],
    "Snacks": [
        ("Banana Chips 200g", 95.0),
        ("Mysore Pak Box 250g", 175.0),
        ("Mangalore Mixture 250g", 85.0),
        ("Roasted Cashews 200g", 280.0),
        ("Masala Peanuts 200g", 65.0),
        ("Murukku Pack 200g", 75.0),
        ("Ragi Biscuits 150g", 55.0),
        ("Jackfruit Chips 150g", 120.0),
    ],
    "Dairy": [
        ("Fresh Cow Milk 1L", 62.0),
        ("Set Curd 500g", 48.0),
        ("Malai Paneer 200g", 95.0),
        ("Pure Cow Ghee 500ml", 380.0),
        ("Salted Butter 100g", 58.0),
        ("Farm Eggs 12 Pack", 96.0),
        ("Cheese Slices 200g", 135.0),
        ("Sweet Lassi 200ml", 30.0),
    ],
    "Personal Care": [
        ("Sandalwood Soap 125g", 68.0),
        ("Herbal Hair Oil 200ml", 160.0),
        ("Neem Face Wash 100ml", 145.0),
        ("Clove Toothpaste 150g", 92.0),
        ("Aloe Vera Gel 150g", 130.0),
        ("Turmeric Body Lotion 200ml", 195.0),
        ("Shikakai Shampoo 200ml", 175.0),
        ("Talcum Powder 100g", 85.0),
    ],
}

_FIRST_NAMES = [
    "Aarav",
    "Asha",
    "Deepak",
    "Divya",
    "Ganesh",
    "Kavya",
    "Kiran",
    "Lakshmi",
    "Meera",
    "Nikhil",
    "Pooja",
    "Pranav",
    "Priya",
    "Rahul",
    "Ravi",
    "Rohan",
    "Shreya",
    "Sneha",
    "Suresh",
    "Vikram",
]

_LAST_NAMES = [
    "Bhat",
    "Hegde",
    "Kamath",
    "Kulkarni",
    "Menon",
    "Naik",
    "Nair",
    "Pai",
    "Rao",
    "Shenoy",
    "Shetty",
    "Verma",
]

_RETURN_REASONS = [
    "Damaged packaging",
    "Wrong item delivered",
    "Quality issue",
    "Near expiry",
    "Customer changed mind",
]


def _encode_csv(headers: list[str], rows: list[list[object]]) -> bytes:
    buf = io.StringIO()
    writer = csv.writer(buf, lineterminator="\n")
    writer.writerow(headers)
    writer.writerows(rows)
    return buf.getvalue().encode("utf-8")


def _build_products() -> list[tuple[int, str, str, float]]:
    products: list[tuple[int, str, str, float]] = []
    pid = 1
    for category, items in _CATEGORIES.items():
        for name, price in items:
            products.append((pid, name, category, price))
            pid += 1
    return products


def _build_customers(rng: random.Random, count: int = 200) -> list[tuple[int, str, str, str, str]]:
    cities = sorted({s[2] for s in _STORES})
    customers: list[tuple[int, str, str, str, str]] = []
    for cid in range(1, count + 1):
        first = rng.choice(_FIRST_NAMES)
        last = rng.choice(_LAST_NAMES)
        name = f"{first} {last}"
        email = f"{first.lower()}.{last.lower()}.{cid}@example.com"
        phone = f"+91{rng.choice(['7', '8', '9'])}{rng.randint(100000000, 999999999)}"
        city = rng.choice(cities)
        customers.append((cid, name, email, phone, city))
    return customers


def make_retail_csvs(seed: int = 7) -> dict[str, bytes]:
    """Generate deterministic synthetic Indian retail CSV datasets keyed by table name."""
    rng = random.Random(seed)
    products = _build_products()
    customers = _build_customers(rng)

    # Bias weights slightly toward store 1 (Mangaluru) so top-city questions have a clear leader.
    store_weights = [2.2, 1.0, 1.1, 1.3, 0.9, 1.4, 0.8, 1.0]
    store_ids = [s[0] for s in _STORES]
    product_price = {p[0]: p[3] for p in products}
    product_ids = [p[0] for p in products]
    customer_ids = [c[0] for c in customers]

    start_date = datetime.date(2026, 1, 1)
    sales_rows: list[list[object]] = []
    sale_dates: dict[int, datetime.date] = {}

    num_sales = 1600
    for sid in range(1, num_sales + 1):
        sale_date = start_date + datetime.timedelta(days=rng.randint(0, 364))
        store_id = rng.choices(store_ids, weights=store_weights, k=1)[0]
        product_id = rng.choice(product_ids)
        customer_id = rng.choice(customer_ids)
        quantity = rng.randint(1, 8)
        revenue = round(quantity * product_price[product_id], 2)
        sales_rows.append([sid, sale_date.isoformat(), store_id, product_id, customer_id, quantity, revenue])
        sale_dates[sid] = sale_date

    returned_sale_ids = rng.sample(range(1, num_sales + 1), k=120)
    returns_rows: list[list[object]] = []
    for rid, sale_id in enumerate(sorted(returned_sale_ids), start=1):
        return_date = min(
            sale_dates[sale_id] + datetime.timedelta(days=rng.randint(1, 14)),
            datetime.date(2026, 12, 31),
        )
        reason = rng.choice(_RETURN_REASONS)
        returns_rows.append([rid, sale_id, return_date.isoformat(), reason])

    return {
        "stores": _encode_csv(["store_id", "store_name", "city", "state"], [list(s) for s in _STORES]),
        "products": _encode_csv(
            ["product_id", "product_name", "category", "unit_price"],
            [list(p) for p in products],
        ),
        "customers": _encode_csv(
            ["customer_id", "name", "email", "phone", "city"],
            [list(c) for c in customers],
        ),
        "sales": _encode_csv(
            ["sale_id", "sale_date", "store_id", "product_id", "customer_id", "quantity", "revenue"],
            sales_rows,
        ),
        "returns": _encode_csv(["return_id", "sale_id", "return_date", "reason"], returns_rows),
    }
