import { CosmosClient } from '@azure/cosmos';
import { BlobServiceClient } from '@azure/storage-blob';
import { DefaultAzureCredential } from '@azure/identity';

// Validate environment variables
const validateEnv = () => {
    const required = [
        'VITE_AZURE_COSMOS_ENDPOINT',
        'VITE_AZURE_COSMOS_KEY',
        'VITE_AZURE_STORAGE_ACCOUNT_NAME',
    ];

    const missing = required.filter(key => !import.meta.env[key]);

    if (missing.length > 0) {
        throw new Error(
            `Missing required environment variables: ${missing.join(', ')}\n` +
            'Please copy .env.example to .env and fill in your Azure credentials.'
        );
    }
};

// Validate on module load
validateEnv();

// Azure Cosmos DB Client
export const cosmosClient = new CosmosClient({
    endpoint: import.meta.env.VITE_AZURE_COSMOS_ENDPOINT!,
    key: import.meta.env.VITE_AZURE_COSMOS_KEY!,
});

export const database = cosmosClient.database(
    import.meta.env.VITE_AZURE_COSMOS_DATABASE_NAME || 'sentinel'
);

// Cosmos DB Containers
export const containers = {
    users: database.container('users'),
    riskAssessments: database.container('risk_assessments'),
    chatSessions: database.container('chat_sessions'),
    voiceRecordings: database.container('voice_recordings'),
    activities: database.container('user_activities'),
};

// Azure Blob Storage Client
const storageAccountName = import.meta.env.VITE_AZURE_STORAGE_ACCOUNT_NAME!;
const storageKey = import.meta.env.VITE_AZURE_STORAGE_KEY;

export const blobServiceClient = storageKey
    ? BlobServiceClient.fromConnectionString(
        `DefaultEndpointsProtocol=https;AccountName=${storageAccountName};AccountKey=${storageKey};EndpointSuffix=core.windows.net`
    )
    : new BlobServiceClient(
        `https://${storageAccountName}.blob.core.windows.net`,
        new DefaultAzureCredential()
    );

// Blob Containers
export const blobContainers = {
    voiceRecordings: blobServiceClient.getContainerClient(
        import.meta.env.VITE_AZURE_STORAGE_CONTAINER_VOICE || 'voice-recordings'
    ),
};

// Configuration
export const azureConfig = {
    cosmos: {
        endpoint: import.meta.env.VITE_AZURE_COSMOS_ENDPOINT!,
        databaseName: import.meta.env.VITE_AZURE_COSMOS_DATABASE_NAME || 'sentinel',
    },
    storage: {
        accountName: storageAccountName,
    },
    openai: {
        endpoint: import.meta.env.VITE_AZURE_OPENAI_ENDPOINT!,
        deploymentName: import.meta.env.VITE_AZURE_OPENAI_DEPLOYMENT_NAME || 'gpt-4',
    },
    speech: {
        key: import.meta.env.VITE_AZURE_SPEECH_KEY!,
        region: import.meta.env.VITE_AZURE_SPEECH_REGION || 'eastus',
    },
    language: {
        key: import.meta.env.VITE_AZURE_LANGUAGE_KEY!,
        endpoint: import.meta.env.VITE_AZURE_LANGUAGE_ENDPOINT!,
    },
    translator: {
        key: import.meta.env.VITE_AZURE_TRANSLATOR_KEY!,
        region: import.meta.env.VITE_AZURE_TRANSLATOR_REGION || 'global',
    },
    search: {
        endpoint: import.meta.env.VITE_AZURE_SEARCH_ENDPOINT!,
        key: import.meta.env.VITE_AZURE_SEARCH_API_KEY!,
        indexName: import.meta.env.VITE_AZURE_SEARCH_INDEX_NAME || 'mental-health-resources',
    },
};

export default azureConfig;
