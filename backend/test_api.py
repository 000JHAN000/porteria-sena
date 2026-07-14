import urllib.request
import urllib.error
import json

# Test users endpoint
print("=== Testing /users/ ===")
try:
    r = urllib.request.urlopen('http://localhost:8000/users/')
    print("OK:", r.read().decode())
except urllib.error.HTTPError as e:
    print(f"HTTP Error {e.code}: {e.read().decode()}")

# Test daily-records endpoint
print("\n=== Testing /daily-records/ ===")
try:
    r = urllib.request.urlopen('http://localhost:8000/daily-records/')
    print("OK:", r.read().decode())
except urllib.error.HTTPError as e:
    print(f"HTTP Error {e.code}: {e.read().decode()}")

# Test creating a user
print("\n=== Creating test user ===")
user_data = json.dumps({
    "full_name": "Juan Perez Garcia",
    "document_id": "1234567890",
    "devices": [
        {"name": "Portatil HP", "unique_code": "SN-HP-001"}
    ]
}).encode()
try:
    req = urllib.request.Request(
        'http://localhost:8000/users/',
        data=user_data,
        headers={'Content-Type': 'application/json'},
        method='POST'
    )
    r = urllib.request.urlopen(req)
    result = json.loads(r.read().decode())
    print("OK:", json.dumps(result, indent=2))
except urllib.error.HTTPError as e:
    print(f"HTTP Error {e.code}: {e.read().decode()}")
