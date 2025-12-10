"""
Similarity detection module for plagiarism checking.
Uses TF-IDF and cosine similarity for text comparison.
"""

from sklearn.feature_extraction.text import TfidfVectorizer
from sklearn.metrics.pairwise import cosine_similarity
import numpy as np


def compute_similarity(target_text, comparison_texts):
    """
    Compute similarity between target text and multiple comparison texts.
    
    Args:
        target_text: The text to check for similarity
        comparison_texts: List of dicts with 'id', 'text', 'student_name'
    
    Returns:
        dict: {
            'similarity_percentage': float,
            'matches': list of matched submissions with percentages
        }
    """
    if not target_text or not comparison_texts:
        return {
            'similarity_percentage': 0.0,
            'matches': []
        }
    
    # Prepare texts for comparison
    all_texts = [target_text] + [item['text'] for item in comparison_texts]
    
    try:
        # Create TF-IDF vectors
        vectorizer = TfidfVectorizer(
            max_features=1000,
            stop_words='english',
            ngram_range=(1, 2)
        )
        
        tfidf_matrix = vectorizer.fit_transform(all_texts)
        
        # Compute cosine similarity
        target_vector = tfidf_matrix[0:1]
        comparison_vectors = tfidf_matrix[1:]
        
        similarities = cosine_similarity(target_vector, comparison_vectors)[0]
        
        # Create matches list
        matches = []
        for i, similarity in enumerate(similarities):
            similarity_percent = float(similarity * 100)
            
            if similarity_percent > 10:  # Only include matches above 10%
                matches.append({
                    'submission_id': comparison_texts[i]['id'],
                    'student_name': comparison_texts[i]['student_name'],
                    'percentage': round(similarity_percent, 2)
                })
        
        # Sort by percentage (descending)
        matches.sort(key=lambda x: x['percentage'], reverse=True)
        
        # Get maximum similarity percentage
        max_similarity = max(similarities) * 100 if len(similarities) > 0 else 0.0
        
        return {
            'similarity_percentage': round(float(max_similarity), 2),
            'matches': matches[:10]  # Return top 10 matches
        }
    
    except Exception as e:
        print(f"Error computing similarity: {e}")
        return {
            'similarity_percentage': 0.0,
            'matches': []
        }


def compute_pairwise_similarity(texts_dict):
    """
    Compute pairwise similarity for all texts.
    Useful for finding all similar pairs in a batch.
    
    Args:
        texts_dict: Dict of {id: {'text': str, 'student_name': str}}
    
    Returns:
        dict: Similarity results for each text
    """
    if len(texts_dict) < 2:
        return {}
    
    results = {}
    ids = list(texts_dict.keys())
    
    for i, target_id in enumerate(ids):
        target_text = texts_dict[target_id]['text']
        
        # Get all other texts for comparison
        comparison_texts = []
        for j, other_id in enumerate(ids):
            if i != j:
                comparison_texts.append({
                    'id': other_id,
                    'text': texts_dict[other_id]['text'],
                    'student_name': texts_dict[other_id]['student_name']
                })
        
        # Compute similarity
        similarity_result = compute_similarity(target_text, comparison_texts)
        results[target_id] = similarity_result
    
    return results


def simple_similarity(text1, text2):
    """
    Simple similarity check using basic string matching.
    Fallback method when TF-IDF fails or for very short texts.
    
    Args:
        text1: First text
        text2: Second text
    
    Returns:
        float: Similarity percentage (0-100)
    """
    if not text1 or not text2:
        return 0.0
    
    # Convert to lowercase and split into words
    words1 = set(text1.lower().split())
    words2 = set(text2.lower().split())
    
    # Calculate Jaccard similarity
    intersection = words1.intersection(words2)
    union = words1.union(words2)
    
    if len(union) == 0:
        return 0.0
    
    similarity = len(intersection) / len(union)
    return round(similarity * 100, 2)
