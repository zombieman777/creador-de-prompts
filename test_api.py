import requests
import json

url = "http://localhost:3000/api/evaluate-prompt"
payload = {
    "prompt": "test prompt",
    "exerciseId": 1
}
headers = {
    "Content-Type": "application/json"
}

try:
    response = requests.post(url, json=payload, headers=headers)
    print(f"Status Code: {response.status_code}")
    print("Response Body:")
    print(response.text)
except Exception as e:
    print(f"Error: {e}")
