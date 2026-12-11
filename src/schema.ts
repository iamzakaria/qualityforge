import { Ajv } from 'ajv';
const ajv = new Ajv();
export const validProducts = ajv.compile({
  type: 'array',
  items: {
    type: 'object',
    required: ['id', 'name', 'price'],
    additionalProperties: false,
    properties: {
      id: { type: 'integer' },
      name: { type: 'string' },
      price: { type: 'number', minimum: 0 },
    },
  },
});
