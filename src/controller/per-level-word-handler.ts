import type {Request, Response} from 'express';
import {vocabularyFilePath} from '../lib/vocabulary-file-path';
import {VocabularyDataError} from '../model/words/types';
import {WordStore} from '../model/words/word-store';
import type {Operation} from '../observability/operation';

export class PerLevelWordHandler {
    random = async (req: Request, res: Response): Promise<void> => {
        const operation = res.locals.routeOperation as Operation;
        const {version} = req.query;
        if (typeof version !== 'string' || !/^v[1-9][0-9]*$/.test(version)) {
            operation.complete(400);
            res.status(400).json({
                error: {code: 'invalid_level', message: 'Version must be v followed by a positive integer without leading zeros.'},
            });
            return;
        }

        const file = vocabularyFilePath(`words.${version}.json`);

        try {
            const word = await new WordStore(file).getRandomWord();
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
