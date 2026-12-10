const { DynamoDBClient } = require('@aws-sdk/client-dynamodb');
const { DynamoDBDocumentClient, PutCommand, GetCommand, QueryCommand } = require('@aws-sdk/lib-dynamodb');

const TABLE = process.env.TABLE_NAME || 'orders';
const endpoint = process.env.DYNAMODB_ENDPOINT || 'http://localhost:8000';
// Dummy credentials: this lab only talks to a local endpoint.
const clientConfig = { endpoint, region: 'us-east-1', credentials: { accessKeyId: 'local', secretAccessKey: 'local' } };
const db = DynamoDBDocumentClient.from(new DynamoDBClient(clientConfig));

const keys = (userId, orderId) => ({ PK: `USER#${userId}`, SK: `ORDER#${orderId}` });
const strip = ({ PK, SK, ...order }) => order;

const storage = {
  async create(order) {
    try {
      await db.send(new PutCommand({
        TableName: TABLE,
        Item: { ...keys(order.userId, order.orderId), ...order },
        ConditionExpression: 'attribute_not_exists(PK)', // atomic duplicate protection
      }));
      return true;
    } catch (err) {
      if (err.name === 'ConditionalCheckFailedException') return false;
      throw err;
    }
  },
  async get(userId, orderId) {
    const { Item } = await db.send(new GetCommand({ TableName: TABLE, Key: keys(userId, orderId) }));
    return Item ? strip(Item) : null;
  },
  async list(userId) {
    const { Items = [] } = await db.send(new QueryCommand({
      TableName: TABLE,
      KeyConditionExpression: 'PK = :pk AND begins_with(SK, :sk)',
      ExpressionAttributeValues: { ':pk': `USER#${userId}`, ':sk': 'ORDER#' },
    }));
    return Items.map(strip); // first page only (up to 1 MB)
  },
};

module.exports = { storage, clientConfig, TABLE };
