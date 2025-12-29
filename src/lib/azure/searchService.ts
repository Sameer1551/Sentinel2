import { SearchClient, AzureKeyCredential } from '@azure/search-documents';
import { azureConfig } from './azureConfig';

interface MentalHealthResource {
    id: string;
    title: string;
    description: string;
    type: 'article' | 'hotline' | 'therapist' | 'meditation' | 'support-group' | 'app';
    url?: string;
    phone?: string;
    location?: string;
    language: string;
    tags: string[];
    riskLevel?: 'low' | 'medium' | 'high' | 'critical';
}

// Azure Cognitive Search Client
const searchClient = new SearchClient<MentalHealthResource>(
    azureConfig.search.endpoint,
    azureConfig.search.indexName,
    new AzureKeyCredential(azureConfig.search.key)
);

/**
 * Search for mental health resources in user's language
 * Uses semantic search to understand meaning, not just keywords
 */
export async function searchResources(
    query: string,
    options?: {
        language?: string;
        riskLevel?: 'low' | 'medium' | 'high' | 'critical';
        type?: string;
        limit?: number;
    }
): Promise<MentalHealthResource[]> {
    try {
        const { language = 'en', riskLevel, type, limit = 10 } = options || {};

        // Build filter
        const filters: string[] = [`language eq '${language}'`];
        if (riskLevel) {
            filters.push(`riskLevel eq '${riskLevel} or riskLevel eq 'critical'`);
        }
        if (type) {
            filters.push(`type eq '${type}'`);
        }

        const searchResults = await searchClient.search(query, {
            filter: filters.join(' and '),
            searchMode: 'any',
            queryLanguage: language,
            searchFields: ['title', 'description', 'tags'],
            select: ['id', 'title', 'description', 'type', 'url', 'phone', 'location', 'tags'],
            top: limit,
            includeTotalCount: true,
        });

        const results: MentalHealthResource[] = [];
        for await (const result of searchResults.results) {
            results.push(result.document);
        }

        return results;
    } catch (error) {
        console.error('Error searching resources:', error);
        return [];
    }
}

/**
 * Get crisis resources for user's location and language
 * Prioritized results for high-risk situations
 */
export async function getCrisisResources(
    language: string = 'en',
    country?: string
): Promise<MentalHealthResource[]> {
    try {
        const query = 'crisis suicide hotline emergency support';

        const filters = [
            `language eq '${language}'`,
            `riskLevel eq 'critical'`,
            `type eq 'hotline'`,
        ];

        if (country) {
            filters.push(`location eq '${country}'`);
        }

        const searchResults = await searchClient.search(query, {
            filter: filters.join(' and '),
            searchMode: 'all',
            top: 5,
            orderBy: ['riskLevel desc'], // Crisis resources first
        });

        const results: MentalHealthResource[] = [];
        for await (const result of searchResults.results) {
            results.push(result.document);
        }

        return results;
    } catch (error) {
        console.error('Error getting crisis resources:', error);
        // Return default crisis hotlines
        return [
            {
                id: '988-us',
                title: '988 Suicide & Crisis Lifeline (US)',
                description: '24/7 free and confidential support',
                type: 'hotline',
                phone: '988',
                language: 'en',
                tags: ['crisis', 'suicide', 'usa'],
                riskLevel: 'critical',
            },
        ];
    }
}

/**
 * Get personalized resource recommendations
 * Based on user's key phrases and risk profile
 */
export async function getPersonalizedRecommendations(
    userProfile: {
        keyPhrases: string[];
        riskScore: number;
        language: string;
    }
): Promise<MentalHealthResource[]> {
    try {
        // Build query from key phrases
        const query = userProfile.keyPhrases.join(' ');

        const riskLevel =
            userProfile.riskScore > 70
                ? 'critical'
                : userProfile.riskScore > 50
                    ? 'high'
                    : userProfile.riskScore > 30
                        ? 'medium'
                        : 'low';

        return await searchResources(query, {
            language: userProfile.language,
            riskLevel,
            limit: 8,
        });
    } catch (error) {
        console.error('Error getting personalized recommendations:', error);
        return [];
    }
}
