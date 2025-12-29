# Azure Services Setup Guide

## Step 1: Install Node Packages

Run this command in the `project` folder:

```bash
npm install
```

**If it fails**, try:
```bash
npm install --legacy-peer-deps
```

**If npm asks you to login**, run:
```bash
npm login
```

## Step 2: Create Azure Account & Resources

### Required Azure Services:

1. **Azure Cosmos DB** (NoSQL database)
   - Create account: https://portal.azure.com/#create/Microsoft.DocumentDB
   - Copy endpoint URL & primary key

2. **Azure Blob Storage** (Voice recordings)
   - Create storage account: https://portal.azure.com/#create/Microsoft.StorageAccount
   - Copy account name & access key

3. **Azure OpenAI** (GPT-4 chatbot)
   - Request access: https://aka.ms/oai/access
   - Deploy GPT-4 model
   - Copy endpoint & API key

4. **Azure AI Language** (Sentiment analysis)
   - Create resource: https://portal.azure.com/#create/Microsoft.CognitiveServicesTextAnalytics
   - Copy API key & endpoint

5. **Azure Speech Service** (Voice emotion detection)
   - Create resource: https://portal.azure.com/#create/Microsoft.CognitiveServicesSpeechServices
   - Copy API key & region

6. **Azure Translator** (100+ languages)
   - Create resource: https://portal.azure.com/#create/Microsoft.CognitiveServicesTextTranslation
   - Copy API key & region

7. **Azure Cognitive Search** (Resource discovery)
   - Create service: https://portal.azure.com/#create/Microsoft.Search
   - Copy endpoint & admin API key

## Step 3: Configure Environment Variables

1. Copy `.env.example` to `.env`:
   ```bash
   copy .env.example .env
   ```

2. Fill in your Azure credentials in `.env`

## Step 4: Test the Services

Run the dev server:
```bash
npm run dev
```

## Troubleshooting

**Module not found errors**: Run `npm install` again

**401 Unauthorized errors**: Check your API keys in `.env`

**CORS errors**: Azure services need to be configured to allow your domain

## Next Steps

Once packages are installed:
1. Create Cosmos DB containers (users, risk_assessments, etc.)
2. Set up Azure Search index with mental health resources
3. Test each service individually
4. Update frontend pages to use Azure services
