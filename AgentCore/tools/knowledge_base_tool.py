"""
Knowledge Base retrieval tool for searching university information.
"""

import os
import boto3
import logging
from strands_agents import tool

logger = logging.getLogger(__name__)


@tool
def retrieve_university_info(text: str, numberOfResults: int = 5, score: float = 0.5) -> str:
    """
    Search the knowledge base for university information.
    
    Args:
        text: Search query text
        numberOfResults: Maximum number of results to return (default: 5)
        score: Minimum relevance score threshold (default: 0.5)
    
    Returns:
        Formatted string with search results and source attribution
    
    **Validates: Requirements 3.1-3.3**
    """
    try:
        bedrock_client = boto3.client('bedrock-agent-runtime')
        knowledge_base_id = os.environ['ENGLISH_KNOWLEDGE_BASE_ID']
        university_short_name = os.environ.get('UNIVERSITY_SHORT_NAME', 'University')
        
        logger.info(f"Searching knowledge base for: {text}")
        
        # Retrieve from knowledge base
        response = bedrock_client.retrieve(
            knowledgeBaseId=knowledge_base_id,
            retrievalQuery={'text': text},
            retrievalConfiguration={
                'vectorSearchConfiguration': {
                    'numberOfResults': numberOfResults
                }
            }
        )
        
        # Filter by score threshold and format results
        results = []
        for item in response.get('retrievalResults', []):
            relevance_score = item.get('score', 0)
            
            if relevance_score >= score:
                content = item.get('content', {}).get('text', '')
                
                # Extract source attribution
                location = item.get('location', {})
                s3_location = location.get('s3Location', {})
                uri = s3_location.get('uri', '')
                
                # Get document name from metadata
                metadata = item.get('metadata', {})
                source_uri = metadata.get('x-amz-bedrock-kb-source-uri', uri)
                
                # Extract document name from URI
                doc_name = source_uri.split('/')[-1] if source_uri else 'Unknown'
                
                results.append({
                    'content': content,
                    'score': relevance_score,
                    'source': doc_name,
                    'uri': source_uri
                })
        
        if not results:
            return f"I couldn't find specific information about that in the {university_short_name} knowledge base. Let me provide general guidance or connect you with an advisor who can help."
        
        # Format results with source attribution
        formatted_results = []
        for idx, result in enumerate(results, 1):
            formatted_results.append(
                f"[Source: {result['source']}]\n{result['content']}\n"
            )
        
        output = "\n\n".join(formatted_results)
        logger.info(f"Retrieved {len(results)} results above score threshold {score}")
        
        return output
        
    except Exception as e:
        logger.error(f"Error retrieving from knowledge base: {str(e)}")
        return "I'm having trouble accessing the knowledge base right now. Let me try to help based on general information, or I can connect you with an advisor."
