import dotenv from 'dotenv';

dotenv.config({quiet: true});

export const config = {
    port: Number(process.env.PORT ?? '8000'),
    frontendUrl: process.env.FRONTEND_URL ??
        'http://localhost:5173,http://127.0.0.1:5173',
    route: {servicePrefix: ''},
    observability: {
        otelHost: process.env.OTEL_HOST ?? 'http://localhost:4318',
        serviceName: process.env.OTEL_SERVICE_NAME ?? 'reactedge-vocabularytrainer',
    },
};
