import requests
import json

url = "http://localhost:8000/api/auth/register/"
data = {
    "username": "testuser123",
    "email": "test@example.com",
    "password": "test123456",
    "first_name": "Test",
    "last_name": "User",
    "role": "STUDENT"
}

try:
    response = requests.post(url, json=data)
    print(f"Status Code: {response.status_code}")
    print(f"Response: {response.text}")
    print(f"Headers: {response.headers}")
except Exception as e:
    print(f"Error: {e}")
