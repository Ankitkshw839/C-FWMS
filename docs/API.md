# API Documentation - C-FWMS

Base URL: `http://localhost:5000/api`

## Authentication

All endpoints except `/auth/login` require a JWT token in the Authorization header:
```
Authorization: Bearer <your-token>
```

---

## Authentication Endpoints

### POST /auth/login
Login to the system

**Request Body:**
```json
{
  "email": "admin@canteen.com",
  "password": "admin123"
}
```

**Response:**
```json
{
  "success": true,
  "message": "Login successful",
  "data": {
    "user": {
      "id": 1,
      "name": "Admin User",
      "email": "admin@canteen.com",
      "role": "ADMIN"
    },
    "token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9..."
  }
}
```

### POST /auth/register
Register new user (Admin only)

**Headers:** `Authorization: Bearer <token>`

**Request Body:**
```json
{
  "name": "New Staff",
  "email": "staff2@canteen.com",
  "password": "password123",
  "role": "STAFF"
}
```

---

## Menu Endpoints

### GET /menu/all
Get all menu items

**Response:**
```json
{
  "success": true,
  "message": "Menu items retrieved successfully",
  "data": [
    {
      "id": 1,
      "itemName": "Idli",
      "category": "Main Course",
      "calories": 150,
      "createdAt": "2024-01-01T00:00:00.000Z",
      "updatedAt": "2024-01-01T00:00:00.000Z"
    }
  ]
}
```

### POST /menu/create
Create new menu item (Admin only)

**Request Body:**
```json
{
  "itemName": "Dosa",
  "category": "Main Course",
  "calories": 200
}
```

### PUT /menu/update/:id
Update menu item (Admin only)

**Request Body:**
```json
{
  "itemName": "Masala Dosa",
  "calories": 250
}
```

### DELETE /menu/delete/:id
Delete menu item (Admin only)

---

## Meals Endpoints

### GET /meals/types
Get all meal types

**Response:**
```json
{
  "success": true,
  "data": [
    {
      "id": 1,
      "mealType": "Breakfast",
      "timeSlot": "07:00-09:00"
    },
    {
      "id": 2,
      "mealType": "Lunch",
      "timeSlot": "12:00-14:00"
    }
  ]
}
```

### GET /meals/menu/:mealId
Get menu items for a specific meal

**Response:**
```json
{
  "success": true,
  "data": {
    "meal": {
      "id": 1,
      "mealType": "Breakfast",
      "timeSlot": "07:00-09:00"
    },
    "menuItems": [
      {
        "id": 1,
        "itemName": "Idli",
        "category": "Main Course",
        "calories": 150
      }
    ]
  }
}
```

---

## Preparation Endpoints

### POST /preparation/add
Add daily preparation

**Request Body:**
```json
{
  "mealId": 1,
  "itemName": "Idli",
  "date": "2024-01-15",
  "quantityPrepared": 50.5,
  "unit": "kg"
}
```

### GET /preparation/by-date
Get preparations by date

**Query Parameters:**
- `date` (required): Date in YYYY-MM-DD format

**Example:** `/preparation/by-date?date=2024-01-15`

### GET /preparation/:id
Get preparation by ID

---

## Consumption Endpoints

### POST /consumption/add
Add consumption data

**Request Body:**
```json
{
  "prepId": 1,
  "studentsServed": 200,
  "quantityConsumed": 45.5,
  "date": "2024-01-15"
}
```

### GET /consumption/by-date
Get consumption by date

**Query Parameters:**
- `date` (required): Date in YYYY-MM-DD format

---

## Waste Endpoints

### POST /waste/add
Log waste (auto-calculates waste percentage)

**Request Body:**
```json
{
  "prepId": 1,
  "leftoverQuantity": 5.0,
  "date": "2024-01-15",
  "notes": "Over-prepared due to expected crowd"
}
```

**Response:**
```json
{
  "success": true,
  "data": {
    "id": 1,
    "prepId": 1,
    "leftoverQuantity": 5.0,
    "wastePercent": 10.0,
    "notes": "Over-prepared due to expected crowd"
  }
}
```

### GET /waste/by-date
Get waste logs by date

**Query Parameters:**
- `date` (required): Date in YYYY-MM-DD format

### GET /waste/summary
Get waste summary for date range

**Query Parameters:**
- `startDate` (optional): Start date in YYYY-MM-DD format
- `endDate` (optional): End date in YYYY-MM-DD format

**Default:** Last 7 days

---

## Inventory Endpoints

### GET /inventory/all
Get all inventory items

### POST /inventory/add
Add inventory item

**Request Body:**
```json
{
  "name": "Rice",
  "stockQuantity": 500,
  "unit": "kg",
  "minThreshold": 50
}
```

### PUT /inventory/update/:id
Update inventory item

**Request Body:**
```json
{
  "stockQuantity": 450,
  "minThreshold": 60
}
```

### GET /inventory/low-stock
Get items below minimum threshold

### DELETE /inventory/delete/:id
Delete inventory item (Admin only)

---

## Reports Endpoints

### GET /reports/daily-dashboard
Get comprehensive dashboard data

**Response:**
```json
{
  "success": true,
  "data": {
    "todayStats": {
      "totalPrepared": 300.5,
      "totalConsumed": 270.2,
      "totalWaste": 30.3,
      "avgWastePercent": 10.08,
      "studentsServed": 450
    },
    "wasteTrend": [
      {
        "date": "2024-01-10",
        "waste": 25.5,
        "wastePercent": 8.5
      }
    ],
    "consumptionTrend": [
      {
        "date": "2024-01-10",
        "consumed": 280.5,
        "students": 420
      }
    ],
    "lowStockAlerts": [
      {
        "id": 1,
        "name": "Rice",
        "stockQuantity": 45,
        "unit": "kg",
        "minThreshold": 50
      }
    ]
  }
}
```

### GET /reports/top-wasted-items
Get top wasted items

**Query Parameters:**
- `limit` (optional, default: 5): Number of items to return

### GET /reports/monthly-waste
Get monthly waste report

**Query Parameters:**
- `month` (optional, format: YYYY-MM): Month to analyze

**Default:** Current month

### GET /reports/predict-demand
Predict next day demand using 7-day moving average

**Response:**
```json
{
  "success": true,
  "data": {
    "predictionDate": "2024-01-16",
    "method": "7-day moving average",
    "predictions": [
      {
        "mealType": "Breakfast",
        "itemName": "Idli",
        "predictedQuantity": 48.5,
        "unit": "kg",
        "basedOnDays": 7,
        "confidence": "High"
      }
    ]
  }
}
```

---

## Error Responses

All errors follow this format:

```json
{
  "success": false,
  "message": "Error description",
  "errors": [
    {
      "field": "email",
      "message": "Invalid email format"
    }
  ]
}
```

### Common HTTP Status Codes

- `200` - Success
- `201` - Created
- `400` - Bad Request (validation error)
- `401` - Unauthorized (invalid/missing token)
- `403` - Forbidden (insufficient permissions)
- `404` - Not Found
- `409` - Conflict (duplicate entry)
- `500` - Internal Server Error

---

## Testing with cURL

### Login
```bash
curl -X POST http://localhost:5000/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{"email":"admin@canteen.com","password":"admin123"}'
```

### Get Dashboard (with token)
```bash
curl http://localhost:5000/api/reports/daily-dashboard \
  -H "Authorization: Bearer YOUR_TOKEN_HERE"
```

### Add Menu Item
```bash
curl -X POST http://localhost:5000/api/menu/create \
  -H "Authorization: Bearer YOUR_TOKEN_HERE" \
  -H "Content-Type: application/json" \
  -d '{"itemName":"Samosa","category":"Snacks","calories":250}'
```
