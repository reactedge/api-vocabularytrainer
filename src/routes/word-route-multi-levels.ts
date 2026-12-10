import express, {type Application} from 'express';
import {config} from '../config';
import {MultiLevelWordHandler} from '../controller/multi-level-word-handler';
import {corsOptions} from '../lib/cors-setup';
import {createRouteOperationMiddleware} from '../observability/request-operation-middleware';

export const setupWordRouteMultiLevels = (app: Application): void => {
    const router = express.Router();
    const handler = new MultiLevelWordHandler();
    const path = '/word-route-multi-levels';
    router.use(path, corsOptions());
    router.use(path, (_req, res, next) => {
        res.setHeader('Cache-Control', 'no-store');
        next();
    });
    router.get(
        path,
        createRouteOperationMiddleware('vocabularytrainer.words.v2.random'),
        handler.random,
    );
    app.use(config.route.servicePrefix, router);
};
