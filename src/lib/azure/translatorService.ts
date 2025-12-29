import axios from 'axios';
import { azureConfig } from './azureConfig';

const TRANSLATOR_API_VERSION = '3.0';

export interface TranslationResult {
    originalText: string;
    translatedText: string;
    detectedLanguage?: string;
    fromLanguage: string;
    toLanguage: string;
}

/**
 * Translate text using Azure Translator (REST API)
 * Supports 100+ languages
 */
export async function translateText(
    text: string,
    toLanguage: string,
    fromLanguage?: string
): Promise<TranslationResult> {
    try {
        const endpoint = `https://api.cognitive.microsofttranslator.com/translate`;

        const params = new URLSearchParams({
            'api-version': TRANSLATOR_API_VERSION,
            to: toLanguage,
        });

        if (fromLanguage) {
            params.append('from', fromLanguage);
        }

        const response = await axios.post(
            `${endpoint}?${params.toString()}`,
            [{ text }],
            {
                headers: {
                    'Ocp-Apim-Subscription-Key': azureConfig.translator.key,
                    'Ocp-Apim-Subscription-Region': azureConfig.translator.region,
                    'Content-Type': 'application/json',
                },
            }
        );

        const result = response.data[0];
        const translation = result.translations[0];

        return {
            originalText: text,
            translatedText: translation.text,
            detectedLanguage: result.detectedLanguage?.language,
            fromLanguage: fromLanguage || result.detectedLanguage?.language || 'unknown',
            toLanguage: translation.to,
        };
    } catch (error) {
        console.error('Error translating text:', error);
        throw error;
    }
}

/**
 * Translate multiple texts in batch
 */
export async function translateBatch(
    texts: string[],
    toLanguage: string,
    fromLanguage?: string
): Promise<TranslationResult[]> {
    try {
        const endpoint = `https://api.cognitive.microsofttranslator.com/translate`;

        const params = new URLSearchParams({
            'api-version': TRANSLATOR_API_VERSION,
            to: toLanguage,
        });

        if (fromLanguage) {
            params.append('from', fromLanguage);
        }

        const requestBody = texts.map((text) => ({ text }));

        const response = await axios.post(
            `${endpoint}?${params.toString()}`,
            requestBody,
            {
                headers: {
                    'Ocp-Apim-Subscription-Key': azureConfig.translator.key,
                    'Ocp-Apim-Subscription-Region': azureConfig.translator.region,
                    'Content-Type': 'application/json',
                },
            }
        );

        return response.data.map((result: any, index: number) => ({
            originalText: texts[index],
            translatedText: result.translations[0].text,
            detectedLanguage: result.detectedLanguage?.language,
            fromLanguage: fromLanguage || result.detectedLanguage?.language || 'unknown',
            toLanguage: result.translations[0].to,
        }));
    } catch (error) {
        console.error('Error translating batch:', error);
        throw error;
    }
}

/**
 * Detect language of text
 */
export async function detectLanguageTranslator(text: string): Promise<{
    language: string;
    confidence: number;
}> {
    try {
        const endpoint = `https://api.cognitive.microsofttranslator.com/detect`;

        const params = new URLSearchParams({
            'api-version': TRANSLATOR_API_VERSION,
        });

        const response = await axios.post(
            `${endpoint}?${params.toString()}`,
            [{ text }],
            {
                headers: {
                    'Ocp-Apim-Subscription-Key': azureConfig.translator.key,
                    'Ocp-Apim-Subscription-Region': azureConfig.translator.region,
                    'Content-Type': 'application/json',
                },
            }
        );

        const result = response.data[0];
        return {
            language: result.language,
            confidence: result.score,
        };
    } catch (error) {
        console.error('Error detecting language:', error);
        return { language: 'en', confidence: 0 };
    }
}

/**
 * Get list of supported languages
 */
export async function getSupportedLanguages(): Promise<Record<string, { name: string; nativeName: string }>> {
    try {
        const response = await axios.get(
            `https://api.cognitive.microsofttranslator.com/languages?api-version=${TRANSLATOR_API_VERSION}&scope=translation`
        );

        return response.data.translation;
    } catch (error) {
        console.error('Error getting supported languages:', error);
        return {};
    }
}
