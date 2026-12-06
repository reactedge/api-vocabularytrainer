import type {Request, Response} from 'express';
import path from 'node:path';
import {WordStore} from '../model/words/word-store';
import type {VocabularyLevel} from '../model/words/types';
import {isVocabularyLevel, VocabularyDataError} from '../model/words/types';
import type {Operation} from '../observability/operation';

export class WordHandler {
    constructor(
        private readonly wordStore: WordStore,
        private readonly wordStoreV2: WordStore,
        private readonly wordsDirectory: string,
    ) {}

    random = (req: Request, res: Response): Promise<void> => {
        const {version} = req.query;
        if (version !== undefined && !isVocabularyVersion(version)) {
            const operation = res.locals.routeOperation as Operation;
            operation.complete(400);
            res.status(400).json({
                error: {
                    code: 'invalid_version',
                    message: 'Version must use the format v1, v2, or another numeric version.',
                },
            });
            return Promise.resolve();
        }
        const store = version === undefined ? this.wordStore : this.storeForVersion(version);
        return this.sendRandomWord(res, store);
    };

    randomV2 = async (req: Request, res: Response): Promise<void> => {
        const {level} = req.query;
        if (!isVocabularyLevel(level)) {
            const operation = res.locals.routeOperation as Operation;
            operation.complete(400);
            res.status(400).json({
                error: {
                    code: 'invalid_level',
                    message: 'Level must be beginner, intermediate, or advanced.',
                },
            });
            return;
        }
        res.set('Cache-Control', 'no-store');
        await this.sendRandomWord(res, this.wordStoreV2, level);
    };

    private async sendRandomWord(res: Response, store: WordStore, level?: VocabularyLevel): Promise<void> {
        const operation = res.locals.routeOperation as Operation;
        try {
            const word = await store.getRandomWord(level);
            operation.succeed();
            res.json(word);
        } catch (error) {
            operation.fail(error);
            this.sendDataError(res, error);
        }
    }

    private sendDataError(res: Response, error: unknown): void {
        if (error instanceof VocabularyDataError) {
            res.status(503).json({error: {code: error.code, message: error.message}});
            return;
        }
        res.status(500).json({
            error: {code: 'internal_error', message: 'Unable to retrieve a vocabulary word.'},
        });
    }

    private storeForVersion(version: string): WordStore {
        if (version === 'v2') return this.wordStoreV2;
        return new WordStore(path.join(this.wordsDirectory, `words.${version}.json`));
    }
}

function isVocabularyVersion(value: unknown): value is string {
    return typeof value === 'string' && /^v\d+$/.test(value);
}
