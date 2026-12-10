import type {Request, Response} from 'express';
import {vocabularyFilePath} from '../lib/vocabulary-file-path';
import {VocabularyDataError} from '../model/words/types';
import {WordStore} from '../model/words/word-store';
import type {Operation} from '../observability/operation';

export class MultiLevelWordHandler {
    private readonly store = new WordStore(vocabularyFilePath('word.multi.json'));

    random = async (req: Request, res: Response): Promise<void> => {
        const operation = res.locals.routeOperation as Operation;
        const {level} = req.query;
        if (level !== 'beginner' && level !== 'intermediate' && level !== 'advanced') {
            operation.complete(400);
            res.status(400).json({
                error: {code: 'invalid_level', message: 'Level must be beginner, intermediate, or advanced.'},
            });
            return;
        }

        try {
            const word = await this.store.getRandomWord(level);
            operation.succeed();
            res.json(word);
        } catch (error) {
            operation.fail(error);
            if (error instanceof VocabularyDataError) {
                res.status(503).json({error: {code: error.code, message: error.message}});
                return;
            }
            res.status(500).json({
                error: {code: 'internal_error', message: 'Unable to retrieve a vocabulary word.'},
            });
        }
    };
}
