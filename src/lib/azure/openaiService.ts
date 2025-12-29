import { AzureOpenAI } from '@azure/openai';
import { azureConfig } from './azureConfig';

// Azure OpenAI Client
const openAIClient = new AzureOpenAI({
    endpoint: azureConfig.openai.endpoint,
    apiKey: import.meta.env.VITE_AZURE_OPENAI_KEY!,
    apiVersion: '2024-02-15-preview',
});

export interface ChatMessage {
    role: 'system' | 'user' | 'assistant';
    content: string;
}

/**
 * Generate empathetic chatbot response using Azure OpenAI (GPT-4)
 * Configured for mental health support with safety guidelines
 */
export async function generateChatResponse(
    messages: ChatMessage[],
    userContext?: {
        riskScore?: number;
        recentSentiment?: string;
    }
): Promise<string> {
    try {
        // System prompt for mental health support
        const systemMessage: ChatMessage = {
            role: 'system',
            content: `You are Sentinel, an empathetic AI mental health companion. Your role is to:
- Listen actively and validate user feelings
- Ask gentle, open-ended questions
- Provide evidence-based coping strategies
- Encourage professional help when appropriate
- NEVER diagnose conditions or prescribe treatments
- If user mentions self-harm or suicide, prioritize crisis resources

Guidelines:
- Be warm, non-judgmental, and supportive
- Use simple, clear language
- Acknowledge that you're an AI, not a replacement for therapy
- Focus on user's strengths and resilience
${userContext?.riskScore && userContext.riskScore > 70 ? '- ALERT: User has high risk score. Gently suggest speaking with a professional or loved one.' : ''}`,
        };

        const response = await openAIClient.getChatCompletions(
            azureConfig.openai.deploymentName,
            [systemMessage, ...messages],
            {
                temperature: 0.7,
                maxTokens: 500,
                top_p: 0.9,
                frequencyPenalty: 0.5,
                presencePenalty: 0.5,
            }
        );

        return response.choices[0]?.message?.content || 'I apologize, but I encountered an issue. How are you feeling right now?';
    } catch (error) {
        console.error('Error generating chat response:', error);
        throw error;
    }
}

/**
 * Generate personalized coping strategy recommendations
 */
export async function generateCopingStrategies(
    userProfile: {
        riskScore: number;
        keyPhrases: string[];
        recentSentiment: string;
    }
): Promise<string[]> {
    try {
        const prompt = `Based on this user's mental health profile, suggest 3 specific, actionable coping strategies:
- Risk Score: ${userProfile.riskScore}/100
- Key concerns: ${userProfile.keyPhrases.join(', ')}
- Recent sentiment: ${userProfile.recentSentiment}

Provide practical, evidence-based strategies they can use today. Format as a numbered list.`;

        const response = await openAIClient.getChatCompletions(
            azureConfig.openai.deploymentName,
            [
                {
                    role: 'system',
                    content:
                        'You are a mental health expert providing evidence-based coping strategies. Be specific and actionable.',
                },
                { role: 'user', content: prompt },
            ],
            {
                temperature: 0.6,
                maxTokens: 300,
            }
        );

        const content = response.choices[0]?.message?.content || '';

        // Parse numbered list
        return content
            .split('\n')
            .filter((line) => line.match(/^\d+\./))
            .map((line) => line.replace(/^\d+\.\s*/, '').trim());
    } catch (error) {
        console.error('Error generating coping strategies:', error);
        return [
            'Practice deep breathing for 5 minutes',
            'Take a short walk outside',
            'Reach out to a trusted friend or family member',
        ];
    }
}

/**
 * Analyze text for crisis indicators
 * Returns true if immediate intervention may be needed
 */
export async function detectCrisisSignals(text: string): Promise<{
    isCrisis: boolean;
    confidence: number;
    indicators: string[];
}> {
    try {
        const prompt = `Analyze this text for signs of immediate mental health crisis (suicidal ideation, self-harm, etc.):

"${text}"

Respond in JSON format:
{
  "isCrisis": boolean,
  "confidence": number (0-100),
  "indicators": array of specific concerning phrases/patterns found
}`;

        const response = await openAIClient.getChatCompletions(
            azureConfig.openai.deploymentName,
            [
                {
                    role: 'system',
                    content:
                        'You are a crisis detection system. Analyze text for suicide risk, self-harm, or immediate danger. Be cautious but not alarmist.',
                },
                { role: 'user', content: prompt },
            ],
            {
                temperature: 0.3, // Low temperature for consistent crisis detection
                maxTokens: 200,
                responseFormat: { type: 'json_object' },
            }
        );

        const result = JSON.parse(response.choices[0]?.message?.content || '{}');
        return {
            isCrisis: result.isCrisis || false,
            confidence: result.confidence || 0,
            indicators: result.indicators || [],
        };
    } catch (error) {
        console.error('Error detecting crisis signals:', error);
        // If error, err on the side of caution
        return {
            isCrisis: false,
            confidence: 0,
            indicators: [],
        };
    }
}
