#!/usr/bin/env python3
import os
import zipfile

ROOT = "/app/applet"
EXPORTS = os.path.join(ROOT, "exports")
os.makedirs(EXPORTS, exist_ok=True)

# 1. Frontend dist bundle (for Hostinger public_html or subfolder)
dist_dir = os.path.join(ROOT, "dist")
frontend_zip = os.path.join(EXPORTS, "frontend.zip")
print(f"Building {frontend_zip} from {dist_dir}...")
with zipfile.ZipFile(frontend_zip, "w", zipfile.ZIP_DEFLATED) as zf:
    # Add .htaccess
    htaccess = os.path.join(ROOT, "public", ".htaccess")
    if os.path.exists(htaccess):
        zf.write(htaccess, ".htaccess")
    for root, dirs, files in os.walk(dist_dir):
        for f in files:
            full_path = os.path.join(root, f)
            arcname = os.path.relpath(full_path, dist_dir)
            zf.write(full_path, arcname)

# 2. Hostinger Frontend Source
frontend_source_zip = os.path.join(EXPORTS, "hostinger-frontend-source.zip")
print(f"Building {frontend_source_zip}...")
frontend_files = [
    "package.json",
    "vite.config.js",
    "index.html",
    "jsconfig.json",
    "vercel.json",
    ".env.production",
]
with zipfile.ZipFile(frontend_source_zip, "w", zipfile.ZIP_DEFLATED) as zf:
    for f in frontend_files:
        p = os.path.join(ROOT, f)
        if os.path.exists(p):
            zf.write(p, f)
    for folder in ["src", "public"]:
        f_dir = os.path.join(ROOT, folder)
        for root, dirs, files in os.walk(f_dir):
            for file in files:
                full_path = os.path.join(root, file)
                arcname = os.path.relpath(full_path, ROOT)
                zf.write(full_path, arcname)

# 3. Backend bundle (for Hostinger Node.js app)
backend_zip = os.path.join(EXPORTS, "backend.zip")
hostinger_backend_zip = os.path.join(EXPORTS, "hostinger-backend.zip")
print(f"Building {backend_zip} & {hostinger_backend_zip}...")

backend_files = [
    "server.js",
    "package.json",
    "ecosystem.config.cjs",
    ".env.example",
    ".nvmrc",
    os.path.join("src", "data", "seedData.js"),
    os.path.join("src", "utils", "excel.js"),
]

for out_zip in [backend_zip, hostinger_backend_zip]:
    with zipfile.ZipFile(out_zip, "w", zipfile.ZIP_DEFLATED) as zf:
        for f in backend_files:
            p = os.path.join(ROOT, f)
            if os.path.exists(p):
                zf.write(p, f)
        for folder in ["server", "api"]:
            f_dir = os.path.join(ROOT, folder)
            for root, dirs, files in os.walk(f_dir):
                for file in files:
                    full_path = os.path.join(root, file)
                    arcname = os.path.relpath(full_path, ROOT)
                    zf.write(full_path, arcname)

print("All export zip packages successfully generated!")
