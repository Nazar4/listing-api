# Listing Statistics API

A microservice for collecting, aggregating, storing, and retrieving listing statistics. The service tracks two key metrics: listing views and phone number views.

## Features

- Track listing view events
- Track phone number view events
- Aggregate statistics per listing (autoId)
- RESTful API with JSON format
- MySQL database storage
- Docker containerization

## Prerequisites

- Docker and Docker Compose
- Node.js 22+ (for local development)
- pnpm 10+ (for local development)

## Quick Start

### 1. Clone and Setup Environment

```bash
# Clone the repository
git clone <repository-url>
cd listing-api

# Create .env file from example
cp .env.example .env
```

Edit `.env` file with your configuration:

```env
# Server
NODE_ENV=development
PORT=3000

# Database
DB_HOST=localhost
DB_PORT=3306
DB_USERNAME=appuser
DB_PASSWORD=apppassword
DB_ROOT_PASSWORD=rootpassword
DB_NAME=listing
```

### 2. Start with Docker Compose (Recommended)

```bash
# Start all services (MySQL + API)
docker-compose up -d
```

The API will be available at `http://localhost:3000`.

### 3. Local Development (Alternative)

```bash
# Start only MySQL with Docker
docker-compose up -d mysql

# Install dependencies
pnpm install

# Run database migrations
pnpm db:migrate

# Start development server
pnpm dev
```

## Database Migrations

Migrations are stored as plain SQL files in the `migrations/` folder. The migration runner script executes all `.sql` files in alphabetical order.

### Running Migrations

```bash
# Run all pending migrations
pnpm db:migrate
```

## API Endpoints

### Health Check

Check the service health status.

```bash
GET /health
```

**Response:**

```json
{
  "status": "healthy",
  "timestamp": "2024-01-28T10:00:00.000Z",
  "services": {
    "database": "connected"
  }
}
```

### Get All Statistics

Retrieve statistics for all listings.

```bash
GET /api/v1/statistics
```

**Response:**

```json
{
  "success": true,
  "data": [
    {
      "autoId": "ABC123",
      "listingViewCount": 150,
      "phoneViewCount": 25,
      "createdAt": "2024-01-28T10:00:00.000Z",
      "updatedAt": "2024-01-28T12:00:00.000Z"
    }
  ]
}
```

### Get Statistics by AutoId

Retrieve statistics for a specific listing.

```bash
GET /api/v1/statistics/:autoId
```

**Example:**

```bash
curl http://localhost:3000/api/v1/statistics/ABC123
```

**Response:**

```json
{
  "success": true,
  "data": {
    "autoId": "ABC123",
    "listingViewCount": 150,
    "phoneViewCount": 25,
    "createdAt": "2024-01-28T10:00:00.000Z",
    "updatedAt": "2024-01-28T12:00:00.000Z"
  }
}
```

**Error Response (404):**

```json
{
  "success": false,
  "error": {
    "message": "Statistics not found for autoId: XYZ789",
    "code": "NOT_FOUND"
  }
}
```

### Record Single Event

Record a single statistics event (listing view or phone view).

```bash
POST /api/v1/statistics
Content-Type: application/json
```

**Request Body:**

```json
{
  "autoId": "ABC123",
  "eventType": "listing_view"
}
```

Valid `eventType` values:
- `listing_view` - Opening a listing
- `phone_view` - Opening the owner's phone number

**Example:**

```bash
# Record a listing view
curl -X POST http://localhost:3000/api/v1/statistics \
  -H "Content-Type: application/json" \
  -d '{"autoId": "ABC123", "eventType": "listing_view"}'

# Record a phone view
curl -X POST http://localhost:3000/api/v1/statistics \
  -H "Content-Type: application/json" \
  -d '{"autoId": "ABC123", "eventType": "phone_view"}'
```

**Response:**

```json
{
  "success": true,
  "data": {
    "autoId": "ABC123",
    "eventType": "listing_view",
    "recorded": true
  }
}
```

### Record Batch Events

Record multiple statistics events at once.

```bash
POST /api/v1/statistics/batch
Content-Type: application/json
```

**Request Body:**

```json
{
  "autoId": "ABC123",
  "events": ["listing_view", "phone_view"]
}
```

**Example:**

```bash
curl -X POST http://localhost:3000/api/v1/statistics/batch \
  -H "Content-Type: application/json" \
  -d '{"autoId": "ABC123", "events": ["listing_view", "phone_view"]}'
```

**Response:**

```json
{
  "success": true,
  "data": {
    "autoId": "ABC123",
    "eventsRecorded": ["listing_view", "phone_view"]
  }
}
```

## Error Responses

All endpoints return standardized error responses:

```json
{
  "success": false,
  "error": {
    "message": "Error description",
    "code": "ERROR_CODE"
  }
}
```
