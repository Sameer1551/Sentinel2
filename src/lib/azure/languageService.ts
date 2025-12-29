import { AzureKeyCredential, TextAnalyticsClient } from '@azure/ai-text-analytics';
import { azureConfig } from './azureConfig';

// Azure AI Language Client for sentiment analysis and entity recognition
const textAnalyticsClient = new TextAnalyticsClient(
    azureConfig.language.endpoint,
    new AzureKeyCredential(azureConfig.language.key)
);

export interface SentimentResult {
    sentiment: 'positive' | 'negative' | 'neutral' | 'mixed';
    confidenceScores: {
        positive: number;
        neutral: number;
        negative: number;
    };
    sentimentScore: number; // 0-100, lower is more negative
}

/**
 * Analyze sentiment of text (chat messages, voice transcription)
 * Supports 100+ languages automatically
 */
export async function analyzeSentiment(
    text: string,
    language?: string
): Promise<SentimentResult> {
    try {
        const [result] = await textAnalyticsClient.analyzeSentiment([text], language);

        if (result.error) {
            console.error('Sentiment analysis error:', result.error);
            throw new Error(result.error.message);
        }

        // Convert to 0-100 scale (0 = very negative, 100 = very positive)
        const sentimentScore =
            result.confidenceScores.positive * 100 -
            result.confidenceScores.negative * 50;

        return {
            sentiment: result.sentiment,
            confidenceScores: result.confidenceScores,
            sentimentScore: Math.max(0, Math.min(100, sentimentScore)),
        };
    } catch (error) {
        console.error('Error analyzing sentiment:', error);
        throw error;
    }
}

/**
 * Analyze multiple messages in batch for efficiency
 */
export async function analyzeSentimentBatch(
    texts: string[],
    language?: string
): Promise<SentimentResult[]> {
    try {
        const results = await textAnalyticsClient.analyzeSentiment(texts, language);

        return results.map((result: any) => {
            if (result.error) {
                throw new Error(result.error.message);
            }

            const sentimentScore =
                result.confidenceScores.positive * 100 -
                result.confidenceScores.negative * 50;

            return {
                sentiment: result.sentiment,
                confidenceScores: result.confidenceScores,
                sentimentScore: Math.max(0, Math.min(100, sentimentScore)),
            };
        });
    } catch (error) {
        console.error('Error analyzing sentiment batch:', error);
        throw error;
    }
}

/**
 * Extract key phrases from text (e.g., "feeling alone", "can't sleep")
 */
export async function extractKeyPhrases(
    text: string,
    language?: string
): Promise<string[]> {
    try {
        const [result] = await textAnalyticsClient.extractKeyPhrases([text], language);

        if (result.error) {
            throw new Error(result.error.message);
        }

        return result.keyPhrases;
    } catch (error) {
        console.error('Error extracting key phrases:', error);
        throw error;
    }
}

/**
 * Detect language of text automatically
 */
export async function detectLanguage(text: string): Promise<string> {
    try {
        const [result] = await textAnalyticsClient.detectLanguage([text]);

        if (result.error) {
            throw new Error(result.error.message);
        }

        return result.primaryLanguage.iso6391Name;
    } catch (error) {
        console.error('Error detecting language:', error);
        return 'en'; // Default to English
    }
}
