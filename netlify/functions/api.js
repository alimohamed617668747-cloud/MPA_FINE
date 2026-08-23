import serverless from 'serverless-http';
import { app, connectDatabase } from '../../server.js';

const expressHandler = serverless(app);

export const handler = async (event, context) => {
  context.callbackWaitsForEmptyEventLoop = false;
  try {
    await connectDatabase();
    // Netlify may pass either the rewritten /api path or the full function URL.
    // Normalize both forms so Express always receives the routes declared in server.js.
    const normalizedEvent = { ...event };
    if (normalizedEvent.path) {
      normalizedEvent.path = normalizedEvent.path.replace(/^\/\.netlify\/functions\/api/, '') || '/';
    }
    if (normalizedEvent.rawPath) {
      normalizedEvent.rawPath = normalizedEvent.rawPath.replace(/^\/\.netlify\/functions\/api/, '') || '/';
    }
    return await expressHandler(normalizedEvent, context);
  } catch (error) {
    console.error('PortSafe API startup failed:', error);
    return {
      statusCode: 503,
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ error: 'The PortSafe service could not connect to its database. Check the Netlify environment configuration.' }),
    };
  }
};
