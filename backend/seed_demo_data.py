"""Seed a realistic, fictional demo dataset for local CRM-IMS testing.

Run from the backend directory after creating an administrator:
    python seed_demo_data.py

The script is idempotent: records with the same identifying keys are skipped.
It never deletes or overwrites existing business records.
"""

from __future__ import annotations

import sys
from datetime import date, timedelta
from decimal import Decimal
from pathlib import Path
from typing import Any, Type

# Ensure imports work when this script is run directly from the backend folder.
BACKEND_DIR = Path(__file__).resolve().parent
if str(BACKEND_DIR) not in sys.path:
    sys.path.insert(0, str(BACKEND_DIR))

from app.database import Base, SessionLocal, engine  # noqa: E402
from app.models import (  # noqa: E402
    Category,
    Contact,
    Customer,
    Inventory,
    Lead,
    Opportunity,
    OrderItem,
    Product,
    PurchaseOrder,
    PurchaseOrderItem,
    SalesOrder,
    Supplier,
    User,
    Warehouse,
)
from app.models.customer import CustomerStatus, CustomerType  # noqa: E402
from app.models.lead import LeadPriority, LeadStatus  # noqa: E402
from app.models.opportunity import OpportunityStage  # noqa: E402
from app.models.purchase_order import PurchaseOrderStatus  # noqa: E402
from app.models.sales_order import OrderStatus  # noqa: E402
from app.models.user import UserRole  # noqa: E402


CUSTOMERS = [
    {
        "company_name": "Demo Tile Traders",
        "contact_person": "Ayesha Malik",
        "email": "ayesha.malik@example.com",
        "phone": "+92-000-0000001",
        "address": "Unit 01, Demo Business Park",
        "city": "Lahore",
        "state": "Punjab",
        "zip_code": "54000",
        "country": "Pakistan",
        "status": CustomerStatus.PROSPECT,
    },
    {
        "company_name": "Royal Ceramics",
        "contact_person": "Hassan Ahmed",
        "email": "hassan.ahmed@example.com",
        "phone": "+92-000-0000002",
        "address": "12 Demo Industrial Estate",
        "city": "Lahore",
        "state": "Punjab",
        "zip_code": "54000",
        "country": "Pakistan",
        "status": CustomerStatus.ACTIVE,
    },
    {
        "company_name": "Modern Flooring Solutions",
        "contact_person": "Sara Khan",
        "email": "sara.khan@example.com",
        "phone": "+92-000-0000003",
        "address": "25 Sample Trade Center",
        "city": "Karachi",
        "state": "Sindh",
        "zip_code": "74000",
        "country": "Pakistan",
        "status": CustomerStatus.ACTIVE,
    },
    {
        "company_name": "Prime Stone & Tiles",
        "contact_person": "Usman Ali",
        "email": "usman.ali@example.com",
        "phone": "+92-000-0000004",
        "address": "18 Demo Commercial Plaza",
        "city": "Islamabad",
        "state": "Islamabad Capital Territory",
        "zip_code": "44000",
        "country": "Pakistan",
        "status": CustomerStatus.PROSPECT,
    },
    {
        "company_name": "Elite Building Materials",
        "contact_person": "Hira Malik",
        "email": "hira.malik@example.com",
        "phone": "+92-000-0000005",
        "address": "31 Sample Business Street",
        "city": "Faisalabad",
        "state": "Punjab",
        "zip_code": "38000",
        "country": "Pakistan",
        "status": CustomerStatus.ACTIVE,
    },
    {
        "company_name": "Crystal Tile House",
        "contact_person": "Bilal Hussain",
        "email": "bilal.hussain@example.com",
        "phone": "+92-000-0000006",
        "address": "09 Demo Market Road",
        "city": "Multan",
        "state": "Punjab",
        "zip_code": "60000",
        "country": "Pakistan",
        "status": CustomerStatus.PROSPECT,
    },
    {
        "company_name": "Smart Construction Supplies",
        "contact_person": "Amina Raza",
        "email": "amina.raza@example.com",
        "phone": "+92-000-0000007",
        "address": "44 Sample Industrial Road",
        "city": "Rawalpindi",
        "state": "Punjab",
        "zip_code": "46000",
        "country": "Pakistan",
        "status": CustomerStatus.ACTIVE,
    },
    {
        "company_name": "Grand Marble & Granite",
        "contact_person": "Ahmed Saeed",
        "email": "ahmed.saeed@example.com",
        "phone": "+92-000-0000008",
        "address": "16 Demo Trade Avenue",
        "city": "Peshawar",
        "state": "Khyber Pakhtunkhwa",
        "zip_code": "25000",
        "country": "Pakistan",
        "status": CustomerStatus.PROSPECT,
    },
    {
        "company_name": "Premium Tiles Gallery",
        "contact_person": "Zainab Shah",
        "email": "zainab.shah@example.com",
        "phone": "+92-000-0000009",
        "address": "22 Sample Shopping Street",
        "city": "Gujranwala",
        "state": "Punjab",
        "zip_code": "52250",
        "country": "Pakistan",
        "status": CustomerStatus.ACTIVE,
    },
    {
        "company_name": "NextGen Interiors",
        "contact_person": "Hamza Tariq",
        "email": "hamza.tariq@example.com",
        "phone": "+92-000-0000010",
        "address": "07 Demo Design Boulevard",
        "city": "Sialkot",
        "state": "Punjab",
        "zip_code": "51310",
        "country": "Pakistan",
        "status": CustomerStatus.PROSPECT,
    },
    {
        "company_name": "Horizon Building Solutions",
        "contact_person": "Maryam Iqbal",
        "email": "maryam.iqbal@example.com",
        "phone": "+92-000-0000011",
        "address": "39 Sample Business Park",
        "city": "Quetta",
        "state": "Balochistan",
        "zip_code": "87300",
        "country": "Pakistan",
        "status": CustomerStatus.INACTIVE,
    },
]

CATEGORIES = [
    ("Ceramic Tiles", "Ceramic wall and floor tiles."),
    ("Porcelain Tiles", "Durable porcelain and vitrified tiles."),
    ("Decorative Tiles", "Mosaic and decorative surface tiles."),
    ("Outdoor Tiles", "Outdoor and anti-slip tile products."),
    ("Stone-Look Tiles", "Marble and granite effect tile products."),
]

PRODUCTS = [
    ("TILE-001", "Classic Ceramic Floor Tile", "Premium matte-finish ceramic tile for residential flooring.", "Ceramic Tiles", 1850, 1250, 600, 600),
    ("TILE-002", "Glossy Ceramic Wall Tile", "High-gloss ceramic wall tile for kitchens and bathrooms.", "Ceramic Tiles", 1450, 950, 600, 300),
    ("TILE-003", "Premium Porcelain Floor Tile", "Durable porcelain tile for residential and commercial flooring.", "Porcelain Tiles", 2650, 1900, 600, 600),
    ("TILE-004", "Marble Look Porcelain Tile", "Polished porcelain tile with an elegant marble-effect finish.", "Stone-Look Tiles", 3850, 2900, 1200, 600),
    ("TILE-005", "Outdoor Anti-Slip Tile", "Weather-resistant textured tile for patios and balconies.", "Outdoor Tiles", 2200, 1550, 400, 400),
    ("TILE-006", "Subway Ceramic Wall Tile", "Classic rectangular ceramic tile for modern interior walls.", "Ceramic Tiles", 1750, 1150, 300, 75),
    ("TILE-007", "Wooden Finish Porcelain Tile", "Wood-effect porcelain tile with a natural appearance.", "Porcelain Tiles", 3200, 2350, 1200, 200),
    ("TILE-008", "Bathroom Mosaic Tile", "Decorative mosaic tile for bathroom floors and feature walls.", "Decorative Tiles", 2800, 2050, 300, 300),
    ("TILE-009", "Granite Look Porcelain Tile", "Granite-effect porcelain tile for high-traffic areas.", "Stone-Look Tiles", 3450, 2600, 800, 800),
    ("TILE-010", "Matte Stone Finish Tile", "Matte stone-effect tile for indoor and commercial flooring.", "Stone-Look Tiles", 2400, 1700, 600, 600),
]

SUPPLIERS = [
    ("SUP-001", "Pakistan Ceramic Supply", "Noman Akhtar", "noman@pakceramic.example.com", "Lahore"),
    ("SUP-002", "Prime Stone Imports", "Sana Iqbal", "sana@primestone.example.com", "Karachi"),
    ("SUP-003", "Metro Tile Distributors", "Farhan Qureshi", "farhan@metrotile.example.com", "Islamabad"),
    ("SUP-004", "Surface Design Co.", "Mariam Asif", "mariam@surfacedesign.example.com", "Faisalabad"),
    ("SUP-005", "BuildPro Materials", "Danish Rauf", "danish@buildpro.example.com", "Multan"),
]

WAREHOUSES = [
    ("WH-LHE-001", "Lahore Main Warehouse", "Lahore", "Punjab", "54000", "Lahore"),
    ("WH-KHI-002", "Karachi Distribution Center", "Karachi", "Sindh", "74000", "Karachi"),
    ("WH-ISB-003", "Islamabad Storage Facility", "Islamabad", "Islamabad Capital Territory", "44000", "Islamabad"),
]

LEAD_DEMOS = [
    (0, "Website inquiry", LeadStatus.NEW, LeadPriority.HIGH, 950000, "DEMO DATA: Asked for a quotation for a residential flooring project."),
    (1, "Referral", LeadStatus.CONTACTED, LeadPriority.MEDIUM, 650000, "DEMO DATA: Follow-up call completed; product catalogue shared."),
    (2, "Trade exhibition", LeadStatus.QUALIFIED, LeadPriority.HIGH, 1450000, "DEMO DATA: Interested in a bulk porcelain tile supply agreement."),
    (3, "Website inquiry", LeadStatus.NEW, LeadPriority.MEDIUM, 720000, "DEMO DATA: Requested samples of stone-look tiles."),
    (4, "Partner referral", LeadStatus.CONTACTED, LeadPriority.LOW, 430000, "DEMO DATA: Requested updated pricing and delivery schedule."),
    (5, "Social media", LeadStatus.QUALIFIED, LeadPriority.HIGH, 880000, "DEMO DATA: Evaluating tiles for a multi-site renovation."),
    (7, "Trade exhibition", LeadStatus.CONVERTED, LeadPriority.MEDIUM, 510000, "DEMO DATA: Qualified lead converted into a customer opportunity."),
    (8, "Direct inquiry", LeadStatus.LOST, LeadPriority.LOW, 250000, "DEMO DATA: Project postponed; keep for future follow-up."),
]


# Lookup helper: find by a stable key or insert a new record.
def get_or_create(db, model: Type[Any], lookup: dict[str, Any], values: dict[str, Any]):
    query = db.query(model)
    for field, value in lookup.items():
        query = query.filter(getattr(model, field) == value)
    instance = query.first()
    if instance is not None:
        return instance, False
    instance = model(**values)
    db.add(instance)
    db.flush()
    return instance, True


def seed_demo_data() -> None:
    Base.metadata.create_all(bind=engine)
    db = SessionLocal()
    created = {
        "categories": 0,
        "customers": 0,
        "contacts": 0,
        "products": 0,
        "suppliers": 0,
        "warehouses": 0,
        "inventory records": 0,
        "leads": 0,
        "opportunities": 0,
        "sales orders": 0,
        "purchase orders": 0,
    }

    try:
        admin = db.query(User).filter(User.role == UserRole.ADMIN).first()
        if admin is None:
            print("No administrator account was found.")
            print("Create one first with: python create_admin.py")
            return

        categories: dict[str, Category] = {}
        for name, description in CATEGORIES:
            categories[name], was_created = get_or_create(
                db, Category, {"name": name}, {"name": name, "description": description}
            )
            created["categories"] += int(was_created)

        customers: list[Customer] = []
        for item in CUSTOMERS:
            values = {
                **item,
                "customer_type": CustomerType.BUSINESS,
                "created_by": admin.id,
                "notes": "Fictional sample customer record for local testing.",
            }
            customer, was_created = get_or_create(
                db, Customer, {"company_name": item["company_name"]}, values
            )
            customers.append(customer)
            created["customers"] += int(was_created)

            first_name, _, last_name = item["contact_person"].partition(" ")
            contact, contact_created = get_or_create(
                db,
                Contact,
                {"customer_id": customer.id, "email": item["email"]},
                {
                    "customer_id": customer.id,
                    "first_name": first_name,
                    "last_name": last_name or None,
                    "email": item["email"],
                    "phone": item["phone"],
                    "position": "Purchasing Contact",
                    "department": "Procurement",
                    "is_primary": True,
                    "notes": "Fictional demo contact.",
                },
            )
            created["contacts"] += int(contact_created)

        products: list[Product] = []
        for sku, name, description, category_name, price, cost, length_mm, width_mm in PRODUCTS:
            product, was_created = get_or_create(
                db,
                Product,
                {"sku": sku},
                {
                    "sku": sku,
                    "name": name,
                    "description": description,
                    "category_id": categories[category_name].id,
                    "price": Decimal(str(price)),
                    "cost": Decimal(str(cost)),
                    "unit": "sqm",
                    "dimensions": f"{length_mm} x {width_mm} mm",
                    "length_mm": length_mm,
                    "width_mm": width_mm,
                    "is_active": True,
                    "reorder_level": 40,
                    "reorder_quantity": 100,
                },
            )
            products.append(product)
            created["products"] += int(was_created)

        suppliers = []
        for code, name, contact_person, email, city in SUPPLIERS:
            supplier, was_created = get_or_create(
                db,
                Supplier,
                {"code": code},
                {
                    "code": code,
                    "name": name,
                    "contact_person": contact_person,
                    "email": email,
                    "phone": "+92-000-0001000",
                    "address": f"Demo Industrial Area, {city}",
                    "city": city,
                    "state": "Pakistan",
                    "zip_code": "00000",
                    "country": "Pakistan",
                    "notes": "Fictional demo supplier. Email uses the reserved example.com domain.",
                    "is_active": True,
                },
            )
            suppliers.append(supplier)
            created["suppliers"] += int(was_created)

        warehouses = []
        for code, name, city, state, zip_code, manager in WAREHOUSES:
            warehouse, was_created = get_or_create(
                db,
                Warehouse,
                {"code": code},
                {
                    "code": code,
                    "name": name,
                    "address": f"Demo Logistics Park, {city}",
                    "city": city,
                    "state": state,
                    "zip_code": zip_code,
                    "country": "Pakistan",
                    "manager_name": f"{manager} Warehouse Team",
                    "phone": "+92-000-0002000",
                    "email": f"{city.lower()}-warehouse@example.com",
                    "is_active": True,
                },
            )
            warehouses.append(warehouse)
            created["warehouses"] += int(was_created)

        # Seed stock for every demo product in every demo warehouse.
        for product_index, product in enumerate(products):
            for warehouse_index, warehouse in enumerate(warehouses):
                quantity = Decimal(str(120 + (product_index * 17) + (warehouse_index * 35)))
                inventory, was_created = get_or_create(
                    db,
                    Inventory,
                    {"product_id": product.id, "warehouse_id": warehouse.id},
                    {
                        "product_id": product.id,
                        "warehouse_id": warehouse.id,
                        "quantity": quantity,
                        "reserved_quantity": Decimal("0.000"),
                        "location": f"A-{warehouse_index + 1:02d}-{product_index + 1:02d}",
                    },
                )
                created["inventory records"] += int(was_created)

        leads: list[Lead] = []
        for customer_index, source, status_value, priority, estimated_value, notes in LEAD_DEMOS:
            customer = customers[customer_index]
            lead, was_created = get_or_create(
                db,
                Lead,
                {"customer_id": customer.id, "notes": notes},
                {
                    "customer_id": customer.id,
                    "source": source,
                    "status": status_value,
                    "priority": priority,
                    "estimated_value": Decimal(str(estimated_value)),
                    "notes": notes,
                    "assigned_to": admin.id,
                },
            )
            leads.append(lead)
            created["leads"] += int(was_created)

        opportunity_specs = [
            (0, "Lahore Residential Flooring Project", 950000, OpportunityStage.PROPOSAL, 70),
            (1, "Karachi Commercial Tile Supply", 1450000, OpportunityStage.QUALIFICATION, 45),
            (2, "Islamabad Porcelain Renovation", 720000, OpportunityStage.NEGOTIATION, 80),
            (3, "Faisalabad Building Materials Contract", 1100000, OpportunityStage.PROSPECTING, 25),
        ]
        opportunities = []
        for lead_index, title, value, stage, probability in opportunity_specs:
            lead = leads[lead_index]
            opportunity, was_created = get_or_create(
                db,
                Opportunity,
                {"title": title},
                {
                    "lead_id": lead.id,
                    "title": title,
                    "value": Decimal(str(value)),
                    "stage": stage,
                    "probability": probability,
                    "expected_close_date": date.today() + timedelta(days=30 + lead_index * 10),
                    "notes": "Fictional demo opportunity for pipeline testing.",
                    "assigned_to": admin.id,
                },
            )
            opportunities.append(opportunity)
            created["opportunities"] += int(was_created)

        # Create sample sales orders with line items.
        sales_specs = [
            ("SO-DEMO-0001", 1, 0, Decimal("25.000"), OrderStatus.CONFIRMED),
            ("SO-DEMO-0002", 2, 2, Decimal("18.000"), OrderStatus.PROCESSING),
            ("SO-DEMO-0003", 4, 3, Decimal("12.000"), OrderStatus.DELIVERED),
            ("SO-DEMO-0004", 6, 4, Decimal("30.000"), OrderStatus.PENDING),
            ("SO-DEMO-0005", 8, 7, Decimal("10.000"), OrderStatus.SHIPPED),
        ]
        sales_orders = []
        for order_number, customer_index, product_index, quantity, status_value in sales_specs:
            order = db.query(SalesOrder).filter(SalesOrder.order_number == order_number).first()
            if order is None:
                product = products[product_index]
                unit_price = Decimal(str(product.price))
                subtotal = quantity * unit_price
                tax = (subtotal * Decimal("0.05")).quantize(Decimal("0.01"))
                order = SalesOrder(
                    order_number=order_number,
                    customer_id=customers[customer_index].id,
                    order_date=date.today(),
                    status=status_value,
                    subtotal=subtotal,
                    tax=tax,
                    discount=Decimal("0.00"),
                    total=subtotal + tax,
                    shipping_address=customers[customer_index].address,
                    notes="Fictional demo sales order. Currency: PKR.",
                    created_by=admin.id,
                )
                db.add(order)
                db.flush()
                db.add(
                    OrderItem(
                        order_id=order.id,
                        product_id=product.id,
                        quantity=quantity,
                        unit_price=unit_price,
                        discount=Decimal("0.00"),
                        total=subtotal,
                    )
                )
                created["sales orders"] += 1
            sales_orders.append(order)

        # Create purchase orders. These remain pending/ordered; they do not add
        # stock a second time because inventory has already been seeded above.
        purchase_specs = [
            ("PO-DEMO-0001", 0, 0, Decimal("60.000"), PurchaseOrderStatus.ORDERED),
            ("PO-DEMO-0002", 1, 2, Decimal("45.000"), PurchaseOrderStatus.PENDING),
            ("PO-DEMO-0003", 2, 3, Decimal("35.000"), PurchaseOrderStatus.ORDERED),
            ("PO-DEMO-0004", 3, 4, Decimal("50.000"), PurchaseOrderStatus.PENDING),
        ]
        for po_number, supplier_index, product_index, quantity, status_value in purchase_specs:
            order = db.query(PurchaseOrder).filter(PurchaseOrder.po_number == po_number).first()
            if order is None:
                product = products[product_index]
                unit_price = Decimal(str(product.cost))
                subtotal = quantity * unit_price
                tax = (subtotal * Decimal("0.12")).quantize(Decimal("0.01"))
                order = PurchaseOrder(
                    po_number=po_number,
                    supplier_id=suppliers[supplier_index].id,
                    order_date=date.today(),
                    expected_date=date.today() + timedelta(days=14),
                    status=status_value,
                    subtotal=subtotal,
                    tax=tax,
                    total=subtotal + tax,
                    notes="Fictional demo purchase order. Currency: PKR.",
                    created_by=admin.id,
                )
                db.add(order)
                db.flush()
                db.add(
                    PurchaseOrderItem(
                        purchase_order_id=order.id,
                        product_id=product.id,
                        quantity=quantity,
                        unit_price=unit_price,
                        total=subtotal,
                        received_quantity=Decimal("0.000"),
                    )
                )
                created["purchase orders"] += 1

        db.commit()

        print("\nDemo data has been added successfully.")
        print("All records are fictional and intended for local portfolio testing.")
        print("Currency used for product and order sample values: PKR.")
        print("\nNew records created in this run:")
        for label, count in created.items():
            print(f"  {label.title()}: {count}")
        print("\nThe seeder is safe to run again; existing demo records are skipped.")

    except Exception as error:
        db.rollback()
        print(f"Error while seeding demo data: {error}")
        raise
    finally:
        db.close()


if __name__ == "__main__":
    seed_demo_data()
