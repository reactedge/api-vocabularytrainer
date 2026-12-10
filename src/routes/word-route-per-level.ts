import express, {type Application} from 'express';
import {config} from '../config';
import {PerLevelWordHandler} from '../controller/per-level-word-handler';
import {corsOptions} from '../lib/cors-setup';
import {createRouteOperationMiddleware} from '../observability/request-operation-middleware';

export const setupWordRoutePerLevel = (app: Application): void => {
    const router = express.Router();
    const handler = new PerLevelWordHandler();
    const path = '/word-route-per-level';
    router.use(path, corsOptions());
    router.use(path, (_req, res, next) => {
        res.setHeader('Cache-Control', 'no-store');
        next();
    });
    router.get(
        path,
        createRouteOperationMiddleware('vocabularytrainer.words.random'),
        handler.random,
    );
    app.use(config.route.servicePrefix, router);
};
