const { DynamoDBClient, CreateTableCommand } = require('@aws-sdk/client-dynamodb');
const { clientConfig, TABLE } = require('../src/dynamo');

new DynamoDBClient(clientConfig).send(new CreateTableCommand({
  TableName: TABLE,
  BillingMode: 'PAY_PER_REQUEST',
  AttributeDefinitions: [{ AttributeName: 'PK', AttributeType: 'S' }, { AttributeName: 'SK', AttributeType: 'S' }],
  KeySchema: [{ AttributeName: 'PK', KeyType: 'HASH' }, { AttributeName: 'SK', KeyType: 'RANGE' }],
})).then(() => console.log(`table "${TABLE}" created`))
  .catch((e) => { if (e.name === 'ResourceInUseException') console.log('table already exists'); else { console.error(e.message); process.exit(1); } });
