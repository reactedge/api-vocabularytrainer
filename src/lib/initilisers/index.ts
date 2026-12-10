import type {Application} from 'express';
import setupRoutes from '../../routes';
import {setupTelemetry} from '../../observability/tracing';
import {createRequestOperationMiddleware} from '../../observability/request-operation-middleware';

export async function initialiseApp(app: Application): Promise<void> {
    setupTelemetry(app);
    app.use(createRequestOperationMiddleware('vocabularytrainer.request'));
    setupRoutes(app);
}
