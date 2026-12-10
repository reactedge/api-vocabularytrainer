import {fileURLToPath} from 'node:url';

export function vocabularyFilePath(filename: string): string {
    return fileURLToPath(new URL(`../../cdn/vocabularytrainer/${filename}`, import.meta.url));
}
