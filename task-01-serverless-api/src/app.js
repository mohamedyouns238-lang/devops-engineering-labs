const { createHandler } = require('./handler');
const { storage } = require('./dynamo');
exports.lambdaHandler = createHandler(storage);
