/** OpenAPI description of the public REST API. */
export const OPENAPI = (site: string) => ({
  openapi: '3.1.0',
  info: { title: 'Slidelore API', version: '0.1.0', description: 'Find proven slide layouts and build designed, editable decks. Free, no key. Also available as an MCP server at /mcp.' },
  servers: [{ url: site }],
  paths: {
    '/v1/search': {
      get: {
        summary: 'Find slide layouts for what a slide needs to say',
        parameters: [
          { name: 'q', in: 'query', required: true, schema: { type: 'string', maxLength: 200 }, example: 'show revenue growth' },
          { name: 'intent', in: 'query', schema: { type: 'string', enum: ['opener', 'numbers', 'structure', 'people', 'product', 'story', 'teaching', 'closer'] } },
          { name: 'style', in: 'query', schema: { type: 'string' } },
          { name: 'limit', in: 'query', schema: { type: 'integer', minimum: 1, maximum: 20 } },
        ],
        responses: { 200: { description: 'Matching layouts with fields, a sample and preview links' } },
      },
    },
    '/v1/patterns': { get: { summary: 'List every layout', responses: { 200: { description: 'Layouts with their fields' } } } },
    '/v1/patterns/{id}': { get: { summary: 'One layout in full', parameters: [{ name: 'id', in: 'path', required: true, schema: { type: 'string' } }, { name: 'style', in: 'query', schema: { type: 'string' } }], responses: { 200: { description: 'Layout details' }, 404: { description: 'Unknown layout' } } } },
    '/v1/styles': { get: { summary: 'List every style', responses: { 200: { description: 'Styles with colours, fonts and mood' } } } },
    '/v1/compose': {
      post: {
        summary: 'Build a deck and get a link to preview and download it',
        requestBody: {
          required: true,
          content: {
            'application/json': {
              schema: {
                type: 'object',
                properties: {
                  style: { type: 'string' },
                  title: { type: 'string', maxLength: 120 },
                  slides: { type: 'array', maxItems: 60, items: { type: 'object', required: ['pattern'], properties: { pattern: { type: 'string' }, content: { type: 'object' }, notes: { type: 'string' } } } },
                  outline: { type: 'string', description: 'Markdown outline instead of slides' },
                },
              },
            },
          },
        },
        responses: { 201: { description: 'Deck stored; returns its id and url' }, 400: { description: 'Invalid style, layout or body' } },
      },
    },
    '/v1/decks/{id}': { get: { summary: 'A stored deck', parameters: [{ name: 'id', in: 'path', required: true, schema: { type: 'string' } }], responses: { 200: { description: 'Deck JSON' }, 404: { description: 'Not found' } } } },
    '/mcp': { post: { summary: 'MCP server (Streamable HTTP, stateless)', responses: { 200: { description: 'JSON-RPC response' } } } },
  },
})
