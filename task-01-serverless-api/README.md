# Task 1: Serverless REST API and NoSQL Data Modeling

Lambda-style orders API defined with AWS SAM, storing data in DynamoDB. Local only: **never run `sam deploy`**. No AWS account needed.

| Route | Success | Errors |
|---|---|---|
| `POST /users/{userId}/orders` | 201 | 400 invalid input, 409 duplicate |
| `GET /users/{userId}/orders/{orderId}` | 200 | 404 missing |
| `GET /users/{userId}/orders` | 200 | 400 invalid id |

## Key design

| Key | Value | Why |
|---|---|---|
| Partition key `PK` | `USER#<userId>` | All of a user's orders sit together and can be queried without a scan |
| Sort key `SK` | `ORDER#<orderId>` | Unique per user; `begins_with` leaves room for other item types |

Duplicates are rejected atomically with `attribute_not_exists(PK)`.

## Run without containers
```bash
# No package installation is needed for the mock adapter.
npm test            # unit tests, mock storage
npm run invoke      # sample API Gateway events in events/
```

## Run with SAM and DynamoDB Local (needs Docker and SAM CLI)
```bash
docker compose up -d
npm ci && npm run create-table && npm run test:integration
sam build
sam local start-api --docker-network sam-local --env-vars env.json
curl -i -X POST http://127.0.0.1:3000/users/u1/orders -d '{"orderId":"o-1","item":"keyboard","quantity":2}'
curl -i http://127.0.0.1:3000/users/u1/orders/o-1
```

## Limits of local emulation
Not covered: IAM permissions (`DynamoDBCrudPolicy` is never enforced), API Gateway throttling, auth and mapping behaviour, Lambda cold starts, concurrency and real memory limits, DynamoDB capacity throttling, replication and latency.
