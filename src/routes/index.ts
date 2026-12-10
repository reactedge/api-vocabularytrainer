import type {Application} from 'express';
import {setupStatusRoutes} from './status-router';
import {setupWordRouteMultiLevels} from './word-route-multi-levels';
import {setupWordRoutePerLevel} from './word-route-per-level';

export default function setupRoutes(app: Application): void {
    setupStatusRoutes(app);
    setupWordRoutePerLevel(app);
    setupWordRouteMultiLevels(app);
}
