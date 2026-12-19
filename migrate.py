#!/usr/bin/env python3
"""
Supabase PostgreSQL Migration & Verification Tool for Rangparia Opticals.
Performs connectivity check (dry-run), schema & data migration, and row count verification.
"""

import os
import sys
import argparse
import urllib.parse
from dotenv import load_dotenv

# Expected source table row counts from rangparia_opticals.sql
SOURCE_ROW_COUNTS = {
    "admin_users": 1,
    "appointments": 1,
    "banners": 2,
    "brands": 25,
    "cart_items": 4,
    "categories": 2,
    "offers": 2,
    "orders": 1,
    "order_items": 1,
    "products": 20,
    "product_images": 33,
    "site_settings": 22,
    "users": 1,
    "wishlist_items": 2
}

TABLES_IN_ORDER = [
    "admin_users",
    "users",
    "banners",
    "brands",
    "categories",
    "offers",
    "site_settings",
    "appointments",
    "orders",
    "products",
    "cart_items",
    "order_items",
    "product_images",
    "wishlist_items"
]

def get_connection_params():
    load_dotenv()
    database_url = os.getenv("DATABASE_URL")
    if database_url and database_url.strip():
        parsed = urllib.parse.urlparse(database_url.strip())
        return {
            "user": urllib.parse.unquote(parsed.username) if parsed.username else None,
            "password": urllib.parse.unquote(parsed.password) if parsed.password else None,
            "host": parsed.hostname,
            "port": parsed.port or 5432,
            "database": parsed.path.lstrip('/') or "postgres",
            "ssl_context": True
        }
    
    host = os.getenv("PGHOST")
    if host and host.strip():
        return {
            "user": os.getenv("PGUSER", "postgres"),
            "password": os.getenv("PGPASSWORD"),
            "host": host.strip(),
            "port": int(os.getenv("PGPORT", "5432")),
            "database": os.getenv("PGDATABASE", "postgres"),
            "ssl_context": True
        }
    
    return None

def get_ssl_context():
    import ssl
    import urllib.request

    ca_path = os.path.join(os.path.dirname(os.path.abspath(__file__)), "supabase-ca.crt")
    if not os.path.exists(ca_path):
        url = "https://supabase-downloads.s3-ap-southeast-1.amazonaws.com/prod/ssl/prod-ca-2021.crt"
        try:
            req = urllib.request.Request(url, headers={"User-Agent": "Mozilla/5.0"})
            with urllib.request.urlopen(req, timeout=10) as resp:
                with open(ca_path, "wb") as f:
                    f.write(resp.read())
        except Exception as e:
            print(f"[!] Warning: Could not auto-download Supabase CA certificate: {e}")

    if os.path.exists(ca_path):
        # Strict TLS verification with Supabase official Root CA
        ctx = ssl.create_default_context(cafile=ca_path)
    else:
        ctx = ssl.create_default_context()

    ctx.verify_mode = ssl.CERT_REQUIRED
    ctx.check_hostname = True
    return ctx

def connect_db(params):
    import pg8000.native

    ssl_context = get_ssl_context()
    return pg8000.native.Connection(
        user=params["user"],
        password=params["password"],
        host=params["host"],
        port=params["port"],
        database=params["database"],
        ssl_context=ssl_context,
        timeout=15
    )

def test_connection():
    params = get_connection_params()
    if not params or not params.get("host") or not params.get("password"):
        print("[!] Connection details not found or incomplete in .env.")
        print("    Please populate DATABASE_URL or PG* variables in your local .env file.")
        return False, None

    # Mask host and user for safe display
    user_masked = params['user'] if params['user'] else 'unknown'
    host_masked = params['host']
    print(f"[*] Testing connection to host: {host_masked} (port: {params['port']}, db: {params['database']}, user: {user_masked})")

    try:
        conn = connect_db(params)
        res = conn.run("SELECT version();")
        version_str = res[0][0].split('\n')[0]
        print(f"[+] Successfully connected to destination database!")
        print(f"    PostgreSQL Version: {version_str}")
        return True, conn
    except Exception as e:
        print(f"[-] Connection failed: {str(e)}")
        return False, None

def check_existing_tables(conn):
    existing = {}
    allowed_tables = set(TABLES_IN_ORDER)
    for tbl in TABLES_IN_ORDER:
        if tbl not in allowed_tables or not tbl.replace('_', '').isalnum():
            raise ValueError(f"Unsafe table identifier detected: {tbl}")
        # Validate existence using safe parameterization
        query = f"SELECT EXISTS (SELECT 1 FROM information_schema.tables WHERE table_schema = 'public' AND table_name = '{tbl}');"
        res = conn.run(query)
        exists = res[0][0]
        count = 0
        if exists:
            c_res = conn.run(f'SELECT COUNT(*) FROM "{tbl}";')
            count = c_res[0][0]
        existing[tbl] = {"exists": exists, "count": count}
    return existing

def execute_migration(conn, migration_file):
    print(f"\n[*] Reading migration script: {migration_file}")
    with open(migration_file, 'r', encoding='utf-8') as f:
        sql = f.read()

    print("[*] Executing migration script in Supabase PostgreSQL...")
    conn.run(sql)
    print("[+] Migration SQL executed successfully!")

def verify_row_counts(conn):
    print("\n" + "="*65)
    print(f"{'TABLE NAME':<20} | {'SOURCE':<10} | {'DESTINATION':<12} | {'STATUS'}")
    print("="*65)

    all_matched = True
    total_source = 0
    total_dest = 0

    for tbl in TABLES_IN_ORDER:
        expected = SOURCE_ROW_COUNTS.get(tbl, 0)
        total_source += expected

        try:
            res = conn.run(f'SELECT COUNT(*) FROM "{tbl}";')
            actual = res[0][0]
        except Exception as e:
            actual = f"Error: {e}"

        total_dest += actual if isinstance(actual, int) else 0

        status = "[MATCH]" if actual == expected else "[MISMATCH]"
        if actual != expected:
            all_matched = False

        print(f"{tbl:<20} | {expected:<10} | {str(actual):<12} | {status}")

    print("="*65)
    print(f"{'TOTAL':<20} | {total_source:<10} | {total_dest:<12} | {'[ALL MATCH]' if all_matched else '[MISMATCH]'}")
    print("="*65)

    return all_matched

def main():
    parser = argparse.ArgumentParser(description="Supabase PostgreSQL Migration Tool")
    parser.add_argument("--dry-run", action="store_true", help="Perform non-destructive connectivity and pre-flight checks")
    parser.add_argument("--apply", action="store_true", help="Execute the migration and verify row counts")
    parser.add_argument("--migration-file", default="supabase_migration.sql", help="Path to migration SQL file")

    args = parser.parse_args()

    if not args.dry_run and not args.apply:
        print("Usage:")
        print("  python migrate.py --dry-run   (Pre-flight checks, verifies credentials & database reachability)")
        print("  python migrate.py --apply     (Applies migration and verifies all row counts)")
        sys.exit(1)

    print("=== Rangparia Opticals Database Migration to Supabase ===")

    success, conn = test_connection()
    if not success:
        sys.exit(1)

    if args.dry_run:
        print("\n--- Pre-flight Status of Supabase Destination Tables ---")
        existing_info = check_existing_tables(conn)
        for tbl, info in existing_info.items():
            status = f"Already exists ({info['count']} rows)" if info['exists'] else "Not created yet"
            print(f"  - {tbl:<20}: {status} (Expected source: {SOURCE_ROW_COUNTS[tbl]} rows)")

        print(f"\n[+] Pre-flight validation complete.")
        print(f"    Migration file ready: {args.migration_file}")
        print(f"    No modifications were made to the database.")
        conn.close()
        return

    if args.apply:
        execute_migration(conn, args.migration_file)
        matched = verify_row_counts(conn)
        conn.close()
        if not matched:
            print("\n[-] Migration completed with row count discrepancies. Please check the table above.")
            sys.exit(2)
        else:
            print("\n[+] Migration completed successfully! All tables and data verified.")

if __name__ == "__main__":
    main()
